/**
 * Calendar, dynamic pricing, and booking utility helpers for HMA Guesthouse
 */

export const BASE_RATE_MYR = 200; // Standard direct weekday rate (Sun-Thu nights)
export const WEEKEND_RATE_MYR = 220; // Weekend rate (Fri-Sat nights)
export const HOST_PHONE = '+60 19-279 7339';
export const HOST_WHATSAPP_NUMBER = '60192797339';
export const DEFAULT_BOOKING_COM_ICAL_URL = 'https://admin.booking.com/hotel/hoteladmin/ical.html?t=a808dd41-cffc-43ec-9f0b-7ec382c86825';

export type RateType = 'custom' | 'weekend' | 'weekday';

export interface PricingConfig {
  weekdayRate: number;
  weekendRate: number;
  customRates: Record<string, number>;
}

export const DEFAULT_PRICING_CONFIG: PricingConfig = {
  weekdayRate: BASE_RATE_MYR,
  weekendRate: WEEKEND_RATE_MYR,
  customRates: {},
};

/**
 * Returns YYYY-MM-DD format for a given Date in local time
 */
export function formatDateKey(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses YYYY-MM-DD into a Date (at midnight local time)
 */
export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

/**
 * Formats a date string into readable English or Bahasa Melayu
 */
export function formatDisplayDate(dateKey: string, lang: 'en' | 'ms' = 'en'): string {
  if (!dateKey) return '';
  const d = parseDateKey(dateKey);
  return d.toLocaleDateString(lang === 'ms' ? 'ms-MY' : 'en-MY', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Checks if a date key is before today (at midnight)
 */
export function isPastDate(dateKey: string, todayKey?: string): boolean {
  const today = todayKey || formatDateKey(new Date());
  return dateKey < today;
}

/**
 * Checks whether a stay night falls on a weekend night (Friday or Saturday check-in)
 */
export function isWeekendNight(dateKey: string): boolean {
  const d = parseDateKey(dateKey);
  const day = d.getDay(); // 5 = Friday, 6 = Saturday
  return day === 5 || day === 6;
}

/**
 * Resolves the nightly rate and rate tier for a specific stay night.
 * Priority: Custom peak/event override (e.g. F1/MotoGP) > Weekend (Fri/Sat) > Weekday (Sun-Thu)
 */
export function getNightRate(
  dateKey: string,
  pricing: PricingConfig = DEFAULT_PRICING_CONFIG
): { rate: number; rateType: RateType } {
  const custom = pricing.customRates?.[dateKey];
  if (typeof custom === 'number' && Number.isFinite(custom) && custom > 0) {
    return { rate: Math.round(custom), rateType: 'custom' };
  }
  if (isWeekendNight(dateKey)) {
    return { rate: pricing.weekendRate, rateType: 'weekend' };
  }
  return { rate: pricing.weekdayRate, rateType: 'weekday' };
}

/**
 * Checks whether a given date key is in the booked dates set
 */
export function isDateBooked(dateKey: string, bookedDates: string[] | Set<string>): boolean {
  if (bookedDates instanceof Set) {
    return bookedDates.has(dateKey);
  }
  return bookedDates.includes(dateKey);
}

export interface CalendarDay {
  date: Date;
  dateKey: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isPast: boolean;
  isBooked: boolean;
  isAvailable: boolean;
  isToday: boolean;
  nightlyRate: number;
  rateType: RateType;
}

/**
 * Generates the 35 or 42 grid cells for a given month/year (Monday-first)
 */
export function getMonthCalendarGrid(
  year: number,
  month: number, // 0-indexed (0 = Jan, 11 = Dec)
  bookedDates: string[] = [],
  todayKey?: string,
  pricing: PricingConfig = DEFAULT_PRICING_CONFIG
): CalendarDay[] {
  const currentTodayKey = todayKey || formatDateKey(new Date());
  const bookedSet = new Set(bookedDates);

  const firstDayOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Day of week: 0 is Sunday, 1 is Monday ... 6 is Saturday.
  // We want Monday = 0, Sunday = 6
  let startingDayOfWeek = firstDayOfMonth.getDay() - 1;
  if (startingDayOfWeek === -1) startingDayOfWeek = 6;

  const days: CalendarDay[] = [];

  const pushDay = (date: Date, dayNum: number, isCurrentMonth: boolean) => {
    const dateKey = formatDateKey(date);
    const past = isPastDate(dateKey, currentTodayKey);
    const booked = isDateBooked(dateKey, bookedSet);
    const { rate, rateType } = getNightRate(dateKey, pricing);
    days.push({
      date,
      dateKey,
      dayNumber: dayNum,
      isCurrentMonth,
      isPast: past,
      isBooked: booked,
      isAvailable: !past && !booked,
      isToday: dateKey === currentTodayKey,
      nightlyRate: rate,
      rateType,
    });
  };

  // Previous month trailing padding
  const prevMonthDays = new Date(year, month, 0).getDate();
  for (let i = startingDayOfWeek - 1; i >= 0; i--) {
    const dayNum = prevMonthDays - i;
    pushDay(new Date(year, month - 1, dayNum), dayNum, false);
  }

  // Current month days
  for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
    pushDay(new Date(year, month, dayNum), dayNum, true);
  }

  // Next month leading padding to complete the 7-day row
  const remainingCells = 7 - (days.length % 7);
  if (remainingCells < 7) {
    for (let dayNum = 1; dayNum <= remainingCells; dayNum++) {
      pushDay(new Date(year, month + 1, dayNum), dayNum, false);
    }
  }

  return days;
}

/**
 * Adds days to a date string and returns formatted key
 */
export function addDays(dateKey: string, days: number): string {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + days);
  return formatDateKey(d);
}

/**
 * Calculates number of nights between checkIn and checkOut (simple flat fallback)
 */
export function calculateStay(
  checkInKey: string,
  checkOutKey?: string,
  ratePerNight: number = BASE_RATE_MYR
): { nights: number; totalRM: number } {
  if (!checkInKey) {
    return { nights: 0, totalRM: 0 };
  }

  if (!checkOutKey || checkOutKey <= checkInKey) {
    return { nights: 1, totalRM: ratePerNight };
  }

  const d1 = parseDateKey(checkInKey);
  const d2 = parseDateKey(checkOutKey);
  const diffMs = d2.getTime() - d1.getTime();
  const nights = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)));
  return {
    nights,
    totalRM: nights * ratePerNight,
  };
}

