# Website forms function

Receives the contact form and AI Self-Assessment from zenconsulting.co.nz, adds each one to Zen CRM as a lead (with its contact and company), and sends the emails from Microsoft 365. Deployed to Azure at https://zen-website-forms.azurewebsites.net/forms.

Run the tests with `npm test` in this folder.

## Settings (added in Azure, never in this folder)

| Setting | What it is |
|---|---|
| `MAILBOX` | The mailbox emails are sent from |
| `NOTIFY` | Where new-lead emails go (defaults to `MAILBOX`) |
| `CRM_SITE_ID` | The Zen CRM SharePoint site (Graph site ID) |
| `CRM_LISTS` | The list IDs it uses: `{"deals":"…","companies":"…","contacts":"…","dealContacts":"…","stages":"…","sources":"…"}` |
| `CRM_OWNER_ID` | Optional. The site user ID new deals are assigned to (Deals.Owner). Unset: no owner |
| `CRM_DAILY_CAP` | Optional, default 20. Forms a day (NZ date) that may add contacts or companies; after that, deals only |
| `LIMITS_TABLE_URL` | The Table storage endpoint holding the `formlimits` table, e.g. `https://<account>.table.core.windows.net` |
| `RATE_KEY` | Secret key for coding IP addresses (HMAC-SHA256) in the rate limit. Set in Azure only, never shown or stored anywhere else |
| `ALLOWED_ORIGINS` | Optional. Websites allowed to use it, separated by commas |

## How a lead is saved (`src/crm.js`)

Following Zen CRM's lead-intake plan:
1. **Company** (if an organisation is given): reused if a company's name matches after lower-casing and removing accents and punctuation (the lowest ID if several), otherwise added.
2. **Contact**, found by email: reused, getting the company only if it has none; otherwise added (name, last name, email, company).
3. **Returning person**: if the contact is on an open deal, a note goes at the top of the newest one and nothing else is added.
4. Otherwise a **deal** (Lead stage and Website source, looked up by name; Amount 0; follow-up date = the day received, NZ time; the company), then a **link** between the deal and the contact.

If any step before the deal fails, the deal is still saved, and the notification says what to check. If the deal can't be saved, the notification carries the whole lead, as before.

## Limits (`src/limits.js`)

Kept in the `formlimits` table, so every running copy shares them and they survive restarts:
- 5 forms an hour per address (PartitionKey `ip`, RowKey = HMAC of the address with `RATE_KEY`; no address is stored).
- `CRM_DAILY_CAP` forms a day that add a contact or company (PartitionKey `crm`, RowKey = NZ date).

If the table can't be reached, the form still goes through, saved as a deal only, and the notification says so.

**Hourly clean-up** (`src/cleanup.js`, the `cleanup` timer, every hour at minute 7 UTC): deletes `ip` rows whose times are all over an hour old (or unreadable), so no coded address is kept more than about two hours, and `crm` rows more than 30 days before today's NZ date. It decides from `Times` and the RowKey date, not the table's own timestamp. Each delete carries the row's ETag, so a row a form has just updated is left for the next run. It logs one line of counts (`Clean-up: deleted 3 ip, 1 crm; skipped 0; failed 0`), and the status code of any failure, never keys or times.

## In Azure

Everything is in the `zen-website` resource group (New Zealand North): the function `zen-website-forms` (Flex Consumption, Node 24), storage `zenwebsiteforms`, and logs `zen-website-logs` (30 days, capped at 0.1 GB a day). The budget alert `website-5-a-month` covers the whole subscription.

**Allowed websites are set in two places.** Azure answers the browser's check before the code runs, so a new address has to be added to the function's CORS setting as well as `ALLOWED_ORIGINS`.

## Access it needs

It signs in with its own Azure identity, so there are no passwords to store. It should be allowed to:
- send email from that one mailbox only (the Exchange role "Application Mail.Send", limited by the scope "Website forms - hello mailbox only"). Never add Mail.Send in Entra: that covers every mailbox
- reach only these Zen CRM lists (Lists.SelectedOperations.Selected, with a grant on each list): write on Deals, Companies, Contacts and DealContacts; read on Stages and Sources
- read and write the `formlimits` table only (Storage Table Data Contributor, scoped to that table)
