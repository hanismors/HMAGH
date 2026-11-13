import React, { useState } from 'react';
import { X, Calendar, MessageCircle, Users, Check, Clock, ShieldCheck, Copy } from 'lucide-react';
import { 
  HOST_PHONE, 
  formatDisplayDate, 
  addDays, 
  calculateStayDetailed, 
  buildWhatsAppBookingUrl,
  type PricingConfig,
} from '../utils/calendar';
import { useLanguage } from '../i18n/LanguageContext';

interface BookingModalProps {
  checkInDate: string;
  pricing: PricingConfig;
  onClose: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({ checkInDate, pricing, onClose }) => {
  const { lang, t } = useLanguage();
  const [nights, setNights] = useState<number>(1);
  const [guests, setGuests] = useState<number>(4);
  const [guestName, setGuestName] = useState<string>('');
  const [specialNote, setSpecialNote] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const checkOutDate = addDays(checkInDate, nights);
  const { totalRM, breakdown, hasCustomRate, hasWeekendRate } = calculateStayDetailed(
    checkInDate,
    nights,
    pricing
  );

  const whatsappUrl = buildWhatsAppBookingUrl({
    checkInDate,
    checkOutDate,
    nights,
    guests,
    guestName,
    specialRequests: specialNote,
    totalRM,
    pricing,
    lang,
  });

  const handleCopyMessage = () => {
    const urlObj = new URL(whatsappUrl);
    const text = urlObj.searchParams.get('text') || '';
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const getRateTag = (rateType: 'custom' | 'weekend' | 'weekday') => {
    if (rateType === 'custom') return t.booking.peakRateTag;
    if (rateType === 'weekend') return t.booking.weekendRateTag;
    return t.booking.weekdayRateTag;
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className="relative max-w-lg w-full bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden my-4 sm:my-8 animate-in zoom-in-95 duration-150"
        onClick={e => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="bg-[#1b4332] text-white px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-emerald-300 uppercase tracking-wider block">
              {t.booking.eyebrow}
            </span>
            <h3 className="text-xl font-bold">
              {t.booking.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close booking modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5 max-h-[82vh] overflow-y-auto">
          
          {/* Selected Date & Nights summary */}
          <div className="bg-[#fbf9f5] rounded-2xl p-3.5 sm:p-4 border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div>
              <div className="text-xs text-stone-500 font-medium">{t.booking.checkIn}</div>
              <div className="text-base font-bold text-[#1b4332] flex items-center gap-1.5 mt-0.5">
                <Calendar className="w-4 h-4 text-[#2d6a4f]" />
                <span>{formatDisplayDate(checkInDate, lang)}</span>
              </div>
              <div className="text-xs text-stone-500 mt-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-stone-400" />
                <span>{t.booking.fromTime}</span>
              </div>
            </div>

            <div className="sm:text-right border-t sm:border-t-0 sm:border-l border-stone-200 pt-3 sm:pt-0 sm:pl-4">
              <div className="text-xs text-stone-500 font-medium">{t.booking.checkOut}</div>
              <div className="text-base font-bold text-stone-800 flex items-center sm:justify-end gap-1.5 mt-0.5">
                <span>{formatDisplayDate(checkOutDate, lang)}</span>
              </div>
              <div className="text-xs text-stone-500 mt-1">
                {t.booking.byTime}
              </div>
            </div>
          </div>

          {/* Stay Configuration Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            {/* Number of Nights */}
            <div>
              <label htmlFor="nights-input" className="block text-xs font-semibold text-stone-700 mb-1.5">
                {t.booking.nightsLabel}
              </label>
              <div className="flex items-center border border-stone-300 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-[#1b4332]">
                <button
                  type="button"
                  onClick={() => setNights(Math.max(1, nights - 1))}
                  className="px-3 py-2 text-stone-600 hover:bg-stone-100 font-bold transition-colors cursor-pointer"
                  aria-label="Decrease nights"
                >
                  -
                </button>
                <input
                  id="nights-input"
                  type="number"
                  min="1"
                  max="30"
                  value={nights}
                  onChange={e => setNights(Math.max(1, Math.min(30, parseInt(e.target.value) || 1)))}
                  className="w-full text-center py-2 font-bold text-stone-800 text-sm focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setNights(Math.min(30, nights + 1))}
                  className="px-3 py-2 text-stone-600 hover:bg-stone-100 font-bold transition-colors cursor-pointer"
                  aria-label="Increase nights"
                >
                  +
                </button>
              </div>
            </div>

            {/* Guest Count */}
            <div>
              <label htmlFor="guests-select" className="block text-xs font-semibold text-stone-700 mb-1.5">
                {t.booking.guestsLabel}
              </label>
              <div className="relative">
                <select
                  id="guests-select"
                  value={guests}
                  onChange={e => setGuests(Number(e.target.value))}
                  className="w-full appearance-none py-2.5 pl-3 pr-9 bg-white border border-stone-300 rounded-xl text-sm font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1b4332]"
                >
                  {t.booking.guestOptions.map((label, idx) => (
                    <option key={idx} value={idx + 1}>
                      {label}
                    </option>
                  ))}
                </select>
                <Users className="w-4 h-4 text-stone-400 absolute right-3 top-3 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Guest Name & Night Arrival Note */}
          <div className="space-y-3">
            <div>
              <label htmlFor="guest-name" className="block text-xs font-semibold text-stone-700 mb-1">
                {t.booking.nameLabel} <span className="font-normal text-stone-400">{t.booking.optional}</span>
              </label>
              <input
                id="guest-name"
                type="text"
                placeholder={t.booking.namePlaceholder}
                value={guestName}
                onChange={e => setGuestName(e.target.value)}
                className="w-full px-3.5 py-2 border border-stone-300 rounded-xl text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1b4332]"
              />
            </div>

            <div>
              <label htmlFor="guest-note" className="block text-xs font-semibold text-stone-700 mb-1">
                {t.booking.noteLabel}
              </label>
              <input
                id="guest-note"
                type="text"
                placeholder={t.booking.notePlaceholder}
                value={specialNote}
                onChange={e => setSpecialNote(e.target.value)}
                className="w-full px-3.5 py-2 border border-stone-300 rounded-xl text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1b4332]"
              />
            </div>
          </div>

          {/* Total Cost Estimate Calculation + Night-by-Night Breakdown */}
          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-3.5 sm:p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-xs text-[#2d6a4f] font-bold block">
                  {t.booking.estimatedTotal} ({nights}{' '}
                  {nights === 1 ? t.booking.nightSummarySingular : t.booking.nightSummaryPlural})
                </span>
                <span className="text-xs text-stone-500">
                  {t.booking.directNoCommission}
                </span>
              </div>
              <div className="text-right shrink-0">
                <span className="text-2xl font-extrabold text-[#1b4332] tabular-nums whitespace-nowrap">
                  RM {totalRM}
                </span>
              </div>
            </div>

            {(breakdown.length > 1 || hasCustomRate || hasWeekendRate) && (
              <div className="pt-2.5 border-t border-emerald-200/70 space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  {t.booking.rateBreakdown}
                </div>
                <div className="max-h-28 overflow-y-auto space-y-1 pr-1">
                  {breakdown.map((night) => (
                    <div key={night.dateKey} className="flex items-center justify-between text-xs">
                      <span className="text-stone-700 flex items-center gap-1.5">
                        <span>{formatDisplayDate(night.dateKey, lang)}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                            night.rateType === 'custom'
                              ? 'bg-amber-200/80 text-amber-950'
                              : night.rateType === 'weekend'
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-white text-stone-600 border border-stone-200'
                          }`}
                        >
                          {getRateTag(night.rateType)}
                        </span>
                      </span>
                      <span className="font-bold text-[#1b4332] tabular-nums whitespace-nowrap shrink-0">
                        RM {night.rate}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* WhatsApp Direct Action */}
          <div className="pt-1 space-y-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2.5 px-5 py-3.5 text-base font-bold text-white bg-[#1b4332] hover:bg-[#143527] rounded-xl shadow-md transition-all active:scale-[0.99] cursor-pointer"
            >
              <MessageCircle className="w-5 h-5 text-emerald-300" />
              <span>{t.booking.sendWhatsapp}</span>
            </a>

            <div className="flex items-center justify-between text-xs text-stone-500 px-1">
              <button
                type="button"
                onClick={handleCopyMessage}
                className="hover:text-stone-800 flex items-center gap-1 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? t.booking.copiedText : t.booking.copyText}</span>
              </button>
              <span className="text-stone-400">Host: {HOST_PHONE}</span>
            </div>
          </div>

          {/* Night Arrival Advisory Reminder */}
          <div className="p-3 bg-amber-50/80 border border-amber-200/70 rounded-xl text-xs text-amber-900 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <strong>{t.booking.nightReminderTitle}</strong> {t.booking.nightReminderBody}
            </span>
          </div>

        </div>
      </div>
    </div>
  );
};
