/**
 * Pure authorization and payload sanitization helpers for HMA Guesthouse host portal.
 * Kept framework-free so logic can be deterministically unit-tested via node:test.
 */

export const AUTHORIZED_HOST_EMAIL = 'hanismors18@gmail.com';
export const MAX_BOOKED_DATES = 1000;
export const MAX_SETTINGS_URL_LENGTH = 500;
export const MAX_COHOST_EMAIL_LENGTH = 120;
export const MAX_COHOST_LABEL_LENGTH = 60;
export const MAX_CUSTOM_RATES = 366;
export const MIN_RATE_MYR = 50;
export const MAX_RATE_MYR = 10000;
export const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Normalizes an email address to trimmed lowercase.
 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Checks whether an authenticated user email is the verified primary property host.
 * Requires emailVerified === true to guard against unverified email spoofing.
 */
export function isAuthorizedHostEmail(
  email?: string | null,
  emailVerified?: boolean | null
): boolean {
  if (emailVerified !== true) return false;
  if (typeof email !== 'string') return false;
  return normalizeEmail(email) === AUTHORIZED_HOST_EMAIL;
}

/**
 * Validates a Google email address for adding a co-host.
 */
export function isValidEmailAddress(email?: string | null): boolean {
  if (typeof email !== 'string') return false;
  const normalized = normalizeEmail(email);
  return (
    normalized.length >= 5 &&
    normalized.length <= MAX_COHOST_EMAIL_LENGTH &&
    EMAIL_REGEX.test(normalized)
  );
}

/**
 * Converts a normalized email into a Firestore-safe document ID matching ^[a-zA-Z0-9_-]+$.
 * Mirrors emailToDocKey() in firestore.rules exactly.
 */
export function emailToCohostDocId(email: string): string {
  return normalizeEmail(email)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 128);
}

/**
 * Validates and sanitizes co-host payload fields matching firestore.rules bounds.
 */
export function sanitizeCohostInput(
  email: string,
  label?: string | null
): { docId: string; email: string; label: string } | null {
  if (!isValidEmailAddress(email)) return null;
  const normalizedEmail = normalizeEmail(email);
  if (normalizedEmail === AUTHORIZED_HOST_EMAIL) return null;
  const safeLabel =
    typeof label === 'string' && label.trim().length > 0
      ? label.trim().slice(0, MAX_COHOST_LABEL_LENGTH)
      : 'Co-Host';
  return {
    docId: emailToCohostDocId(normalizedEmail),
    email: normalizedEmail,
    label: safeLabel,
  };
}

/**
 * Deduplicates, validates YYYY-MM-DD format, sorts, and caps bookedDates
 * to match Firestore security rule bounds (max 1000 entries).
 */
export function sanitizeBookedDatesPayload(dates: string[]): string[] {
  if (!Array.isArray(dates)) return [];
  const valid = new Set<string>();
  for (const item of dates) {
    if (typeof item === 'string') {
      const trimmed = item.trim();
      if (DATE_KEY_REGEX.test(trimmed)) {
        valid.add(trimmed);
      }
    }
  }
  return Array.from(valid).sort().slice(0, MAX_BOOKED_DATES);
}

/**
 * Trims and caps integration URLs to match Firestore security rule maxLength (500).
 */
export function sanitizeHostSettingsPayload(
  icalUrl?: string | null,
  sheetUrl?: string | null
): { icalUrl: string; sheetUrl: string } {
  const safeIcal = typeof icalUrl === 'string' ? icalUrl.trim().slice(0, MAX_SETTINGS_URL_LENGTH) : '';
  const safeSheet = typeof sheetUrl === 'string' ? sheetUrl.trim().slice(0, MAX_SETTINGS_URL_LENGTH) : '';
  return {
    icalUrl: safeIcal,
    sheetUrl: safeSheet,
  };
}

/**
 * Sanitizes weekdayRate, weekendRate, and customRates map to match firestore.rules bounds.
 */
export function sanitizePricingPayload(
  weekdayRate?: number | null,
  weekendRate?: number | null,
  customRates?: Record<string, number> | null
): { weekdayRate: number; weekendRate: number; customRates: Record<string, number> } {
  const clampRate = (val: unknown, fallback: number): number => {
    const num = typeof val === 'number' ? Math.round(val) : Number(val);
    if (!Number.isFinite(num)) return fallback;
    return Math.max(MIN_RATE_MYR, Math.min(MAX_RATE_MYR, Math.round(num)));
  };

  const cleanCustom: Record<string, number> = {};
  if (customRates && typeof customRates === 'object') {
    const keys = Object.keys(customRates)
      .filter((k) => DATE_KEY_REGEX.test(k))
      .sort()
      .slice(0, MAX_CUSTOM_RATES);
    for (const k of keys) {
      const r = Math.round(Number(customRates[k]));
      if (Number.isFinite(r) && r >= MIN_RATE_MYR && r <= MAX_RATE_MYR) {
        cleanCustom[k] = r;
      }
    }
  }

  return {
    weekdayRate: clampRate(weekdayRate, 200),
    weekendRate: clampRate(weekendRate, 220),
    customRates: cleanCustom,
  };
}

