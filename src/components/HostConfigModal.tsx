import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Calendar, 
  CalendarRange, 
  RefreshCw, 
  FileSpreadsheet, 
  Check, 
  AlertCircle, 
  Plus, 
  Trash2, 
  Download, 
  Upload, 
  Globe,
  Sparkles,
  Info,
  ShieldCheck,
  LogOut,
  Users,
  UserPlus,
  Crown,
  Tag,
  Flame
} from 'lucide-react';
import {
  formatDateKey,
  addDays,
  formatDisplayDate,
  DEFAULT_BOOKING_COM_ICAL_URL,
  getNightRate,
  type PricingConfig,
} from '../utils/calendar';
import { generateDateRange, parseIcsContent, generateIcsFeed } from '../utils/ical';
import { AUTHORIZED_HOST_EMAIL, sanitizeCohostInput, sanitizePricingPayload } from '../utils/hostAuth';
import type { CohostRecord } from '../services/calendarStore';
import { useLanguage } from '../i18n/LanguageContext';

interface HostConfigModalProps {
  bookedDates: string[];
  pricing: PricingConfig;
  onUpdateBookedDates: (newDates: string[]) => void | Promise<void>;
  onUpdatePricing: (newPricing: PricingConfig) => void | Promise<void>;
  onClose: () => void;
  hostEmail?: string | null;
  isPrimaryHost?: boolean;
  cohosts?: CohostRecord[];
  onAddCohost?: (email: string, label: string) => Promise<void>;
  onRemoveCohost?: (cohostId: string) => Promise<void>;
  onSignOut?: () => void;
  initialIcalUrl?: string;
  initialSheetUrl?: string;
  onSaveSettings?: (icalUrl: string, sheetUrl: string) => void | Promise<void>;
  isSavingCloud?: boolean;
}

