/**
 * Calendar and booking utility helpers for HMA Guesthouse
 */

export const BASE_RATE_MYR = 194;
export const HOST_PHONE = '+60 19-279 7339';
export const HOST_WHATSAPP_NUMBER = '60192797339';
export const DEFAULT_BOOKING_COM_ICAL_URL = 'https://admin.booking.com/hotel/hoteladmin/ical.html?t=a808dd41-cffc-43ec-9f0b-7ec382c86825';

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
 * Formats a date string into readable English (e.g., "Saturday, 14 Nov 2026")
 */
export function formatDisplayDate(dateKey: string): string {
  if (!dateKey) return '';
  const d = parseDateKey(dateKey);
  return d.toLocaleDateString('en-MY', {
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
}

/**
 * Generates the 35 or 42 grid cells for a given month/year (Monday-first)
 */
export function getMonthCalendarGrid(
  year: number,
  month: number, // 0-indexed (0 = Jan, 11 = Dec)
  bookedDates: string[] = [],
  todayKey?: string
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

  // Previous month trailing padding
  const prevMonthDays = new Date(year, month, 0).getDate();
  for (let i = startingDayOfWeek - 1; i >= 0; i--) {
    const dayNum = prevMonthDays - i;
    const date = new Date(year, month - 1, dayNum);
    const dateKey = formatDateKey(date);
    const past = isPastDate(dateKey, currentTodayKey);
    const booked = isDateBooked(dateKey, bookedSet);
    days.push({
      date,
      dateKey,
      dayNumber: dayNum,
      isCurrentMonth: false,
      isPast: past,
      isBooked: booked,
      isAvailable: !past && !booked,
      isToday: dateKey === currentTodayKey,
    });
  }

  // Current month days
  for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
    const date = new Date(year, month, dayNum);
    const dateKey = formatDateKey(date);
    const past = isPastDate(dateKey, currentTodayKey);
    const booked = isDateBooked(dateKey, bookedSet);
    days.push({
      date,
      dateKey,
      dayNumber: dayNum,
      isCurrentMonth: true,
      isPast: past,
      isBooked: booked,
      isAvailable: !past && !booked,
      isToday: dateKey === currentTodayKey,
    });
  }

  // Next month leading padding to complete the 7-day row
  const remainingCells = 7 - (days.length % 7);
  if (remainingCells < 7) {
    for (let dayNum = 1; dayNum <= remainingCells; dayNum++) {
      const date = new Date(year, month + 1, dayNum);
      const dateKey = formatDateKey(date);
      const past = isPastDate(dateKey, currentTodayKey);
      const booked = isDateBooked(dateKey, bookedSet);
      days.push({
        date,
        dateKey,
        dayNumber: dayNum,
        isCurrentMonth: false,
        isPast: past,
        isBooked: booked,
        isAvailable: !past && !booked,
        isToday: dateKey === currentTodayKey,
      });
    }
  }

  return days;
}

/**
 * Calculates number of nights between checkIn and checkOut, or defaults to 1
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
    // Default single night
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

/**
 * Adds days to a date string and returns formatted key
 */
export function addDays(dateKey: string, days: number): string {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + days);
  return formatDateKey(d);
}

/**
 * Builds the direct WhatsApp inquiry URL with pre-filled message
 */
export function buildWhatsAppBookingUrl(params: {
  checkInDate: string;
  checkOutDate?: string;
  nights?: number;
  guests?: number;
  guestName?: string;
  specialRequests?: string;
}): string {
  const { checkInDate, checkOutDate, nights = 1, guests = 4, guestName, specialRequests } = params;

  let message = `Hello HMA Guesthouse! 🌿\nI would like to inquire about booking my stay:\n\n`;
  message += `• Homestay: HMA Guesthouse (Sepang, near KLIA)\n`;
  message += `• Check-in Date: ${formatDisplayDate(checkInDate)} (from 2:00 PM)\n`;

  if (checkOutDate) {
    message += `• Check-out Date: ${formatDisplayDate(checkOutDate)} (by 12:00 PM)\n`;
  }
  message += `• Duration: ${nights} ${nights === 1 ? 'Night' : 'Nights'}\n`;
  message += `• Guests: ${guests} guests (Max 6)\n`;
  message += `• Estimated Rate: RM ${nights * BASE_RATE_MYR} (RM ${BASE_RATE_MYR}/night)\n`;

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
export function buildGeneralWhatsAppUrl(): string {
  const message = `Hello HMA Guesthouse! 🌿\nI would like to check room availability and rates for an upcoming stay near KLIA / Sepang Circuit.\nCould you please assist me? Thank you!`;
  return `https://wa.me/${HOST_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/**
 * Real booked dates synced from Booking.com iCal calendar
 * DTSTART 2026-11-12 (Tonight)
 * DTSTART 2026-11-26 to 2026-11-30 (Nov 26-29 stay nights, checkout Nov 30)
 */
export function generateDefaultBookedDates(): string[] {
  return [
    '2026-11-12',
    '2026-11-26',
    '2026-11-27',
    '2026-11-28',
    '2026-11-29',
  ];
}

