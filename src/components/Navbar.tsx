import React, { useState } from 'react';
import { Menu, X, MessageCircle, Calendar, Languages } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { buildGeneralWhatsAppUrl } from '../utils/calendar';

interface NavbarProps {
  onCheckDatesClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onCheckDatesClick }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const toggleLanguage = () => {
    setLang(lang === 'en' ? 'ms' : 'en');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#fbf9f5]/90 backdrop-blur-md border-b border-stone-200/80 transition-all duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a 
          href="#" 
          className="text-xl sm:text-2xl font-bold tracking-tight text-[#1b4332] whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
        >
          HMA Guesthouse
        </a>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-stone-700">
          <button
            type="button"
            onClick={() => scrollToSection('amenities')}
            className="hover:text-[#1b4332] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.amenities}
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('availability')}
            className="hover:text-[#1b4332] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.availability}
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('location')}
            className="hover:text-[#1b4332] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.location}
          </button>
        </nav>

        {/* Zone 3: Language Switcher + Primary CTA */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {/* Dual-Language Switcher Button (Visible on Desktop & Mobile) */}
          <button
            type="button"
            onClick={toggleLanguage}
            data-testid="language-toggle"
            aria-label={t.nav.langSwitchAria}
            className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-bold text-stone-700 shadow-2xs transition-colors cursor-pointer shrink-0"
          >
            <Languages className="w-3.5 h-3.5 text-[#1b4332]" />
            <span className={lang === 'en' ? 'text-[#1b4332] underline decoration-2 underline-offset-4' : 'text-stone-400'}>
              EN
            </span>
            <span className="text-stone-300">|</span>
            <span className={lang === 'ms' ? 'text-[#1b4332] underline decoration-2 underline-offset-4' : 'text-stone-400'}>
              BM
            </span>
          </button>

          <button
            type="button"
            onClick={onCheckDatesClick}
            className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1b4332] rounded-lg shadow-sm hover:bg-[#143527] active:scale-[0.99] transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
            <span>{t.nav.checkDates}</span>
          </button>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden inline-flex items-center justify-center p-2 rounded-lg text-stone-700 hover:text-stone-900 hover:bg-stone-100 transition-colors cursor-pointer"
            aria-label={t.nav.toggleMenu}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-stone-200 bg-[#fbf9f5] px-4 pt-3 pb-5 space-y-3 shadow-lg animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="flex flex-col space-y-2">
            <button
              type="button"
              onClick={() => scrollToSection('amenities')}
              className="text-left px-3 py-2.5 rounded-md text-base font-medium text-stone-700 hover:bg-stone-100 hover:text-[#1b4332] transition-colors"
            >
              {t.nav.amenities}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('availability')}
              className="text-left px-3 py-2.5 rounded-md text-base font-medium text-stone-700 hover:bg-stone-100 hover:text-[#1b4332] transition-colors"
            >
              {t.nav.availability}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('location')}
              className="text-left px-3 py-2.5 rounded-md text-base font-medium text-stone-700 hover:bg-stone-100 hover:text-[#1b4332] transition-colors"
            >
              {t.nav.location}
            </button>
          </div>
          <div className="pt-2 border-t border-stone-200 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onCheckDatesClick();
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-[#1b4332] rounded-lg shadow-sm hover:bg-[#143527] transition-colors"
            >
              <Calendar className="w-4 h-4" />
              <span>{t.nav.checkDates}</span>
            </button>
            <a
              href={buildGeneralWhatsAppUrl(lang)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#1b4332] bg-emerald-50 border border-emerald-200/80 rounded-lg hover:bg-emerald-100/70 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#2d6a4f]" />
              <span>{t.nav.whatsappHost}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
