# Phase 1: Competitive Research, Design Direction & Technical Approach

**Project:** Operation: Powder & Steam (Taipei · Furano · Sapporo · Taoyuan)  
**Trip Window:** Mar 27 – Apr 5, 2027 (10 days, 9 nights) · 2 adults (Jason & Nikki) + 3 kids (11, 8, 6; 6-pax room / 8-seat Delica 4WD)

---

## 1. iOS Trip-Planning Landscape (2026/2027 State)

| App | Itinerary View | Offline Access | Shared Family Link | Docs / Bookings | Map | Budget | Checklists | Widgets | Watch | Live Activities | Pricing / Friction |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Tripsy** | Polished iOS hourly timeline | Yes (Pro) | Role-based (edit vs view-only) | Attachments + email import | Basic pin view | Basic | Notes only | Lock + Home (best-in-class) | Dedicated app | Yes (flights & countdowns) | Free basic; Pro ~$40–60/yr |
| **Wanderlog** | Day list + drag-and-drop | Pro only | Real-time multi-user web + app | Email forward + attachments | Best-in-class interactive day map | Expense split + totals | Basic lists | Home widget | No | Minimal | Free generous; Pro ~$40–50/yr |
| **TripIt** | Auto-parsed chronological master list | Yes (cached) | Share master trip (Pro for groups) | Gold-standard email parsing | Basic pins | No | No | Home widget | Basic | Weak (often paired w/ Flighty) | Free basic; Pro ~$49/yr |
| **Flighty** | Flight-only timeline | Cached schedules | Flighty Friends live sharing | Airline PNRs + aircraft data | Live flight radar | No | No | Lock + Home | Best-in-class | Gold standard (Dynamic Island) | Free basic; Pro ~$60/yr |
| **Stippl** | Visual multi-stop planner | Paid tiers | Collaborative group trip | Booking links/uploads | Route + stop map | Built-in budgeter | Built-in packing | Standard | No | Minimal | Freemium / paid tiers |
| **Mindtrip** | AI chat → day-by-day draft | Weak (online AI) | Shareable web link | Basic saved items | AI-linked map | No | No | Minimal | No | No | Free / freemium |
| **Polarsteps** | Stop-based route & travelogue | Strong offline GPS tracking | "Travel Together" family group | Basic stop notes | Scenic route map | No | No | Basic | No | No | Free (monetizes print books) |
| **AllTrails (Plus/Peak)** | Trail/outdoor only (not full trip) | Regional vector maps (Plus+) | Share trail links | No | Topographic / offline GPS | No | No | Basic | Trail nav + wrong-turn alerts | Workout-style | Plus/Peak paid subscription |

**Retired / legacy note (2026):**
- **TripCase** permanently shut down on **April 1, 2025** (all data deleted).
- **Google Travel** has no standalone iOS app (Google Trips retired in 2019); web/Gmail reservations only, weak offline day planning.
- **Packing Pro / Packr** remain dedicated packing utilities (Packr adds weather + child profiles) without itinerary or booking vaults.

---

## 2. Patterns to Steal (for an iOS Home-Screen PWA)

1. **Tripsy's "Today / Up Next" Discipline:** Open directly to the active day's next anchor event, high-contrast HIG typography, tap-to-copy confirmation numbers, and per-person tags (e.g., *6yo*, *Nikki*, *All*).
2. **Flighty's Cutoff Urgency:** Treat hard operational deadlines (*BR115 check-in cutoff 15:15 → CTS car return 13:30*, *Jozankei Lagoon last entry 14:00*) as glanceable countdown banners rather than buried text.
3. **Wanderlog's Day-Scoped Geo Utility:** Group stops cleanly by day with one-tap deep-links into native Apple Maps / Google Maps (avoiding heavy embedded map SDKs while preserving instant turn-by-turn nav).
4. **TripIt's Zero-Friction Booking Vault:** One dedicated place for all flight numbers, Agoda/Trip.com IDs, check-in/out windows, and rental car specs—usable offline at an airport counter or hotel lobby.
5. **Packr / Stippl's Interactive Checklists:** Lightweight per-traveler packing and pre-trip task checklists with visual progress rings and instant tap-to-check persistence.
6. **AllTrails' Offline Confidence Signal:** Explicit `"Offline Ready"` status indicator so the family trusts the app inside Furano ski lodges, mountain roads, or basement parking garages with zero signal.

---

## 3. Gaps to Exploit (Bespoke 3-City Family Trip)

Generic apps optimize for *discovery* and *generic templates*; they fall short on **operational precision** for a multi-city family ski/onsen road trip:

