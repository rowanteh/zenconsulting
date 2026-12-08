# Website forms function

Receives the contact form and AI Self-Assessment from zenconsulting.co.nz, adds each one to Zen CRM as a lead, and sends the emails from Microsoft 365. Deployed to Azure at https://zen-website-forms.azurewebsites.net/forms.

Run the tests with `npm test` in this folder.

## Settings (added in Azure, never in this folder)

| Setting | What it is |
|---|---|
| `MAILBOX` | The mailbox emails are sent from |
| `NOTIFY` | Where new-lead emails go (defaults to `MAILBOX`) |
| `CRM_SITE_ID`, `CRM_LIST_ID` | The Zen CRM SharePoint site and Deals list |
| `CRM_FIELDS` | Which column each detail goes in, for example `{"title":"Title","notes":"Notes"}`. Available: title, name, email, organisation, notes |
| `CRM_DEFAULTS` | Fixed values: `{"StageLookupId":1,"SourceLookupId":7,"Outcome":"Open"}`. The numbers are Lead in the Stages list and Website in the Sources list |
| `ALLOWED_ORIGINS` | Optional. Websites allowed to use it, separated by commas |

Someone whose email address is already in an open deal's notes gets a note at the top of that deal, not a second lead. If that check fails, a new lead is added.

The column names above are the real ones in Zen CRM's Deals list. Company is left blank, because it has to match an existing company.

## In Azure

Everything is in the `zen-website` resource group (New Zealand North): the function `zen-website-forms` (Flex Consumption, Node 24), storage `zenwebsiteforms`, and logs `zen-website-logs` (30 days, capped at 0.1 GB a day). The budget alert `website-5-a-month` covers the whole subscription.

**Allowed websites are set in two places.** Azure answers the browser's check before the code runs, so a new address has to be added to the function's CORS setting as well as `ALLOWED_ORIGINS`.

## Access it needs

It signs in with its own Azure identity, so there are no passwords to store. It should be allowed to:
- send email from that one mailbox only (the Exchange role "Application Mail.Send", limited by the scope "Website forms - hello mailbox only"). Never add Mail.Send in Entra: that covers every mailbox
- write to the Zen CRM Deals list only (Lists.SelectedOperations.Selected, with write access to that list)
