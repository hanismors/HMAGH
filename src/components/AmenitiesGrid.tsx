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

export const AmenitiesGrid: React.FC = () => {
  const [activePhoto, setActivePhoto] = useState<{ src: string; title: string; desc: string } | null>(null);

  const gallery = [
    {
      src: "/src/assets/images/hma_guesthouse_living_room_1794455113517.jpg",
      title: "Spacious Living Hall",
      desc: "Plush sofa bed, wall-mounted TV, split air-conditioner & garden views."
    },
    {
      src: "/src/assets/images/hma_guesthouse_bedroom_1794455114471.jpg",
      title: "Master Bedroom & Work Desk",
      desc: "Comfortable queen bed, crisp linens, serene garden light & dedicated workspace."
    },
    {
      src: "/src/assets/images/hma_guesthouse_kitchen_1794455114573.jpg",
      title: "Full Kitchen & Dining Area",
      desc: "Complete cooking appliances, dining table, refrigerator & modern kettle."
    }
  ];

  return (
    <section id="amenities" className="py-16 sm:py-20 bg-[#fbf9f5] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-12">
          <p className="text-xs uppercase tracking-widest font-bold text-[#1b4332] mb-2">
            Homestay Facilities
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1b4332] tracking-tight">
            Thoughtfully Equipped for Family Comfort & Extended Stays
          </h2>
          <p className="mt-3 text-stone-600 text-base leading-relaxed">
            Every room is designed with warmth and practical convenience, providing everything you need for airport stopovers, weekend race getaways, or relaxing family gatherings.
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
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-stone-900 text-sm group-hover:text-[#1b4332] transition-colors">
                    {photo.title}
                  </h3>
                  <Maximize2 className="w-4 h-4 text-stone-400 group-hover:text-[#1b4332] transition-colors" />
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
          
          {/* Column 1: Living & Rooms */}
          <div className="bg-white rounded-2xl p-7 border border-stone-200/90 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 pb-5 mb-5 border-b border-stone-100">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#1b4332] flex items-center justify-center">
                  <Bed className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-stone-900">Living & Rooms</h3>
                  <p className="text-xs text-stone-500">Rest, relax & stay productive</p>
                </div>
              </div>

              <ul className="space-y-3.5 text-sm text-stone-700">
                <li className="flex items-start gap-3">
                  <Bed className="w-4 h-4 text-[#2d6a4f] shrink-0 mt-0.5" />
                  <span><strong>2 Private Bedrooms</strong> (Comfortable beds for 4 adults)</span>
                </li>
                <li className="flex items-start gap-3">
                  <Sofa className="w-4 h-4 text-[#2d6a4f] shrink-0 mt-0.5" />
                  <span><strong>Living Hall with Sofa Bed</strong> (Fits +2 additional guests)</span>
                </li>
                <li className="flex items-start gap-3">
                  <Wind className="w-4 h-4 text-[#2d6a4f] shrink-0 mt-0.5" />
                  <span><strong>Air Conditioning</strong> in bedrooms & living hall</span>
                </li>
                <li className="flex items-start gap-3">
                  <Tv className="w-4 h-4 text-[#2d6a4f] shrink-0 mt-0.5" />
                  <span><strong>Flat-Screen TV</strong> with media channels</span>
                </li>
                <li className="flex items-start gap-3">
                  <Wifi className="w-4 h-4 text-[#2d6a4f] shrink-0 mt-0.5" />
                  <span><strong>High-Speed Free Wi-Fi</strong> throughout homestay</span>
                </li>
                <li className="flex items-start gap-3">
                  <Laptop className="w-4 h-4 text-[#2d6a4f] shrink-0 mt-0.5" />
                  <span><strong>Dedicated Work Desk</strong> with chair for remote tasks</span>
                </li>
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-stone-100 text-xs text-stone-500 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Linens, pillows & fresh towels prepared for every guest</span>
            </div>
          </div>

          {/* Column 2: Kitchen & Laundry */}
          <div className="bg-white rounded-2xl p-7 border border-stone-200/90 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 pb-5 mb-5 border-b border-stone-100">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-900 flex items-center justify-center">
                  <ChefHat className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-stone-900">Kitchen & Laundry</h3>
                  <p className="text-xs text-stone-500">Full self-catering convenience</p>
                </div>
              </div>

              <ul className="space-y-3.5 text-sm text-stone-700">
                <li className="flex items-start gap-3">
                  <ChefHat className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                  <span><strong>Full Kitchen</strong> with cooking utensils & cookware</span>
                </li>
                <li className="flex items-start gap-3">
                  <Refrigerator className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                  <span><strong>Large Refrigerator</strong> with freezer compartment</span>
                </li>
                <li className="flex items-start gap-3">
                  <Flame className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                  <span><strong>Oven / Microwave</strong> for fast warm meals</span>
                </li>
                <li className="flex items-start gap-3">
                  <Coffee className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                  <span><strong>Electric Kettle</strong> + complimentary coffee/tea cups</span>
                </li>
                <li className="flex items-start gap-3">
                  <UtensilsCrossed className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                  <span><strong>Dining Table</strong> with chairs for family meals</span>
                </li>
                <li className="flex items-start gap-3">
                  <WashingMachine className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                  <span><strong>Washing Machine</strong> for guest laundry</span>
                </li>
                <li className="flex items-start gap-3">
                  <Shirt className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                  <span><strong>Drying Rack & Iron</strong> with ironing board</span>
                </li>
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-stone-100 text-xs text-stone-500 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Great for airport layovers needing quick laundry wash</span>
            </div>
          </div>

          {/* Column 3: Policies & House Rules */}
          <div className="bg-white rounded-2xl p-7 border border-stone-200/90 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 pb-5 mb-5 border-b border-stone-100">
                <div className="w-10 h-10 rounded-xl bg-stone-100 text-stone-800 flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-stone-900">Policies & Rules</h3>
                  <p className="text-xs text-stone-500">Clear guidelines for a smooth stay</p>
                </div>
              </div>

              <ul className="space-y-3.5 text-sm text-stone-700">
                <li className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-stone-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Check-in:</strong> From 2:00 PM
                    <p className="text-xs text-stone-500">Flexible late night arrival supported</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-stone-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Check-out:</strong> By 12:00 PM (Noon)
                    <p className="text-xs text-stone-500">Late check-out upon prior host approval</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <KeyRound className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <strong>Contactless Self Check-in</strong>
                    <p className="text-xs text-stone-500">Key lockbox / code provided before arrival</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Ban className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Strictly Smoke-Free Indoors</strong>
                    <p className="text-xs text-stone-500">Designated outdoor garden smoking area only</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <PawPrint className="w-4 h-4 text-stone-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>No Pets Allowed</strong>
                    <p className="text-xs text-stone-500">To maintain allergy-safe clean rooms for all guests</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-stone-100 text-xs text-stone-500 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-stone-600 shrink-0" />
              <span>Quiet hours observed after 11:00 PM for village peace</span>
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
              onClick={() => setActivePhoto(null)}
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black transition-colors cursor-pointer"
              aria-label="Close photo preview"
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