- **Guardrails & Closures as First-Class UI:** Surface trip-breaking constraints directly on the relevant day/card—*Rhythm closes Mar 28 (use ATOMIC Salomon)*, *Yuiga Doxon closed Mon / Kumagera closed Wed*, *Mt. Moiwa closed Mar 29–Apr 28 (use JR Tower T38)*, *Delica 1,875 mm clears 2.05 m garage (NO roof box)*, *Skip Beitou Apr 5 (Ching Ming)*.
- **Pre-Trip Mission Control:** Elevate pre-departure blockers with hard dates (*Cancel FAV LUX Susukino Agoda 1811595694 by Mar 1*, *Taiwan multi-entry permit NT$1,000*, *amend CTS drop-off to 13:30*, and the 6 pre-bookings) to a dedicated dashboard before Mar 27, then auto-shift focus to **Today** during the trip.
- **Bilingual "Show Driver / Desk" Full-Screen Cards:** One tap expands Traditional Chinese / Japanese venue names, addresses, phone numbers (crucial for Hokkaido car-nav lookup), and booking codes in oversized legible text (e.g., *美亞商旅*, *和陽行館*, *226-1 Misawa, Tomakomai*).
- **Split-Track & Plan-B Cards:** Native support for parallel family tracks (*6yo Pandaruman 10:00–12:00* + *Nikki Sportpia walk-up Tue*) and one-tap backup swaps (*karaksa garage ↔ Repark Tanuki*, *Jozankei Lagoon ↔ Hoheikyo Onsen*).
- **Zero-Login, Zero-Paywall Family Access:** No $50/yr Pro gate for offline access, no account invites—just one clean URL added to Jason's and Nikki's iPhone Home Screens.

---

## 4. Recommended Design Direction (Visual & IA)

### Aesthetic: *"Alpine Paper & Cedar Steam"*
Apple HIG clarity tuned for **outdoor snow-glare legibility** (crisp light-mode default) with automatic dark mode for evening drives (e.g., Shirogane Blue Pond 18:00).
- **Palette:** Snow surface `#F8F9FA`, elevated white `#FFFFFF`, Deep Ink `#111827`, Slate `#475569`, **Glacier Blue** `#0284C7` (flights/ski/transit), **Onsen Amber** `#D97706` (onsen/dining/warmth), **Cutoff Vermilion** `#DC2626` (hard deadlines & closures).
- **Typography:** Native SF Pro system font stack (`-apple-system`) with `tabular-nums` for all flight times, clearance millimeters, and JPY/TWD figures.
- **iOS Ergonomics:** Frosted bottom tab bar (`env(safe-area-inset-bottom)`), 44pt+ tap targets, horizontal day-pill scrubber, and bottom-sheet drawers for booking details & bilingual driver cards.

### Information Architecture (4 Bottom Tabs)
1. **Today:** Context-aware hero—before Mar 27 shows countdown + urgent Pre-Trip Blockers; during trip shows *Now / Up Next*, dual HKG/TPE/JST clock, weather/outfit cue, and today's hard cutoffs.
2. **Plan:** 10-day timeline grouped by leg (*Taipei · Furano · Sapporo · Taoyuan*) with day scrubber, time blocks, parallel-track tags, closure warnings, Plan B toggles, and one-tap Apple/Google Maps launch.
3. **Vault:** Flights (EVA Air legs + cutoff callouts), Lodging (check-in/out + Agoda refs), Delica 4WD card (height/clearance spec + pick-up/return), tap-to-copy IDs, and full-screen bilingual Show-to-Desk cards.
4. **Prep:** Pre-trip blockers board (deadline badges), 6-item pre-booking checklist, family packing list (Adults / Kids 11·8·6 / Ski & Onsen), and quick JPY/TWD/HKD reference.

---

## 5. Recommended Technical Approach (Free Vercel + iOS PWA)

- **Framework:** Next.js App Router (static-first SSG) + TypeScript + Tailwind CSS. Zero database, zero paid APIs, fits cleanly on **Vercel Hobby (free)**.
- **Offline-First Data Architecture:**
  - All canonical trip data (schedule, bookings, constraints, bilingual cards) lives in typed local TS modules (`src/data/`) compiled directly into the app—instant load and 100% offline-guaranteed.
  - Interactive user state (blocker checkboxes, pre-booking status, packing ticks, quick notes) persists in `localStorage` (exempt from iOS Safari's 7-day purge once launched from Home Screen) with optional copy/paste state sync between Jason & Nikki.
- **iOS PWA Shell & Caching:**
  - Native `app/manifest.ts` (`display: "standalone"`, custom Apple touch icons) + `appleWebApp` metadata (`black-translucent`, `viewport-fit: cover`).
  - Minimal Service Worker (`public/sw.js`) precaching the static app shell and assets on first visit + in-app `"Offline Ready ✓"` indicator.
  - Dismissible iOS `"Share → Add to Home Screen"` coachmark (required because iOS Safari does not support `beforeinstallprompt`).
- **Compensating for iOS PWA Limits:** Because iOS PWAs cannot run native Lock Screen Live Activities, Home Widgets, or Watch apps, include a **one-tap `.ics` Calendar Export** (flights, hard cutoffs, Mar 1 FAV LUX cancel reminder) so Apple Calendar + Apple Watch deliver native Lock Screen alerts for free.
- **Access & Privacy:** Clean shareable URL, unindexed (`robots.ts` disallow all + `noindex, nofollow`). Link-only by default (zero auth friction); optional lightweight 4-digit client PIN for the Vault tab if desired for booking refs.

---

## 6. Phase 2 Proposal Outline (Architecture & Design Spec)

1. **Structured Trip Data Model:** Define TypeScript schemas for Legs, Days, Schedule Items (with parallel tracks, closure warnings, Plan B links, geo coordinates/MapCodes), Bookings, Bilingual Driver Cards, and Pre-Trip Blockers.
2. **Screen-by-Screen Wireframe & Component Spec:** Finalize layout, interaction states, design tokens, bottom-sheet anatomy, `.ics` export items, and iOS A2HS flow.
3. **Quick Alignment Decisions with Jay:** Confirm privacy mode (link-only vs Vault PIN), default packing categories, and any missing timing details before Phase 3A scaffolding.