export const HostConfigModal: React.FC<HostConfigModalProps> = ({
  bookedDates,
  pricing,
  onUpdateBookedDates,
  onUpdatePricing,
  onClose,
  hostEmail,
  isPrimaryHost = false,
  cohosts = [],
  onAddCohost,
  onRemoveCohost,
  onSignOut,
  initialIcalUrl,
  initialSheetUrl,
  onSaveSettings,
  isSavingCloud = false,
}) => {
  const { lang } = useLanguage();
  const isMs = lang === 'ms';

  const [activeTab, setActiveTab] = useState<'range' | 'rates' | 'bookingCom' | 'manage' | 'sheet' | 'cohosts'>('range');
  
  // Date Range Picker State
  const todayKey = formatDateKey(new Date());
  const [rangeStart, setRangeStart] = useState<string>(todayKey);
  const [rangeEnd, setRangeEnd] = useState<string>(addDays(todayKey, 2));
  const [inclusiveEnd, setInclusiveEnd] = useState<boolean>(false);

  // Dynamic Pricing & Peak Event Rate State
  const [weekdayInput, setWeekdayInput] = useState<number>(pricing.weekdayRate);
  const [weekendInput, setWeekendInput] = useState<number>(pricing.weekendRate);
  const [eventStart, setEventStart] = useState<string>(todayKey);
  const [eventEnd, setEventEnd] = useState<string>(addDays(todayKey, 3));
  const [eventRateInput, setEventRateInput] = useState<number>(380);
  const [confirmClearRates, setConfirmClearRates] = useState<boolean>(false);

  // Booking.com / iCal Sync State
  const [bookingIcalUrl, setBookingIcalUrl] = useState<string>(() => {
    return initialIcalUrl || DEFAULT_BOOKING_COM_ICAL_URL;
  });
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Bulk Text & Google Sheet state
  const [rawText, setRawText] = useState<string>(bookedDates.join('\n'));
  const [sheetUrl, setSheetUrl] = useState<string>(initialSheetUrl || '');
  const [sheetLoading, setSheetLoading] = useState<boolean>(false);
  const [confirmClearAll, setConfirmClearAll] = useState<boolean>(false);

  // Co-Host Access State
  const [newCohostEmail, setNewCohostEmail] = useState<string>('');
  const [newCohostLabel, setNewCohostLabel] = useState<string>('');
  const [cohostSubmitting, setCohostSubmitting] = useState<boolean>(false);
  const [removingCohostId, setRemovingCohostId] = useState<string | null>(null);
  
  // Toast notifications
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setRawText(bookedDates.join('\n'));
  }, [bookedDates]);

  useEffect(() => {
    setWeekdayInput(pricing.weekdayRate);
    setWeekendInput(pricing.weekendRate);
  }, [pricing]);

  useEffect(() => {
    if (initialIcalUrl) setBookingIcalUrl(initialIcalUrl);
  }, [initialIcalUrl]);

  useEffect(() => {
    if (initialSheetUrl) setSheetUrl(initialSheetUrl);
  }, [initialSheetUrl]);

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotification({ type, text });
    setTimeout(() => setNotification(null), 4000);
  };

  // Preview dates that will be affected by the range picker
  const previewRangeDates = generateDateRange(rangeStart, rangeEnd, inclusiveEnd);
  const previewRangeTotal = previewRangeDates.reduce(
    (sum, d) => sum + getNightRate(d, pricing).rate,
    0
  );

  // Quick Preset Helper
  const applyPreset = (daysFromNow: number, stayDuration: number) => {
    const start = addDays(todayKey, daysFromNow);
    const end = addDays(start, stayDuration);
    setRangeStart(start);
    setRangeEnd(end);
  };

  const setThisWeekend = () => {
    const now = new Date();
    const day = now.getDay();
    const daysUntilFriday = (5 - day + 7) % 7 || 7;
    const friday = addDays(todayKey, daysUntilFriday);
    setRangeStart(friday);
    setRangeEnd(addDays(friday, 2));
  };

  const setNextWeekend = () => {
    const now = new Date();
    const day = now.getDay();
    const daysUntilFriday = ((5 - day + 7) % 7 || 7) + 7;
    const friday = addDays(todayKey, daysUntilFriday);
    setRangeStart(friday);
    setRangeEnd(addDays(friday, 2));
  };

  // Mark Range as Booked
  const handleMarkRangeBooked = () => {
    if (previewRangeDates.length === 0) {
      showNotice('error', isMs ? 'Sila pilih tarikh mula dan tamat yang sah.' : 'Please choose valid start and end dates.');
      return;
    }

    const merged = Array.from(new Set([...bookedDates, ...previewRangeDates])).sort();
    onUpdateBookedDates(merged);
    setRawText(merged.join('\n'));
    showNotice(
      'success',
      isMs
        ? `Menandakan ${previewRangeDates.length} tarikh sebagai Ditempah!`
        : `Marked ${previewRangeDates.length} date${previewRangeDates.length > 1 ? 's' : ''} (${formatDisplayDate(rangeStart, lang)} to ${formatDisplayDate(rangeEnd, lang)}) as Booked!`
    );
  };

  // Unmark / Free Range
  const handleUnmarkRange = () => {
    const removeSet = new Set(previewRangeDates);
    const updated = bookedDates.filter(d => !removeSet.has(d));
    onUpdateBookedDates(updated);
    setRawText(updated.join('\n'));
    showNotice(
      'success',
      isMs
        ? `Membuka semula ${previewRangeDates.length} tarikh sebagai Kosong!`
        : `Cleared ${previewRangeDates.length} dates (${formatDisplayDate(rangeStart, lang)} to ${formatDisplayDate(rangeEnd, lang)}). Marked as Available!`
    );
  };

  // Save Standard Weekday & Weekend Rates
  const handleSaveStandardRates = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sanitizePricingPayload(weekdayInput, weekendInput, pricing.customRates);
    try {
      await onUpdatePricing(clean);
      showNotice(
        'success',
        isMs
          ? `Kadar standard dikemas kini: Hari Biasa RM ${clean.weekdayRate}, Hujung Minggu RM ${clean.weekendRate}!`
          : `Saved standard rates: Weekday RM ${clean.weekdayRate}, Weekend RM ${clean.weekendRate}!`
      );
    } catch (err: unknown) {
      showNotice('error', err instanceof Error ? err.message : 'Unable to save rates.');
    }
  };

  // Apply Peak / Event Rate (e.g., F1 / MotoGP) across selected date range
  const handleApplyEventRate = async () => {
    const dates = generateDateRange(eventStart, eventEnd, false);
    if (dates.length === 0) {
      showNotice('error', isMs ? 'Sila pilih julat tarikh acara yang sah.' : 'Please select a valid event date range.');
      return;
    }
    if (!Number.isFinite(eventRateInput) || eventRateInput < 50 || eventRateInput > 10000) {
      showNotice('error', isMs ? 'Sila masukkan harga antara RM 50 hingga RM 10,000.' : 'Please enter a nightly rate between RM 50 and RM 10,000.');
      return;
    }

    const nextCustomRates: Record<string, number> = { ...pricing.customRates };
    const rounded = Math.round(eventRateInput);
    for (const d of dates) {
      nextCustomRates[d] = rounded;
    }

    const clean = sanitizePricingPayload(weekdayInput, weekendInput, nextCustomRates);
    try {
      await onUpdatePricing(clean);
      showNotice(
        'success',
        isMs
          ? `Menetapkan kadar acara RM ${rounded}/malam untuk ${dates.length} malam!`
          : `Applied peak rate RM ${rounded}/night across ${dates.length} night(s)!`
      );
    } catch (err: unknown) {
      showNotice('error', err instanceof Error ? err.message : 'Unable to apply event rates.');
    }
  };

  const handleRemoveCustomRateDate = async (dateKey: string) => {
    const nextCustomRates = { ...pricing.customRates };
    delete nextCustomRates[dateKey];
    const clean = sanitizePricingPayload(pricing.weekdayRate, pricing.weekendRate, nextCustomRates);
    await onUpdatePricing(clean);
    showNotice(
      'success',
      isMs ? `Membuang harga khas untuk ${dateKey}.` : `Removed custom rate for ${dateKey}.`
    );
  };

  const handleClearAllCustomRates = async () => {
    if (!confirmClearRates) {
      setConfirmClearRates(true);
      return;
    }
    setConfirmClearRates(false);
    const clean = sanitizePricingPayload(pricing.weekdayRate, pricing.weekendRate, {});
    await onUpdatePricing(clean);
    showNotice('success', isMs ? 'Semua kadar acara khas telah dipadam.' : 'All custom peak event rates cleared.');
  };

  // Remove individual booked date
  const handleRemoveSingleDate = (dateToRemove: string) => {
    const updated = bookedDates.filter(d => d !== dateToRemove);
    onUpdateBookedDates(updated);
    setRawText(updated.join('\n'));
  };

  // Clear all booked dates
  const handleClearAllDates = () => {
    if (!confirmClearAll) {
      setConfirmClearAll(true);
      return;
    }
    setConfirmClearAll(false);
    onUpdateBookedDates([]);
    setRawText('');
    showNotice('success', isMs ? 'Semua tarikh tempahan dipadam.' : 'All booked dates cleared. Calendar is now completely available.');
  };

  // Save manual text list
  const handleSaveTextList = () => {
    const lines = rawText
      .split(/[\n,]+/)
      .map(s => s.trim())
      .filter(s => /^\d{4}-\d{2}-\d{2}$/.test(s));

    const uniqueSorted = Array.from(new Set(lines)).sort();
    onUpdateBookedDates(uniqueSorted);
    showNotice('success', isMs ? `Menyimpan ${uniqueSorted.length} tarikh tempahan!` : `Saved ${uniqueSorted.length} booked dates!`);
  };

  // Booking.com iCal Sync (via URL)
  const handleSyncBookingIcal = async () => {
    if (!bookingIcalUrl || !bookingIcalUrl.trim()) {
      showNotice('error', 'Please enter your Booking.com iCal feed URL.');
      return;
    }

    const trimmedUrl = bookingIcalUrl.trim();
    if (onSaveSettings) {
      await onSaveSettings(trimmedUrl, sheetUrl);
    }
    setIsSyncing(true);

    try {
      let icsContent = '';
      try {
        const proxyRes = await fetch(`/api/proxy-ical?url=${encodeURIComponent(trimmedUrl)}`);
        if (proxyRes.ok) {
          icsContent = await proxyRes.text();
        }
      } catch {
        // Fallback to direct fetch
      }

      if (!icsContent) {
        const directRes = await fetch(trimmedUrl);
        if (!directRes.ok) {
          throw new Error(`Failed to fetch Booking.com calendar (Status ${directRes.status}).`);
        }
        icsContent = await directRes.text();
      }

      const { events, allBookedDates } = parseIcsContent(icsContent);

      if (allBookedDates.length === 0) {
        showNotice('error', 'No active reservations found in this iCal feed.');
        return;
      }

      const merged = Array.from(new Set([...bookedDates, ...allBookedDates])).sort();
      onUpdateBookedDates(merged);
      setRawText(merged.join('\n'));
      showNotice('success', `Synced ${allBookedDates.length} booked dates across ${events.length} reservation(s) from Booking.com!`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error syncing iCal';
      showNotice(
        'error',
        `${msg} (Tip: You can also download the .ics file from Booking.com and upload it directly below).`
      );
    } finally {
      setIsSyncing(false);
    }
  };

  // Upload .ics file
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (!content) return;

      const { events, allBookedDates } = parseIcsContent(content);
      if (allBookedDates.length === 0) {
        showNotice('error', 'Could not find any reservation dates in this .ics file.');
        return;
      }

      const merged = Array.from(new Set([...bookedDates, ...allBookedDates])).sort();
      onUpdateBookedDates(merged);
      setRawText(merged.join('\n'));
      showNotice('success', `Successfully imported ${allBookedDates.length} booked dates across ${events.length} reservations from file!`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Export .ics file
  const handleExportIcsFile = () => {
    const icsString = generateIcsFeed(bookedDates);
    const blob = new Blob([icsString], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `hma_guesthouse_bookings_${formatDateKey(new Date())}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotice('success', 'Downloaded hma_guesthouse_bookings.ics file.');
  };

  // Google Sheet CSV Sync
  const handleSyncSheet = async () => {
    if (!sheetUrl || !sheetUrl.trim()) {
      showNotice('error', 'Please enter a valid published Google Sheet CSV link.');
      return;
    }

    setSheetLoading(true);

    try {
      let fetchUrl = sheetUrl.trim();
      if (fetchUrl.includes('docs.google.com/spreadsheets') && !fetchUrl.includes('output=csv') && !fetchUrl.includes('export?format=csv')) {
        const idMatch = fetchUrl.match(/\/d\/([a-zA-Z0-9-_]+)/);
        if (idMatch && idMatch[1]) {
          fetchUrl = `https://docs.google.com/spreadsheets/d/${idMatch[1]}/export?format=csv`;
        }
      }

      const res = await fetch(fetchUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const csvText = await res.text();
      const dateMatches = csvText.match(/\b\d{4}-\d{2}-\d{2}\b/g) || [];
      if (dateMatches.length === 0) {
        throw new Error('No dates in YYYY-MM-DD format found in Google Sheet.');
      }

      const merged = Array.from(new Set([...bookedDates, ...dateMatches])).sort();
      onUpdateBookedDates(merged);
      setRawText(merged.join('\n'));
      if (onSaveSettings) {
        await onSaveSettings(bookingIcalUrl, sheetUrl.trim());
      }
      showNotice('success', `Synced ${dateMatches.length} dates from Google Sheet!`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error syncing sheet';
      showNotice('error', msg);
    } finally {
      setSheetLoading(false);
    }
  };

  const handleAddCohostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddCohost) return;

    const clean = sanitizeCohostInput(newCohostEmail, newCohostLabel);
    if (!clean) {
      showNotice(
        'error',
        `Please enter a valid Google email address (other than ${AUTHORIZED_HOST_EMAIL}).`
      );
      return;
    }

    setCohostSubmitting(true);
    try {
      await onAddCohost(clean.email, clean.label);
      setNewCohostEmail('');
      setNewCohostLabel('');
      showNotice('success', `Added ${clean.email} as a verified Co-Host!`);
    } catch (err: unknown) {
      showNotice('error', err instanceof Error ? err.message : 'Unable to add co-host.');
    } finally {
      setCohostSubmitting(false);
    }
  };

  const handleRemoveCohostClick = async (cohost: CohostRecord) => {
    if (!onRemoveCohost) return;
    setRemovingCohostId(cohost.id);
    try {
      await onRemoveCohost(cohost.id);
      showNotice('success', `Removed ${cohost.email} from host access.`);
    } catch (err: unknown) {
      showNotice('error', err instanceof Error ? err.message : 'Unable to remove co-host.');
    } finally {
      setRemovingCohostId(null);
    }
  };

  const customRateEntries = Object.entries(pricing.customRates || {}).sort(([a], [b]) => a.localeCompare(b));
  const eventPreviewDates = generateDateRange(eventStart, eventEnd, false);

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div 
        className="relative max-w-2xl w-full bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[88vh] animate-in zoom-in-95 duration-150"
        onClick={e => e.stopPropagation()}
      >
        {/* Fixed Header */}
        <div className="shrink-0 bg-[#1b4332] text-white px-4 sm:px-6 py-3.5 sm:py-4.5 flex items-start sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>{isMs ? 'Portal Hos Disahkan' : 'Verified Host Portal'}</span>
              </span>
              {hostEmail && (
                <span className="text-[11px] text-emerald-100/80 truncate max-w-[200px] sm:max-w-none">
                  · {hostEmail}
                </span>
              )}
              {isSavingCloud && (
                <span className="text-[11px] text-amber-200 font-medium">
                  ({isMs ? 'Menyimpan...' : 'Saving...'})
                </span>
              )}
            </div>
            <h3 className="text-base sm:text-xl font-bold leading-snug mt-0.5">
              {isMs ? 'Kemas Kini Tarikh, Harga & Sync' : 'Update Booked Dates, Rates & Sync'}
            </h3>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-emerald-100 transition-colors cursor-pointer"
                title={isMs ? 'Log keluar portal hos' : 'Sign out of host portal'}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isMs ? 'Log Keluar' : 'Sign Out'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close host config"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        {/* Fixed Tab Navigation Bar */}
        <div className="shrink-0 bg-stone-100/90 backdrop-blur-xs border-b border-stone-200 p-1.5 sm:px-4 sm:py-2">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1 sm:gap-1.5 p-1 bg-stone-200/60 rounded-xl sm:rounded-2xl">
            <button
              type="button"
              onClick={() => setActiveTab('range')}
              className={`py-1.5 sm:py-2 px-2 text-[11px] sm:text-xs font-bold rounded-lg sm:rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'range'
                  ? 'bg-white text-[#1b4332] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-white/50'
              }`}
            >
              <CalendarRange className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{isMs ? 'Julat Tarikh' : 'Date Range'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('rates')}
              className={`py-1.5 sm:py-2 px-2 text-[11px] sm:text-xs font-bold rounded-lg sm:rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'rates'
                  ? 'bg-white text-[#1b4332] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-white/50'
              }`}
            >
              <Tag className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span className="truncate">{isMs ? 'Harga & F1' : 'Rates & F1'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('bookingCom')}
              className={`py-1.5 sm:py-2 px-2 text-[11px] sm:text-xs font-bold rounded-lg sm:rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'bookingCom'
                  ? 'bg-white text-[#1b4332] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-white/50'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-sky-700 shrink-0" />
              <span className="truncate">Booking.com</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('manage')}
              className={`py-1.5 sm:py-2 px-2 text-[11px] sm:text-xs font-bold rounded-lg sm:rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'manage'
                  ? 'bg-white text-[#1b4332] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-white/50'
              }`}
            >
              <span className="truncate">{isMs ? 'Tempahan' : 'Bookings'} ({bookedDates.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('sheet')}
              className={`py-1.5 sm:py-2 px-2 text-[11px] sm:text-xs font-bold rounded-lg sm:rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'sheet'
                  ? 'bg-white text-[#1b4332] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-white/50'
              }`}
            >
              <span className="truncate">{isMs ? 'Teks / Sheet' : 'Sheet / Bulk'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('cohosts')}
              className={`py-1.5 sm:py-2 px-2 text-[11px] sm:text-xs font-bold rounded-lg sm:rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'cohosts'
                  ? 'bg-white text-[#1b4332] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-white/50'
              }`}
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{isMs ? 'Hos Bersama' : 'Co-Hosts'}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Tab Contents */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-5 overscroll-contain">
          
          {/* Notification Alert Banner */}
          {notification && (
            <div className={`p-3.5 rounded-xl text-xs sm:text-sm flex items-start gap-2.5 animate-in fade-in duration-150 ${
              notification.type === 'success' 
                ? 'bg-emerald-50 text-emerald-900 border border-emerald-200' 
                : 'bg-rose-50 text-rose-900 border border-rose-200'
            }`}>
              {notification.type === 'success' ? (
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              )}
              <span className="font-medium">{notification.text}</span>
            </div>
          )}

          {/* TAB 1: DATE RANGE PICKER UI */}
          {activeTab === 'range' && (
            <div className="space-y-5">
              <div>
                <h4 className="text-sm font-bold text-stone-900">
                  {isMs ? 'Pilih Julat Tarikh untuk Ditanda Ditempah' : 'Select a Range of Dates to Mark as Booked'}
                </h4>
                <p className="text-xs text-stone-600 mt-0.5">
                  {isMs
                    ? 'Pilih tarikh daftar masuk dan daftar keluar untuk menyekat tempahan secara pantas.'
                    : 'Choose check-in and check-out dates to block reservations quickly without typing dates manually.'}
                </p>
              </div>

              {/* Date Inputs in 2 Columns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5 bg-[#fbf9f5] p-3.5 sm:p-4 rounded-2xl border border-stone-200">
                <div className="min-w-0">
                  <label htmlFor="range-start" className="block text-xs font-semibold text-stone-700 mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#2d6a4f]" />
                    <span>{isMs ? 'Tarikh Masuk / Mula' : 'Check-In / Start Date'}</span>
                  </label>
                  <input
                    id="range-start"
                    type="date"
                    value={rangeStart}
                    onChange={e => setRangeStart(e.target.value)}
                    className="w-full min-w-0 px-3 py-2.5 bg-white border border-stone-300 rounded-xl text-sm font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1b4332]"
                  />
                  <div className="text-[11px] text-stone-500 mt-1">
                    {formatDisplayDate(rangeStart, lang)}
                  </div>
                </div>

                <div className="min-w-0">
                  <label htmlFor="range-end" className="block text-xs font-semibold text-stone-700 mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#2d6a4f]" />
                    <span>{isMs ? 'Tarikh Keluar / Tamat' : 'Check-Out / End Date'}</span>
                  </label>
                  <input
                    id="range-end"
                    type="date"
                    value={rangeEnd}
                    min={rangeStart}
                    onChange={e => setRangeEnd(e.target.value)}
                    className="w-full min-w-0 px-3 py-2.5 bg-white border border-stone-300 rounded-xl text-sm font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1b4332]"
                  />
                  <div className="text-[11px] text-stone-500 mt-1">
                    {formatDisplayDate(rangeEnd, lang)}
                  </div>
                </div>
              </div>

              {/* Convention Toggle */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs">
                <div className="min-w-0">
                  <span className="font-semibold text-stone-800 block">
                    {isMs ? 'Peraturan Tarikh Homestay' : 'Homestay Booking Rule'}
                  </span>
                  <span className="text-stone-500 leading-relaxed block mt-0.5">
                    {inclusiveEnd 
                      ? (isMs ? 'Menanda semua hari termasuk hari daftar keluar.' : 'Marking all days inclusive (including check-out day).')
                      : (isMs ? 'Menanda malam menginap sahaja (Hari daftar keluar kekal kosong).' : 'Marking stay nights (Check-out day remains open for the next guest after 2 PM).')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setInclusiveEnd(!inclusiveEnd)}
                  className={`self-start sm:self-center px-3 py-1.5 rounded-lg font-semibold text-xs transition-colors cursor-pointer shrink-0 ${
                    inclusiveEnd ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                  }`}
                >
                  {inclusiveEnd
                    ? (isMs ? 'Semua Hari (Inklusif)' : 'Full Days (Inclusive)')
                    : (isMs ? 'Malam Sahaja (Disyor)' : 'Nights Only (Recommended)')}
                </button>
              </div>

              {/* Quick Presets */}
              <div>
                <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block mb-2">
                  {isMs ? 'Pintasan Tarikh Pantas' : 'Quick Date Presets'}
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={setThisWeekend}
                    className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {isMs ? 'Hujung Minggu Ini (Jum–Ahd)' : 'This Weekend (Fri–Sun)'}
                  </button>
                  <button
                    type="button"
                    onClick={setNextWeekend}
                    className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {isMs ? 'Hujung Minggu Depan' : 'Next Weekend'}
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset(1, 3)}
                    className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {isMs ? '3 Malam Seterusnya' : 'Next 3 Nights'}
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset(1, 7)}
                    className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {isMs ? '1 Minggu Penuh (7 Malam)' : '1 Full Week (7 Nights)'}
                  </button>
                </div>
              </div>

              {/* Range Preview Pill Box */}
              <div className="p-3.5 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl text-xs text-stone-700">
                <div className="flex flex-wrap items-center justify-between gap-1.5 font-bold text-[#1b4332] mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>
                      {isMs ? 'Ringkasan Julat' : 'Range Summary'} ({previewRangeDates.length} {isMs ? 'malam dipilih' : 'nights / dates selected'})
                    </span>
                  </span>
                  <span className="tabular-nums whitespace-nowrap">Total: RM {previewRangeTotal}</span>
                </div>
                <div className="flex flex-wrap gap-1 mt-2 max-h-24 overflow-y-auto">
                  {previewRangeDates.map(d => (
                    <span 
                      key={d} 
                      className={`px-2 py-0.5 rounded text-[11px] font-mono ${
                        bookedDates.includes(d) 
                          ? 'bg-rose-100 text-rose-800 line-through' 
                          : 'bg-white text-emerald-900 border border-emerald-300'
                      }`}
                    >
                      {d}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleMarkRangeBooked}
                  className="flex items-center justify-center gap-2 py-3 px-4 bg-[#1b4332] hover:bg-[#143527] text-white rounded-xl text-sm font-bold transition-all shadow-xs active:scale-[0.99] cursor-pointer text-center"
                >
                  <Plus className="w-4 h-4 shrink-0" />
                  <span>{isMs ? 'Tanda Sudah Ditempah' : 'Mark Range as Booked'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleUnmarkRange}
                  className="group flex items-center justify-center gap-2 py-3 px-4 bg-stone-100 hover:bg-rose-50 text-stone-800 hover:text-rose-700 border border-stone-200 rounded-xl text-sm font-bold transition-all cursor-pointer text-center"
                >
                  <Trash2 className="w-4 h-4 shrink-0 text-stone-500 group-hover:text-rose-600" />
                  <span>{isMs ? 'Buka Semula / Kosongkan' : 'Unmark / Make Available'}</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: DYNAMIC RATES & PEAK EVENTS (F1 / MOTOGP) */}
          {activeTab === 'rates' && (
            <div className="space-y-5">
              <div>
                <h4 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[#1b4332]" />
                  <span>
                    {isMs ? 'Kadar Malam & Harga Acara Khas (F1 / MotoGP)' : 'Nightly Rates & Peak Event Pricing (F1 / MotoGP)'}
                  </span>
                </h4>
                <p className="text-xs text-stone-600 mt-1">
                  {isMs
                    ? 'Ubah harga hari biasa, hujung minggu, atau tetapkan harga khas bagi tarikh acara besar seperti F1 Sepang. Perubahan disimpan terus dan dipaparkan pada kalendar tetamu.'
                    : 'Update your standard weekday/weekend rates or set special nightly pricing for F1, MotoGP, or holiday dates. Changes update the live calendar immediately.'}
                </p>
              </div>

              {/* Standard Weekday & Weekend Rates */}
              <form
                onSubmit={handleSaveStandardRates}
                className="p-4 rounded-2xl bg-[#fbf9f5] border border-stone-200 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="weekday-rate" className="block text-xs font-bold text-stone-700 mb-1">
                      {isMs ? 'Kadar Hari Biasa (Ahd–Kha) — RM' : 'Weekday Rate (Sun–Thu) — RM'}
                    </label>
                    <input
                      id="weekday-rate"
                      type="number"
                      min={50}
                      max={10000}
                      value={weekdayInput}
                      onChange={(e) => setWeekdayInput(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-sm font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#1b4332]"
                    />
                  </div>

                  <div>
                    <label htmlFor="weekend-rate" className="block text-xs font-bold text-stone-700 mb-1">
                      {isMs ? 'Kadar Hujung Minggu (Jum–Sab) — RM' : 'Weekend Rate (Fri–Sat) — RM'}
                    </label>
                    <input
                      id="weekend-rate"
                      type="number"
                      min={50}
                      max={10000}
                      value={weekendInput}
                      onChange={(e) => setWeekendInput(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-sm font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#1b4332]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#1b4332] hover:bg-[#143527] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  {isMs ? 'Simpan Kadar Standard' : 'Save Standard Rates'}
                </button>
              </form>

              {/* Peak / Event Date Override (e.g. F1 / MotoGP) */}
              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-950">
                  <Flame className="w-4 h-4 text-amber-700" />
                  <span>
                    {isMs ? 'Tetapkan Harga Khas Acara (cth. F1 / MotoGP / Cuti Sekolah)' : 'Set Custom Peak / Event Rate (e.g. F1 / MotoGP / Holidays)'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="event-start" className="block text-[11px] font-semibold text-stone-700 mb-1">
                      {isMs ? 'Tarikh Mula' : 'Start Date'}
                    </label>
                    <input
                      id="event-start"
                      type="date"
                      value={eventStart}
                      onChange={(e) => setEventStart(e.target.value)}
                      className="w-full px-2.5 py-2 bg-white border border-stone-300 rounded-xl text-xs font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-600"
                    />
                  </div>

                  <div>
                    <label htmlFor="event-end" className="block text-[11px] font-semibold text-stone-700 mb-1">
                      {isMs ? 'Tarikh Daftar Keluar' : 'Check-Out Date'}
                    </label>
                    <input
                      id="event-end"
                      type="date"
                      value={eventEnd}
                      min={eventStart}
                      onChange={(e) => setEventEnd(e.target.value)}
                      className="w-full px-2.5 py-2 bg-white border border-stone-300 rounded-xl text-xs font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-600"
                    />
                  </div>

                  <div>
                    <label htmlFor="event-rate" className="block text-[11px] font-semibold text-stone-700 mb-1">
                      {isMs ? 'Harga Khas / Malam (RM)' : 'Event Rate / Night (RM)'}
                    </label>
                    <input
                      id="event-rate"
                      type="number"
                      min={50}
                      max={10000}
                      value={eventRateInput}
                      onChange={(e) => setEventRateInput(Number(e.target.value))}
                      className="w-full px-2.5 py-2 bg-white border border-stone-300 rounded-xl text-xs font-bold text-amber-950 focus:outline-none focus:ring-2 focus:ring-amber-600"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleApplyEventRate}
                  className="w-full py-2.5 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  {isMs
                    ? `Guna Harga Khas RM ${eventRateInput}/malam (${eventPreviewDates.length} malam)`
                    : `Apply Peak Rate RM ${eventRateInput}/night (${eventPreviewDates.length} nights)`}
                </button>
              </div>

              {/* Active Custom Overrides List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h5 className="text-xs font-bold text-stone-700">
                    {isMs ? 'Tarikh Harga Khas Aktif' : 'Active Peak / Event Rate Dates'} ({customRateEntries.length})
                  </h5>
                  {customRateEntries.length > 0 && (
                    confirmClearRates ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleClearAllCustomRates}
                          className="px-2 py-1 rounded bg-rose-600 text-white text-[11px] font-bold cursor-pointer"
                        >
                          {isMs ? 'Sahkan Padam' : 'Confirm Clear'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClearRates(false)}
                          className="px-2 py-1 rounded bg-stone-200 text-stone-700 text-[11px] font-semibold cursor-pointer"
                        >
                          {isMs ? 'Batal' : 'Cancel'}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleClearAllCustomRates}
                        className="text-xs text-rose-600 hover:text-rose-800 font-semibold underline cursor-pointer"
                      >
                        {isMs ? 'Padam Semua Harga Khas' : 'Clear All Custom Rates'}
                      </button>
                    )
                  )}
                </div>

                <div className="border border-stone-200 rounded-2xl p-3 bg-[#fbf9f5] max-h-44 overflow-y-auto space-y-1.5">
                  {customRateEntries.length === 0 ? (
                    <p className="text-center py-4 text-xs text-stone-400">
                      {isMs
                        ? 'Tiada tarikh harga acara khas buat masa ini. Semua tarikh mengikut harga standard RM ' + pricing.weekdayRate + ' / RM ' + pricing.weekendRate + '.'
                        : `No custom event rates set. Calendar uses standard RM ${pricing.weekdayRate} weekday / RM ${pricing.weekendRate} weekend rates.`}
                    </p>
                  ) : (
                    customRateEntries.map(([dateKey, rate]) => (
                      <div
                        key={dateKey}
                        className="flex items-center justify-between px-3 py-2 bg-white border border-amber-200 rounded-xl text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-stone-900 tabular-nums">{dateKey}</span>
                          <span className="text-stone-400">({formatDisplayDate(dateKey, lang)})</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold tabular-nums">
                            RM {rate}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveCustomRateDate(dateKey)}
                            className="text-stone-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                            aria-label={`Remove custom rate for ${dateKey}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-[11px] text-stone-600 flex items-start gap-2">
                <Info className="w-4 h-4 text-[#1b4332] shrink-0 mt-0.5" />
                <span>
                  {isMs
                    ? 'Tip: Apabila menaikkan harga untuk tarikh F1 / acara khas di sini, ingat untuk kemas kini kadar yang sama di Booking.com Extranet supaya harga kekal selaras (pautan iCal hanya menyegerak tarikh tempahan).'
                    : 'Tip: When setting F1 / MotoGP peak rates here, remember to also update those dates in your Booking.com Extranet (iCal links sync availability dates only, not pricing).'}
                </span>
              </div>
            </div>
          )}

          {/* TAB 3: BOOKING.COM & iCAL SYNC */}
          {activeTab === 'bookingCom' && (
            <div className="space-y-5">
              <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200/90 text-xs text-sky-950">
                <div className="flex items-start gap-2.5">
                  <Globe className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-sm text-sky-900">
                      Syncing with Booking.com Calendar (iCal format)
                    </h4>
                    <p className="mt-1 text-sky-900/80 leading-relaxed">
                      Booking.com, Airbnb, and Agoda all use standard <strong>iCal (.ics) calendar links</strong>. Whenever someone books HMA Guesthouse on Booking.com, this tool automatically imports those dates and marks them as booked here to avoid double-bookings!
                    </p>
                  </div>
                </div>
              </div>

              {/* Option A */}
              <div className="space-y-3 bg-[#fbf9f5] p-4 rounded-2xl border border-stone-200">
                <div>
                  <label htmlFor="booking-ical" className="block text-xs font-bold text-stone-800 mb-1">
                    Option 1: Booking.com iCal Export URL
                  </label>
                  <p className="text-[11px] text-stone-500 mb-2">
                    In your <strong>Booking.com Extranet</strong>, go to <em>Rates &amp; Availability &gt; Sync calendars &gt; Export calendar</em> and copy the link.
                  </p>
                  <input
                    id="booking-ical"
                    type="url"
                    value={bookingIcalUrl}
                    onChange={e => setBookingIcalUrl(e.target.value)}
                    placeholder="https://admin.booking.com/hotel/hoteladmin/ical.html?t=..."
                    className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1b4332]"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSyncBookingIcal}
                  disabled={isSyncing}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#1b4332] hover:bg-[#143527] text-white rounded-xl text-sm font-semibold transition-all disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span>{isSyncing ? 'Syncing Booking.com...' : 'Sync Calendar from Booking.com'}</span>
                </button>
              </div>

              {/* Option B */}
              <div className="p-4 rounded-2xl bg-white border border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h5 className="text-xs font-bold text-stone-800">
                    Option 2: Upload .ics Calendar File
                  </h5>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    If you downloaded a calendar file from Booking.com or Airbnb, select it here.
                  </p>
                </div>

                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".ics,text/calendar"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload .ics File</span>
                  </button>
                </div>
              </div>

              {/* Option C */}
              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h5 className="text-xs font-bold text-emerald-950">
                    Two-Way Sync: Export to Booking.com
                  </h5>
                  <p className="text-[11px] text-emerald-900/80 mt-0.5">
                    Download your direct WhatsApp reservations to import into Booking.com to block dates there.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleExportIcsFile}
                  className="flex items-center gap-2 px-4 py-2 bg-[#1b4332] hover:bg-[#143527] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .ics Feed</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: CURRENT BOOKINGS LIST */}
          {activeTab === 'manage' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-stone-900">
                    {isMs ? 'Semua Tarikh Ditempah' : 'All Active Booked Dates'} ({bookedDates.length})
                  </h4>
                  <p className="text-xs text-stone-500">
                    {isMs ? 'Tarikh ini tidak boleh ditempah oleh tetamu laman web.' : 'Dates marked as booked cannot be reserved by website guests.'}
                  </p>
                </div>
                {bookedDates.length > 0 && (
                  <div className="flex items-center gap-2">
                    {confirmClearAll ? (
                      <>
                        <button
                          type="button"
                          onClick={handleClearAllDates}
                          className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                        >
                          {isMs ? 'Sahkan Padam Semua' : 'Confirm Clear All'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClearAll(false)}
                          className="px-2 py-1 rounded-lg bg-stone-200 hover:bg-stone-300 text-stone-700 text-xs font-semibold cursor-pointer"
                        >
                          {isMs ? 'Batal' : 'Cancel'}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={handleClearAllDates}
                        className="text-xs text-rose-600 hover:text-rose-800 font-semibold cursor-pointer underline"
                      >
                        {isMs ? 'Padam Semua Tarikh' : 'Clear All Dates'}
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="border border-stone-200 rounded-2xl p-3 bg-[#fbf9f5] max-h-64 overflow-y-auto space-y-1.5">
                {bookedDates.length === 0 ? (
                  <div className="text-center py-8 text-stone-400">
                    <p className="text-xs font-semibold">{isMs ? 'Tiada tarikh ditempah.' : 'No booked dates marked.'}</p>
                    <p className="text-[11px] mt-1">{isMs ? 'Semua tarikh akan datang masih kosong!' : 'All upcoming days are currently open for booking!'}</p>
                  </div>
                ) : (
                  bookedDates.map(date => (
                    <div
                      key={date}
                      className="flex items-center justify-between px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs hover:border-stone-300 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-rose-800 tabular-nums line-through">{date}</span>
                        <span className="text-stone-400">({formatDisplayDate(date, lang)})</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveSingleDate(date)}
                        className="text-stone-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Remove booked status"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 5: GOOGLE SHEET & BULK TEXT */}
          {activeTab === 'sheet' && (
            <div className="space-y-4">
              <div className="space-y-2.5 p-4 rounded-2xl bg-[#fbf9f5] border border-stone-200">
                <div className="flex items-center gap-2 text-xs font-bold text-stone-800">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
                  <span>Google Sheet Published CSV</span>
                </div>
                <input
                  type="url"
                  value={sheetUrl}
                  onChange={e => setSheetUrl(e.target.value)}
                  placeholder="https://docs.google.com/spreadsheets/d/.../pub?output=csv"
                  className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1b4332]"
                />
                <button
                  type="button"
                  onClick={handleSyncSheet}
                  disabled={sheetLoading}
                  className="w-full py-2 bg-[#1b4332] hover:bg-[#143527] text-white rounded-xl text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {sheetLoading ? 'Syncing Sheet...' : 'Sync Dates from Google Sheet'}
                </button>
              </div>

              <div className="space-y-2">
                <label htmlFor="bulk-textarea" className="block text-xs font-semibold text-stone-700">
                  Or Paste Date Strings (YYYY-MM-DD, one per line)
                </label>
                <textarea
                  id="bulk-textarea"
                  rows={5}
                  value={rawText}
                  onChange={e => setRawText(e.target.value)}
                  placeholder="2026-11-20&#10;2026-11-21&#10;2026-11-22"
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs font-mono text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1b4332]"
                />
                <button
                  type="button"
                  onClick={handleSaveTextList}
                  className="w-full py-2 bg-stone-800 hover:bg-stone-900 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Save Text Dates List
                </button>
              </div>
            </div>
          )}

          {/* TAB 6: CO-HOSTS & ACCESS CONTROL */}
          {activeTab === 'cohosts' && (
            <div className="space-y-5">
              <div>
                <h4 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#1b4332]" />
                  <span>{isMs ? 'Urus Akses Pemilik & Hos Bersama' : 'Manage Host & Co-Host Access'}</span>
                </h4>
                <p className="text-xs text-stone-600 mt-1">
                  {isMs
                    ? 'Benarkan ahli keluarga atau pengurus menggunakan e-mel Google mereka untuk log masuk serta mengemas kini tarikh tempahan dan harga.'
                    : 'Authorize family members or property staff by their Google email so they can sign in and update booked dates, pricing, or sync Booking.com.'}
                </p>
              </div>

              {/* Primary Owner Card */}
              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-[#1b4332] text-emerald-300 flex items-center justify-center shrink-0">
                    <Crown className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-emerald-950 truncate">
                      {AUTHORIZED_HOST_EMAIL}
                    </p>
                    <p className="text-[11px] text-emerald-800">
                      {isMs ? 'Pemilik Utama · Kawalan Penuh' : 'Primary Property Owner · Full Control'}
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-200/70 text-emerald-950 text-[10px] font-bold uppercase tracking-wider shrink-0">
                  Owner
                </span>
              </div>

              {isPrimaryHost ? (
                <>
                  <form
                    onSubmit={handleAddCohostSubmit}
                    className="p-4 rounded-2xl bg-[#fbf9f5] border border-stone-200 space-y-3"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-stone-800">
                      <UserPlus className="w-4 h-4 text-[#1b4332]" />
                      <span>{isMs ? 'Tambah Hos Bersama Baharu' : 'Add Another Person as Co-Host'}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="cohost-email" className="block text-[11px] font-semibold text-stone-700 mb-1">
                          Google Email Address
                        </label>
                        <input
                          id="cohost-email"
                          type="email"
                          required
                          value={newCohostEmail}
                          onChange={(e) => setNewCohostEmail(e.target.value)}
                          placeholder="e.g. family@gmail.com"
                          className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1b4332]"
                        />
                      </div>

                      <div>
                        <label htmlFor="cohost-label" className="block text-[11px] font-semibold text-stone-700 mb-1">
                          Name / Role <span className="font-normal text-stone-400">(Optional)</span>
                        </label>
                        <input
                          id="cohost-label"
                          type="text"
                          maxLength={60}
                          value={newCohostLabel}
                          onChange={(e) => setNewCohostLabel(e.target.value)}
                          placeholder="e.g. Spouse / Caretaker"
                          className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1b4332]"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={cohostSubmitting}
                      className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#1b4332] hover:bg-[#143527] text-white rounded-xl text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>{cohostSubmitting ? 'Adding Co-Host...' : 'Grant Host Access'}</span>
                    </button>
                  </form>

                  <div className="space-y-2">
                    <h5 className="text-xs font-bold text-stone-700">
                      Authorized Co-Hosts ({cohosts.length})
                    </h5>
                    <div className="border border-stone-200 rounded-2xl p-3 bg-[#fbf9f5] space-y-2 max-h-52 overflow-y-auto">
                      {cohosts.length === 0 ? (
                        <div className="text-center py-6 text-stone-400">
                          <p className="text-xs font-semibold">No additional co-hosts added yet.</p>
                          <p className="text-[11px] mt-1">
                            Add a Google email above so they can sign in via Host Login.
                          </p>
                        </div>
                      ) : (
                        cohosts.map((cohost) => (
                          <div
                            key={cohost.id}
                            className="flex items-center justify-between gap-3 px-3 py-2.5 bg-white border border-stone-200 rounded-xl text-xs"
                          >
                            <div className="min-w-0">
                              <p className="font-bold text-stone-900 truncate">{cohost.email}</p>
                              <p className="text-[11px] text-stone-500 truncate">{cohost.label}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveCohostClick(cohost)}
                              disabled={removingCohostId === cohost.id}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 font-semibold transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                              aria-label={`Remove co-host ${cohost.email}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs text-stone-600 space-y-1.5">
                  <p className="font-bold text-stone-800">Signed in as Authorized Co-Host</p>
                  <p className="leading-relaxed">
                    You have full permission to mark booked dates, adjust pricing, and sync Booking.com. Adding or removing other co-hosts can only be managed by the primary property owner ({AUTHORIZED_HOST_EMAIL}).
                  </p>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Docked Action Footer */}
        <div className="shrink-0 px-4 sm:px-6 py-3 sm:py-3.5 bg-stone-50/90 border-t border-stone-200 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs text-stone-500 min-w-0">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span className="truncate">{isMs ? 'Disimpan terus ke Cloud Firestore' : 'Saved directly to Cloud Firestore'}</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 sm:px-5 py-2 sm:py-2.5 bg-[#1b4332] hover:bg-[#143527] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs whitespace-nowrap shrink-0"
          >
            {isMs ? 'Selesai & Tutup' : 'Done & Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
