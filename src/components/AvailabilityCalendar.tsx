import React, { useState } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  CalendarCheck,
  RefreshCw,
  Globe,
  Lock,
  ShieldCheck,
  LogOut
} from 'lucide-react';
import { 
  getMonthCalendarGrid, 
  formatDateKey, 
  type PricingConfig,
} from '../utils/calendar';
import { useLanguage } from '../i18n/LanguageContext';

interface AvailabilityCalendarProps {
  bookedDates: string[];
  pricing: PricingConfig;
  onSelectDate: (dateKey: string) => void;
  onOpenHostConfig: () => void;
  onOpenHostLogin: () => void;
  onHostSignOut?: () => void;
  isHostAuthenticated: boolean;
  onRefreshBookingCom?: () => void;
  isSyncingBookingCom?: boolean;
}

export const AvailabilityCalendar: React.FC<AvailabilityCalendarProps> = ({
  bookedDates,
  pricing,
  onSelectDate,
  onOpenHostConfig,
  onOpenHostLogin,
  onHostSignOut,
  isHostAuthenticated,
  onRefreshBookingCom,
  isSyncingBookingCom = false,
}) => {
  const { lang, t } = useLanguage();
  const today = new Date();
  const [currentYear, setCurrentYear] = useState<number>(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(today.getMonth());

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const daysGrid = getMonthCalendarGrid(
    currentYear,
    currentMonth,
    bookedDates,
    formatDateKey(today),
    pricing
  );

  return (
    <section id="availability" className="py-12 sm:py-20 bg-[#f4f0e8]/40 border-b border-stone-200/80 scroll-mt-20">
      <div className="max-w-5xl mx-auto px-2.5 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-10 px-2">
          <p className="text-xs uppercase tracking-widest font-bold text-[#1b4332] mb-2">
            {t.calendar.eyebrow}
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1b4332] tracking-tight">
            {t.calendar.heading}
          </h2>
          <p className="mt-2 text-stone-600 text-sm sm:text-base leading-relaxed">
            {t.calendar.subheadingPrefix}{' '}
            <span className="inline-block font-bold text-[#1b4332] whitespace-nowrap">
              {t.calendar.weekdayTag}: RM {pricing.weekdayRate}
            </span>{' '}
            <span className="hidden sm:inline">·</span>{' '}
            <span className="inline-block font-bold text-amber-800 whitespace-nowrap">
              {t.calendar.weekendTag}: RM {pricing.weekendRate}
            </span>
          </p>
        </div>

        {/* Main Calendar Card */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-stone-200/90 shadow-sm p-3.5 sm:p-8">
          
          {/* Calendar Top Bar: Month & Navigation */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4 pb-4 sm:pb-6 border-b border-stone-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-50 text-[#1b4332] flex items-center justify-center shrink-0">
                <CalendarIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <h3 className="text-lg sm:text-2xl font-extrabold text-stone-900 tracking-tight">
                  {t.calendar.months[currentMonth]} {currentYear}
                </h3>
                <p className="text-xs text-stone-500">
                  {t.calendar.subtext}
                </p>
              </div>
            </div>

            {/* Booking.com Sync & Month Navigation buttons */}
            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
              {onRefreshBookingCom && (
                <button
                  type="button"
                  onClick={onRefreshBookingCom}
                  disabled={isSyncingBookingCom}
                  title={lang === 'ms' ? 'Klik untuk muat semula kalendar langsung dari Booking.com' : 'Click to refresh live calendar from Booking.com'}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-900 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-sky-700" />
                  <span className="hidden xs:inline">{t.calendar.bookingComLabel}</span>
                  <span>{isSyncingBookingCom ? t.calendar.syncing : t.calendar.liveSynced}</span>
                  <RefreshCw className={`w-3 h-3 text-sky-700 ${isSyncingBookingCom ? 'animate-spin' : ''}`} />
                </button>
              )}

              <div className="flex items-center gap-1.5 ml-auto sm:ml-0">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="p-2 sm:p-2.5 rounded-xl border border-stone-200 hover:bg-stone-50 active:bg-stone-100 text-stone-700 transition-colors cursor-pointer"
                  aria-label={t.calendar.prevMonth}
                >
                  <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentYear(today.getFullYear());
                    setCurrentMonth(today.getMonth());
                  }}
                  className="px-3 py-2 text-xs font-semibold rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-700 transition-colors cursor-pointer"
                >
                  {t.calendar.today}
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="p-2 sm:p-2.5 rounded-xl border border-stone-200 hover:bg-stone-50 active:bg-stone-100 text-stone-700 transition-colors cursor-pointer"
                  aria-label={t.calendar.nextMonth}
                >
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Color Legend: 2x2 Grid on Mobile, Flex Row on Tablet/Desktop */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-start sm:items-center sm:justify-start gap-x-3 gap-y-2.5 sm:gap-6 py-3.5 sm:py-4 text-[11px] sm:text-xs font-medium text-stone-600 border-b border-stone-100 leading-tight">
            {/* Available */}
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-md bg-emerald-100 border border-emerald-500 flex items-center justify-center shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
              </span>
              <span className="font-semibold text-emerald-800">{t.calendar.legendAvailable}</span>
            </div>

            {/* Weekend / Event Rate */}
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-md bg-amber-50 border border-amber-400 flex items-center justify-center shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-600"></span>
              </span>
              <span className="font-semibold text-amber-800">{t.calendar.legendWeekend}</span>
            </div>

            {/* Booked */}
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-md bg-rose-50 border border-rose-300 flex items-center justify-center shrink-0">
                <span className="text-[9px] sm:text-[10px] font-bold text-rose-600 line-through">12</span>
              </span>
              <span className="font-semibold text-rose-700">{t.calendar.legendBooked}</span>
            </div>

            {/* Past */}
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-md bg-stone-100 border border-stone-200 text-stone-400 flex items-center justify-center text-[10px] shrink-0">
                -
              </span>
              <span className="text-stone-400">{t.calendar.legendPast}</span>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2 pt-4 sm:pt-6 pb-2 text-center text-[11px] sm:text-xs font-bold text-stone-500 uppercase tracking-wider">
            {t.calendar.weekdays.map((dh, i) => (
              <div key={dh} className={`py-1 ${i === 4 || i === 5 ? 'text-amber-700' : ''}`}>
                {dh}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {daysGrid.map((day, idx) => {
              if (day.isPast) {
                return (
                  <div
                    key={idx}
                    className="h-14 sm:h-20 p-1 sm:p-2 rounded-lg sm:rounded-xl bg-stone-50/70 border border-stone-100 text-stone-400 flex flex-col justify-between select-none opacity-60 overflow-hidden"
                  >
                    <span className="text-[11px] sm:text-xs font-medium tabular-nums leading-none">{day.dayNumber}</span>
                    <span className="text-[9px] sm:text-[10px] text-stone-400 hidden sm:block">{t.calendar.pastLabel}</span>
                  </div>
                );
              }

              if (day.isBooked) {
                return (
                  <div
                    key={idx}
                    className={`h-14 sm:h-20 p-1 sm:p-2 rounded-lg sm:rounded-xl bg-rose-50/80 border border-rose-200/80 flex flex-col justify-between select-none overflow-hidden ${
                      day.isToday ? 'ring-2 ring-rose-500/70' : ''
                    }`}
                    title={`${t.calendar.bookedLabel}: ${day.dateKey}`}
                  >
                    <div className="flex items-center justify-between gap-0.5">
                      <span className="text-[11px] sm:text-xs font-bold text-rose-800 line-through tabular-nums leading-none">
                        {day.dayNumber}
                      </span>
                      {day.isToday && (
                        <>
                          <span className="sm:hidden w-1.5 h-1.5 rounded-full bg-rose-600 shrink-0" aria-label={t.calendar.today} />
                          <span className="hidden sm:inline text-[9px] px-1 bg-rose-200 text-rose-900 rounded font-semibold">
                            {t.calendar.today}
                          </span>
                        </>
                      )}
                    </div>
                    <span className="text-[9px] sm:text-[10px] font-semibold text-rose-600 truncate leading-none">
                      {t.calendar.bookedLabel}
                    </span>
                  </div>
                );
              }

              const isCustomRate = day.rateType === 'custom';
              const isWeekendRate = day.rateType === 'weekend';

              // Available Date (Interactive Button)
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectDate(day.dateKey)}
                  className={`group h-14 sm:h-20 p-1 sm:p-2 rounded-lg sm:rounded-xl border transition-all text-left flex flex-col justify-between cursor-pointer overflow-hidden ${
                    day.isToday ? 'ring-2 ring-[#1b4332] ring-offset-1 sm:ring-0 sm:ring-offset-0' : ''
                  } ${
                    isCustomRate
                      ? day.isCurrentMonth
                        ? 'bg-amber-50/80 border-amber-400 hover:bg-amber-100/70 hover:border-amber-600 hover:shadow-md hover:scale-[1.02]'
                        : 'bg-amber-50/40 border-amber-200/70 hover:bg-amber-50 opacity-80'
                      : day.isCurrentMonth
                        ? 'bg-emerald-50/40 border-emerald-300 hover:bg-emerald-100/60 hover:border-[#1b4332] hover:shadow-md hover:scale-[1.02]'
                        : 'bg-emerald-50/20 border-emerald-200/50 hover:bg-emerald-50 hover:border-emerald-400 opacity-80'
                  }`}
                  aria-label={`Available date: ${day.dateKey} (RM ${day.nightlyRate}). Click to book.`}
                >
                  <div className="flex items-center justify-between gap-0.5 w-full">
                    <span className={`text-xs sm:text-sm font-extrabold tabular-nums leading-none ${isCustomRate ? 'text-amber-950' : 'text-[#1b4332]'}`}>
                      {day.dayNumber}
                    </span>
                    {day.isToday ? (
                      <>
                        <span className="sm:hidden w-1.5 h-1.5 rounded-full bg-[#1b4332] shrink-0" aria-label={t.calendar.today} />
                        <span className="hidden sm:inline text-[9px] px-1.5 py-0.2 bg-[#1b4332] text-white rounded font-bold">
                          {t.calendar.today}
                        </span>
                      </>
                    ) : isCustomRate ? (
                      <span className="hidden sm:inline text-[9px] px-1 bg-amber-200/80 text-amber-950 rounded font-bold uppercase">
                        {t.calendar.eventLabel}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-bold w-full">
                    <span className={`hidden sm:inline ${isCustomRate ? 'text-amber-800' : 'text-[#2d6a4f]'}`}>
                      {t.calendar.openLabel}
                    </span>
                    <span
                      className={`text-[9.5px] sm:text-[10px] font-bold tabular-nums tracking-tight sm:tracking-normal leading-none whitespace-nowrap ${
                        isCustomRate
                          ? 'text-amber-900'
                          : isWeekendRate
                            ? 'text-amber-800'
                            : 'text-stone-700 sm:text-stone-600'
                      }`}
                    >
                      RM{day.nightlyRate}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quick Help Strip & Host Config Button */}
          <div className="mt-8 pt-6 border-t border-stone-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
            <div className="flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{t.calendar.helpText}</span>
            </div>

            {/* Host Tools: Strictly Gated Behind Host Authentication */}
            {isHostAuthenticated ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenHostConfig}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-emerald-950 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{t.calendar.hostUpdateBtn}</span>
                </button>
                {onHostSignOut && (
                  <button
                    type="button"
                    onClick={onHostSignOut}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-stone-600 hover:text-stone-900 bg-stone-100 hover:bg-stone-200/80 transition-colors cursor-pointer"
                    title={t.calendar.signOutBtn}
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{t.calendar.signOutBtn}</span>
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenHostLogin}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-stone-500 hover:text-stone-800 bg-stone-100/80 hover:bg-stone-200/70 border border-stone-200/80 transition-colors cursor-pointer"
                aria-label={t.calendar.hostLoginBtn}
              >
                <Lock className="w-3.5 h-3.5 text-stone-400" />
                <span>{t.calendar.hostLoginBtn}</span>
              </button>
            )}
          </div>

        </div>

      </div>
    </section>
  );
};
