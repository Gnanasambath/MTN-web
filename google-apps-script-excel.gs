/**
 * MTN Techno Marketing — Save Contact & Enquiry Form Submissions to Spreadsheet (Excel-compatible)
 *
 * Setup (2 minutes):
 * 1. Open Google Sheets (sheets.new) -> Extensions -> Apps Script.
 * 2. Paste this entire script and click Save.
 * 3. Click Deploy -> New deployment -> Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Copy the Web App URL and paste it into js/main.js at:
 *    var SPREADSHEET_WEBHOOK_URL = 'YOUR_WEB_APP_URL_HERE';
 * 5. You can download the sheet anytime as Microsoft Excel (.xlsx) via File -> Download -> Microsoft Excel (.xlsx).
 */
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'Submitted At', 'Form Type', 'Name', 'Company', 'Phone',
      'Email', 'Category', 'Looking For', 'Quantity', 'Requirement', 'Message', 'Page URL'
    ]);
  }
  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([
    data.submitted_at || new Date().toISOString(),
    data.form_name || '',
    data.name || '',
    data.company || '',
    data.phone || '',
    data.email || '',
    data.category || '',
    data.looking_for || '',
    data.quantity || '',
    data.requirement || '',
    data.message || '',
    data.page_url || ''
  ]);
  return ContentService.createTextOutput(JSON.stringify({ status: 'ok' }))
    .setMimeType(ContentService.MimeType.JSON);
}
