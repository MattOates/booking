/**
 * ====== CONFIG ======
 * Fill these before first deploy.
 */
const CONFIG = {
  SHEET_ID: '<<GOOGLE_SHEET_ID>>', // Spreadsheet ID (not URL). Create a sheet named 'bookings'.
  SHEET_NAME: 'bookings',
  LOG_SHEET_NAME: 'log',
  // Optional: set a Calendar ID to mirror bookings (e.g., primary or a dedicated calendar ID)
  CALENDAR_ID: '<<CALENDAR_ID>>', // e.g. 'yourname@yourdomain.com' or from Calendar settings. Leave blank to disable.
  BACKUP_FOLDER_ID: '<<BACKUP_FOLDER_ID>>', // Optional: Drive folder to drop nightly CSVs. Leave blank to create alongside the spreadsheet.
  DEFAULT_DURATION_MIN: 90,
};

/** Utility: open spreadsheet and ensure sheets/headers exist */
function getSpreadsheet_() {
  const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
  ensureStructure_(ss);
  return ss;
}

function ensureStructure_(ss) {
  const expectedHeaders = [
    'id','date','start_time','duration_minutes','table_id','party_size','name','phone','email','status','created_at','updated_at','start_iso','calendar_event_id','notes'
  ];
  let sh = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sh) sh = ss.insertSheet(CONFIG.SHEET_NAME);
  const range = sh.getRange(1,1,1,expectedHeaders.length);
  const values = range.getValues()[0];
  let needs = false;
  for (let i=0;i<expectedHeaders.length;i++) {
    if (values[i] !== expectedHeaders[i]) { needs = true; break; }
  }
  if (needs) {
    range.setValues([expectedHeaders]);
  }
  if (!ss.getSheetByName(CONFIG.LOG_SHEET_NAME)) {
    const log = ss.insertSheet(CONFIG.LOG_SHEET_NAME);
    log.getRange(1,1,1,6).setValues([[
      'ts','actor','action','booking_id','before_json','after_json'
    ]]);
  }
}

/** Web entry */
function doGet() {
  const t = HtmlService.createTemplateFromFile('Index');
  t.appName = 'Café Bookings';
  return t.evaluate()
    .setTitle('Café Bookings')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/** Include helper for templating */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/** ====== Data Access Layer ====== */
function listBookings(query) {
  // query: { from:string YYYY-MM-DD, to:string YYYY-MM-DD, table_id?:string, status?:string }
  const ss = getSpreadsheet_();
  const sh = ss.getSheetByName(CONFIG.SHEET_NAME);
  const values = sh.getDataRange().getValues();
  const headers = values.shift();
  const idx = Object.fromEntries(headers.map((h,i)=>[h,i]));
  const from = query?.from ? new Date(query.from+'T00:00:00') : null;
  const to = query?.to ? new Date(query.to+'T23:59:59') : null;

  const rows = [];
  for (const row of values) {
    if (!row[idx.id]) continue;
    const startIso = row[idx.start_iso];
    const start = startIso ? new Date(startIso) : toDateTime_(row[idx.date], row[idx.start_time]);
    if (from && start < from) continue;
    if (to && start > to) continue;
    if (query?.table_id && String(row[idx.table_id]) !== String(query.table_id)) continue;
    if (query?.status && row[idx.status] !== query.status) continue;
    rows.push(formatRow_(row, idx));
  }
  return rows;
}

function getBooking(id) {
  const { row, idx } = findRowById_(id);
  if (!row) return null;
  return formatRow_(row, idx);
}

function createBooking(payload) {
  // payload: {date,start_time,duration_minutes,table_id,party_size,name,phone,email,notes}
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const ss = getSpreadsheet_();
    const sh = ss.getSheetByName(CONFIG.SHEET_NAME);
    const values = sh.getDataRange().getValues();
    const headers = values.shift();
    const idx = Object.fromEntries(headers.map((h,i)=>[h,i]));

    const now = new Date();
    const duration = Number(payload.duration_minutes || CONFIG.DEFAULT_DURATION_MIN);
    const start = toDateTime_(payload.date, payload.start_time);
    const end = new Date(start.getTime() + duration*60000);

    // collision detection
    detectConflict_(values, idx, {
      table_id: String(payload.table_id),
      statusIgnore: ['cancelled'],
      start, end,
    });

    const id = `BK-${new Date().toISOString().slice(0,10)}-${Utilities.getUuid().slice(0,6)}`;
    const row = [];
    row[idx.id] = id;
    row[idx.date] = payload.date;
    row[idx.start_time] = payload.start_time;
    row[idx.duration_minutes] = duration;
    row[idx.table_id] = String(payload.table_id);
    row[idx.party_size] = Number(payload.party_size || 1);
    row[idx.name] = payload.name || '';
    row[idx.phone] = payload.phone || '';
    row[idx.email] = payload.email || '';
    row[idx.status] = 'confirmed';
    row[idx.created_at] = now;
    row[idx.updated_at] = now;
    row[idx.start_iso] = start.toISOString();
    row[idx.calendar_event_id] = '';
    row[idx.notes] = payload.notes || '';

    sh.appendRow(row);

    // Optional: Calendar mirror
    if (CONFIG.CALENDAR_ID) {
      try {
        const ev = CalendarApp.getCalendarById(CONFIG.CALENDAR_ID).createEvent(
          `Table ${row[idx.table_id]} — ${row[idx.name]} (${row[idx.party_size]})`,
          start, end, {description: row[idx.notes] || ''}
        );
        const r = sh.getRange(sh.getLastRow(), idx.calendar_event_id+1);
        r.setValue(ev.getId());
      } catch (e) {
        Logger.log('Calendar error: '+e);
      }
    }

    logAction_('create', id, null, JSON.stringify(row));
    return { ok: true, id };
  } catch (e) {
    if (String(e).includes('CONFLICT')) {
      return { ok:false, error:'Double booking detected for this table/time.' };
    }
    return { ok:false, error: String(e) };
  } finally {
    lock.releaseLock();
  }
}

