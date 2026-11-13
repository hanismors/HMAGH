import React, { useState, useEffect, useCallback } from 'react';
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
import { generateDefaultBookedDates } from './utils/calendar';
import { parseIcsContent } from './utils/ical';
import { sanitizeBookedDatesPayload } from './utils/hostAuth';
import { auth } from './firebase';
import {
  verifyHostPermissions,
  subscribeToPropertyCalendar,
  savePropertyBookedDates,
  loadPrivateHostSettings,
  savePrivateHostSettings,
  subscribeToCohosts,
  addCohostByEmail,
  removeCohostById,
  type CohostRecord,
} from './services/calendarStore';

export default function App() {
  const [bookedDates, setBookedDates] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('hma_booked_dates');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return sanitizeBookedDatesPayload(parsed);
        }
      }
    } catch {
      // fallback to generated defaults
    }
    return generateDefaultBookedDates();
  });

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
          // Load private integration URLs strictly for verified host
          const settings = await loadPrivateHostSettings().catch(() => null);
          if (settings) {
            setPrivateIcalUrl(settings.icalUrl);
            setPrivateSheetUrl(settings.sheetUrl);
          }
          // If host just authenticated from the login gate modal, transition straight into HostConfigModal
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

  // Subscribe to real-time Firestore availability calendar (public non-PII doc)
  useEffect(() => {
    const unsubscribe = subscribeToPropertyCalendar(
      (cloudDates) => {
        if (cloudDates !== null) {
          setBookedDates(cloudDates);
          try {
            localStorage.setItem('hma_booked_dates', JSON.stringify(cloudDates));
          } catch {
            // ignore storage errors
          }
        }
      },
      (err) => {
        console.warn('Firestore calendar subscription warning:', err);
      }
    );

    return () => unsubscribe();
  }, []);

  // Host-only update: saves to Cloud Firestore + localStorage cache
  const handleUpdateBookedDates = async (newDates: string[]) => {
    if (!isAuthorizedHost || !authUser) {
      setIsHostConfigOpen(false);
      setIsHostLoginOpen(true);
      return;
    }

    const sanitized = sanitizeBookedDatesPayload(newDates);
    setBookedDates(sanitized);
    try {
      localStorage.setItem('hma_booked_dates', JSON.stringify(sanitized));
    } catch {
      // ignore
    }

    setIsSavingCloud(true);
    try {
      await savePropertyBookedDates(sanitized, authUser.uid);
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
            try {
              localStorage.setItem('hma_booked_dates', JSON.stringify(merged));
            } catch {
              // ignore
            }
            if (isAuthorizedHost && authUser) {
              savePropertyBookedDates(merged, authUser.uid).catch(() => {});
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
        <Hero onCheckDatesClick={handleScrollToCalendar} />

        {/* 3. Key Highlights Bar */}
        <Highlights />

        {/* 4. Amenities & House Rules Grid */}
        <AmenitiesGrid />

        {/* 5. Interactive Availability Calendar */}
        <AvailabilityCalendar 
          bookedDates={bookedDates}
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
        isHostAuthenticated={isAuthorizedHost}
        onHostAccessClick={handleOpenHostPortal}
      />

      {/* Booking Prompt Modal (Opens when an available date is clicked) */}
      {selectedBookingDate && (
        <BookingModal 
          checkInDate={selectedBookingDate}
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

      {/* Host Dates Configuration Modal (Strictly rendered ONLY when verified as host) */}
      {isHostConfigOpen && isAuthorizedHost && (
        <HostConfigModal
          bookedDates={bookedDates}
          onUpdateBookedDates={handleUpdateBookedDates}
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
