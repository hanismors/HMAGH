import React, { useState } from 'react';
import { X, Calendar, MessageCircle, Users, Check, Clock, ShieldCheck, Copy } from 'lucide-react';
import { 
  BASE_RATE_MYR, 
  HOST_PHONE, 
  formatDisplayDate, 
  addDays, 
  calculateStay, 
  buildWhatsAppBookingUrl 
} from '../utils/calendar';

interface BookingModalProps {
  checkInDate: string;
  onClose: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({ checkInDate, onClose }) => {
  const [nights, setNights] = useState<number>(1);
  const [guests, setGuests] = useState<number>(4);
  const [guestName, setGuestName] = useState<string>('');
  const [specialNote, setSpecialNote] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const checkOutDate = addDays(checkInDate, nights);
  const { totalRM } = calculateStay(checkInDate, checkOutDate, BASE_RATE_MYR);

  const whatsappUrl = buildWhatsAppBookingUrl({
    checkInDate,
    checkOutDate,
    nights,
    guests,
    guestName,
    specialRequests: specialNote,
  });

  const handleCopyMessage = () => {
    // Extract message query param
    const urlObj = new URL(whatsappUrl);
    const text = urlObj.searchParams.get('text') || '';
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className="relative max-w-lg w-full bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden my-8 animate-in zoom-in-95 duration-150"
        onClick={e => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="bg-[#1b4332] text-white px-6 py-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-emerald-300 uppercase tracking-wider block">
              Inquire Availability
            </span>
            <h3 className="text-xl font-bold">
              Book Stay at HMA Guesthouse
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close booking modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          
          {/* Selected Date & Nights summary */}
          <div className="bg-[#fbf9f5] rounded-2xl p-4 border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs text-stone-500 font-medium">Check-In Date</div>
              <div className="text-base font-bold text-[#1b4332] flex items-center gap-1.5 mt-0.5">
                <Calendar className="w-4 h-4 text-[#2d6a4f]" />
                <span>{formatDisplayDate(checkInDate)}</span>
              </div>
              <div className="text-xs text-stone-500 mt-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-stone-400" />
                <span>From 2:00 PM</span>
              </div>
            </div>

            <div className="sm:text-right border-t sm:border-t-0 sm:border-l border-stone-200 pt-3 sm:pt-0 sm:pl-4">
              <div className="text-xs text-stone-500 font-medium">Check-Out Date</div>
              <div className="text-base font-bold text-stone-800 flex items-center sm:justify-end gap-1.5 mt-0.5">
                <span>{formatDisplayDate(checkOutDate)}</span>
              </div>
              <div className="text-xs text-stone-500 mt-1">
                By 12:00 PM (Noon)
              </div>
            </div>
          </div>

          {/* Stay Configuration Inputs */}
          <div className="grid grid-cols-2 gap-4">
            {/* Number of Nights */}
            <div>
              <label htmlFor="nights-input" className="block text-xs font-semibold text-stone-700 mb-1.5">
                Number of Nights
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
                  onChange={e => setNights(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full text-center py-2 font-bold text-stone-800 text-sm focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setNights(nights + 1)}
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
                Guests (Max 6)
              </label>
              <div className="relative">
                <select
                  id="guests-select"
                  value={guests}
                  onChange={e => setGuests(Number(e.target.value))}
                  className="w-full py-2.5 px-3 bg-white border border-stone-300 rounded-xl text-sm font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1b4332]"
                >
                  <option value={1}>1 Guest</option>
                  <option value={2}>2 Guests</option>
                  <option value={3}>3 Guests</option>
                  <option value={4}>4 Guests (2 Bedrooms)</option>
                  <option value={5}>5 Guests (+ Sofa Bed)</option>
                  <option value={6}>6 Guests (Max Capacity)</option>
                </select>
                <Users className="w-4 h-4 text-stone-400 absolute right-3 top-3 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Guest Name & Night Arrival Note */}
          <div className="space-y-3">
            <div>
              <label htmlFor="guest-name" className="block text-xs font-semibold text-stone-700 mb-1">
                Your Name <span className="font-normal text-stone-400">(Optional)</span>
              </label>
              <input
                id="guest-name"
                type="text"
                placeholder="e.g. Nurul / David"
                value={guestName}
                onChange={e => setGuestName(e.target.value)}
                className="w-full px-3.5 py-2 border border-stone-300 rounded-xl text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1b4332]"
              />
            </div>

            <div>
              <label htmlFor="guest-note" className="block text-xs font-semibold text-stone-700 mb-1">
                Arrival Time or Special Request
              </label>
              <input
                id="guest-note"
                type="text"
                placeholder="e.g. Arriving late night from KLIA (~11:30 PM)"
                value={specialNote}
                onChange={e => setSpecialNote(e.target.value)}
                className="w-full px-3.5 py-2 border border-stone-300 rounded-xl text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1b4332]"
              />
            </div>
          </div>

          {/* Total Cost Estimate Calculation */}
          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-[#2d6a4f] font-medium block">
                Estimated Rate (RM {BASE_RATE_MYR} x {nights} {nights === 1 ? 'night' : 'nights'})
              </span>
              <span className="text-xs text-stone-500">
                Direct host booking · No commission
              </span>
            </div>
            <div className="text-right">
              <span className="text-2xl font-extrabold text-[#1b4332] tabular-nums">
                RM {totalRM}
              </span>
            </div>
          </div>

          {/* WhatsApp Direct Action */}
          <div className="pt-2 space-y-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2.5 px-5 py-3.5 text-base font-bold text-white bg-[#1b4332] hover:bg-[#143527] rounded-xl shadow-md transition-all active:scale-[0.99] cursor-pointer"
            >
              <MessageCircle className="w-5 h-5 text-emerald-300" />
              <span>Send Booking Inquiry via WhatsApp</span>
            </a>

            <div className="flex items-center justify-between text-xs text-stone-500 px-1">
              <button
                type="button"
                onClick={handleCopyMessage}
                className="hover:text-stone-800 flex items-center gap-1 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Message copied to clipboard!' : 'Copy WhatsApp message text'}</span>
              </button>
              <span className="text-stone-400">Host: {HOST_PHONE}</span>
            </div>
          </div>

          {/* Night Arrival Advisory Reminder */}
          <div className="p-3 bg-amber-50/80 border border-amber-200/70 rounded-xl text-xs text-amber-900 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <strong>Night Arrival Reminder:</strong> If you are checking in late after a flight, please WhatsApp the host on approach so we can ensure the gate light is lit and contactless access is primed.
            </span>
          </div>

        </div>
      </div>
    </div>
  );
};
