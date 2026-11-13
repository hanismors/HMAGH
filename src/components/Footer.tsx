import React from 'react';
import { MapPin, Phone, MessageCircle, Calendar, Lock, ShieldCheck } from 'lucide-react';
import { HOST_PHONE, HOST_WHATSAPP_NUMBER, buildGeneralWhatsAppUrl, type PricingConfig } from '../utils/calendar';
import { useLanguage } from '../i18n/LanguageContext';

interface FooterProps {
  onCheckDatesClick: () => void;
  pricing: PricingConfig;
  isHostAuthenticated?: boolean;
  onHostAccessClick?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onCheckDatesClick,
  pricing,
  isHostAuthenticated = false,
  onHostAccessClick,
}) => {
  const { lang, t } = useLanguage();
  const whatsappUrl = buildGeneralWhatsAppUrl(lang);

  const dynamicRateSummary =
    lang === 'ms'
      ? `Terus dari RM ${pricing.weekdayRate} (Hari Biasa) · RM ${pricing.weekendRate} (Hujung Minggu)`
      : `Direct from RM ${pricing.weekdayRate} (Weekday) · RM ${pricing.weekendRate} (Weekend)`;

  return (
    <footer className="bg-[#1b4332] text-white pt-16 pb-12 border-t border-emerald-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          
          {/* Brand & Summary */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-2xl font-bold tracking-tight text-white">
              HMA Guesthouse
            </h3>
            <p className="text-emerald-100/80 text-sm leading-relaxed max-w-sm">
              {t.footer.summary}
            </p>
            
            <div className="pt-2 flex items-center gap-3">
              {/* Official Facebook Link */}
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors"
                aria-label={t.footer.fbPage}
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                <span>{t.footer.fbPage}</span>
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-xs font-semibold text-emerald-300 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-300">
              {t.footer.quickNav}
            </h4>
            <ul className="space-y-2 text-sm text-emerald-100/80">
              <li>
                <a href="#amenities" className="hover:text-white transition-colors">
                  {t.footer.navAmenities}
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onCheckDatesClick}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  {t.footer.navAvailability}
                </button>
              </li>
              <li>
                <a href="#location" className="hover:text-white transition-colors">
                  {t.footer.navLocation}
                </a>
              </li>
              <li>
                <span className="text-emerald-300/90 text-xs font-semibold">
                  {dynamicRateSummary}
                </span>
              </li>
            </ul>
          </div>

          {/* Contact Details & Address */}
          <div className="lg:col-span-4 space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-300">
              {t.footer.contactTitle}
            </h4>
            
            <div className="space-y-2.5 text-xs text-emerald-100/80">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                <span>
                  2417, Jalan 1, Kampung Baru Lanjut, 43900 Sepang, Selangor, Malaysia
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-300 shrink-0" />
                <a href={`tel:${HOST_WHATSAPP_NUMBER}`} className="hover:text-white font-medium">
                  {HOST_PHONE}
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-emerald-300 shrink-0" />
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white font-medium">
                  WhatsApp: {HOST_PHONE}
                </a>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onCheckDatesClick}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-[#1b4332] hover:bg-stone-100 rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-sm"
              >
                <Calendar className="w-4 h-4" />
                <span>{t.footer.checkDatesCta}</span>
              </button>
            </div>
          </div>

        </div>

        {/* Bottom Quiet Legal & Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-emerald-200/60 gap-4">
          <p>© {new Date().getFullYear()} HMA Guesthouse. {t.footer.copyright}</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <p>{t.footer.tagline}</p>
            {onHostAccessClick && (
              <button
                type="button"
                onClick={onHostAccessClick}
                className="inline-flex items-center gap-1 text-emerald-200/70 hover:text-white transition-colors cursor-pointer"
              >
                {isHostAuthenticated ? (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                    <span>{t.footer.hostPortal}</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3 h-3" />
                    <span>{t.footer.hostAccess}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

      </div>
    </footer>
  );
};
