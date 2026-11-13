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
  ExternalLink,
  HelpCircle,
  Globe,
  Sparkles,
  Info,
  ShieldCheck,
  LogOut,
  Users,
  UserPlus,
  Crown
} from 'lucide-react';
import { formatDateKey, addDays, formatDisplayDate, generateDefaultBookedDates, DEFAULT_BOOKING_COM_ICAL_URL } from '../utils/calendar';
import { generateDateRange, parseIcsContent, generateIcsFeed } from '../utils/ical';
import { AUTHORIZED_HOST_EMAIL, sanitizeCohostInput } from '../utils/hostAuth';
import type { CohostRecord } from '../services/calendarStore';

interface HostConfigModalProps {
  bookedDates: string[];
  onUpdateBookedDates: (newDates: string[]) => void | Promise<void>;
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
  onUpdateBookedDates,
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
  const [activeTab, setActiveTab] = useState<'range' | 'bookingCom' | 'manage' | 'sheet' | 'cohosts'>('range');
  
  // Date Range Picker State
  const todayKey = formatDateKey(new Date());
  const [rangeStart, setRangeStart] = useState<string>(todayKey);
  const [rangeEnd, setRangeEnd] = useState<string>(addDays(todayKey, 2));
  const [inclusiveEnd, setInclusiveEnd] = useState<boolean>(false);

  // Booking.com / iCal Sync State
  const [bookingIcalUrl, setBookingIcalUrl] = useState<string>(() => {
    return initialIcalUrl || localStorage.getItem('hma_booking_ical_url') || DEFAULT_BOOKING_COM_ICAL_URL;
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

  // Quick Preset Helper
  const applyPreset = (daysFromNow: number, stayDuration: number) => {
    const start = addDays(todayKey, daysFromNow);
    const end = addDays(start, stayDuration);
    setRangeStart(start);
    setRangeEnd(end);
  };

  // Preset: Upcoming weekend (Friday to Sunday)
  const setThisWeekend = () => {
    const now = new Date();
    const day = now.getDay(); // 0 = Sun, 5 = Fri
    const daysUntilFriday = (5 - day + 7) % 7 || 7;
    const friday = addDays(todayKey, daysUntilFriday);
    setRangeStart(friday);
    setRangeEnd(addDays(friday, 2)); // 2 nights (Fri, Sat -> checkout Sun)
  };

  // Preset: Next weekend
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
      showNotice('error', 'Please choose valid start and end dates.');
      return;
    }

    const merged = Array.from(new Set([...bookedDates, ...previewRangeDates])).sort();
    onUpdateBookedDates(merged);
    setRawText(merged.join('\n'));
    showNotice(
      'success',
      `Marked ${previewRangeDates.length} date${previewRangeDates.length > 1 ? 's' : ''} (${formatDisplayDate(rangeStart)} to ${formatDisplayDate(rangeEnd)}) as Booked!`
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
      `Cleared ${previewRangeDates.length} dates (${formatDisplayDate(rangeStart)} to ${formatDisplayDate(rangeEnd)}). Marked as Available!`
    );
  };

  // Remove individual date
  const handleRemoveSingleDate = (dateToRemove: string) => {
    const updated = bookedDates.filter(d => d !== dateToRemove);
    onUpdateBookedDates(updated);
    setRawText(updated.join('\n'));
  };

  // Clear all dates (inline 2-step confirmation)
  const handleClearAllDates = () => {
    if (!confirmClearAll) {
      setConfirmClearAll(true);
      return;
    }
    setConfirmClearAll(false);
    onUpdateBookedDates([]);
    setRawText('');
    showNotice('success', 'All booked dates cleared. Calendar is now completely available.');
  };

  // Save manual text list
  const handleSaveTextList = () => {
    const lines = rawText
      .split(/[\n,]+/)
      .map(s => s.trim())
      .filter(s => /^\d{4}-\d{2}-\d{2}$/.test(s));

    const uniqueSorted = Array.from(new Set(lines)).sort();
    onUpdateBookedDates(uniqueSorted);
    showNotice('success', `Saved ${uniqueSorted.length} booked dates!`);
  };