function updateBooking(id, patch) {
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const ss = getSpreadsheet_();
    const sh = ss.getSheetByName(CONFIG.SHEET_NAME);
    const values = sh.getDataRange().getValues();
    const headers = values.shift();
    const idx = Object.fromEntries(headers.map((h,i)=>[h,i]));

    const pos = values.findIndex(r => r[idx.id] === id);
    if (pos < 0) throw new Error('NOT_FOUND');
    const row = values[pos];
    const before = JSON.stringify(row);

    // If time or table changes, re-run conflict detection
    const date = patch.date ?? row[idx.date];
    const start_time = patch.start_time ?? row[idx.start_time];
    const duration = Number(patch.duration_minutes ?? row[idx.duration_minutes]);
    const table_id = String(patch.table_id ?? row[idx.table_id]);
    const start = toDateTime_(date, start_time);
    const end = new Date(start.getTime() + duration*60000);

    // Build comparable values excluding current row by id
    const others = values.filter(r => r[idx.id] !== id);
    detectConflict_(others, idx, { table_id, statusIgnore: ['cancelled'], start, end });

    // Apply patch
    if (patch.date !== undefined) row[idx.date] = patch.date;
    if (patch.start_time !== undefined) row[idx.start_time] = patch.start_time;
    if (patch.duration_minutes !== undefined) row[idx.duration_minutes] = duration;
    if (patch.table_id !== undefined) row[idx.table_id] = table_id;
    if (patch.party_size !== undefined) row[idx.party_size] = Number(patch.party_size);
    if (patch.name !== undefined) row[idx.name] = patch.name;
    if (patch.phone !== undefined) row[idx.phone] = patch.phone;
    if (patch.email !== undefined) row[idx.email] = patch.email;
    if (patch.status !== undefined) row[idx.status] = patch.status;
    if (patch.notes !== undefined) row[idx.notes] = patch.notes;

    row[idx.updated_at] = new Date();
    row[idx.start_iso] = start.toISOString();

    // Write back
    sh.getRange(pos+2, 1, 1, headers.length).setValues([row]);

    // Optional: update Calendar event if present
    if (CONFIG.CALENDAR_ID && row[idx.calendar_event_id]) {
      try {
        const cal = CalendarApp.getCalendarById(CONFIG.CALENDAR_ID);
        const ev = cal.getEventById(row[idx.calendar_event_id]);
        if (ev) {
          ev.setTime(start, end);
          ev.setTitle(`Table ${row[idx.table_id]} — ${row[idx.name]} (${row[idx.party_size]})`);
          ev.setDescription(row[idx.notes] || '');
        }
      } catch (e) { Logger.log('Calendar update error: '+e); }
    }

    logAction_('update', id, before, JSON.stringify(row));
    return { ok:true };
  } catch (e) {
    if (String(e).includes('CONFLICT')) return { ok:false, error:'Double booking detected.' };
    if (String(e).includes('NOT_FOUND')) return { ok:false, error:'Booking not found.' };
    return { ok:false, error:String(e) };
  } finally { lock.releaseLock(); }
}