export interface NightBreakdown {
  dateKey: string;
  rate: number;
  rateType: RateType;
}

/**
 * Calculates total stay price night-by-night using weekday, weekend, and F1/event overrides
 */
export function calculateStayDetailed(
  checkInKey: string,
  nights: number,
  pricing: PricingConfig = DEFAULT_PRICING_CONFIG
): {
  nights: number;
  totalRM: number;
  breakdown: NightBreakdown[];
  hasCustomRate: boolean;
  hasWeekendRate: boolean;
} {
  if (!checkInKey || nights <= 0) {
    return {
      nights: 0,
      totalRM: 0,
      breakdown: [],
      hasCustomRate: false,
      hasWeekendRate: false,
    };
  }

  const safeNights = Math.max(1, Math.min(30, Math.round(nights)));
  const breakdown: NightBreakdown[] = [];
  let totalRM = 0;
  let hasCustomRate = false;
  let hasWeekendRate = false;

  for (let i = 0; i < safeNights; i++) {
    const dateKey = addDays(checkInKey, i);
    const { rate, rateType } = getNightRate(dateKey, pricing);
    totalRM += rate;
    if (rateType === 'custom') hasCustomRate = true;
    if (rateType === 'weekend') hasWeekendRate = true;
    breakdown.push({ dateKey, rate, rateType });
  }

  return {
    nights: safeNights,
    totalRM,
    breakdown,
    hasCustomRate,
    hasWeekendRate,
  };
}