  // Booking.com iCal Sync (via URL)
  const handleSyncBookingIcal = async () => {
    if (!bookingIcalUrl || !bookingIcalUrl.trim()) {
      showNotice('error', 'Please enter your Booking.com iCal feed URL.');
      return;
    }

    const trimmedUrl = bookingIcalUrl.trim();
    localStorage.setItem('hma_booking_ical_url', trimmedUrl);
    if (onSaveSettings) {
      await onSaveSettings(trimmedUrl, sheetUrl);
    }
    setIsSyncing(true);

    try {
      // First attempt using proxy route to bypass browser CORS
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

      // Merge with existing direct bookings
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

  // Upload .ics file from Booking.com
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
    // Reset input so same file can be reselected if needed
    e.target.value = '';
  };

  // Export HMA Guesthouse bookings as .ics file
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

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div 
        className="relative max-w-2xl w-full bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[85vh] animate-in zoom-in-95 duration-150"
        onClick={e => e.stopPropagation()}
      >
        {/* Fixed Header */}
        <div className="shrink-0 bg-[#1b4332] text-white px-6 py-4.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified Host Portal</span>
              </span>
              {hostEmail && (
                <span className="text-[11px] text-emerald-100/80 truncate">
                  · {hostEmail}
                </span>
              )}
              {isSavingCloud && (
                <span className="text-[11px] text-amber-200 font-medium">
                  (Saving...)
                </span>
              )}
            </div>
            <h3 className="text-lg sm:text-xl font-bold truncate">
              Update Booked Dates &amp; Calendar Sync
            </h3>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-emerald-100 transition-colors cursor-pointer"
                title="Sign out of host portal"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close host config"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Fixed Tab Navigation Bar: Always visible, never scrolls off-screen */}
        <div className="shrink-0 bg-stone-100/90 backdrop-blur-xs border-b border-stone-200 p-2 sm:px-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 p-1 bg-stone-200/60 rounded-2xl">
            <button
              type="button"
              onClick={() => setActiveTab('range')}
              className={`py-2 px-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'range'
                  ? 'bg-white text-[#1b4332] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-white/50'
              }`}
            >
              <CalendarRange className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Date Range</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('bookingCom')}
              className={`py-2 px-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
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
              className={`py-2 px-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'manage'
                  ? 'bg-white text-[#1b4332] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-white/50'
              }`}
            >
              <span className="truncate">Bookings ({bookedDates.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('sheet')}
              className={`py-2 px-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'sheet'
                  ? 'bg-white text-[#1b4332] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-white/50'
              }`}
            >
              <span className="truncate">Sheet / Bulk</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('cohosts')}
              className={`col-span-2 sm:col-span-1 py-2 px-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'cohosts'
                  ? 'bg-white text-[#1b4332] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-white/50'
              }`}
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Co-Hosts</span>
            </button>
          </div>
        </div>

        {/* Scrollable Tab Contents */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 overscroll-contain">
          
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
                  Select a Range of Dates to Mark as Booked
                </h4>
                <p className="text-xs text-stone-600 mt-0.5">
                  Choose check-in and check-out dates to block reservations quickly without typing dates manually.
                </p>
              </div>

              {/* Date Inputs in 2 Columns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-[#fbf9f5] p-4 rounded-2xl border border-stone-200">
                <div>
                  <label htmlFor="range-start" className="block text-xs font-semibold text-stone-700 mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#2d6a4f]" />
                    <span>Check-In / Start Date</span>
                  </label>
                  <input
                    id="range-start"
                    type="date"
                    value={rangeStart}
                    onChange={e => setRangeStart(e.target.value)}
                    className="w-full px-3 py-2.5 bg-white border border-stone-300 rounded-xl text-sm font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1b4332]"
                  />
                  <div className="text-[11px] text-stone-500 mt-1">
                    {formatDisplayDate(rangeStart)}
                  </div>
                </div>

                <div>
                  <label htmlFor="range-end" className="block text-xs font-semibold text-stone-700 mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#2d6a4f]" />
                    <span>Check-Out / End Date</span>
                  </label>
                  <input
                    id="range-end"
                    type="date"
                    value={rangeEnd}
                    min={rangeStart}
                    onChange={e => setRangeEnd(e.target.value)}
                    className="w-full px-3 py-2.5 bg-white border border-stone-300 rounded-xl text-sm font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1b4332]"
                  />
                  <div className="text-[11px] text-stone-500 mt-1">
                    {formatDisplayDate(rangeEnd)}
                  </div>
                </div>
              </div>

              {/* Convention Toggle: Stay Nights vs Full Days */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs">
                <div>
                  <span className="font-semibold text-stone-800 block">Homestay Booking Rule</span>
                  <span className="text-stone-500">
                    {inclusiveEnd 
                      ? 'Marking all days inclusive (including check-out day).' 
                      : 'Marking stay nights (Check-out day remains open for the next guest after 2 PM).'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setInclusiveEnd(!inclusiveEnd)}
                  className={`px-3 py-1.5 rounded-lg font-semibold text-xs transition-colors cursor-pointer ${
                    inclusiveEnd ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                  }`}
                >
                  {inclusiveEnd ? 'Full Days (Inclusive)' : 'Nights Only (Recommended)'}
                </button>
              </div>

              {/* Quick Presets */}
              <div>
                <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block mb-2">
                  Quick Date Presets
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={setThisWeekend}
                    className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    This Weekend (Fri–Sun)
                  </button>
                  <button
                    type="button"
                    onClick={setNextWeekend}
                    className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Next Weekend
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset(1, 3)}
                    className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Next 3 Nights
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset(1, 7)}
                    className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    1 Full Week (7 Nights)
                  </button>
                </div>
              </div>

              {/* Range Preview Pill Box */}
              <div className="p-3.5 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl text-xs text-stone-700">
                <div className="flex items-center justify-between font-bold text-[#1b4332] mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Range Summary ({previewRangeDates.length} nights / dates selected)</span>
                  </span>
                  <span className="tabular-nums">Total: RM {previewRangeDates.length * 194}</span>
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

              {/* Action Buttons: Mark Booked vs Unmark Range */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleMarkRangeBooked}
                  className="flex items-center justify-center gap-2 py-3 px-4 bg-[#1b4332] hover:bg-[#143527] text-white rounded-xl text-sm font-bold transition-all shadow-xs active:scale-[0.99] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Mark Range as Booked</span>
                </button>

                <button
                  type="button"
                  onClick={handleUnmarkRange}
                  className="flex items-center justify-center gap-2 py-3 px-4 bg-stone-100 hover:bg-rose-50 text-stone-800 hover:text-rose-700 border border-stone-200 rounded-xl text-sm font-bold transition-all cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 text-stone-500 hover:text-rose-600" />
                  <span>Unmark / Make Available</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: BOOKING.COM & iCAL SYNC */}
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

              {/* Option A: Paste Booking.com iCal URL */}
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

              {/* Option B: Direct .ics File Upload */}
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

              {/* Option C: Export HMA Guesthouse direct bookings to Booking.com */}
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

              {/* Guide Accordion / Steps */}
              <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-600 space-y-1.5">
                <strong className="text-stone-800 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#2d6a4f]" />
                  <span>Where to find this in Booking.com:</span>
                </strong>
                <ol className="list-decimal pl-5 space-y-1 text-[11px] text-stone-600">
                  <li>Log in to your <strong>Booking.com Extranet</strong> dashboard for HMA Guesthouse.</li>
                  <li>Click on <strong>Rates &amp; Availability</strong> &gt; <strong>Sync calendars</strong>.</li>
                  <li>Click <strong>Export calendar</strong> and copy the URL or download the <code>.ics</code> file.</li>
                  <li>Paste the URL or upload the file right here to keep everything synced!</li>
                </ol>
              </div>
            </div>
          )}

          {/* TAB 3: CURRENT BOOKINGS LIST */}
          {activeTab === 'manage' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-stone-900">
                    All Active Booked Dates ({bookedDates.length})
                  </h4>
                  <p className="text-xs text-stone-500">
                    Dates marked as booked cannot be reserved by website guests.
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
                          Confirm Clear All
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClearAll(false)}
                          className="px-2 py-1 rounded-lg bg-stone-200 hover:bg-stone-300 text-stone-700 text-xs font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={handleClearAllDates}
                        className="text-xs text-rose-600 hover:text-rose-800 font-semibold cursor-pointer underline"
                      >
                        Clear All Dates
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Booked Dates Scroll Area */}
              <div className="border border-stone-200 rounded-2xl p-3 bg-[#fbf9f5] max-h-64 overflow-y-auto space-y-1.5">
                {bookedDates.length === 0 ? (
                  <div className="text-center py-8 text-stone-400">
                    <p className="text-xs font-semibold">No booked dates marked.</p>
                    <p className="text-[11px] mt-1">All upcoming days are currently open for booking!</p>
                  </div>
                ) : (
                  bookedDates.map(date => (
                    <div
                      key={date}
                      className="flex items-center justify-between px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs hover:border-stone-300 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-rose-800 tabular-nums line-through">{date}</span>
                        <span className="text-stone-400">({formatDisplayDate(date)})</span>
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

          {/* TAB 4: GOOGLE SHEET & BULK TEXT */}
          {activeTab === 'sheet' && (
            <div className="space-y-4">
              {/* Google Sheet Sync */}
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

              {/* Paste Raw Dates Text */}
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

          {/* TAB 5: CO-HOSTS & ACCESS CONTROL */}
          {activeTab === 'cohosts' && (
            <div className="space-y-5">
              <div>
                <h4 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#1b4332]" />
                  <span>Manage Host &amp; Co-Host Access</span>
                </h4>
                <p className="text-xs text-stone-600 mt-1">
                  Authorize family members or property staff by their Google email so they can sign in and update booked dates or sync Booking.com.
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
                      Primary Property Owner · Full Control
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-200/70 text-emerald-950 text-[10px] font-bold uppercase tracking-wider shrink-0">
                  Owner
                </span>
              </div>

              {isPrimaryHost ? (
                <>
                  {/* Add New Co-Host Form */}
                  <form
                    onSubmit={handleAddCohostSubmit}
                    className="p-4 rounded-2xl bg-[#fbf9f5] border border-stone-200 space-y-3"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-stone-800">
                      <UserPlus className="w-4 h-4 text-[#1b4332]" />
                      <span>Add Another Person as Co-Host</span>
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

                  {/* Authorized Co-Hosts List */}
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
                    You have full permission to mark booked dates, clear reservations, and sync Booking.com. Adding or removing other co-hosts can only be managed by the primary property owner ({AUTHORIZED_HOST_EMAIL}).
                  </p>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Docked Action Footer: Always visible at bottom */}
        <div className="shrink-0 px-6 py-3.5 bg-stone-50/90 border-t border-stone-200 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              const defaults = generateDefaultBookedDates();
              onUpdateBookedDates(defaults);
              setRawText(defaults.join('\n'));
              showNotice('success', 'Reset to sample demo dates.');
            }}
            className="text-xs text-stone-500 hover:text-stone-800 underline cursor-pointer"
          >
            Reset to sample demo dates
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-[#1b4332] hover:bg-[#143527] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs"
          >
            Done &amp; Close
          </button>
        </div>
      </div>
    </div>
  );
};
