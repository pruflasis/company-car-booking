/**
 * Unified Datetime Helpers for Company Car Booking System
 * Timezone: Asia/Bangkok (+07:00) standard across the system
 */

export const BANGKOK_TZ = 'Asia/Bangkok';

const EN_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

export interface BangkokParts {
  year: string;
  month: string;
  day: string;
  hour: string;
  minute: string;
  second: string;
}

/**
 * Extracts year, month, day, hour, minute, second in Asia/Bangkok timezone.
 */
export function getBangkokParts(date: Date): BangkokParts | null {
  if (isNaN(date.getTime())) return null;

  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: BANGKOK_TZ,
    calendar: 'gregory',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }

  let hour = map.hour || '00';
  if (hour === '24') hour = '00';

  return {
    year: map.year || '1970',
    month: map.month || '01',
    day: map.day || '01',
    hour: hour.padStart(2, '0'),
    minute: (map.minute || '00').padStart(2, '0'),
    second: (map.second || '00').padStart(2, '0'),
  };
}

/**
 * Converts an ISO String from Supabase into `YYYY-MM-DDTHH:mm` in Thai time (+07:00)
 * Suitable for HTML `<input type="datetime-local">`
 */
export function toLocalDateTimeInput(isoStr: string): string {
  if (!isoStr) return '';
  const parts = getBangkokParts(new Date(isoStr));
  if (!parts) return '';
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

/**
 * Converts an ISO String into `YYYY-MM-DD` in Thai time (+07:00)
 * For calendar cell comparison and reporting
 */
export function toLocalDateKey(isoStr: string): string {
  if (!isoStr) return '';
  const parts = getBangkokParts(new Date(isoStr));
  if (!parts) return '';
  return `${parts.year}-${parts.month}-${parts.day}`;
}

/**
 * Returns today's date key (`YYYY-MM-DD`) in Thai time (+07:00)
 * Replaces `new Date().toISOString().slice(0, 10)`
 */
export function getTodayLocalKey(): string {
  const parts = getBangkokParts(new Date());
  if (!parts) return '';
  return `${parts.year}-${parts.month}-${parts.day}`;
}

/**
 * Returns tomorrow's date at the specified hour in `YYYY-MM-DDTHH:mm` format (Thai time +07:00)
 */
export function getTomorrowDefaultLocal(hour: number): string {
  const parts = getBangkokParts(new Date());
  if (!parts) return '';

  // Safely calculate tomorrow using UTC Date arithmetic with Bangkok year/month/day
  const tomorrow = new Date(Date.UTC(+parts.year, +parts.month - 1, +parts.day + 1));
  const y = tomorrow.getUTCFullYear();
  const m = String(tomorrow.getUTCMonth() + 1).padStart(2, '0');
  const d = String(tomorrow.getUTCDate()).padStart(2, '0');
  const h = String(hour).padStart(2, '0');
  return `${y}-${m}-${d}T${h}:00`;
}

/**
 * Interprets a datetime-local input string (`YYYY-MM-DDTHH:mm`) strictly as Asia/Bangkok (+07:00)
 * and returns the corresponding UTC ISO string for Supabase storage.
 */
export function localInputToBangkokISO(localStr: string): string {
  if (!localStr) return '';
  const trimmed = localStr.trim();

  // If it already contains a timezone offset or Z
  if (/[Z+-]\d{2}(:?\d{2})?$/.test(trimmed) || trimmed.endsWith('Z')) {
    const d = new Date(trimmed);
    return isNaN(d.getTime()) ? '' : d.toISOString();
  }

  // YYYY-MM-DDTHH:mm:ss -> append +07:00
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(trimmed)) {
    const d = new Date(`${trimmed}+07:00`);
    return isNaN(d.getTime()) ? '' : d.toISOString();
  }

  // YYYY-MM-DDTHH:mm -> append :00+07:00
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(trimmed)) {
    const d = new Date(`${trimmed}:00+07:00`);
    return isNaN(d.getTime()) ? '' : d.toISOString();
  }

  const d = new Date(trimmed);
  return isNaN(d.getTime()) ? '' : d.toISOString();
}

/**
 * Formats date by language in Asia/Bangkok time (Christian Era):
 * - TH: DD/MM/YYYY (e.g. 23/12/2026)
 * - EN: DD MMM YYYY (e.g. 23 Dec 2026)
 * - JP: YYYY/MM/DD (e.g. 2026/12/23)
 */
export function formatDisplayDate(isoStr: string, lang: 'TH' | 'EN' | 'JP'): string {
  if (!isoStr) return '';
  const parts = getBangkokParts(new Date(isoStr));
  if (!parts) return '';

  if (lang === 'TH') {
    return `${parts.day}/${parts.month}/${parts.year}`;
  }
  if (lang === 'JP') {
    return `${parts.year}/${parts.month}/${parts.day}`;
  }
  // EN
  const monthIdx = parseInt(parts.month, 10) - 1;
  const monthName = EN_MONTHS[monthIdx] || parts.month;
  return `${parts.day} ${monthName} ${parts.year}`;
}

/**
 * Formats time by language in Asia/Bangkok time:
 * - TH and EN: 24h format (e.g. 09:00, 14:30)
 * - JP: AM/PM 12h format (e.g. AM 9:00, PM 2:30)
 */
export function formatDisplayTime(isoStr: string, lang: 'TH' | 'EN' | 'JP'): string {
  if (!isoStr) return '';
  const parts = getBangkokParts(new Date(isoStr));
  if (!parts) return '';

  if (lang === 'JP') {
    const hNum = parseInt(parts.hour, 10);
    const period = hNum < 12 ? 'AM' : 'PM';
    let h12 = hNum % 12;
    if (h12 === 0) h12 = 12;
    return `${period} ${h12}:${parts.minute}`;
  }

  // TH and EN: 24h
  return `${parts.hour}:${parts.minute}`;
}

/**
 * Combines date + time according to language in Asia/Bangkok time
 */
export function formatDisplayDateTime(isoStr: string, lang: 'TH' | 'EN' | 'JP'): string {
  if (!isoStr) return '';
  const dateStr = formatDisplayDate(isoStr, lang);
  const timeStr = formatDisplayTime(isoStr, lang);
  if (!dateStr) return '';
  return `${dateStr} ${timeStr}`;
}
