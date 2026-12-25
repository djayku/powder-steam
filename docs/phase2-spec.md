# Phase 2: Product Spec & Technical Architecture

**App:** Operation: Powder & Steam (Taipei · Furano · Sapporo · Taoyuan)  
**Window:** Mar 27 – Apr 5, 2027 (10 days, 9 nights) · Jason, Nikki + 3 kids (11, 8, 6)  
**Aesthetic:** *Alpine Paper & Cedar Steam* — crisp outdoor snow-glare light mode + evening dark mode, iOS HIG 5-tab bar (`Today · Plan · Vault · Prep · Quests`), `tabular-nums`, 44pt+ targets.

---

## 1. Feature Set: Must-Have MVP vs. Award-Winning Delight

| Area | Must-Have MVP (Ships First) | Award-Winning Delight (Phase 3C Polish) |
| :--- | :--- | :--- |
| **Today / Live** | Context-aware hero (Pre-Trip countdown + urgent blockers before Mar 27; live **Now / Up Next** during trip); hard-cutoff countdown banners (BR115 `15:15`, Lagoon `14:00`, Blue Pond `18:00`); dual HKT/CST (`UTC+8`) & JST (`UTC+9`) clock. | **Time-Travel Preview** toggle (simulate any trip day/hour before departure); animated spring progress bar across the current activity; weather/layering cue chip per leg. |
| **Plan / Timeline** | 10-day leg-grouped timeline (`Taipei · Furano · Sapporo · Taoyuan`); sticky day scrubber; **Split Track** filter pills (`All · Jason & Kids · Nikki`); inline closure guardrails; Plan-B quick-swap cards. | Tactile Framer Motion shared-layout pill transitions; collapsed-vs-expanded hour density toggle; "Jump to Now" floating pill when browsing other days. |
| **Driving & Nav** | One-tap Apple Maps & Google Maps launch per stop; tap-to-copy Japanese address, phone number & MapCode; pinned Delica card (`1,875 mm` vs `2.05 m` karaksa garage, **NO roof box**, CTS return `13:30 / 14:00 max`). | Full-screen high-contrast **Show-to-Desk / Car-Nav Mode** (oversized JP/ZH characters + phone digits readable from passenger seat in dim light); auto-alert banner on Sapporo check-in & Apr 4 departure days. |
| **Vault & Prep** | Offline booking cards (EVA Air `BR892/116/115/809`, Agoda `1811450849 / 1811452657 / 1811595694`, Trip.com `1658116932724665`) with tap-to-copy refs, check-in/out windows & emergency contacts; interactive Pre-Trip Blocker checklist (Mar 1 FAV LUX cancel, permit NT$1,000, CTS amend, 6 pre-bookings); Service Worker offline cache + `"Offline Ready"` badge. | One-tap **`.ics` Calendar Export** (flights, cutoffs, Mar 1 cancel) for native iOS Lock Screen & Watch alerts; family packing checklist with SVG progress rings; compact JPY/TWD/HKD quick converter. |
| **Kids Mode (`Quests`)** | Visual NatGeo-Kids-inspired **Explorer Stamp Book** (12–16 trip badges across snow, onsen, food, transit) + **Food & Onsen 5-Star Rating Board** scoped to 3 kid profiles (`11yo · 8yo · 6yo`). | Tactile animated ink-stamp physics + confetti burst on unlock; **"Kid Lock" full-screen mode** (hides Vault/Prep tabs so kids can hold the phone safely); Trip Award summary card on Apr 5. |
| **Sharing & Sync** | Zero-login read-only shareable URL (works instantly on Jason's & Nikki's iPhones); `localStorage` persistence for checklists, packing & kid stamps. | One-tap **State Snapshot Sync** (copy/paste or URL-hash payload to mirror Jason's blocker ticks or kids' stamps onto Nikki's phone with zero backend); dismissible iOS A2HS coachmark. |

---

## 2. Deep-Dive Evaluation of the 6 Core Features

### 2.1 Today / Live Companion View
- **MVP vs. Delight:** MVP auto-detects real device clock (`Intl.DateTimeFormat` with explicit `Asia/Taipei` / `Asia/Tokyo` zones) to show Pre-Trip Mission Control before Mar 27, live `Now` + `Up Next` cards + red Vermilion hard-cutoff banners during Mar 27–Apr 5, and a trip recap after Apr 5. Delight adds a hidden-in-header **Trip Simulator** (pick any date/time) for dry-running the trip at home and smooth spring transitions.
- **Data Fields Needed:** `date` (ISO `YYYY-MM-DD`), `timezone` (`Asia/Taipei` | `Asia/Tokyo`), `startTime` / `endTime` (`HH:mm`), `cutoff` (`{ time, label, severity: 'hard' | 'soft', anchorNote }`), `legId`.
- **Edge Cases:**
  - Mar 28 & Apr 4 cross timezones (`UTC+8` ↔ `UTC+9`): store every schedule item with its local `timezone` and convert using epoch timestamps so `Up Next` never jumps by ±1 hour mid-flight.
  - Phone clock left on HKG/TPE time while in Hokkaido: explicitly compute against item `timezone`, and display a subtle `"Device clock ≠ JST"` chip if offset differs.
  - Hard cutoffs: `BR115` 15:15 check-in (back-calculated from 13:30 Delica return), Jozankei Lagoon `14:00` last entry (closes 15:00), Shirogane Blue Pond `18:00` lights-on (arrive 15–20 min early for parking).
- **iOS PWA Limits:** No Lock Screen Live Activities or Home Screen widgets → mitigate with **one-tap `.ics` export** so iOS Calendar & Apple Watch deliver native alerts for flights and cutoffs.

### 2.2 Hour-by-Hour Interactive Timeline + Split Tracks
- **MVP vs. Delight:** MVP renders vertical chronological blocks per day with filter chips (`All · Jason & Kids · Nikki`), parallel side-by-side/stacked split cards (e.g., *Pandaruman 10:00–12:00* paired with *Nikki Sportpia Tue 10:00–12:00* or *Nikki Coffee & Crafts: Mori no Tokei / Ningle Terrace*), amber/red closure callouts (*Rhythm closes Mar 28*, *Yuiga Doxon closed Mon*, *Kumagera closed Wed*, *Mt. Moiwa closed Mar 29–Apr 28*, *Skip Beitou Apr 5 Ching Ming*), and inline **Plan B** toggleable backup cards (*karaksa garage ↔ Repark Tanuki*, *Lagoon ↔ Hoheikyo Onsen*). Delight adds Framer Motion `layoutId` track filtering and compact/expanded timeline density.
- **Data Fields Needed:** `track` (`'all' | 'ski' | 'nikki'`), `parallelGroupId?`, `category`, `guardrail?` (`{ type: 'closure' | 'age' | 'booking', text }`), `planB?` (`{ title, note, nav }`), `costEstimate?`, `bookingRefId?`.
- **Edge Cases:**
  - Overlapping times across split tracks (e.g., Tue Mar 30 `10:00–12:00` Pandaruman + Sportpia): group by `parallelGroupId` when filter = `All` so both render cleanly as a 2-column split card instead of looking like a scheduling conflict.
  - Pandaruman 6yo Grade 1 eligibility + Sportpia min-2-pax walk-up uncertainty: flag both with `tentative` badges and clear fallback notes.
- **iOS PWA Limits:** Horizontal day-scrubber can conflict with Safari's left-edge back-swipe gesture → use `touch-action: pan-x` and generous left padding (`16px`).

### 2.3 Japan Driving & Navigation Helper
- **MVP vs. Delight:** MVP embeds a compact **Nav Action Strip** on every stop and a dedicated **Delica 4WD Panel** in `Vault` (and pinned quick-pill on driving days Mar 28–Apr 4): one-tap Apple Maps (`maps://?q=...&ll=...`) & Google Maps (`https://www.google.com/maps/search/?api=1&query=...`), one-tap copy for **Japanese address**, **10-digit phone number** (primary Hokkaido car-nav lookup method), and **MapCode** (`TBD` slots flagged clearly for pre-trip fill-in if not verified), plus the persistent **2.05 m Clearance Guardrail** (`Delica 1,875 mm — NO ROOF BOX`, backup `Repark Tanuki`) and **Apr 4 Return Cutoff** (`13:30 target / 14:00 max` at `226-1 Misawa, Tomakomai`). Delight adds full-screen high-contrast **Car-Nav / Show-to-Desk** view with rotated/oversized typography.
- **Data Fields Needed:** `nav: { lat, lng, queryEn, nameLocal, addressLocal, phone?, mapCode?, parkingNote?, driveMinsFromPrev? }`.
- **Edge Cases:**
  - Zero cell signal near Shirogane Blue Pond / mountain passes: Apple/Google Maps links require cached offline maps inside those native apps (add a pre-trip checklist item to download Hokkaido offline area in Google Maps before flying!), while Japanese phone numbers & MapCodes work **100% offline** in the Delica's built-in GPS.
  - iOS `navigator.clipboard.writeText` can reject in non-gesture contexts → always trigger synchronously inside `onClick` with a textarea fallback + confirmation toast.
- **iOS PWA Limits:** Standalone PWAs open `maps://` natively via `window.location.href` or `<a href>`, while `https://maps.google.com` opens Google Maps via Universal Links if installed (else Safari in-app browser). Avoid `target="_blank"` on `maps://` to prevent blank white tabs on iOS.

### 2.4 Offline-First Vault & Pre-Trip Blocker Checklist
- **MVP vs. Delight:** MVP compiles all flights (`BR892`, `BR116`, `BR115`, `BR809`), lodging (`Mayer Inn` in 15:00/out 11:00, `The Shimmer Furano` Agoda `1811450849`, `karaksa hotel Sapporo`, `Villa Bon Moment` Agoda `1811452657` in 18:00/out 12:00), rental (`BE KOBE Delica` Trip.com `1658116932724665`), emergency contacts (JP `110`/`119`/JNTO, TW `110`/`119`, EVA Air, BE KOBE, lodging desks), and the interactive **Pre-Trip Blocker Checklist**:
  1. Cancel **FAV LUX Sapporo Susukino** (Agoda `1811595694`) — **HARD DEADLINE Mar 1, 2027**
  2. Taiwan multi-entry permit (**NT$1,000**)
  3. Amend **BE KOBE CTS drop-off** to `13:30`
  4. **6 Pre-Bookings:** Yakiniku Tokuju · Sennari · Xpark · Furano Cheese Factory · ATOMIC Salomon Station · Pandaruman (confirm 6yo Grade 1)
  - Cached via hand-crafted Service Worker (`public/sw.js`) precaching all static routes/chunks + `"Offline Ready ✓"` indicator. Delight adds `.ics` export for the Mar 1 cancel & flight cutoffs + packing list.
- **Data Fields Needed:** `Booking` (`id, type, title, localName, provider, refCode, checkIn, checkOut, addressLocal, phone, status: 'confirmed' | 'action-required' | 'to-cancel', notes[]`), `BlockerItem` (`id, title, group: 'critical' | 'prebook' | 'prep', dueDate?, refCode?, cost?, note`).
- **Edge Cases:**
  - `FAV LUX` (`1811595694`) must be visually distinct (`TO CANCEL BY MAR 1` red pill) so nobody accidentally navigates to it in Sapporo!
  - Service Worker stale cache after a trip-data edit: version the cache key (`powder-steam-v1`) and auto-claim/reload cleanly when a new deploy is detected while online.
- **iOS PWA Limits:** Service Worker only activates over HTTPS (Vercel production) or `localhost`. First visit must happen **online** before boarding so the SW installs and caches the app shell; display a clear status badge (`Caching…` → `Offline Ready ✓`).

### 2.5 Kids Mode ('Explorer Quests')
- **MVP vs. Delight:** MVP ships a joyful, tactile NatGeo-Kids-inspired `Quests` tab with:
  - **3 Kid Profile Switchers** (`Explorer 11`, `Explorer 8`, `Explorer 6` — editable nicknames stored locally).
  - **Visual Stamp Passport** (e.g., *Night Market Taster*, *First Snow Run*, *Blue Pond Glow*, *Onsen Steam Master*, *Cheese Maker*, *Soup Curry Brave*, *Xpark Diver*, *Delica Co-Pilot*) with custom crisp inline SVG stamps (zero heavy image downloads).
  - **Food & Onsen Rating Board** (1–5 stars + quick reaction tags like *Yummy / Too Hot / Best Ever*) for key meals & baths (Ningxia Night Market, Kumagera, Yuiga Doxon, Sennari, Torasoba, GARAKU, Tokuju, Shisai-no-Yu, Aonobi Yuyu, Jozankei Lagoon).
  - Delight adds Framer Motion ink-stamp slam animation, confetti bursts, and a **"Kid Lock"** fullscreen toggle (requires long-press to exit back to Vault/Prep).
- **Data Fields Needed:** `ExplorerQuest` (`id, title, legId, icon, prompt, points`), `RateableSpot` (`id, name, kind: 'food' | 'onsen', legId, dayNumber`), `KidState` (`kidId, nickname, unlockedQuestIds[], ratings: Record<spotId, { stars: number, tag?: string }>`).
- **Edge Cases:**
  - 6-year-old pre-reader usability: rely on bold icons, large 56pt stamp buttons, and color-coded leg bands—never dense paragraphs.
  - Shared single-device vs multi-device use: kids share Jason's or Nikki's phone, so switching kid avatars must be 1 tap at the top with distinct accent colors per child.
- **iOS PWA Limits:** Web Haptics (`navigator.vibrate`) is **unsupported on iOS Safari** → compensate with crisp visual micro-animations (spring scale + stamp pop) and optional subtle Web Audio click/chime (muted by default).

### 2.6 Zero-Friction Sharing
- **MVP vs. Delight:** MVP deploys as a clean, unindexed (`robots.txt` disallow + `noindex, nofollow`) static URL on Vercel Hobby—open the link on Jason's or Nikki's iPhone, add to Home Screen, done. Zero accounts, zero passwords, zero DB costs. All user toggles (blockers, packing, stamps, ratings) save immediately to `localStorage`. Delight adds a **"Sync with Partner"** drawer: generates a compressed base64 URL hash (`#sync=...`) or copyable code so Jason can AirDrop/WhatsApp updated blocker ticks or kid stamps to Nikki in 2 taps.
- **Data Fields Needed:** `LocalUserState` (`version: 1, updatedAt, completedBlockerIds[], checkedPackingIds[], kids: Record<KidId, KidState>, planBSwaps: Record<itemId, boolean>`).
- **Edge Cases:**
  - Importing a partner's sync link shouldn't silently wipe local kid stamps → show a simple merge confirmation (`Merge new stamps & ticks` vs `Replace all`).
  - Privacy of Agoda/Trip.com booking numbers on a public URL: `noindex` + unguessable project subdomain keeps it unlisted; optionally add an env-gated client-side 4-digit Vault blur/unblur toggle if Jay wants extra shoulder-surfing protection (confirm before Phase 3B).
- **iOS PWA Limits:** Safari's **ITP 7-day eviction** wipes `localStorage` if a site is only visited in a browser tab and left unused for 7 days; **Home Screen installed PWAs are exempt** in modern iOS—making the A2HS coachmark + Sync export key safeguards.

---

## 3. Lightweight Tech Stack & iOS Safari Limits

| Layer | Choice | 1-Line Justification |
| :--- | :--- | :--- |
| **Framework** | **Next.js (App Router, static-first)** | Pre-renders all routes to ultra-fast static HTML/JS with zero server runtime needed on Vercel Hobby. |
| **Language** | **TypeScript (strict)** | Catches date/timezone, booking-ref, and split-track mismatches at compile time before the trip. |
| **Styling** | **Tailwind CSS** | Rapid HIG-grade mobile tokens, `safe-area-inset` utilities, and zero-bloat purged CSS. |
| **Motion** | **Framer Motion** | Lightweight spring drawers, shared-layout filter pills, and tactile stamp animations at 60fps. |
| **Data & State** | **Typed TS modules (`src/data/`) + `localStorage`** | 100% offline-guaranteed trip truth with zero database, zero auth, and zero paid API keys. |
| **Offline / PWA** | **Next `manifest.ts` + minimal `public/sw.js`** | Precaches static shell & assets on first load without fragile webpack PWA plugin bloat. |
| **Hosting** | **Vercel Hobby (Free)** | Instant HTTPS (required for Service Workers) and zero-cost static CDN hosting. |

### iOS Safari / PWA Constraints & Mitigations
- **No Native Widgets / Live Activities / Watch App:** Mitigated by one-tap **`.ics` calendar file generation** (client-side Blob download) for flights, hard cutoffs, and the Mar 1 FAV LUX cancellation reminder—leveraging Apple Calendar & Watch natively.
- **7-Day `localStorage` Eviction (Safari Tab):** iOS Safari purges script storage after 7 days of non-use in regular browser tabs, whereas **Home Screen standalone PWAs retain storage**. Mitigated by guiding installation + offering copy/paste State Snapshot backup.
- **No `beforeinstallprompt` Event:** iOS Safari does not fire Chrome's install prompt. Mitigated by a clean, dismissible **iOS A2HS Coachmark** (`Tap Share → Add to Home Screen`) shown only on iOS Safari when not in standalone mode.
- **No Haptic `navigator.vibrate` / Limited Background Push:** Skip Web Push completely (no backend); rely on Framer Motion visual feedback and `.ics` alerts.

---

## 4. Proposed File Tree & TypeScript Data Models

### File Tree
```text
/Users/jay/Projects/powder-steam/
├── app/
│   ├── layout.tsx              # Apple PWA meta, viewport-fit=cover, fonts, SW registrar
│   ├── manifest.ts             # Standalone PWA manifest + icons
│   ├── robots.ts               # Disallow all (unindexed family URL)
│   ├── globals.css             # Alpine Paper & Cedar Steam CSS tokens + safe-area helpers
│   ├── page.tsx                # Tab 1: Today / Live Companion (Pre-Trip / Live / Post-Trip)
│   ├── plan/page.tsx           # Tab 2: 10-Day Timeline + Split Tracks + Plan-B + Nav
│   ├── vault/page.tsx          # Tab 3: Bookings, Delica 4WD Helper, Emergency, Show-to-Desk
│   ├── prep/page.tsx           # Tab 4: Pre-Trip Blockers, 6 Pre-Bookings, Packing, .ics Export
│   └── quests/page.tsx         # Tab 5: Kids Mode (Explorer Quests + Food/Onsen Ratings)
├── src/
│   ├── data/
│   │   ├── trip.ts             # Trip metadata, legs, travelers, emergency contacts
│   │   ├── schedule.ts         # 10 days & hourly items (split tracks, cutoffs, guardrails, nav)
│   │   ├── bookings.ts         # EVA flights, 4 stays (+ FAV LUX cancel), BE KOBE Delica
│   │   ├── blockers.ts         # Pre-trip blockers, 6 pre-bookings, default packing list
│   │   └── quests.ts           # Explorer stamps & rateable food/onsen spots
│   ├── types/trip.ts           # All core TypeScript interfaces
│   ├── lib/
│   │   ├── time.ts             # Timezone-safe Now/Up-Next & cutoff countdown helpers
│   │   ├── storage.ts          # localStorage wrapper + URL-hash/JSON partner sync
│   │   ├── maps.ts             # Apple Maps / Google Maps deep-link & clipboard builders
│   │   └── ics.ts              # Client-side .ics calendar generator (flights + cutoffs)
│   └── components/
│       ├── shell/              # BottomTabBar, OfflineBadge, A2HSCoachmark, TimeSimulator
│       ├── today/              # UpNextCard, CutoffBanner, DualClock
│       ├── plan/               # DayScrubber, TimelineItem, SplitTrackRow, NavActionStrip
│       ├── vault/              # BookingCard, DelicaSpecCard, ShowToDeskSheet
│       ├── prep/               # BlockerList, PackingAccordion, IcsExportButton
│       └── quests/             # KidProfileBar, StampGrid, RatingBoard, KidLockBar
└── public/
    ├── sw.js                   # Versioned cache-first/stale-while-revalidate Service Worker
    └── icons/                  # 180px apple-touch-icon, 192px & 512px PWA icons
```

*(Note: `tsconfig.json` maps `@/*` → `./src/*` cleanly alongside root `app/`.)*

### Core TypeScript Data Model (`src/types/trip.ts`)
```ts
export type TimeZoneId = 'Asia/Taipei' | 'Asia/Tokyo';
export type LegId = 'taipei' | 'furano' | 'sapporo' | 'taoyuan';
export type TrackId = 'all' | 'ski' | 'nikki';
export type KidId = 'kid-11' | 'kid-8' | 'kid-6';

export interface Trip {
  title: string;
  startDate: string; // '2027-03-27'
  endDate: string;   // '2027-04-05'
  legs: TripLeg[];
  emergencyContacts: { label: string; region: 'JP' | 'TW' | 'Airline'; phone: string; note?: string }[];
}

export interface TripLeg {
  id: LegId;
  name: string;
  localName: string;
  startDate: string;
  endDate: string;
  timezone: TimeZoneId;
  accent: 'glacier' | 'amber' | 'slate';
}

export interface NavTarget {
  queryEn: string;
  nameLocal: string;
  addressLocal: string;
  lat: number;
  lng: number;
  phone?: string;          // Primary input for Hokkaido car-nav GPS
  mapCode?: string;        // Optional Japan MapCode
  parkingNote?: string;    // e.g. '2.05m vertical garage (Delica 1,875mm OK, NO roof box)'
  driveMinsFromPrev?: number;
}

export interface ScheduleItem {
  id: string;
  startTime: string;       // 'HH:mm' local to day.timezone
  endTime?: string;
  title: string;
  subtitle?: string;
  category: 'flight' | 'lodging' | 'drive' | 'ski' | 'onsen' | 'dining' | 'sight' | 'shop';
  track: TrackId;
  parallelGroupId?: string; // Pairs split-track items side-by-side when filter='all'
  cutoff?: { time: string; label: string; severity: 'hard' | 'soft' };
  guardrail?: { kind: 'closure' | 'clearance' | 'age' | 'booking'; text: string };
  planB?: { title: string; note: string; nav?: NavTarget };
  nav?: NavTarget;
  bookingId?: string;
}

export interface TripDay {
  dayNumber: number;       // 1..10
  date: string;            // 'YYYY-MM-DD'
  weekday: string;         // 'Sat'
  legId: LegId;
  timezone: TimeZoneId;
  headline: string;
  drivingDay?: boolean;
  items: ScheduleItem[];
}

export interface Booking {
  id: string;
  kind: 'flight' | 'lodging' | 'car';
  title: string;
  localName?: string;
  provider: string;        // 'EVA Air' | 'Agoda' | 'Trip.com'
  refCode: string;
  status: 'confirmed' | 'to-cancel' | 'amend-needed';
  checkIn?: string;
  checkOut?: string;
  specs?: string[];        // e.g. ['1,875 mm height', 'NO roof box', 'Return 13:30 / 14:00 max']
  nav?: NavTarget;
  notes?: string[];
}

export interface BlockerItem {
  id: string;
  group: 'critical' | 'prebook' | 'prep';
  title: string;
  dueDate?: string;        // e.g. '2027-03-01'
  refCode?: string;
  costNote?: string;
  note?: string;
}

export interface ExplorerQuest {
  id: string;
  title: string;
  legId: LegId;
  emoji: string;
  prompt: string;
}

export interface RateableSpot {
  id: string;
  name: string;
  kind: 'food' | 'onsen';
  legId: LegId;
  dayNumber: number;
}

export interface LocalUserState {
  version: 1;
  updatedAt: string;
  completedBlockerIds: string[];
  checkedPackingIds: string[];
  planBSwaps: Record<string, boolean>;
  kids: Record<KidId, {
    name: string;
    age: 11 | 8 | 6;
    unlockedQuestIds: string[];
    ratings: Record<string, { stars: number; tag?: string }>;
  }>;
}
```

---

## 5. Phase 3 Build Plan (3A / 3B / 3C)

- **Phase 3A — Core Shell, Data & Live Timeline:** Scaffold Next.js + TS + Tailwind + Framer Motion; configure `manifest.ts`, `robots.ts`, `sw.js`, and design tokens; populate all `src/data/*` modules from `trip-context.md`; ship the 5-tab iOS shell, **Today** (Pre-Trip / Live Up Next / hard cutoffs / dual clock), and **Plan** (10-day timeline, split tracks, closure guardrails, Plan-B swaps, Japan Driving & Nav Action Strips). Verify `tsc --noEmit` + `npm run build`.
- **Phase 3B — Vault, Prep & iOS Offline Ergonomics:** Build **Vault** (EVA flights, Agoda/Trip.com cards, Delica clearance & CTS return card, emergency contacts, tap-to-copy toasts, full-screen bilingual Show-to-Desk sheet), **Prep** (interactive Pre-Trip Blockers, 6 Pre-Bookings, family packing list, quick JPY/TWD/HKD converter), one-tap **`.ics` calendar export**, `"Offline Ready ✓"` indicator, and dismissible iOS A2HS coachmark. Verify build.
- **Phase 3C — Kids Mode, Partner Sync & Polish:** Build **Quests** (3 kid profiles, NatGeo-inspired SVG Stamp Book, Food & Onsen 5-star rating board, Kid Lock mode), add **Partner State Sync** (URL-hash / copy-paste merge) + **Time-Travel Simulator** for pre-trip previewing, refine Framer Motion micro-interactions & dark-mode/snow-glare contrast, and run final `tsc --noEmit` + `npm run build` QA.
