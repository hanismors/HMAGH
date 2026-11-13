import React, { useState } from 'react';
import { 
  MapPin, 
  Navigation, 
  MessageCircle, 
  Phone, 
  Copy, 
  Check, 
  AlertCircle, 
  ExternalLink,
  Moon,
  Clock,
  Car
} from 'lucide-react';
import { HOST_PHONE, HOST_WHATSAPP_NUMBER } from '../utils/calendar';

export const LocationSection: React.FC = () => {
  const [addressCopied, setAddressCopied] = useState(false);
  const fullAddress = "2417, Jalan 1, Kampung Baru Lanjut, 43900 Sepang, Selangor, Malaysia";

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(fullAddress);
    setAddressCopied(true);
    setTimeout(() => setAddressCopied(false), 2500);
  };

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("2417, Jalan 1, Kampung Baru Lanjut, 43900 Sepang, Selangor, Malaysia")}`;
  const wazeUrl = `https://waze.com/ul?q=${encodeURIComponent("Kampung Baru Lanjut, Sepang")}`;

  return (
    <section id="location" className="py-16 sm:py-20 bg-[#fbf9f5] scroll-mt-20 border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-12">
          <p className="text-xs uppercase tracking-widest font-bold text-[#1b4332] mb-2">
            Location & Access
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1b4332] tracking-tight">
            Peaceful Village Sanctuary with Swift Airport Connections
          </h2>
          <p className="mt-3 text-stone-600 text-base leading-relaxed">
            Conveniently situated in Kampung Baru Lanjut, Sepang. Avoid heavy city traffic while staying just minutes away from KLIA Terminal 1 & 2 and the Sepang International Circuit.
          </p>
        </div>

        {/* Night Arrival Advisory Card (High priority alert banner) */}
        <div className="mb-8 p-5 sm:p-6 bg-gradient-to-r from-amber-50 to-[#faf5ee] border-2 border-amber-300/80 rounded-3xl shadow-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-900 flex items-center justify-center shrink-0 mt-0.5">
                <Moon className="w-5 h-5 text-amber-700" />
              </div>
              <div>
                <h3 className="text-base font-bold text-amber-950 flex items-center gap-2">
                  <span>Guest Arrival Advisory: Night Time Check-In</span>
                  <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded bg-amber-200/70 text-amber-900">
                    Important
                  </span>
                </h3>
                <p className="text-xs sm:text-sm text-amber-900/90 mt-1 leading-relaxed max-w-2xl">
                  If you are arriving at night or late after an international flight, please send us a quick message on WhatsApp (+60 19-279 7339) when leaving the airport so our host can switch on the garden lights and verify your contactless access key code.
                </p>
              </div>
            </div>

            <a
              href={`https://wa.me/${HOST_WHATSAPP_NUMBER}?text=${encodeURIComponent("Hello! I am on my way to HMA Guesthouse for check-in.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1b4332] hover:bg-[#143527] text-white rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer shadow-xs"
            >
              <MessageCircle className="w-4 h-4 text-emerald-300" />
              <span>WhatsApp Host on Arrival</span>
            </a>
          </div>
        </div>

        {/* 2-Column Grid: Address & Guide on Left, Map on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left Column: Address, Navigation Links & Travel Distances */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 border border-stone-200/90 shadow-xs flex flex-col justify-between">
            <div className="space-y-6">
              
              {/* Address Block */}
              <div>
                <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider block mb-1">
                  Homestay Full Address
                </span>
                <div className="p-4 rounded-2xl bg-[#fbf9f5] border border-stone-200">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-5 h-5 text-[#2d6a4f] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-stone-900 text-sm leading-snug">
                        2417, Jalan 1, Kampung Baru Lanjut
                      </p>
                      <p className="text-xs text-stone-600 mt-0.5">
                        43900 Sepang, Selangor, Malaysia
                      </p>
                    </div>
                  </div>
                  
                  <div className="mt-3 pt-3 border-t border-stone-200/70 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={handleCopyAddress}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1b4332] hover:text-[#143527] transition-colors cursor-pointer"
                    >
                      {addressCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{addressCopied ? 'Address Copied!' : 'Copy Address'}</span>
                    </button>
                    <span className="text-[11px] text-stone-400">Postcode: 43900</span>
                  </div>
                </div>
              </div>

              {/* Navigation Action Buttons (Google Maps & Waze) */}
              <div className="grid grid-cols-2 gap-3">
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 p-3 rounded-xl border border-stone-300 hover:border-[#1b4332] bg-[#fbf9f5] hover:bg-emerald-50/40 text-stone-800 text-xs font-bold transition-all"
                >
                  <Navigation className="w-4 h-4 text-[#2d6a4f]" />
                  <span>Google Maps</span>
                  <ExternalLink className="w-3 h-3 text-stone-400" />
                </a>

                <a
                  href={wazeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 p-3 rounded-xl border border-stone-300 hover:border-[#1b4332] bg-[#fbf9f5] hover:bg-emerald-50/40 text-stone-800 text-xs font-bold transition-all"
                >
                  <Car className="w-4 h-4 text-[#2d6a4f]" />
                  <span>Open in Waze</span>
                  <ExternalLink className="w-3 h-3 text-stone-400" />
                </a>
              </div>

              {/* Key Distances */}
              <div>
                <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider block mb-2">
                  Drive Distances from Homestay
                </span>
                <ul className="space-y-2 text-xs text-stone-700">
                  <li className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50">
                    <span className="font-medium">Sepang International Circuit</span>
                    <span className="font-bold text-[#1b4332]">~10 mins (8.5 km)</span>
                  </li>
                  <li className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50">
                    <span className="font-medium">KLIA Terminal 1 & 2</span>
                    <span className="font-bold text-[#1b4332]">~14 mins (12 km)</span>
                  </li>
                  <li className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50">
                    <span className="font-medium">Mitsui Outlet Park KLIA</span>
                    <span className="font-bold text-[#1b4332]">~12 mins (10 km)</span>
                  </li>
                  <li className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50">
                    <span className="font-medium">Kota Warisan / Salak Tinggi ERL</span>
                    <span className="font-bold text-[#1b4332]">~15 mins (13 km)</span>
                  </li>
                </ul>
              </div>

            </div>

            {/* Direct Phone / WhatsApp contact badge */}
            <div className="mt-6 pt-5 border-t border-stone-100 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#2d6a4f]" />
                <span className="font-bold text-stone-800">{HOST_PHONE}</span>
              </div>
              <a
                href={`tel:${HOST_WHATSAPP_NUMBER}`}
                className="text-[#1b4332] font-semibold hover:underline"
              >
                Call Host
              </a>
            </div>

          </div>

          {/* Right Column: Embedded Google Map Pin */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-2 border border-stone-200/90 shadow-xs overflow-hidden flex flex-col">
            <div className="relative w-full h-[400px] sm:h-[460px] lg:h-full min-h-[400px] rounded-2xl overflow-hidden bg-stone-100">
              {/* Responsive Google Maps Embed with pin on Kampung Baru Lanjut Sepang */}
              <iframe
                title="HMA Guesthouse Location Map Pin"
                src="https://maps.google.com/maps?q=Kampung+Baru+Lanjut+Sepang+Selangor+Malaysia&t=&z=14&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full"
              />

              {/* Pin Banner Overlay */}
              <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-xs px-3.5 py-2 rounded-xl shadow-md border border-stone-200/80 text-xs">
                <div className="font-extrabold text-[#1b4332] flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-700" />
                  <span>HMA Guesthouse</span>
                </div>
                <div className="text-[11px] text-stone-600">
                  Kampung Baru Lanjut, Sepang
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
