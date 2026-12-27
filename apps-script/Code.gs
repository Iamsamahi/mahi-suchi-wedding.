/**
 * Private RSVP collector for the Mahi & Suchi wedding invitation.
 * Deploy as a Web App executing as the owner. Keep the destination sheet private.
 */
const SHEET_NAME = 'RSVP Responses';
const HEADERS = ['Timestamp', 'Submission ID', 'Name', 'Attending', 'Guest Count', 'Events', 'Note', 'Language'];

function doGet() {
  return HtmlService.createHtmlOutput('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:16px/1.7 Arial,sans-serif;padding:32px;color:#3c101c"><h2>Wedding RSVP endpoint | বিবাহের RSVP</h2><p>This endpoint accepts invitation responses. It does not expose the guest list.</p><p>এই ঠিকানা নিমন্ত্রণের উত্তর গ্রহণ করে। অতিথিদের তালিকা এখানে দেখা যায় না।</p></body></html>');
}

function doPost(e) {
  let language = (e && e.parameter && e.parameter.language === 'bn') ? 'bn' : 'en';
  try {
    const p = (e && e.parameter) || {};
    // Quietly discard bot submissions that fill the hidden honeypot field.
    if (String(p.website || '').trim()) return resultPage(false, language === 'bn' ? 'এই উত্তরটি গ্রহণ করা যায়নি। অনুগ্রহ করে নিমন্ত্রণপত্রে ফিরে যান।' : 'We could not process this response. Please return to the invitation.', language);

    const name = String(p.name || '').trim();
    const attending = String(p.attending || '');
    const guests = Number(p.guests || 0);
    const events = String(p.events || '').trim();
    const note = String(p.note || '').trim();
    language = p.language === 'bn' ? 'bn' : 'en';
    const submissionId = String(p.submissionId || '').trim();

    if (!name || name.length > 100 || !submissionId || submissionId.length > 100 || !['yes', 'no'].includes(attending) || note.length > 500) {
      return resultPage(false, language === 'bn' ? 'কিছু তথ্য অসম্পূর্ণ বা ভুল। অনুগ্রহ করে ফিরে গিয়ে উত্তরটি যাচাই করুন।' : 'Some information is missing or invalid. Please go back and check your response.', language);
    }
    if (events.length > 500 || (attending === 'yes' && (!Number.isInteger(guests) || guests < 1 || guests > 10 || !events))) {
      return resultPage(false, language === 'bn' ? 'অতিথির সংখ্যা ও নির্বাচিত অনুষ্ঠান যাচাই করে আবার চেষ্টা করুন।' : 'Please check the guest count and selected events, then try again.', language);
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const props = PropertiesService.getScriptProperties();
      const spreadsheetId = props.getProperty('SPREADSHEET_ID');
      if (!spreadsheetId) throw new Error('RSVP spreadsheet is not configured.');
      const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
      let sheet = spreadsheet.getSheetByName(SHEET_NAME);
      if (!sheet) {
        sheet = spreadsheet.insertSheet(SHEET_NAME);
        sheet.appendRow(HEADERS);
        sheet.setFrozenRows(1);
      }
      const lastRow = sheet.getLastRow();
      if (lastRow >= 2) {
        const ids = sheet.getRange(2, 2, lastRow - 1, 1).getDisplayValues().flat();
        if (ids.includes(submissionId)) return resultPage(true, language === 'bn' ? 'আপনার উত্তরটি আগেই গ্রহণ করা হয়েছে। ধন্যবাদ!' : 'Your response has already been received. Thank you!', language);
      }
      sheet.appendRow([new Date(), submissionId, safeCell(name), attending, attending === 'yes' ? guests : 0, attending === 'yes' ? safeCell(events) : '', safeCell(note), language]);
      return resultPage(true, language === 'bn' ? 'আপনার উত্তরটি সফলভাবে গ্রহণ করা হয়েছে। ধন্যবাদ!' : 'Your RSVP has been received successfully. Thank you!', language);
    } finally {
      lock.releaseLock();
    }
  } catch (error) {
    console.error(error);
    return resultPage(false, language === 'bn' ? 'উত্তরটি সংরক্ষণ করা যায়নি। নিমন্ত্রণপত্রে ফিরে WhatsApp ব্যবহার করুন।' : 'We could not save your response. Please return to the invitation and use WhatsApp instead.', language);
  }
}

function safeCell(value) {
  const text = String(value || '');
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function resultPage(success, message, language) {
  const safeMessage = String(message).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const isBangla = language === 'bn';
  const title = isBangla ? (success ? 'ধন্যবাদ' : 'আবার চেষ্টা করুন') : (success ? 'Thank you' : 'Please try again');
  const closeText = isBangla ? 'এই ট্যাবটি বন্ধ করে নিমন্ত্রণপত্রে ফিরে যেতে পারেন।' : 'You may close this tab and return to the invitation.';
  const color = success ? '#285d43' : '#8e2b3b';
  return HtmlService.createHtmlOutput(`<!doctype html><html lang="${isBangla ? 'bn' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#fbf6ec;font:16px/1.6 Arial,sans-serif;color:#352b28"><main style="max-width:440px;margin:24px;padding:36px 28px;text-align:center;border:1px solid #c79b50;background:#fffaf1"><p style="color:#c79b50;font-size:28px">✦</p><h1 style="color:${color}">${title}</h1><p>${safeMessage}</p><p style="font-size:13px;color:#76645c">${closeText}</p></main></body></html>`);
}
