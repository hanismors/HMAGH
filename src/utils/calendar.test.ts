import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatDateKey,
  parseDateKey,
  isPastDate,
  isDateBooked,
  isWeekendNight,
  getNightRate,
  calculateStay,
  calculateStayDetailed,
  buildWhatsAppBookingUrl,
  getMonthCalendarGrid,
  DEFAULT_PRICING_CONFIG,
} from './calendar';

test('formatDateKey formats Date to YYYY-MM-DD correctly', () => {
  const d = new Date(2026, 10, 15); // Nov 15, 2026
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

test('isWeekendNight and getNightRate differentiate weekday RM 200, weekend RM 220, and F1 custom rates', () => {
  // 2026-11-12 is Thursday (weekday), 2026-11-13 is Friday (weekend), 2026-11-14 is Saturday (weekend), 2026-11-15 is Sunday (weekday)
  assert.equal(isWeekendNight('2026-11-12'), false);
  assert.equal(isWeekendNight('2026-11-13'), true);
  assert.equal(isWeekendNight('2026-11-14'), true);
  assert.equal(isWeekendNight('2026-11-15'), false);

  const pricing = {
    weekdayRate: 200,
    weekendRate: 220,
    customRates: { '2026-11-14': 450 },
  };
  assert.deepEqual(getNightRate('2026-11-12', pricing), { rate: 200, rateType: 'weekday' });
  assert.deepEqual(getNightRate('2026-11-13', pricing), { rate: 220, rateType: 'weekend' });
  assert.deepEqual(getNightRate('2026-11-14', pricing), { rate: 450, rateType: 'custom' });
});

test('calculateStay and calculateStayDetailed compute mixed weekday/weekend/peak totals', () => {
  const stay1 = calculateStay('2026-11-15');
  assert.equal(stay1.nights, 1);
  assert.equal(stay1.totalRM, 200);

  // Thu (200) + Fri (220) + Sat (220) = 640
  const mixedStay = calculateStayDetailed('2026-11-12', 3, DEFAULT_PRICING_CONFIG);
  assert.equal(mixedStay.nights, 3);
  assert.equal(mixedStay.totalRM, 640);
  assert.equal(mixedStay.hasWeekendRate, true);
  assert.equal(mixedStay.hasCustomRate, false);

  // With F1 peak override on Friday
  const peakPricing = {
    weekdayRate: 200,
    weekendRate: 220,
    customRates: { '2026-11-13': 450 },
  };
  const peakStay = calculateStayDetailed('2026-11-12', 2, peakPricing);
  assert.equal(peakStay.totalRM, 650);
  assert.equal(peakStay.hasCustomRate, true);
});

test('buildWhatsAppBookingUrl formats phone and supports both English and Malay messages', () => {
  const enUrl = buildWhatsAppBookingUrl({
    checkInDate: '2026-11-20',
    checkOutDate: '2026-11-22',
    nights: 2,
    guests: 6,
    guestName: 'Ali',
    lang: 'en',
  });
  assert.ok(enUrl.startsWith('https://wa.me/60192797339?text='));
  assert.ok(decodeURIComponent(enUrl).includes('Ali'));
  assert.ok(decodeURIComponent(enUrl).includes('RM 440')); // Fri + Sat = 220 + 220

  const msUrl = buildWhatsAppBookingUrl({
    checkInDate: '2026-11-19',
    checkOutDate: '2026-11-20',
    nights: 1,
    guests: 6,
    lang: 'ms',
  });
  assert.ok(decodeURIComponent(msUrl).includes('Tarikh Daftar Masuk'));
  assert.ok(decodeURIComponent(msUrl).includes('RM 200'));
});

test('getMonthCalendarGrid returns 7-column grid with rates, available, and booked flags', () => {
  const grid = getMonthCalendarGrid(2026, 10, ['2026-11-18'], '2026-11-12', DEFAULT_PRICING_CONFIG);
  assert.equal(grid.length % 7, 0);

  const bookedCell = grid.find((d) => d.dateKey === '2026-11-18');
  assert.ok(bookedCell);
  assert.equal(bookedCell.isBooked, true);
  assert.equal(bookedCell.isAvailable, false);

  const weekendCell = grid.find((d) => d.dateKey === '2026-11-13');
  assert.ok(weekendCell);
  assert.equal(weekendCell.nightlyRate, 220);
  assert.equal(weekendCell.rateType, 'weekend');

  const pastCell = grid.find((d) => d.dateKey === '2026-11-05');
  assert.ok(pastCell);
  assert.equal(pastCell.isPast, true);
  assert.equal(pastCell.isAvailable, false);
});
