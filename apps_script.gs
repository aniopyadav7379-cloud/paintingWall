// =============================================
//  Painting Wall — Google Apps Script
//  Paste this in: script.google.com → New Project
//  Then: Deploy → New Deployment → Web App
//        Execute as: Me
//        Who has access: Anyone
//  Copy the Web App URL into contact.html
// =============================================

// ── CONFIGURATION ────────────────────────────
const SHEET_NAME   = "Estimates";   // Tab name in your Google Sheet
const NOTIFY_EMAIL = "";            // (Optional) Your email to get notified on each submission
//                                     Leave as "" to skip email notifications

// ── MAIN HANDLER ─────────────────────────────
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    saveToSheet(data);
    if (NOTIFY_EMAIL) sendNotificationEmail(data);

    return ContentService
      .createTextOutput(JSON.stringify({ status: "success" }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Handle preflight OPTIONS (CORS)
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: "ok", message: "Painting Wall API is live." }))
    .setMimeType(ContentService.MimeType.JSON);
}

// ── SAVE ROW TO SHEET ─────────────────────────
function saveToSheet(data) {
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  let   sheet = ss.getSheetByName(SHEET_NAME);

  // Auto-create sheet + headers if it doesn't exist
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    const headers = [
      "Timestamp",
      "Name",
      "Email",
      "Phone",
      "Location",
      "Services Requested",
      "Property Type",
      "Approx. Area (sq ft)",
      "Preferred Start Date",
      "Budget Range",
      "Project Description",
      "Submitted At"
    ];
    sheet.appendRow(headers);

    // Style the header row
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setBackground("#06293d");
    headerRange.setFontColor("#f4b400");
    headerRange.setFontWeight("bold");
    headerRange.setFontSize(11);
    sheet.setFrozenRows(1);

    // Set column widths
    sheet.setColumnWidth(1, 160);  // Timestamp
    sheet.setColumnWidth(2, 160);  // Name
    sheet.setColumnWidth(3, 200);  // Email
    sheet.setColumnWidth(4, 140);  // Phone
    sheet.setColumnWidth(5, 160);  // Location
    sheet.setColumnWidth(6, 250);  // Services
    sheet.setColumnWidth(7, 180);  // Property Type
    sheet.setColumnWidth(8, 160);  // Area
    sheet.setColumnWidth(9, 160);  // Start Date
    sheet.setColumnWidth(10, 180); // Budget
    sheet.setColumnWidth(11, 300); // Description
    sheet.setColumnWidth(12, 160); // Submitted At
  }

  // Build the new row
  const now = new Date();
  const row = [
    Utilities.formatDate(now, Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm:ss"),
    data.name          || "",
    data.email         || "",
    data.phone         || "",
    data.location      || "",
    data.services      || "",
    data.propertyType  || "",
    data.area          || "",
    data.startDate     || "",
    data.budget        || "",
    data.message       || "",
    now.toISOString()
  ];

  sheet.appendRow(row);

  // Alternate row shading for readability
  const lastRow    = sheet.getLastRow();
  const rowRange   = sheet.getRange(lastRow, 1, 1, row.length);
  const bgColour   = (lastRow % 2 === 0) ? "#f5f3ee" : "#ffffff";
  rowRange.setBackground(bgColour);
  rowRange.setVerticalAlignment("middle");

  // Highlight new rows in light green for 24 hrs visibility
  rowRange.setBackground("#e8f5e9");
}

// ── EMAIL NOTIFICATION ────────────────────────
function sendNotificationEmail(data) {
  if (!NOTIFY_EMAIL) return;

  const subject = `🎨 New Estimate Request — ${data.name} (${data.location})`;
  const body    = `
A new estimate request has been submitted on the Painting Wall website.

─────────────────────────────────
  CONTACT DETAILS
─────────────────────────────────
  Name     : ${data.name}
  Email    : ${data.email}
  Phone    : ${data.phone}
  Location : ${data.location}

─────────────────────────────────
  PROJECT DETAILS
─────────────────────────────────
  Services      : ${data.services}
  Property Type : ${data.propertyType || "Not specified"}
  Area          : ${data.area         || "Not specified"}
  Start Date    : ${data.startDate    || "Not specified"}
  Budget        : ${data.budget       || "Not specified"}

─────────────────────────────────
  MESSAGE
─────────────────────────────────
${data.message}

─────────────────────────────────
Submitted at: ${new Date().toLocaleString("en-IN")}
  `;

  MailApp.sendEmail({
    to:      NOTIFY_EMAIL,
    subject: subject,
    body:    body
  });
}

// ── SETUP TRIGGER (optional) ──────────────────
// Run this function ONCE manually to create a daily cleanup trigger
function setupTrigger() {
  ScriptApp.newTrigger("removeGreenHighlight")
    .timeBased()
    .everyDays(1)
    .create();
}

// Remove green highlight from rows older than 24 hours
function removeGreenHighlight() {
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) return;

  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;

  const now       = new Date();
  const tsColIdx  = 12; // Column L = Submitted At (ISO string)
  const data      = sheet.getRange(2, tsColIdx, lastRow - 1, 1).getValues();

  data.forEach((row, i) => {
    const ts = new Date(row[0]);
    if (!isNaN(ts) && (now - ts) > 24 * 60 * 60 * 1000) {
      const rowNum   = i + 2;
      const rowRange = sheet.getRange(rowNum, 1, 1, 12);
      const bgColour = (rowNum % 2 === 0) ? "#f5f3ee" : "#ffffff";
      rowRange.setBackground(bgColour);
    }
  });
}
