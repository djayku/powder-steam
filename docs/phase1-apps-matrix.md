# Phase 1: Top 10 iOS Travel & Itinerary Apps Matrix

*Extends [phase1-research.md](./phase1-research.md) (adds Tripomatic, Roadtrippers, Triply and verifies 2025/2026 iOS updates without duplicating the design/tech blueprint).*

---

## 1. Comparison Matrix (Top 10 iOS Travel Apps)

| App | Core Strength | Signature iOS UI/UX Pattern | Offline Capability | Sharing / Collaboration | Biggest Flaw |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Flighty** | Predictive flight tracking, ML delay reasons & Connection Assistant | Dynamic Island Live Activities, Lock Screen countdown cards, CarPlay pickup mirror & Flighty Passport | Cached schedules & historical logs (no live radar/alerts offline) | Flighty Friends live flight sharing & calendar sync | Flights only—zero hotels, cars, or day itinerary; ~$60/yr Pro gate for live alerts |
| **Tripsy** | Native Apple-first itinerary & flight organizer | Crisp iOS HIG hourly timeline, best-in-class Lock/Home widgets & Apple Watch app | Full offline itinerary & attachments (Pro only) | Role-based co-traveler invites (edit vs view-only) | Offline access, flight alerts & unlimited docs locked behind ~$40–60/yr Pro; basic maps |
| **Wanderlog** | Map-linked day planning & route optimization | Synchronized split-view day list + color-coded interactive pins & drag-and-drop reordering | Offline maps & itinerary access (Pro only) | Real-time Google-Docs-style multi-user editing & expense split | Offline paywalled (~$40–50/yr); UI feels dense and cluttered on smaller iPhone screens |
| **TripIt** | Zero-friction confirmation vault & auto-parsing | iOS Apple Intelligence parsing (emails/PDFs/screenshots), Liquid Glass refresh & indoor airport maps | Reliable local cache of full itinerary & booking refs on free tier | Master trip link sharing; group sync & Pro alerts require paid tier | Utilitarian list layout is weak for visual day planning; Pro (~$49/yr) needed for real-time alerts |
| **Mindtrip** | AI-first conversational trip drafting | Chat-to-itinerary cards that convert prompts directly into clickable day plans & interactive pins | Weak—cloud/AI-dependent with limited offline usability | Shareable web links & collaborative trip boards | Unreliable for rigid pre-booked logistics (exact cutoffs, PNR vaults, offline mountain use) |
| **Polarsteps** | Automatic GPS travelogue & scenic route storytelling | Continuous route map with 3D terrain Trip Reels, desktop-to-iOS planner & opt-in AI drafts | Strong offline GPS route tracking & stop journaling | "Travel Together" group trips with granular live-location privacy | Optimized for broad multi-stop memories, not hour-by-hour execution or booking vaults |
| **Stippl** | Visual multi-stop planner blending social reels, budget & packing | Creator guide imports dropped into visual timeline cards with built-in budgeter & packing tabs | Offline itinerary/extras gated behind paid tiers | Collaborative group trip editing & public reel sharing | Social-feed/creator clutter gets in the way of fast operational lookup on the ground |
| **Tripomatic** *(ex-Sygic Travel)* | Curated POI encyclopedia + worldwide downloadable offline maps | Map-first sightseeing builder with daily time/cost overviews, to-dos, packing & AI day planner | Worldwide offline vector maps, saved places & walking nav (Premium) | Invite companions to view/collaborate; syncs with `maps.tripomatic.com` | Sightseeing-focused rather than flight/booking logistics; offline maps require Premium |
| **Roadtrippers** | Drive-route discovery & RV/road-trip overlays | Corridor-based route map with stop distance sliders & AI *Autopilot™* route wizard | Downloadable offline maps & route data (Premium $59.99/yr only) | "Copilot" collaborative route editing on paid tiers | US/Canada-centric (weak in Japan/Taiwan); harsh free cap (1 trip / 3 stops) & steep paywall |
| **Triply** | Lightweight group itinerary + multi-currency expense wallet | Shared day cards paired with multi-currency expense splitter ("Settle Up") & group photo gallery | Cached read-only viewing of loaded notes/lists; sync requires signal | Invite links with edit/view roles + browser companion for non-app users | Relies on connectivity for group/expense reconciliation; lacks flight intelligence & offline maps |

---

## 2. Top 5 Steal-Worthy UX Micro-Interactions → iOS Home-Screen PWA

1. **Flighty — Live Countdown & Hard-Cutoff Urgency Cards:** Pin live ticking cutoff banners on `Today` for time-critical deadlines (*BR115 15:15 check-in → 13:30 Delica return*, *Jozankei Lagoon 14:00 last entry*, *Mar 1 FAV LUX cancel*) plus one-tap `.ics` export so Apple Calendar/Watch deliver native Lock Screen alerts.
2. **Tripsy — Hour-by-Hour Timeline & Context Chips:** Render each day in `Plan` as a high-contrast SF Pro vertical timeline with sticky day pills, `"Up Next"` jump-to-now focus, and compact inline chips for split family tracks (`6yo Pandaruman`, `Nikki Sportpia`) and closure guardrails (`Closed Mon/Wed`).
3. **Wanderlog — Map-Linked Day Cards & One-Tap Launch:** Attach drive-time cues and single-tap Apple Maps / Google Maps deep-links (plus tap-to-copy Japanese phone numbers for the Delica's car-nav) to every day's stops—delivering instant geo utility offline without heavy map SDK bloat.
4. **TripIt — Zero-Friction Booking Vault & Tap-to-Copy Codes:** Compile all EVA Air legs, Agoda/Trip.com booking IDs, check-in/out times, and the Delica clearance spec (`1,875 mm < 2.05 m`) into a 100%-offline `Vault` where tapping any ref copies it with toast feedback and expands a full-screen bilingual Japanese/Chinese Show-to-Desk card.
5. **Stippl / Triply — Instant-Tap Checklists & Plan-B Swap Toggles:** Pair compact progress rings and `localStorage`-persisted one-tap checkboxes for the 4 pre-trip blockers, 6 pre-bookings, and family packing list with inline Plan-B switches (*karaksa garage ↔ Repark Tanuki*, *Lagoon ↔ Hoheikyo*) and a persistent `"Offline Ready"` badge.
