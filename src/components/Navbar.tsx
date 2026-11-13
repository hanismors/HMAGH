import React, { useState } from 'react';
import { Menu, X, MessageCircle, Calendar } from 'lucide-react';

interface NavbarProps {
  onCheckDatesClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onCheckDatesClick }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#fbf9f5]/90 backdrop-blur-md border-b border-stone-200/80 transition-all duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark (Single text element wordmark, clean display) */}
        <a 
          href="#" 
          className="text-xl sm:text-2xl font-bold tracking-tight text-[#1b4332] whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
        >
          HMA Guesthouse
        </a>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-stone-700">
          <button
            onClick={() => scrollToSection('amenities')}
            className="hover:text-[#1b4332] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Amenities
          </button>
          <button
            onClick={() => scrollToSection('availability')}
            className="hover:text-[#1b4332] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Availability
          </button>
          <button
            onClick={() => scrollToSection('location')}
            className="hover:text-[#1b4332] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Location
          </button>
        </nav>

        {/* Zone 3: Primary CTA button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onCheckDatesClick}
            className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1b4332] rounded-lg shadow-sm hover:bg-[#143527] active:scale-[0.99] transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
            <span>Check Dates</span>
          </button>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden inline-flex items-center justify-center p-2 rounded-lg text-stone-700 hover:text-stone-900 hover:bg-stone-100 transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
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
              onClick={() => scrollToSection('amenities')}
              className="text-left px-3 py-2.5 rounded-md text-base font-medium text-stone-700 hover:bg-stone-100 hover:text-[#1b4332] transition-colors"
            >
              Amenities
            </button>
            <button
              onClick={() => scrollToSection('availability')}
              className="text-left px-3 py-2.5 rounded-md text-base font-medium text-stone-700 hover:bg-stone-100 hover:text-[#1b4332] transition-colors"
            >
              Availability
            </button>
            <button
              onClick={() => scrollToSection('location')}
              className="text-left px-3 py-2.5 rounded-md text-base font-medium text-stone-700 hover:bg-stone-100 hover:text-[#1b4332] transition-colors"
            >
              Location
            </button>
          </div>
          <div className="pt-2 border-t border-stone-200 flex flex-col gap-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onCheckDatesClick();
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-[#1b4332] rounded-lg shadow-sm hover:bg-[#143527] transition-colors"
            >
              <Calendar className="w-4 h-4" />
              <span>Check Dates</span>
            </button>
            <a
              href="https://wa.me/60192797339"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#1b4332] bg-emerald-50 border border-emerald-200/80 rounded-lg hover:bg-emerald-100/70 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#2d6a4f]" />
              <span>WhatsApp Host (+60 19-279 7339)</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
