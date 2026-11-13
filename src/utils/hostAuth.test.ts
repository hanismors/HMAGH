import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isAuthorizedHostEmail,
  sanitizeBookedDatesPayload,
  sanitizeHostSettingsPayload,
  isValidEmailAddress,
  emailToCohostDocId,
  sanitizeCohostInput,
  MAX_BOOKED_DATES,
  MAX_SETTINGS_URL_LENGTH,
  MAX_COHOST_LABEL_LENGTH,
} from './hostAuth';

test('isAuthorizedHostEmail accepts only verified host email (case-insensitive)', () => {
  assert.equal(isAuthorizedHostEmail('hanismors18@gmail.com', true), true);
  assert.equal(isAuthorizedHostEmail('  HaniSMors18@Gmail.com ', true), true);
});

test('isAuthorizedHostEmail rejects unverified emails and non-host accounts', () => {
  assert.equal(isAuthorizedHostEmail('hanismors18@gmail.com', false), false);
  assert.equal(isAuthorizedHostEmail('hanismors18@gmail.com', undefined), false);
  assert.equal(isAuthorizedHostEmail('guest@gmail.com', true), false);
  assert.equal(isAuthorizedHostEmail('', true), false);
  assert.equal(isAuthorizedHostEmail(null, true), false);
});

test('emailToCohostDocId maps emails into valid Firestore doc IDs', () => {
  assert.equal(emailToCohostDocId('Partner.Name@Gmail.com'), 'partner_name_gmail_com');
  assert.match(emailToCohostDocId('sister+hma@yahoo.com'), /^[a-zA-Z0-9_-]+$/);
});

test('isValidEmailAddress and sanitizeCohostInput validate and normalize co-host entries', () => {
  assert.equal(isValidEmailAddress('partner@gmail.com'), true);
  assert.equal(isValidEmailAddress('not-an-email'), false);
  assert.equal(isValidEmailAddress('a@b'), false);

  // Rejects primary owner email from co-host table
  assert.equal(sanitizeCohostInput('hanismors18@gmail.com', 'Owner'), null);

  // Accepts valid co-host email and trims/caps label
  const longLabel = 'Family Manager '.repeat(10);
  const sanitized = sanitizeCohostInput('  Partner@Gmail.COM ', longLabel);
  assert.ok(sanitized);
  assert.equal(sanitized.email, 'partner@gmail.com');
  assert.equal(sanitized.docId, 'partner_gmail_com');
  assert.equal(sanitized.label.length, MAX_COHOST_LABEL_LENGTH);

  // Uses default label when empty
  const defaultLabeled = sanitizeCohostInput('staff@gmail.com', '');
  assert.equal(defaultLabeled?.label, 'Co-Host');
});

test('sanitizeBookedDatesPayload filters invalid entries, deduplicates, sorts, and caps length', () => {
  const dirty = ['2026-11-30', 'invalid-date', '2026-11-12', ' 2026-11-12 ', '2026/11/15', '2026-11-20'];
  assert.deepEqual(sanitizeBookedDatesPayload(dirty), [
    '2026-11-12',
    '2026-11-20',
    '2026-11-30',
  ]);

  const uniqueDates: string[] = [];
  for (let y = 2027; y <= 2031; y++) {
    for (let m = 1; m <= 12; m++) {
      for (let d = 1; d <= 25; d++) {
        uniqueDates.push(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
      }
    }
  }
  const capped = sanitizeBookedDatesPayload(uniqueDates);
  assert.equal(capped.length, MAX_BOOKED_DATES);
});

test('sanitizeHostSettingsPayload trims whitespace and enforces max length', () => {
  const longUrl = `https://example.com/${'a'.repeat(600)}`;
  const result = sanitizeHostSettingsPayload(`  ${longUrl}  `, '  https://docs.google.com/sheet  ');
  assert.equal(result.icalUrl.length, MAX_SETTINGS_URL_LENGTH);
  assert.equal(result.sheetUrl, 'https://docs.google.com/sheet');
});

test('sanitizePricingPayload clamps rates and filters custom peak dates', async () => {
  const { sanitizePricingPayload, MAX_CUSTOM_RATES } = await import('./hostAuth');
  const cleaned = sanitizePricingPayload(10, 999999, {
    '2026-11-20': 450,
    'invalid': 300,
    '2026-11-21': 5, // below min 50 -> dropped
  });
  assert.equal(cleaned.weekdayRate, 50);
  assert.equal(cleaned.weekendRate, 10000);
  assert.deepEqual(cleaned.customRates, { '2026-11-20': 450 });

  const many: Record<string, number> = {};
  for (let y = 2027; y <= 2028; y++) {
    for (let m = 1; m <= 12; m++) {
      for (let d = 1; d <= 20; d++) {
        many[`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`] = 350;
      }
    }
  }
  const capped = sanitizePricingPayload(200, 220, many);
  assert.equal(Object.keys(capped.customRates).length, MAX_CUSTOM_RATES);
});

