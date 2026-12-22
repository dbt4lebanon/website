# Community sign-ups → Google Sheets

`community.gs` receives the website's **Join the Community** form and adds one row to the `community` sheet in the **Community** spreadsheet.

## Sheet layout

Row 1 of the `community` sheet holds the headers. The script matches them by name, in any order and any letter case:

| name | email | occupation | phone number |
| --- | --- | --- | --- |

Add a `timestamp` header if you also want the sign-up time recorded.

## Setup (one time, about 5 minutes)

1. Open the **Community** spreadsheet in Google Drive.
2. Go to **Extensions → Apps Script**.
3. Delete what's in `Code.gs`, paste in everything from `community.gs`, and click **Save**.
4. Click **Deploy → New deployment**. Click the gear icon next to "Select type" and choose **Web app**.
   - **Description:** Community sign-ups
   - **Execute as:** Me
   - **Who has access:** Anyone
5. Click **Deploy**, then **Authorize access** and allow it with your Google account. Google may warn that the app isn't verified: choose **Advanced → Go to (project name)**. This is your own script.
6. Copy the **Web app URL** (it ends in `/exec`).
7. Paste it into `SCRIPT_URL` at the top of `js/community.js`, then commit and push.

To check the deployment, open the Web app URL in a browser. It should say `"DBT4Lebanon community sign-up is running."`

## Changing the script later

After editing the script, use **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**. That keeps the same URL. A *new* deployment would create a different URL that the website doesn't know about.

## What it does

- Validates the name and email again on the server.
- Skips anyone already signed up with the same email.
- Ignores bots that fill in the form's hidden trap field.
- Saves values that start with `=`, `+`, `-` or `@` as plain text, so they can't run as formulas. This also keeps phone numbers like `+961…` as text.
