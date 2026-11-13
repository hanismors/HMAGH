import React, { useState, useEffect, useCallback, useRef } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Highlights } from './components/Highlights';
import { AmenitiesGrid } from './components/AmenitiesGrid';
import { AvailabilityCalendar } from './components/AvailabilityCalendar';
import { LocationSection } from './components/LocationSection';
import { Footer } from './components/Footer';
import { BookingModal } from './components/BookingModal';
import { HostConfigModal } from './components/HostConfigModal';
import { HostLoginModal } from './components/HostLoginModal';
import { parseIcsContent } from './utils/ical';
import { DEFAULT_PRICING_CONFIG, type PricingConfig } from './utils/calendar';
import { sanitizeBookedDatesPayload, sanitizePricingPayload } from './utils/hostAuth';
import { auth } from './firebase';
import {
  verifyHostPermissions,
  subscribeToPropertyCalendar,
  savePropertyCalendarState,
  loadPrivateHostSettings,
  savePrivateHostSettings,
  subscribeToCohosts,
  addCohostByEmail,
  removeCohostById,
  type CohostRecord,
} from './services/calendarStore';

export default function App() {
  const [bookedDates, setBookedDates] = useState<string[]>([]);
  const [pricing, setPricing] = useState<PricingConfig>(DEFAULT_PRICING_CONFIG);
  const pricingRef = useRef<PricingConfig>(DEFAULT_PRICING_CONFIG);
  const bookedDatesRef = useRef<string[]>([]);

  useEffect(() => {
    pricingRef.current = pricing;
  }, [pricing]);

  useEffect(() => {
    bookedDatesRef.current = bookedDates;
  }, [bookedDates]);

  const [selectedBookingDate, setSelectedBookingDate] = useState<string | null>(null);
  const [isHostConfigOpen, setIsHostConfigOpen] = useState<boolean>(false);
  const [isHostLoginOpen, setIsHostLoginOpen] = useState<boolean>(false);
  const [isSyncingBookingCom, setIsSyncingBookingCom] = useState<boolean>(false);
  const [isSavingCloud, setIsSavingCloud] = useState<boolean>(false);

  // Firebase Auth & Host Role state
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAuthorizedHost, setIsAuthorizedHost] = useState<boolean>(false);
  const [isPrimaryHost, setIsPrimaryHost] = useState<boolean>(false);
  const [cohosts, setCohosts] = useState<CohostRecord[]>([]);
  const [isCheckingAuth, setIsCheckingAuth] = useState<boolean>(true);
  const [privateIcalUrl, setPrivateIcalUrl] = useState<string>('');
  const [privateSheetUrl, setPrivateSheetUrl] = useState<string>('');

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (!user) {
        setIsAuthorizedHost(false);
        setIsPrimaryHost(false);
        setCohosts([]);
        setIsHostConfigOpen(false);
        setPrivateIcalUrl('');
        setPrivateSheetUrl('');
        setIsCheckingAuth(false);
        return;
      }

      try {
        const status = await verifyHostPermissions(user);
        setIsAuthorizedHost(status.isHost);
        setIsPrimaryHost(status.isPrimaryHost);
        if (status.isHost) {
          const settings = await loadPrivateHostSettings().catch(() => null);
          if (settings) {
            setPrivateIcalUrl(settings.icalUrl);
            setPrivateSheetUrl(settings.sheetUrl);
          }
          setIsHostLoginOpen((wasOpen) => {
            if (wasOpen) {
              setIsHostConfigOpen(true);
            }
            return false;
          });
        } else {
          setIsHostConfigOpen(false);
        }
      } catch {
        setIsAuthorizedHost(false);
        setIsPrimaryHost(false);
        setIsHostConfigOpen(false);
      } finally {
        setIsCheckingAuth(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Subscribe to co-hosts list strictly when verified as Primary Host
  useEffect(() => {
    if (!isPrimaryHost) {
      setCohosts([]);
      return;
    }

    const unsubscribe = subscribeToCohosts(
      (list) => setCohosts(list),
      (err) => console.warn('Co-hosts subscription warning:', err)
    );
    return () => unsubscribe();
  }, [isPrimaryHost]);

  // Support direct ?host=1 or #host bookmark URL to open host login/portal
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('host') === '1' || window.location.hash === '#host') {
      if (isAuthorizedHost) {
        setIsHostConfigOpen(true);
      } else {
        setIsHostLoginOpen(true);
      }
    }
  }, [isAuthorizedHost]);

  // Clear any legacy local browser storage keys so no stale/demo dates remain locally
  useEffect(() => {
    try {
      localStorage.removeItem('hma_booked_dates');
      localStorage.removeItem('hma_booking_ical_url');
    } catch {
      // ignore storage restrictions
    }
  }, []);

  // Subscribe to real-time Firestore availability calendar & dynamic pricing
  useEffect(() => {
    const unsubscribe = subscribeToPropertyCalendar(
      (snapshot) => {
        if (snapshot !== null) {
          setBookedDates(snapshot.bookedDates);
          setPricing(snapshot.pricing);
        }
      },
      (err) => {
        console.warn('Firestore calendar subscription warning:', err);
      }
    );

    return () => unsubscribe();
  }, []);

  // Host-only update for booked dates: saves directly to Cloud Firestore alongside current pricing
  const handleUpdateBookedDates = async (newDates: string[]) => {
    if (!isAuthorizedHost || !authUser) {
      setIsHostConfigOpen(false);
      setIsHostLoginOpen(true);
      return;
    }

    const sanitized = sanitizeBookedDatesPayload(newDates);
    setBookedDates(sanitized);

    setIsSavingCloud(true);
    try {
      await savePropertyCalendarState(sanitized, pricingRef.current, authUser.uid);
    } finally {
      setIsSavingCloud(false);
    }
  };

  // Host-only update for standard & peak event pricing (e.g., F1/MotoGP): saves directly to Cloud Firestore
  const handleUpdatePricing = async (newPricing: PricingConfig) => {
    if (!isAuthorizedHost || !authUser) {
      setIsHostConfigOpen(false);
      setIsHostLoginOpen(true);
      return;
    }

    const sanitizedPricing = sanitizePricingPayload(
      newPricing.weekdayRate,
      newPricing.weekendRate,
      newPricing.customRates
    );
    setPricing(sanitizedPricing);

    setIsSavingCloud(true);
    try {
      await savePropertyCalendarState(bookedDatesRef.current, sanitizedPricing, authUser.uid);
    } finally {
      setIsSavingCloud(false);
    }
  };

  const handleSaveHostSettings = async (icalUrl: string, sheetUrl: string) => {
    if (!isAuthorizedHost || !authUser) return;
    setPrivateIcalUrl(icalUrl);
    setPrivateSheetUrl(sheetUrl);
    await savePrivateHostSettings(icalUrl, sheetUrl, authUser.uid);
  };

  const handleAddCohost = async (email: string, label: string) => {
    if (!isPrimaryHost || !authUser) {
      throw new Error('Only the primary property owner can add co-hosts.');
    }
    await addCohostByEmail(email, label, authUser.uid);
  };

  const handleRemoveCohost = async (cohostId: string) => {
    if (!isPrimaryHost || !authUser) {
      throw new Error('Only the primary property owner can remove co-hosts.');
    }
    await removeCohostById(cohostId);
  };

  // Live Sync with Booking.com (uses server-side proxy so secret token stays protected for guests)
  const handleSyncFromBookingCom = useCallback(async () => {
    setIsSyncingBookingCom(true);
    try {
      let icsContent = '';
      if (isAuthorizedHost && privateIcalUrl) {
        const proxyRes = await fetch(`/api/proxy-ical?url=${encodeURIComponent(privateIcalUrl)}`);
        if (proxyRes.ok) {
          icsContent = await proxyRes.text();
        }
      } else {
        const publicRes = await fetch('/api/public-booking-ical');
        if (publicRes.ok) {
          icsContent = await publicRes.text();
        }
      }

      if (icsContent) {
        const { allBookedDates } = parseIcsContent(icsContent);
        if (allBookedDates.length > 0) {
          setBookedDates((prev) => {
            const merged = sanitizeBookedDatesPayload([...prev, ...allBookedDates]);
            if (isAuthorizedHost && authUser) {
              savePropertyCalendarState(merged, pricingRef.current, authUser.uid).catch(() => {});
            }
            return merged;
          });
        }
      }
    } catch (e) {
      console.warn('Booking.com sync notice:', e);
    } finally {
      setIsSyncingBookingCom(false);
    }
  }, [isAuthorizedHost, privateIcalUrl, authUser]);

  // Run initial sync on load
  useEffect(() => {
    handleSyncFromBookingCom();
  }, [handleSyncFromBookingCom]);

  const handleOpenHostPortal = () => {
    if (isAuthorizedHost && authUser) {
      setIsHostConfigOpen(true);
    } else {
      setIsHostLoginOpen(true);
    }
  };

  const handleHostSignOut = async () => {
    setIsHostConfigOpen(false);
    await signOut(auth);
  };

  const handleScrollToCalendar = () => {
    const el = document.getElementById('availability');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#fbf9f5] text-[#292524] flex flex-col font-sans selection:bg-emerald-100 selection:text-emerald-900">
      
      {/* 1. Sticky Header */}
      <Navbar onCheckDatesClick={handleScrollToCalendar} />

      <main className="flex-grow">
        {/* 2. Hero Section */}
        <Hero onCheckDatesClick={handleScrollToCalendar} pricing={pricing} />

        {/* 3. Key Highlights Bar */}
        <Highlights />

        {/* 4. Amenities & House Rules Grid */}
        <AmenitiesGrid />

        {/* 5. Interactive Availability Calendar */}
        <AvailabilityCalendar 
          bookedDates={bookedDates}
          pricing={pricing}
          onSelectDate={(dateKey) => setSelectedBookingDate(dateKey)}
          onOpenHostConfig={handleOpenHostPortal}
          onOpenHostLogin={() => setIsHostLoginOpen(true)}
          onHostSignOut={handleHostSignOut}
          isHostAuthenticated={isAuthorizedHost}
          onRefreshBookingCom={handleSyncFromBookingCom}
          isSyncingBookingCom={isSyncingBookingCom}
        />

        {/* 6. Location & Footer */}
        <LocationSection />
      </main>

      {/* Footer */}
      <Footer
        onCheckDatesClick={handleScrollToCalendar}
        pricing={pricing}
        isHostAuthenticated={isAuthorizedHost}
        onHostAccessClick={handleOpenHostPortal}
      />

      {/* Booking Prompt Modal (Opens when an available date is clicked) */}
      {selectedBookingDate && (
        <BookingModal 
          checkInDate={selectedBookingDate}
          pricing={pricing}
          onClose={() => setSelectedBookingDate(null)}
        />
      )}

      {/* Host Authentication Gate Modal */}
      {isHostLoginOpen && (
        <HostLoginModal
          user={authUser}
          isAuthorizedHost={isAuthorizedHost}
          isCheckingAuth={isCheckingAuth}
          onClose={() => setIsHostLoginOpen(false)}
        />
      )}

      {/* Host Dates & Pricing Configuration Modal (Strictly rendered ONLY when verified as host) */}
      {isHostConfigOpen && isAuthorizedHost && (
        <HostConfigModal
          bookedDates={bookedDates}
          pricing={pricing}
          onUpdateBookedDates={handleUpdateBookedDates}
          onUpdatePricing={handleUpdatePricing}
          onClose={() => setIsHostConfigOpen(false)}
          hostEmail={authUser?.email}
          isPrimaryHost={isPrimaryHost}
          cohosts={cohosts}
          onAddCohost={handleAddCohost}
          onRemoveCohost={handleRemoveCohost}
          onSignOut={handleHostSignOut}
          initialIcalUrl={privateIcalUrl}
          initialSheetUrl={privateSheetUrl}
          onSaveSettings={handleSaveHostSettings}
          isSavingCloud={isSavingCloud}
        />
      )}

    </div>
  );
}
