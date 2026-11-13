import React, { useState } from 'react';
import { 
  Bed, 
  Sofa, 
  Wind, 
  Tv, 
  Wifi, 
  Laptop, 
  ChefHat, 
  Refrigerator, 
  Flame, 
  Coffee, 
  UtensilsCrossed, 
  WashingMachine, 
  Shirt, 
  CheckCircle2, 
  Clock, 
  KeyRound, 
  Ban, 
  PawPrint,
  Maximize2,
  X
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export const AmenitiesGrid: React.FC = () => {
  const [activePhoto, setActivePhoto] = useState<{ src: string; title: string; desc: string } | null>(null);
  const { lang, t } = useLanguage();

  const galleryImages = [
    "/src/assets/images/hma_guesthouse_living_room_1794455113517.jpg",
    "/src/assets/images/hma_guesthouse_bedroom_1794455114471.jpg",
    "/src/assets/images/hma_guesthouse_kitchen_1794455114573.jpg",
  ];

  const gallery = t.amenities.gallery.map((item, idx) => ({
    src: galleryImages[idx],
    title: item.title,
    desc: item.desc,
  }));

  const col1Icons = [
    <Bed key="bed" className="w-4 h-4 text-[#2d6a4f] shrink-0 mt-0.5" />,
    <Sofa key="sofa" className="w-4 h-4 text-[#2d6a4f] shrink-0 mt-0.5" />,
    <Wind key="wind" className="w-4 h-4 text-[#2d6a4f] shrink-0 mt-0.5" />,
    <Tv key="tv" className="w-4 h-4 text-[#2d6a4f] shrink-0 mt-0.5" />,
    <Wifi key="wifi" className="w-4 h-4 text-[#2d6a4f] shrink-0 mt-0.5" />,
    <Laptop key="laptop" className="w-4 h-4 text-[#2d6a4f] shrink-0 mt-0.5" />,
  ];

  const col2Icons = [
    <ChefHat key="chef" className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />,
    <Refrigerator key="fridge" className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />,
    <WashingMachine key="washer" className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />,
    <Flame key="oven" className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />,
    <Coffee key="kettle" className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />,
    <UtensilsCrossed key="dining" className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />,
    <Shirt key="iron" className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />,
  ];

  return (
    <section id="amenities" className="py-16 sm:py-20 bg-[#fbf9f5] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-12">
          <p className="text-xs uppercase tracking-widest font-bold text-[#1b4332] mb-2">
            {t.amenities.eyebrow}
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1b4332] tracking-tight">
            {t.amenities.heading}
          </h2>
          <p className="mt-3 text-stone-600 text-base leading-relaxed">
            {t.amenities.subheading}
          </p>
        </div>

        {/* Photo Gallery Showcase Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {gallery.map((photo, idx) => (
            <div
              key={idx}
              onClick={() => setActivePhoto(photo)}
              className="group relative rounded-2xl overflow-hidden bg-stone-200 border border-stone-200 shadow-sm hover:shadow-md cursor-pointer transition-all"
            >
              <div className="aspect-[4/3] w-full overflow-hidden">
                <img
                  src={photo.src}
                  alt={photo.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="p-4 bg-white">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-stone-900 text-sm group-hover:text-[#1b4332] transition-colors">
                    {photo.title}
                  </h3>
                  <Maximize2 className="w-4 h-4 text-stone-400 group-hover:text-[#1b4332] transition-colors shrink-0" />
                </div>
                <p className="text-xs text-stone-500 mt-1">
                  {photo.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* 3-Column Amenities & House Rules Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Column 1: Living Hall & Rooms */}
          <div className="bg-white rounded-2xl p-5 sm:p-7 border border-stone-200/90 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 pb-5 mb-5 border-b border-stone-100">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#1b4332] flex items-center justify-center shrink-0">
                  <Bed className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-stone-900">{t.amenities.col1Title}</h3>
                  <p className="text-xs text-stone-500">{t.amenities.col1Subtitle}</p>
                </div>
              </div>

              <ul className="space-y-3.5 text-sm text-stone-700">
                {t.amenities.col1Items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    {col1Icons[idx]}
                    <span>
                      <strong>{item.strong}</strong> {item.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-stone-100 text-xs text-stone-500 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{t.amenities.col1Footer}</span>
            </div>
          </div>

          {/* Column 2: Fully Furnished Kitchen & Laundry */}
          <div className="bg-white rounded-2xl p-5 sm:p-7 border border-stone-200/90 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 pb-5 mb-5 border-b border-stone-100">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-900 flex items-center justify-center shrink-0">
                  <ChefHat className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-stone-900">{t.amenities.col2Title}</h3>
                  <p className="text-xs text-stone-500">{t.amenities.col2Subtitle}</p>
                </div>
              </div>

              <ul className="space-y-3.5 text-sm text-stone-700">
                {t.amenities.col2Items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    {col2Icons[idx]}
                    <span>
                      <strong>{item.strong}</strong> {item.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-stone-100 text-xs text-stone-500 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0" />
              <span>{t.amenities.col2Footer}</span>
            </div>
          </div>

          {/* Column 3: Policies & House Rules */}
          <div className="bg-white rounded-2xl p-5 sm:p-7 border border-stone-200/90 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 pb-5 mb-5 border-b border-stone-100">
                <div className="w-10 h-10 rounded-xl bg-stone-100 text-stone-800 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-stone-900">{t.amenities.col3Title}</h3>
                  <p className="text-xs text-stone-500">{t.amenities.col3Subtitle}</p>
                </div>
              </div>

              <ul className="space-y-3.5 text-sm text-stone-700">
                <li className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-stone-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>{t.amenities.col3CheckInTitle}</strong> {t.amenities.col3CheckInValue}
                    <p className="text-xs text-stone-500">{t.amenities.col3CheckInNote}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-stone-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>{t.amenities.col3CheckOutTitle}</strong> {t.amenities.col3CheckOutValue}
                    <p className="text-xs text-stone-500">{t.amenities.col3CheckOutNote}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <KeyRound className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <strong>{t.amenities.col3SelfTitle}</strong>
                    <p className="text-xs text-stone-500">{t.amenities.col3SelfNote}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Ban className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>{t.amenities.col3SmokeTitle}</strong>
                    <p className="text-xs text-stone-500">{t.amenities.col3SmokeNote}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <PawPrint className="w-4 h-4 text-stone-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>{t.amenities.col3PetsTitle}</strong>
                    <p className="text-xs text-stone-500">{t.amenities.col3PetsNote}</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-stone-100 text-xs text-stone-500 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-stone-600 shrink-0" />
              <span>{t.amenities.col3Footer}</span>
            </div>
          </div>

        </div>

      </div>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div 
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActivePhoto(null)}
        >
          <div 
            className="relative max-w-4xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-150"
            onClick={e => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActivePhoto(null)}
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black transition-colors cursor-pointer"
              aria-label={lang === 'ms' ? 'Tutup pratonton foto' : 'Close photo preview'}
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={activePhoto.src}
              alt={activePhoto.title}
              className="w-full max-h-[75vh] object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="p-5 bg-white">
              <h4 className="text-lg font-bold text-stone-900">{activePhoto.title}</h4>
              <p className="text-sm text-stone-600 mt-1">{activePhoto.desc}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
