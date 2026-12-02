# HMA Guesthouse — Sepang Homestay Website & Availability Portal

Official landing page, live reservation availability calendar, and host management portal for **HMA Guesthouse** — a fully furnished 2-bedroom, 1-bathroom single-story family homestay located in **Kampung Baru Lanjut, 43900 Sepang, Selangor, Malaysia**, minutes from KLIA/KLIA2 and the Sepang International Circuit.

---

## Property Overview

- **Location:** 2417, Jalan 1, Kampung Baru Lanjut, 43900 Sepang, Selangor, Malaysia
- **Proximity:** ~14 mins to KLIA / KLIA2 · ~10 mins to Sepang International Circuit
- **Capacity & Layout:** 2 Bedrooms · 1 Bathroom · Comfortably fits up to **6 adults**
- **Amenities:** Fully furnished home, fully equipped kitchen, and living hall with TV, refrigerator, washing machine, Wi-Fi, air conditioning, and gated private parking
- **Direct Rates:**
  - **Weekday (Sun–Thu):** RM 200 / night
  - **Weekend (Fri–Sat):** RM 220 / night
  - **Peak / Event Overrides:** Custom nightly rates configurable by the host for F1, MotoGP, or holiday dates
- **Direct Contact / WhatsApp:** `+60 19-279 7339`

---

## Key Features

### Guest Experience
- **Dual Language (`EN | BM`):** Instant site-wide toggle between English (default) and Bahasa Melayu across all sections, calendar labels, booking modal, and WhatsApp message templates.
- **Interactive Availability Calendar:** Displays real-time availability, weekday/weekend/peak event nightly rates, and color-coded status indicators optimized for both mobile and desktop screens.
- **Direct WhatsApp Booking Inquiry:** Clicking any available date opens a booking estimator (`BookingModal`) with night-by-night rate breakdown, guest count selector, special arrival notes, and one-tap prefilled WhatsApp inquiry (plus copy-to-clipboard fallback).
- **Location & Arrival Guide:** Embedded Google Map, one-tap Google Maps / Waze links, copyable address, key drive times, and a night-time check-in advisory.

### Host & Co-Host Portal (Authenticated)
- **Strict Role-Based Access Control:** Gated via Firebase Authentication (Google Sign-In) and Firestore Security Rules (`firestore.rules`). Only the primary property owner and explicitly added co-hosts can modify dates, rates, or sync settings.
- **Date Range Blocking:** Quickly mark or unmark check-in/check-out ranges with quick presets (This Weekend, Next Weekend, 3 Nights, 7 Nights) and stay-night vs. inclusive-day rules.
- **Dynamic & Peak Event Pricing (`Rates & F1`):** Update standard weekday/weekend rates or apply custom nightly rates across date ranges for F1, MotoGP, or school holidays.
- **Booking.com / iCal Two-Way Sync:** Import booked dates from a Booking.com `.ics` export URL (via built-in dev proxy `/api/proxy-ical` & `/api/public-booking-ical`) or uploaded `.ics` files, and export direct reservations as an `.ics` feed.
- **Google Sheet & Bulk Text Import:** Sync dates from a published Google Sheet CSV link or paste `YYYY-MM-DD` date lists directly.
- **Co-Host Management:** Primary owner can grant or revoke co-host access by Google email address.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React
- **Backend & Persistence:** Firebase Authentication & Cloud Firestore
- **Testing:** Node built-in test runner (`node:test`) executed via `tsx`

---

## Project Structure

```text
├── public/
│   ├── favicon.ico
│   └── googleb19fb33ee971da1e.html   # Google Search Console verification file
├── src/
│   ├── components/
│   │   ├── Navbar.tsx                # Sticky header with EN | BM switcher
│   │   ├── Hero.tsx                  # Property hero, rates, and primary CTAs
│   │   ├── Highlights.tsx            # Key stay highlights bar
│   │   ├── AmenitiesGrid.tsx         # Gallery, facilities & house rules
│   │   ├── AvailabilityCalendar.tsx  # Live calendar grid & host login trigger
│   │   ├── BookingModal.tsx          # Date inquiry, price breakdown & WhatsApp CTA
│   │   ├── LocationSection.tsx       # Address, map, Waze/Maps links & night advisory
│   │   ├── Footer.tsx                # Contact info, links & host access entry
│   │   ├── HostLoginModal.tsx        # Google sign-in gate for host portal
│   │   └── HostConfigModal.tsx       # Host dashboard (dates, rates, iCal, co-hosts)
│   ├── i18n/
│   │   ├── LanguageContext.tsx       # Language state provider (en / ms)
│   │   └── translations.ts           # Full English & Bahasa Melayu copy
│   ├── services/
│   │   └── calendarStore.ts          # Firestore reads/writes & host verification
│   ├── utils/
│   │   ├── calendar.ts               # Date math, pricing engine & WhatsApp builder
│   │   ├── hostAuth.ts               # Host email helpers & payload sanitization
│   │   ├── ical.ts                   # iCal (.ics) parser & generator
│   │   └── *.test.ts                 # Unit tests for calendar, iCal & host auth
│   ├── firebase.ts                   # Firebase SDK initialization
│   ├── App.tsx                       # Root application state & Firestore subscriptions
│   └── index.css                     # Tailwind CSS v4 entry styles
├── firebase-blueprint.json           # Firestore data model schema
├── firestore.rules                   # Firestore security rules
├── vite.config.ts                    # Vite config & iCal CORS proxy middleware
└── package.json
```

---

## Firestore Data Model

Defined in `firebase-blueprint.json` and secured by `firestore.rules`:

- **`/properties/hma-guesthouse`** — Publicly readable (zero PII) availability (`bookedDates`) and pricing (`weekdayRate`, `weekendRate`, `customRates`); writable only by verified hosts/co-hosts.
- **`/hostSettings/{settingId}`** — Private host-only settings storing Booking.com iCal URL and Google Sheet CSV URL.
- **`/cohosts/{cohostId}`** — Authorized co-host Google email registry (managed exclusively by the primary owner).
- **`/admins/{adminId}`** — Authorized host/co-host UID registry.

---

## Getting Started

### Prerequisites
- Node.js 20+
- npm (or Bun)
- Firebase project configured in `firebase-applet-config.json`

### Installation & Local Development

```bash
# Install dependencies
npm install

# Start the development server on http://localhost:3000
npm run dev
```

### Build, Lint & Tests

```bash
# Type-check with TypeScript
npm run lint

# Build production bundle
npm run build

# Preview production build
npm run preview

# Run unit tests (calendar pricing, iCal sync, and host auth sanitization)
npx --yes tsx --test src/utils/calendar.test.ts src/utils/ical.test.ts src/utils/hostAuth.test.ts
```

---

## Accessing the Host Portal

1. Click **Host Login** below the availability calendar (or **Host Access** in the footer), or navigate directly to `/?host=1` or `/#host`.
2. Sign in with the primary owner's Google account or an authorized co-host Google account.
3. Manage booked dates, standard & F1/event rates, Booking.com iCal sync, and co-hosts directly from the modal — all changes sync in real time to Cloud Firestore.
