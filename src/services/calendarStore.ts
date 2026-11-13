import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  serverTimestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  emailToCohostDocId,
  isAuthorizedHostEmail,
  normalizeEmail,
  sanitizeBookedDatesPayload,
  sanitizeCohostInput,
  sanitizeHostSettingsPayload,
  sanitizePricingPayload,
} from '../utils/hostAuth';
import { DEFAULT_PRICING_CONFIG, type PricingConfig } from '../utils/calendar';

export const PROPERTY_DOC_ID = 'hma-guesthouse';
const PROPERTY_PATH = `properties/${PROPERTY_DOC_ID}`;
const HOST_SETTINGS_PATH = `hostSettings/${PROPERTY_DOC_ID}`;

export interface HostPermissionStatus {
  isHost: boolean;
  isPrimaryHost: boolean;
}

export interface CohostRecord {
  id: string;
  email: string;
  label: string;
  role: 'cohost';
}

export interface PropertyCalendarSnapshot {
  bookedDates: string[];
  pricing: PricingConfig;
}

/**
 * Verifies whether the signed-in Firebase user is:
 * 1. The primary verified host (hanismors18@gmail.com)
 * 2. A co-host authorized by email in /cohosts/{emailDocId}
 * 3. Listed by UID in /admins/{uid}
 */
export async function verifyHostPermissions(user: User | null): Promise<HostPermissionStatus> {
  if (!user || !user.emailVerified || !user.email) {
    return { isHost: false, isPrimaryHost: false };
  }

  if (isAuthorizedHostEmail(user.email, user.emailVerified)) {
    return { isHost: true, isPrimaryHost: true };
  }

  const cohostDocId = emailToCohostDocId(user.email);
  const cohostPath = `cohosts/${cohostDocId}`;
  try {
    const cohostSnap = await getDoc(doc(db, 'cohosts', cohostDocId));
    if (cohostSnap.exists() && cohostSnap.data()?.email === normalizeEmail(user.email)) {
      return { isHost: true, isPrimaryHost: false };
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, cohostPath);
  }

  const adminPath = `admins/${user.uid}`;
  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    if (adminSnap.exists()) {
      return { isHost: true, isPrimaryHost: false };
    }
    return { isHost: false, isPrimaryHost: false };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, adminPath);
  }
}

/**
 * Subscribes to the public availability & pricing document (/properties/hma-guesthouse).
 */
export function subscribeToPropertyCalendar(
  onData: (data: PropertyCalendarSnapshot | null) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, 'properties', PROPERTY_DOC_ID),
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      const data = snapshot.data();
      const bookedDates = Array.isArray(data?.bookedDates)
        ? sanitizeBookedDatesPayload(data.bookedDates)
        : [];
      const pricing = sanitizePricingPayload(
        typeof data?.weekdayRate === 'number' ? data.weekdayRate : DEFAULT_PRICING_CONFIG.weekdayRate,
        typeof data?.weekendRate === 'number' ? data.weekendRate : DEFAULT_PRICING_CONFIG.weekendRate,
        data?.customRates && typeof data.customRates === 'object' ? data.customRates : {}
      );
      onData({ bookedDates, pricing });
    },
    (error) => {
      if (onError) {
        onError(error);
      }
      handleFirestoreError(error, OperationType.GET, PROPERTY_PATH);
    }
  );
}

/**
 * Saves bookedDates and pricing config to Firestore. Protected by firestore.rules.
 */
export async function savePropertyCalendarState(
  bookedDates: string[],
  pricing: PricingConfig,
  uid: string
): Promise<{ bookedDates: string[]; pricing: PricingConfig }> {
  const sanitizedDates = sanitizeBookedDatesPayload(bookedDates);
  const sanitizedPricing = sanitizePricingPayload(
    pricing.weekdayRate,
    pricing.weekendRate,
    pricing.customRates
  );
  try {
    await setDoc(doc(db, 'properties', PROPERTY_DOC_ID), {
      bookedDates: sanitizedDates,
      weekdayRate: sanitizedPricing.weekdayRate,
      weekendRate: sanitizedPricing.weekendRate,
      customRates: sanitizedPricing.customRates,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    return { bookedDates: sanitizedDates, pricing: sanitizedPricing };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, PROPERTY_PATH);
  }
}

/**
 * Loads private host integration URLs (/hostSettings/hma-guesthouse).
 */
export async function loadPrivateHostSettings(): Promise<{
  icalUrl: string;
  sheetUrl: string;
} | null> {
  try {
    const snap = await getDoc(doc(db, 'hostSettings', PROPERTY_DOC_ID));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      icalUrl: typeof data?.icalUrl === 'string' ? data.icalUrl : '',
      sheetUrl: typeof data?.sheetUrl === 'string' ? data.sheetUrl : '',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, HOST_SETTINGS_PATH);
  }
}

/**
 * Saves private host integration URLs (/hostSettings/hma-guesthouse).
 */
export async function savePrivateHostSettings(
  icalUrl: string,
  sheetUrl: string,
  uid: string
): Promise<void> {
  const sanitized = sanitizeHostSettingsPayload(icalUrl, sheetUrl);
  try {
    await setDoc(doc(db, 'hostSettings', PROPERTY_DOC_ID), {
      icalUrl: sanitized.icalUrl,
      sheetUrl: sanitized.sheetUrl,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, HOST_SETTINGS_PATH);
  }
}

/**
 * Subscribes to /cohosts collection (MUST only be called when isPrimaryHost === true).
 */
export function subscribeToCohosts(
  onCohosts: (records: CohostRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, 'cohosts'),
    (snapshot) => {
      const items: CohostRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          email: typeof data?.email === 'string' ? data.email : '',
          label: typeof data?.label === 'string' ? data.label : 'Co-Host',
          role: 'cohost',
        };
      });
      items.sort((a, b) => a.email.localeCompare(b.email));
      onCohosts(items);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, 'cohosts');
    }
  );
}

/**
 * Adds a co-host by Google email address (primary host only).
 */
export async function addCohostByEmail(
  email: string,
  label: string,
  addedByUid: string
): Promise<CohostRecord> {
  const clean = sanitizeCohostInput(email, label);
  if (!clean) {
    throw new Error('Please enter a valid Google email address (different from the primary owner).');
  }
  const docPath = `cohosts/${clean.docId}`;
  try {
    await setDoc(doc(db, 'cohosts', clean.docId), {
      email: clean.email,
      label: clean.label,
      role: 'cohost',
      addedBy: addedByUid,
      createdAt: serverTimestamp(),
    });
    return {
      id: clean.docId,
      email: clean.email,
      label: clean.label,
      role: 'cohost',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

/**
 * Removes an authorized co-host (primary host only).
 */
export async function removeCohostById(cohostId: string): Promise<void> {
  const docPath = `cohosts/${cohostId}`;
  try {
    await deleteDoc(doc(db, 'cohosts', cohostId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
