import test from 'node:test';
import assert from 'node:assert/strict';
import { generateDateRange, parseIcalDate, parseIcsContent, generateIcsFeed } from './ical';

test('generateDateRange generates date keys between start and end date (night-based)', () => {
  const dates = generateDateRange('2026-11-20', '2026-11-23', false);
  assert.deepEqual(dates, ['2026-11-20', '2026-11-21', '2026-11-22']);
});

test('generateDateRange generates inclusive date keys when requested', () => {
  const dates = generateDateRange('2026-11-20', '2026-11-22', true);
  assert.deepEqual(dates, ['2026-11-20', '2026-11-21', '2026-11-22']);
});

test('parseIcalDate parses various iCal date formats', () => {
  assert.equal(parseIcalDate('DTSTART;VALUE=DATE:20261120'), '2026-11-20');
  assert.equal(parseIcalDate('DTSTART:20261120T140000Z'), '2026-11-20');
  assert.equal(parseIcalDate('20261120'), '2026-11-20');
});

test('parseIcsContent parses real Booking.com formatted .ics calendar snippet', () => {
  const sampleIcs = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Booking.com//Sync 1.0//EN
CALSCALE:GREGORIAN
BEGIN:VEVENT
UID:booking12345@booking.com
DTSTART;VALUE=DATE:20261210
DTEND;VALUE=DATE:20261213
SUMMARY:CLOSED - Not available
END:VEVENT
BEGIN:VEVENT
UID:booking67890@booking.com
DTSTART:20261224T120000Z
DTEND:20261226T100000Z
SUMMARY:Booking.com reservation
END:VEVENT
END:VCALENDAR`;

  const parsed = parseIcsContent(sampleIcs);
  assert.equal(parsed.events.length, 2);
  // Event 1: Dec 10, 11, 12
  assert.ok(parsed.allBookedDates.includes('2026-12-10'));
  assert.ok(parsed.allBookedDates.includes('2026-12-11'));
  assert.ok(parsed.allBookedDates.includes('2026-12-12'));
  assert.equal(parsed.allBookedDates.includes('2026-12-13'), false); // checkout day is free

  // Event 2: Dec 24, 25
  assert.ok(parsed.allBookedDates.includes('2026-12-24'));
  assert.ok(parsed.allBookedDates.includes('2026-12-25'));
  assert.equal(parsed.allBookedDates.includes('2026-12-26'), false);
});

test('generateIcsFeed produces valid iCalendar format with events', () => {
  const feed = generateIcsFeed(['2026-11-15', '2026-11-16', '2026-11-20']);
  assert.ok(feed.includes('BEGIN:VCALENDAR'));
  assert.ok(feed.includes('BEGIN:VEVENT'));
  assert.ok(feed.includes('DTSTART;VALUE=DATE:20261115'));
  assert.ok(feed.includes('DTEND;VALUE=DATE:20261117'));
  assert.ok(feed.includes('END:VCALENDAR'));
});
