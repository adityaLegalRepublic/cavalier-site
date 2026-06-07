// Shared parser: derive current-affairs metadata from a PDF filename so the
// only thing a publisher provides is the file. Used by the admin upload (server
// side) and the bulk-import script. Returns null if the name isn't recognised.
//
// Recognised patterns (case-insensitive, optional NDA_/CDS_ exam prefix):
//   MONTHLY_2026-04_April.pdf          -> monthly, April 2026
//   weekly_2026-04-W1.pdf              -> weekly, Week 1, April 2026
//   weekly_2026-04-01_to_2026-04-07... -> weekly, dated by start date
//   SIXMONTH_2025-12_to_2026-05.pdf    -> six-month capsule
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

function lastDayOfMonth(year, month) { return new Date(Date.UTC(year, month, 0)).getUTCDate(); }
function pad(n) { return String(n).padStart(2, "0"); }

export function parseCaFilename(filename) {
  const raw = String(filename || "").replace(/\.pdf$/i, "").trim();
  if (!raw) return null;

  // Optional exam prefix: NDA_..., CDS_..., CDSOTA_...
  let exam = "cds-ota";
  let name = raw;
  const ex = name.match(/^(nda|cds-?ota|cds)[_-](.*)$/i);
  if (ex) { exam = /nda/i.test(ex[1]) ? "nda" : "cds-ota"; name = ex[2]; }

  // Monthly: MONTHLY_YYYY-MM[_Month]
  let m = name.match(/^month(?:ly)?[_-](\d{4})-(\d{2})/i);
  if (m) {
    const y = +m[1], mo = +m[2];
    if (mo < 1 || mo > 12) return null;
    const date = `${y}-${pad(mo)}-${pad(lastDayOfMonth(y, mo))}`;
    return { exam, type: "monthly", date, title: `Monthly Current Affairs — ${MONTHS[mo - 1]} ${y}` };
  }

  // Weekly with explicit week number: weekly_YYYY-MM-W#
  m = name.match(/^week(?:ly)?[_-](\d{4})-(\d{2})-W(\d)/i);
  if (m) {
    const y = +m[1], mo = +m[2], w = +m[3];
    if (mo < 1 || mo > 12 || w < 1 || w > 6) return null;
    const day = Math.min([7, 14, 21, 28, 28, 28][w - 1], lastDayOfMonth(y, mo));
    const date = `${y}-${pad(mo)}-${pad(day)}`;
    return { exam, type: "weekly", date, title: `Weekly Current Affairs — Week ${w}, ${MONTHS[mo - 1]} ${y}` };
  }

  // Weekly with date range: weekly_YYYY-MM-DD_to_YYYY-MM-DD
  m = name.match(/^week(?:ly)?[_-](\d{4})-(\d{2})-(\d{2})_to_(\d{4})-(\d{2})-(\d{2})/i);
  if (m) {
    const date = `${m[1]}-${m[2]}-${m[3]}`;
    return { exam, type: "weekly", date, title: `Weekly Current Affairs — ${MONTHS[+m[2] - 1]} ${+m[3]}–${+m[6]}, ${m[1]}` };
  }

  // Six-month capsule: SIXMONTH_YYYY-MM_to_YYYY-MM
  m = name.match(/^six[_-]?month[_-](\d{4})-(\d{2})_to_(\d{4})-(\d{2})/i);
  if (m) {
    const date = `${m[3]}-${m[4]}-${pad(lastDayOfMonth(+m[3], +m[4]))}`;
    return { exam, type: "six-month", date, title: `Six-Month Pre-Exam Capsule — ${MONTHS[+m[2] - 1]} ${m[1]} to ${MONTHS[+m[4] - 1]} ${m[3]}` };
  }

  return null;
}
