import React from 'react';
import { Calendar, MessageCircle, MapPin, Plane, Trophy, Users, ShieldCheck } from 'lucide-react';
import { BASE_RATE_MYR, HOST_PHONE, buildGeneralWhatsAppUrl } from '../utils/calendar';

interface HeroProps {
  onCheckDatesClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onCheckDatesClick }) => {
  const whatsappUrl = buildGeneralWhatsAppUrl();

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#f5efe6]/70 via-[#fbf9f5] to-[#fbf9f5] pt-10 pb-16 lg:pt-16 lg:pb-24 border-b border-stone-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Value Proposition & CTAs */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            
            {/* Location & Trust Marker */}
            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-stone-600">
              <span className="flex items-center gap-1.5 text-[#1b4332]">
                <MapPin className="w-4 h-4 text-[#2d6a4f]" />
                <span>Kampung Baru Lanjut, Sepang</span>
              </span>
              <span aria-hidden="true" className="text-stone-300">·</span>
              <span className="text-stone-500">2-Bedroom Family Homestay</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1b4332] tracking-tight leading-[1.15]" style={{ textWrap: 'balance' }}>
              Peaceful Village Homestay Near KLIA & Sepang Circuit
            </h1>

            {/* Subheading / Description */}
            <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-2xl">
              Relax in a tranquil, fully equipped single-story home nestled in the friendly neighborhood of Kampung Baru Lanjut. Just a quick drive from airport terminals and international motorsports, offering complete comfort, lush garden breezes, and total privacy for your family.
            </p>

            {/* Proximity / Drive Time Highlights */}
            <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 pt-1 max-w-lg">
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-stone-200 shadow-xs">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#1b4332] flex items-center justify-center shrink-0">
                  <Plane className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs text-stone-500 font-medium">KLIA / KLIA2</div>
                  <div className="text-sm font-bold text-stone-800">~14 Mins Drive</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-stone-200 shadow-xs">
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-800 flex items-center justify-center shrink-0">
                  <Trophy className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs text-stone-500 font-medium">Sepang Circuit</div>
                  <div className="text-sm font-bold text-stone-800">~10 Mins Drive</div>
                </div>
              </div>
            </div>

            {/* Starting Rate & Primary CTAs */}
            <div className="pt-2 space-y-4">
              {/* Rate Callout */}
              <div className="flex items-baseline gap-2">
                <span className="text-xs uppercase tracking-wider font-semibold text-stone-500">Rates from</span>
                <span className="text-3xl sm:text-4xl font-extrabold text-[#1b4332] tabular-nums">
                  RM {BASE_RATE_MYR}
                </span>
                <span className="text-stone-500 font-medium">/ night</span>
                <span className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md font-medium border border-emerald-200/60 ml-2">
                  Entire Homestay
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onCheckDatesClick}
                  className="flex items-center justify-center gap-2.5 px-6 py-3.5 text-base font-semibold text-white bg-[#1b4332] hover:bg-[#143527] rounded-xl shadow-md hover:shadow-lg transition-all duration-200 active:scale-[0.99] cursor-pointer"
                >
                  <Calendar className="w-5 h-5" />
                  <span>Check Available Dates</span>
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2.5 px-6 py-3.5 text-base font-semibold text-[#1b4332] bg-[#fdfbf7] hover:bg-emerald-50/60 border border-emerald-800/20 rounded-xl shadow-xs transition-all duration-200 cursor-pointer"
                >
                  <MessageCircle className="w-5 h-5 text-[#2d6a4f]" />
                  <span>Direct WhatsApp ({HOST_PHONE})</span>
                </a>
              </div>
            </div>

            {/* Reassurance metadata */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-stone-500 pt-2">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#2d6a4f]" />
                Self Check-In from 2:00 PM
              </span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#2d6a4f]" />
                Accommodates 4–6 Guests
              </span>
              <span aria-hidden="true">·</span>
              <span>No Hidden Booking Fees</span>
            </div>

          </div>

          {/* Right Column: Hero Visual Asset */}
          <div className="lg:col-span-5">
            <div className="relative group rounded-3xl overflow-hidden bg-stone-200 border-4 border-white shadow-xl">
              <img
                src="/src/assets/images/hma_guesthouse_exterior_1794455113341.jpg"
                alt="HMA Guesthouse exterior in Kampung Baru Lanjut Sepang with front porch and tropical garden"
                className="w-full h-[380px] sm:h-[460px] lg:h-[500px] object-cover transition-transform duration-500 group-hover:scale-102"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-stone-950/20 to-transparent" />
              
              {/* Overlay Caption on Image */}
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-emerald-300 uppercase tracking-wider">HMA Guesthouse</p>
                    <p className="text-lg font-bold text-white drop-shadow-sm">2417, Jalan 1, Kampung Baru Lanjut</p>
                    <p className="text-xs text-stone-200">Gated private parking & peaceful garden porch</p>
                  </div>
                  <div className="bg-white/95 text-stone-900 rounded-xl px-3 py-1.5 text-center shadow-md">
                    <span className="block text-[10px] uppercase font-bold text-stone-500">From</span>
                    <span className="text-base font-extrabold text-[#1b4332] tabular-nums">RM 194</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
