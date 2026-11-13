/**
 * iCal (.ics) parser and date range generator for Booking.com, Airbnb, and OTAs
 */

import { formatDateKey, parseDateKey, addDays } from './calendar';

/**
 * Generates an array of date keys (YYYY-MM-DD) between start and end.
 * If inclusiveEnd is false (standard hotel/homestay convention: check-out day is not a stay night),
 * the end date is excluded.
 */
export function generateDateRange(
  startKey: string,
  endKey: string,
  inclusiveEnd: boolean = false
): string[] {
  if (!startKey || !endKey) return [];
  if (startKey > endKey) {
    [startKey, endKey] = [endKey, startKey];
  }

  const result: string[] = [];
  let current = startKey;

  while (inclusiveEnd ? current <= endKey : current < endKey) {
    result.push(current);
    current = addDays(current, 1);
    // Safety guard to avoid infinite loops on bad input
    if (result.length > 365 * 2) break;
  }

  // If startKey equals endKey and not inclusive, at least return that single night
  if (result.length === 0 && startKey === endKey) {
    result.push(startKey);
  }

  return result;
}

/**
 * Parses an iCal date string (e.g. "20261120", "20261120T140000Z", "VALUE=DATE:20261120")
 * into YYYY-MM-DD
 */
export function parseIcalDate(raw: string): string | null {
  if (!raw) return null;
  // Clean parameter prefixes like "VALUE=DATE:"
  const clean = raw.replace(/^.*:/, '').trim();
  
  // Format: YYYYMMDD or YYYYMMDDTHHMMSSZ
  const match = clean.match(/^(\d{4})(\d{2})(\d{2})/);
  if (!match) return null;

  const [, year, month, day] = match;
  return `${year}-${month}-${day}`;
}

export interface IcalEvent {
  summary: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  bookedDates: string[]; // List of stay night dates
}

/**
 * Parses an .ics file content string (such as exported from Booking.com or Airbnb)
 * and extracts all booked dates.
 */
export function parseIcsContent(icsText: string): { events: IcalEvent[]; allBookedDates: string[] } {
  const events: IcalEvent[] = [];
  const bookedSet = new Set<string>();

  if (!icsText || !icsText.includes('BEGIN:VCALENDAR')) {
    // Attempt relaxed parsing even if missing header
  }

  // Unfold lines (iCalendar wraps long lines by indenting the next line)
  const unfolded = icsText.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
  const lines = unfolded.split(/\r?\n/);

  let inEvent = false;
  let currentStart = '';
  let currentEnd = '';
  let currentSummary = 'Reserved on Booking.com / OTA';

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.startsWith('BEGIN:VEVENT')) {
      inEvent = true;
      currentStart = '';
      currentEnd = '';
      currentSummary = 'Reserved (Booking.com)';
      continue;
    }

    if (trimmed.startsWith('END:VEVENT')) {
      if (inEvent && currentStart) {
        // If end date is missing or same as start, default to 1 night
        const effectiveEnd = currentEnd && currentEnd > currentStart ? currentEnd : addDays(currentStart, 1);
        const nights = generateDateRange(currentStart, effectiveEnd, false);
        
        events.push({
          summary: currentSummary,
          startDate: currentStart,
          endDate: effectiveEnd,
          bookedDates: nights,
        });

        nights.forEach(d => bookedSet.add(d));
      }
      inEvent = false;
      continue;
    }

    if (!inEvent) continue;

    if (trimmed.startsWith('DTSTART')) {
      const parsed = parseIcalDate(trimmed);
      if (parsed) currentStart = parsed;
    } else if (trimmed.startsWith('DTEND')) {
      const parsed = parseIcalDate(trimmed);
      if (parsed) currentEnd = parsed;
    } else if (trimmed.startsWith('SUMMARY:')) {
      currentSummary = trimmed.substring(8).trim() || currentSummary;
    }
  }

  return {
    events,
    allBookedDates: Array.from(bookedSet).sort(),
  };
}

/**
 * Generates an iCalendar (.ics) string from a list of booked dates
 * so the owner can also import HMA Guesthouse's bookings into Booking.com or Airbnb!
 */
export function generateIcsFeed(bookedDates: string[]): string {
  const now = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  let ics = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//HMA Guesthouse//Booking Calendar 1.0//EN\r\nCALSCALE:GREGORIAN\r\nMETHOD:PUBLISH\r\n`;

  // Group contiguous dates into single reservations
  const sorted = Array.from(new Set(bookedDates)).sort();
  let currentRange: { start: string; end: string } | null = null;

  for (const date of sorted) {
    if (!currentRange) {
      currentRange = { start: date, end: date };
    } else {
      const nextExpected = addDays(currentRange.end, 1);
      if (date === nextExpected) {
        currentRange.end = date;
      } else {
        // Close range and push event
        const dtstart = currentRange.start.replace(/-/g, '');
        const dtend = addDays(currentRange.end, 1).replace(/-/g, '');
        ics += `BEGIN:VEVENT\r\nUID:${dtstart}-hma@hmaguesthouse.com\r\nDTSTAMP:${now}\r\nDTSTART;VALUE=DATE:${dtstart}\r\nDTEND;VALUE=DATE:${dtend}\r\nSUMMARY:Reserved - HMA Guesthouse\r\nSTATUS:CONFIRMED\r\nEND:VEVENT\r\n`;
        currentRange = { start: date, end: date };
      }
    }
  }

  if (currentRange) {
    const dtstart = currentRange.start.replace(/-/g, '');
    const dtend = addDays(currentRange.end, 1).replace(/-/g, '');
    ics += `BEGIN:VEVENT\r\nUID:${dtstart}-hma@hmaguesthouse.com\r\nDTSTAMP:${now}\r\nDTSTART;VALUE=DATE:${dtstart}\r\nDTEND;VALUE=DATE:${dtend}\r\nSUMMARY:Reserved - HMA Guesthouse\r\nSTATUS:CONFIRMED\r\nEND:VEVENT\r\n`;
  }

  ics += `END:VCALENDAR\r\n`;
  return ics;
}
