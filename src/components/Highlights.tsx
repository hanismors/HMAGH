import React from 'react';
import { BedDouble, Plane, Trophy, Trees } from 'lucide-react';

interface HighlightItem {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  badge?: string;
}

export const Highlights: React.FC = () => {
  const highlights: HighlightItem[] = [
    {
      icon: <BedDouble className="w-6 h-6 text-[#1b4332]" />,
      title: "2 Bedrooms (Fits 4–6 Guests)",
      subtitle: "Comfortable queen beds + living hall sofa bed for up to 6 family members or travel companions.",
      badge: "Spacious",
    },
    {
      icon: <Plane className="w-6 h-6 text-[#1b4332]" />,
      title: "~14 Mins to KLIA/KLIA2",
      subtitle: "Fast, stress-free transit to Terminal 1 and Terminal 2. Perfect for early flights or layovers.",
      badge: "Airport Proximity",
    },
    {
      icon: <Trophy className="w-6 h-6 text-[#1b4332]" />,
      title: "~10 Mins to Sepang Circuit",
      subtitle: "Effortless access for MotoGP, track days, concerts, and international motorsport events.",
      badge: "Event Ready",
    },
    {
      icon: <Trees className="w-6 h-6 text-[#1b4332]" />,
      title: "Free Private Parking & Garden",
      subtitle: "Dedicated driveway parking for multiple vehicles with a peaceful gated village green yard.",
      badge: "Secure & Serene",
    },
  ];

  return (
    <section className="py-12 bg-[#f4f0e8]/50 border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {highlights.map((item, index) => (
            <div
              key={index}
              className="group relative bg-white p-6 rounded-2xl border border-stone-200/90 shadow-xs hover:shadow-md hover:border-emerald-800/30 transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-[#e8f1eb] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    {item.icon}
                  </div>
                  {item.badge && (
                    <span className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wider">
                      {item.badge}
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-stone-900 mb-2 leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  {item.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