function cancelBooking(id) {
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const { row, idx, sh, headers, pos } = findRowById_(id, true);
    if (!row) throw new Error('NOT_FOUND');
    const before = JSON.stringify(row);

    row[idx.status] = 'cancelled';
    row[idx.updated_at] = new Date();
    sh.getRange(pos+2, 1, 1, headers.length).setValues([row]);

    if (CONFIG.CALENDAR_ID && row[idx.calendar_event_id]) {
      try {
        const cal = CalendarApp.getCalendarById(CONFIG.CALENDAR_ID);
        const ev = cal.getEventById(row[idx.calendar_event_id]);
        if (ev) ev.deleteEvent();
      } catch (e) { Logger.log('Calendar delete error: '+e); }
    }

    logAction_('cancel', id, before, JSON.stringify(row));
    return { ok:true };
  } catch (e) {
    if (String(e).includes('NOT_FOUND')) return { ok:false, error:'Booking not found.' };
    return { ok:false, error:String(e) };
  } finally { lock.releaseLock(); }
}

/** ====== Helpers ====== */
function toDateTime_(isoDate, hhmm) {
  const [h,m] = String(hhmm).split(':').map(Number);
  const d = new Date(isoDate+'T00:00:00');
  d.setHours(h||0, m||0, 0, 0);
  return d;
}

function detectConflict_(values, idx, { table_id, start, end, statusIgnore=[] }) {
  for (const r of values) {
    if (!r[idx.id]) continue;
    if (String(r[idx.table_id]) !== String(table_id)) continue;
    if (statusIgnore.includes(r[idx.status])) continue;
    const sIso = r[idx.start_iso];
    const rStart = sIso ? new Date(sIso) : toDateTime_(r[idx.date], r[idx.start_time]);
    const rEnd = new Date(rStart.getTime() + Number(r[idx.duration_minutes]||0)*60000);
    const overlaps = start < rEnd && end > rStart;
    if (overlaps) throw new Error('CONFLICT');
  }
}

function formatRow_(row, idx) {
  return {
    id: row[idx.id],
    date: row[idx.date],
    start_time: row[idx.start_time],
    duration_minutes: row[idx.duration_minutes],
    table_id: row[idx.table_id],
    party_size: row[idx.party_size],
    name: row[idx.name],
    phone: row[idx.phone],
    email: row[idx.email],
    status: row[idx.status],
    created_at: row[idx.created_at],
    updated_at: row[idx.updated_at],
    start_iso: row[idx.start_iso],
    calendar_event_id: row[idx.calendar_event_id],
    notes: row[idx.notes],
  };
}

function findRowById_(id, withSheet) {
  const ss = getSpreadsheet_();
  const sh = ss.getSheetByName(CONFIG.SHEET_NAME);
  const values = sh.getDataRange().getValues();
  const headers = values.shift();
  const idx = Object.fromEntries(headers.map((h,i)=>[h,i]));
  const pos = values.findIndex(r => r[idx.id] === id);
  const row = pos >= 0 ? values[pos] : null;
  if (withSheet) return { row, idx, sh, headers, pos };
  return { row, idx };
}

function logAction_(action, bookingId, before, after) {
  try {
    const ss = getSpreadsheet_();
    const sh = ss.getSheetByName(CONFIG.LOG_SHEET_NAME);
    const actor = Session.getActiveUser().getEmail() || 'unknown';
    sh.appendRow([new Date(), actor, action, bookingId, before, after]);
  } catch (e) { Logger.log('logAction error: '+e); }
}

/** ====== Nightly backup (CSV) ====== */
function nightlyBackup() {
  const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
  const sh = ss.getSheetByName(CONFIG.SHEET_NAME);
  const csv = Utilities.parseCsv(sh.getDataRange().getDisplayValues().map(r=>r.join('\t')).join('\n'), '\t').map(r=>r.join(',')).join('\n');

  let folder;
  if (CONFIG.BACKUP_FOLDER_ID) {
    folder = DriveApp.getFolderById(CONFIG.BACKUP_FOLDER_ID);
  } else {
    folder = ss.getParents().hasNext() ? ss.getParents().next() : DriveApp.getRootFolder();
  }
  const name = `bookings-${new Date().toISOString().slice(0,10)}.csv`;
  folder.createFile(name, csv, MimeType.CSV);
}

/** One-time helper: create time-based trigger at ~03:05 */
function createNightlyTrigger() {
  ScriptApp.newTrigger('nightlyBackup').timeBased().atHour(3).nearMinute(5).everyDays(1).create();
}