import React, { useState } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  Settings, 
  CheckCircle2, 
  Info,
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
  BASE_RATE_MYR 
} from '../utils/calendar';

interface AvailabilityCalendarProps {
  bookedDates: string[];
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
  onSelectDate,
  onOpenHostConfig,
  onOpenHostLogin,
  onHostSignOut,
  isHostAuthenticated,
  onRefreshBookingCom,
  isSyncingBookingCom = false,
}) => {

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

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysGrid = getMonthCalendarGrid(
    currentYear,
    currentMonth,
    bookedDates,
    formatDateKey(today)
  );

  const dayHeaders = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <section id="availability" className="py-16 sm:py-20 bg-[#f4f0e8]/40 border-b border-stone-200/80 scroll-mt-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs uppercase tracking-widest font-bold text-[#1b4332] mb-2">
            Live Reservation Status
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1b4332] tracking-tight">
            Check Availability & Reserve
          </h2>
          <p className="mt-2 text-stone-600 text-sm sm:text-base">
            Select any open date to calculate your stay and launch an instant WhatsApp inquiry directly with our host. Rates start from <span className="font-bold text-[#1b4332]">RM {BASE_RATE_MYR} / night</span>.
          </p>
        </div>

        {/* Main Calendar Card */}
        <div className="bg-white rounded-3xl border border-stone-200/90 shadow-sm p-6 sm:p-8">
          
          {/* Calendar Top Bar: Month & Navigation */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#1b4332] flex items-center justify-center shrink-0">
                <CalendarIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight">
                  {monthNames[currentMonth]} {currentYear}
                </h3>
                <p className="text-xs text-stone-500">
                  Select an available date below to inquire
                </p>
              </div>
            </div>

            {/* Booking.com Sync & Month Navigation buttons */}
            <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
              {onRefreshBookingCom && (
                <button
                  type="button"
                  onClick={onRefreshBookingCom}
                  disabled={isSyncingBookingCom}
                  title="Click to refresh live calendar from Booking.com"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-900 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-sky-700" />
                  <span className="hidden xs:inline">Booking.com:</span>
                  <span>{isSyncingBookingCom ? 'Syncing...' : 'Live Synced'}</span>
                  <RefreshCw className={`w-3 h-3 text-sky-700 ${isSyncingBookingCom ? 'animate-spin' : ''}`} />
                </button>
              )}

              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-2.5 rounded-xl border border-stone-200 hover:bg-stone-50 active:bg-stone-100 text-stone-700 transition-colors cursor-pointer"
                aria-label="Previous Month"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setCurrentYear(today.getFullYear());
                  setCurrentMonth(today.getMonth());
                }}
                className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-700 transition-colors cursor-pointer"
              >
                Today
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-2.5 rounded-xl border border-stone-200 hover:bg-stone-50 active:bg-stone-100 text-stone-700 transition-colors cursor-pointer"
                aria-label="Next Month"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Color Legend (Available - green, Booked - red/strikethrough, Past - gray) */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 sm:gap-6 py-4 text-xs font-medium text-stone-600 border-b border-stone-100">
            {/* Available */}
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-md bg-emerald-100 border border-emerald-500 flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
              </span>
              <span className="font-semibold text-emerald-800">Available (Click to Book)</span>
            </div>

            {/* Booked */}
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-md bg-rose-50 border border-rose-300 flex items-center justify-center">
                <span className="text-[10px] font-bold text-rose-600 line-through">12</span>
              </span>
              <span className="font-semibold text-rose-700">Booked (Reserved)</span>
            </div>

            {/* Past */}
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-md bg-stone-100 border border-stone-200 text-stone-400 flex items-center justify-center text-[10px]">
                -
              </span>
              <span className="text-stone-400">Past Date</span>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2 pt-6 pb-2 text-center text-xs font-bold text-stone-500 uppercase tracking-wider">
            {dayHeaders.map((dh, i) => (
              <div key={dh} className={`py-1 ${i >= 5 ? 'text-amber-700' : ''}`}>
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
                    className="h-16 sm:h-20 p-1.5 sm:p-2 rounded-xl bg-stone-50/70 border border-stone-100 text-stone-400 flex flex-col justify-between select-none opacity-60"
                  >
                    <span className="text-xs font-medium tabular-nums">{day.dayNumber}</span>
                    <span className="text-[10px] text-stone-400 hidden sm:block">Past</span>
                  </div>
                );
              }

              if (day.isBooked) {
                return (
                  <div
                    key={idx}
                    className="h-16 sm:h-20 p-1.5 sm:p-2 rounded-xl bg-rose-50/80 border border-rose-200/80 flex flex-col justify-between select-none"
                    title={`Booked on ${day.dateKey}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-rose-800 line-through tabular-nums">
                        {day.dayNumber}
                      </span>
                      {day.isToday && (
                        <span className="text-[9px] px-1 bg-rose-200 text-rose-900 rounded font-semibold">Today</span>
                      )}
                    </div>
                    <span className="text-[10px] font-semibold text-rose-600 truncate">
                      Booked
                    </span>
                  </div>
                );
              }

              // Available Date (Interactive Button)
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectDate(day.dateKey)}
                  className={`group h-16 sm:h-20 p-1.5 sm:p-2 rounded-xl border transition-all text-left flex flex-col justify-between cursor-pointer ${
                    day.isCurrentMonth
                      ? 'bg-emerald-50/40 border-emerald-300 hover:bg-emerald-100/60 hover:border-[#1b4332] hover:shadow-md hover:scale-[1.02]'
                      : 'bg-emerald-50/20 border-emerald-200/50 hover:bg-emerald-50 hover:border-emerald-400 opacity-80'
                  }`}
                  aria-label={`Available date: ${day.dateKey}. Click to book.`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs sm:text-sm font-extrabold text-[#1b4332] tabular-nums">
                      {day.dayNumber}
                    </span>
                    {day.isToday && (
                      <span className="text-[9px] px-1.5 py-0.2 bg-[#1b4332] text-white rounded font-bold">
                        Today
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-bold text-[#2d6a4f]">
                    <span className="hidden sm:inline">Open</span>
                    <span className="text-[9px] sm:text-[10px] text-stone-600 font-semibold tabular-nums">
                      RM {BASE_RATE_MYR}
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
              <span>
                Dates update in real-time. Instant WhatsApp confirmation with host directly.
              </span>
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
                  <span>Host: Update Booked Dates</span>
                </button>
                {onHostSignOut && (
                  <button
                    type="button"
                    onClick={onHostSignOut}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-stone-600 hover:text-stone-900 bg-stone-100 hover:bg-stone-200/80 transition-colors cursor-pointer"
                    title="Sign out of host mode"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenHostLogin}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-stone-500 hover:text-stone-800 bg-stone-100/80 hover:bg-stone-200/70 border border-stone-200/80 transition-colors cursor-pointer"
                aria-label="Host Login to manage booked dates"
              >
                <Lock className="w-3.5 h-3.5 text-stone-400" />
                <span>Host Login</span>
              </button>
            )}
          </div>

        </div>

      </div>
    </section>
  );
};
