/**
 * DBT4Lebanon — Community sign-ups
 *
 * Receives the website's "Join the Community" form and adds one row to the
 * "community" sheet of the "Community" spreadsheet.
 *
 * Columns are matched by their header text in row 1 (case doesn't matter), so
 * their order doesn't matter: name | email | occupation | phone number
 * Optional extra column: add a "timestamp" header and it gets the sign-up time.
 *
 * Setup: see google-apps-script/README.md
 */

var SHEET_NAME = "community";

function doPost(e) {
  var p = (e && e.parameter) || {};

  // Hidden "website" field: only bots fill it in. Pretend it worked and save nothing.
  if (p.website) return json_({ ok: true });

  var name = clean_(p.name, 120);
  var email = clean_(p.email, 200).toLowerCase();
  var occupation = clean_(p.occupation, 120);
  var phone = clean_(p.phone, 30);

  if (!name) return json_({ ok: false, error: "Name is required." });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json_({ ok: false, error: "A valid email is required." });

  // One write at a time, so two people signing up together can't overwrite each other
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    if (!sheet) return json_({ ok: false, error: "Sheet '" + SHEET_NAME + "' not found." });

    var lastCol = Math.max(sheet.getLastColumn(), 1);
    var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) {
      return String(h).trim().toLowerCase();
    });

    // Skip people who are already signed up with the same email
    var emailCol = headers.indexOf("email");
    var lastRow = sheet.getLastRow();
    if (emailCol >= 0 && lastRow > 1) {
      var existing = sheet.getRange(2, emailCol + 1, lastRow - 1, 1).getValues();
      for (var i = 0; i < existing.length; i++) {
        if (String(existing[i][0]).trim().toLowerCase() === email) return json_({ ok: true, duplicate: true });
      }
    }

    var values = {
      "name": name,
      "email": email,
      "occupation": occupation,
      "phone number": phone,
      "phone": phone,
      "timestamp": new Date()
    };
    var row = headers.map(function (h) { return values.hasOwnProperty(h) ? values[h] : ""; });
    sheet.appendRow(row);
  } finally {
    lock.releaseLock();
  }

  return json_({ ok: true });
}

// Opening the web app URL in a browser shows this, to confirm the deployment works
function doGet() {
  return json_({ ok: true, message: "DBT4Lebanon community sign-up is running." });
}

// Trim, shorten, and stop text that starts with = + - @ from being read as a formula.
// The leading apostrophe also keeps phone numbers like +961… as text.
function clean_(value, maxLength) {
  var s = String(value == null ? "" : value).trim().slice(0, maxLength);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