/**
 * Builds the direct WhatsApp inquiry URL with pre-filled bilingual message
 */
export function buildWhatsAppBookingUrl(params: {
  checkInDate: string;
  checkOutDate?: string;
  nights?: number;
  guests?: number;
  guestName?: string;
  specialRequests?: string;
  totalRM?: number;
  pricing?: PricingConfig;
  lang?: 'en' | 'ms';
}): string {
  const {
    checkInDate,
    checkOutDate,
    nights = 1,
    guests = 4,
    guestName,
    specialRequests,
    totalRM,
    pricing = DEFAULT_PRICING_CONFIG,
    lang = 'en',
  } = params;

  const computedTotal =
    typeof totalRM === 'number'
      ? totalRM
      : calculateStayDetailed(checkInDate, nights, pricing).totalRM;

  if (lang === 'ms') {
    let message = `Assalamualaikum / Salam sejahtera HMA Guesthouse! 🌿\nSaya ingin bertanyakan kekosongan & tempahan penginapan:\n\n`;
    message += `• Homestay: HMA Guesthouse (Sepang, dekat KLIA)\n`;
    message += `• Tarikh Daftar Masuk: ${formatDisplayDate(checkInDate, 'ms')} (dari 2:00 PM)\n`;
    if (checkOutDate) {
      message += `• Tarikh Daftar Keluar: ${formatDisplayDate(checkOutDate, 'ms')} (sebelum 12:00 PM)\n`;
    }
    message += `• Tempoh: ${nights} Malam\n`;
    message += `• Tetamu: ${guests} orang dewasa (Selesa maks 6)\n`;
    message += `• Anggaran Kadar: RM ${computedTotal}\n`;

    if (guestName && guestName.trim()) {
      message += `• Nama: ${guestName.trim()}\n`;
    }
    if (specialRequests && specialRequests.trim()) {
      message += `• Nota / Waktu Ketibaan: ${specialRequests.trim()}\n`;
    }

    message += `\nBoleh sahkan jika tarikh ini masih kosong? Terima kasih!`;
    return `https://wa.me/${HOST_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  let message = `Hello HMA Guesthouse! 🌿\nI would like to inquire about booking my stay:\n\n`;
  message += `• Homestay: HMA Guesthouse (Sepang, near KLIA)\n`;
  message += `• Check-in Date: ${formatDisplayDate(checkInDate, 'en')} (from 2:00 PM)\n`;

  if (checkOutDate) {
    message += `• Check-out Date: ${formatDisplayDate(checkOutDate, 'en')} (by 12:00 PM)\n`;
  }
  message += `• Duration: ${nights} ${nights === 1 ? 'Night' : 'Nights'}\n`;
  message += `• Guests: ${guests} adults (Comfortably fits 6)\n`;
  message += `• Estimated Rate: RM ${computedTotal}\n`;

  if (guestName && guestName.trim()) {
    message += `• Inquirer Name: ${guestName.trim()}\n`;
  }

  if (specialRequests && specialRequests.trim()) {
    message += `• Note / Arrival: ${specialRequests.trim()}\n`;
  }

  message += `\nCould you please confirm if this date is available? Thank you!`;

  return `https://wa.me/${HOST_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/**
 * Quick WhatsApp link for general inquiries (Hero / Footer)
 */
export function buildGeneralWhatsAppUrl(lang: 'en' | 'ms' = 'en'): string {
  const message =
    lang === 'ms'
      ? `Salam sejahtera HMA Guesthouse! 🌿\nSaya ingin semak kekosongan & kadar harga homestay dekat KLIA / Litar Sepang.\nBoleh bantu saya? Terima kasih!`
      : `Hello HMA Guesthouse! 🌿\nI would like to check availability and rates for an upcoming stay near KLIA / Sepang Circuit.\nCould you please assist me? Thank you!`;
  return `https://wa.me/${HOST_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
