# Website forms function

Receives the contact form and AI Self-Assessment from zenconsulting.co.nz, adds each one to Zen CRM as a lead, and sends the emails from Microsoft 365. Not deployed yet.

Run the tests with `npm test` in this folder.

## Settings (added in Azure, never in this folder)

| Setting | What it is |
|---|---|
| `MAILBOX` | The mailbox emails are sent from |
| `NOTIFY` | Where new-lead emails go (defaults to `MAILBOX`) |
| `CRM_SITE_ID`, `CRM_LIST_ID` | The Zen CRM SharePoint site and Deals list |
| `CRM_FIELDS` | Which column each detail goes in, for example `{"title":"Title","notes":"DealNotes"}`. Available: title, name, email, organisation, notes |
| `CRM_DEFAULTS` | Fixed values, for example `{"Stage":"Lead","ReferralSource":"Website"}` |
| `ALLOWED_ORIGINS` | Optional. Websites allowed to use it, separated by commas |

The column names above are examples. Check the real ones in Zen CRM before deploying.

## Access it needs

It signs in with its own Azure identity, so there are no passwords to store. It should be allowed to:
- send email from that one mailbox only (Mail.Send, limited to the mailbox)
- write to the Zen CRM site only (Sites.Selected)
