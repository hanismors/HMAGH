import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatDateKey,
  parseDateKey,
  isPastDate,
  isDateBooked,
  calculateStay,
  buildWhatsAppBookingUrl,
  getMonthCalendarGrid,
  BASE_RATE_MYR,
  HOST_WHATSAPP_NUMBER
} from './calendar';

test('formatDateKey formats Date to YYYY-MM-DD correctly', () => {
  const d = new Date(2026, 10, 15); // Month is 0-indexed (10 = Nov)
  assert.equal(formatDateKey(d), '2026-11-15');
});

test('parseDateKey parses YYYY-MM-DD into a valid Date at midnight', () => {
  const d = parseDateKey('2026-11-20');
  assert.equal(d.getFullYear(), 2026);
  assert.equal(d.getMonth(), 10);
  assert.equal(d.getDate(), 20);
});

test('isPastDate detects past dates relative to reference date', () => {
  const today = '2026-11-12';
  assert.equal(isPastDate('2026-11-10', today), true);
  assert.equal(isPastDate('2026-11-12', today), false);
  assert.equal(isPastDate('2026-11-15', today), false);
});

test('isDateBooked checks if date is within booked list', () => {
  const booked = ['2026-11-14', '2026-11-15'];
  assert.equal(isDateBooked('2026-11-14', booked), true);
  assert.equal(isDateBooked('2026-11-16', booked), false);
});

test('calculateStay calculates nights and rate in MYR', () => {
  const stay1 = calculateStay('2026-11-15');
  assert.equal(stay1.nights, 1);
  assert.equal(stay1.totalRM, BASE_RATE_MYR);

  const stay2 = calculateStay('2026-11-15', '2026-11-18');
  assert.equal(stay2.nights, 3);
  assert.equal(stay2.totalRM, 3 * BASE_RATE_MYR);
});

test('buildWhatsAppBookingUrl formats phone and includes homestay details and date', () => {
  const url = buildWhatsAppBookingUrl({
    checkInDate: '2026-11-20',
    checkOutDate: '2026-11-22',
    nights: 2,
    guests: 4,
    guestName: 'Ahmad'
  });

  assert.ok(url.startsWith(`https://wa.me/${HOST_WHATSAPP_NUMBER}?text=`));
  const decoded = decodeURIComponent(url);
  assert.ok(decoded.includes('HMA Guesthouse'));
  assert.ok(decoded.includes('20 Nov 2026'));
  assert.ok(decoded.includes('22 Nov 2026'));
  assert.ok(decoded.includes('2 Nights'));
  assert.ok(decoded.includes('RM 388'));
  assert.ok(decoded.includes('Ahmad'));
});

test('getMonthCalendarGrid returns 7-column grid with available and booked flags', () => {
  const grid = getMonthCalendarGrid(2026, 10, ['2026-11-18'], '2026-11-12');
  assert.ok(grid.length % 7 === 0);
  assert.ok(grid.length >= 35);

  const bookedCell = grid.find(d => d.dateKey === '2026-11-18');
  assert.ok(bookedCell);
  assert.equal(bookedCell.isBooked, true);
  assert.equal(bookedCell.isAvailable, false);

  const pastCell = grid.find(d => d.dateKey === '2026-11-05');
  if (pastCell) {
    assert.equal(pastCell.isPast, true);
    assert.equal(pastCell.isAvailable, false);
  }
});
