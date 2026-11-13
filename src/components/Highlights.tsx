import React from 'react';
import { BedDouble, Plane, Trophy, Trees } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export const Highlights: React.FC = () => {
  const { t } = useLanguage();

  const icons = [
    <BedDouble key="bed" className="w-6 h-6 text-[#1b4332]" />,
    <Plane key="plane" className="w-6 h-6 text-[#1b4332]" />,
    <Trophy key="trophy" className="w-6 h-6 text-[#1b4332]" />,
    <Trees key="trees" className="w-6 h-6 text-[#1b4332]" />,
  ];

  return (
    <section className="py-12 bg-[#f4f0e8]/50 border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {t.highlights.map((item, index) => (
            <div
              key={index}
              className="group relative bg-white p-6 rounded-2xl border border-stone-200/90 shadow-xs hover:shadow-md hover:border-emerald-800/30 transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-[#e8f1eb] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    {icons[index]}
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
