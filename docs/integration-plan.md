# Powder & Steam — Integration Plan

*Planning only. No app code was changed. Context: static Next.js export on GitHub Pages, offline-first PWA, no paid keys, trip Mar 27 – Apr 5 2027 (about 3 months away). It builds on the "Atlas" concept in the award audit.*

## 0. Constraints that decide everything

| Constraint | Consequence |
|---|---|
| Static host, no server | No push, no shared live location, no secrets. All data is either build-time (scripts into `src/data/*.json`) or CORS-open runtime fetches. |
| No keys, no billing | Google Maps JS/Places/Directions are out. Use MapLibre, OSM-derived data, Open-Meteo, JMA. |
| Offline in Hokkaido is the main risk | Every runtime fetch needs a cached fallback and a "last updated" label. |
| iOS Safari / Home Screen is the primary client | No Vibration API, no Web Push without a server, no Background Sync, no Notification Triggers. |
| Current `public/sw.js` only handles same-origin requests (`url.origin !== self.location.origin → return`) | Cross-origin tiles and API calls are **not cached today**. This needs a change before any map or weather feature counts as "offline". |

### Verified live (Dec 26 2026, with `Origin: https://djayku.github.io`)
All of these returned 200 with `access-control-allow-origin: *` and need no key:
- Open-Meteo forecast and the **archive** (history) API
- JMA `bosai` forecast and warning JSON (Sapporo office `016000`)
- OpenFreeMap style (`tiles.openfreemap.org/styles/liberty`)
- Frankfurter and open.er-api.com FX
- RainViewer radar index

Two findings that matter:
1. **The FX default is stale.** `DEFAULT_RATES.jpyPerHkd = 19.6`, but live is about 20.66 (roughly 5% off). Frankfurter has **no TWD**, so use `open.er-api.com/v6/latest/HKD` (it covers JPY and TWD, and requires attribution).
2. **Open-Meteo's forecast horizon is 16 days.** Real forecasts for the trip only appear from about **Mar 11 2027**. Before that, show climatology from the archive API (same dates, last 5 years). That is honest and still useful for packing.

## 1. Capability assessment

Legend: **Server/key** — `none` = fully static. Verdict: ✅ build, 🟡 later or spike first, ❌ skip.

### Map and place
| Capability | Value | Cost / risk | Server/key | Verdict |
|---|---|---|---|---|
| **MapLibre GL JS** + OpenFreeMap tiles (online) | Very high. Replaces the iframe with custom pins, route lines, "you are here", and a map tied to the schedule. | About 220 KB gz, so lazy-load on the map route only. Needs WebGL, which is fine on iOS 16+. OpenFreeMap asks for fair use (fine for one family). Attribution is mandatory. | none | ✅ |
| **Offline vector tiles (PMTiles extract)** | Very high. This is the only thing that fixes "blank map in Hokkaido". | Biggest unknown is size. Needs `pmtiles extract` per bbox (Furano–Biei, Sapporo–Chitose–Jozankei, Taipei, Taoyuan) capped at z≤14. GitHub limits are 100 MB per file and about 1 GB per site. The service worker has to serve HTTP Range requests from cache (the Cache API handles Range poorly). Glyph PBFs and a sprite must be self-hosted too, or labels vanish. | none (self-host) | 🟡 do a 1-day size spike first |
| **Precomputed day routes** (GeoJSON polylines) | High. Draws the route offline and powers the scrubber. | Build script calls a public router (OSRM demo or Valhalla) for about 25 legs, then commits `routes.json`. Straight-line fallback if a leg fails. Not for turn-by-turn. | none at runtime | ✅ |
| **Geolocation** (`watchPosition`) | High. "Next stop from where I am", the nearest Plan B, a map dot. | Needs HTTPS (Pages is fine). iOS may re-prompt. Battery drain, so only run it in Drive/Now mode. Position never leaves the device. | none | ✅ |
| Google Maps hand-off (deep links) | High. Keeps turn-by-turn on Google's engine. | Already in `src/lib/maps.ts`. Add the phone-number-first flow for the Delica GPS. | none | ✅ keep |
| Google Maps JS API / Places / Street View | Medium | Needs a key and billing. Violates the safety rule without approval. | key | ❌ |
| Live location sharing between phones | Medium | Needs a backend. Use iMessage / Google Maps native "share location" instead. | server | ❌ |

### Weather, snow, daylight
| Capability | Value | Cost / risk | Server/key | Verdict |
|---|---|---|---|---|
| **Open-Meteo forecast** (`daily` + `hourly`: `snowfall`, `temperature_2m`, `wind_gusts_10m`, `weather_code`, `sunset`) | High. Powder-day hero, road/ski decisions, packing nudges. | Non-commercial free tier is fine. 16-day horizon. Cache the response in localStorage with a timestamp and refresh on open. | none | ✅ |
| **Open-Meteo archive** (climatology) | Medium-high before Mar 11. | Build-time script writes `climatology.json` (5-yr daily min/max/snow per leg), which is zero runtime cost. | none | ✅ |
| **JMA warnings/forecast JSON** (`/bosai/warning/data/warning/016000.json`) | Medium-high. Official Japanese advisories (blizzard, avalanche, road). | Text is Japanese, so show a translated badge only for known warning codes. Format may change. Treat as best-effort. | none | ✅ small |
| **Sunrise/sunset/blue-hour** via `suncalc` | Medium. Blue Pond illumination (18:00), drive-before-dark warnings, time-of-day theming. | About 3 KB, fully offline, pure math. | none | ✅ |
| RainViewer radar tiles | Low. Hard to cache, and a snow-covered map reads poorly. | Terms/availability uncertain. | none | ❌ |

### Time, calendar, share, reminders
| Capability | Value | Cost / risk | Server/key | Verdict |
|---|---|---|---|---|
| **Timeline scrubber** (drag a ribbon, a marker travels the route) | Very high. This is the signature interaction. | Pure client work. Needs `routes.json` plus per-item `startTime`. Interpolate along the polyline by time, using `driveMinsFromPrev`. | none | ✅ |
| **ICS upgrade** (`ics.ts` already exists) | Medium. | Add `VALARM` reminders (leave-by minus 10 min) so Calendar does the reminding (check that the existing file doesn't already have them). Add per-item "Add to Google Calendar" template URLs. Keep timezone-correct `TZID`. | none | ✅ small |
| **Web Share API** (text, URL, files) | Medium-high. Share a day postcard PNG, or a Maps link. | `navigator.share({files})` works on iOS Safari. Feature-detect and fall back to download. | none | ✅ with postcards |
| Local reminders / push notifications | Medium | iOS needs Web Push through a server. No Notification Triggers API. In-app banners only work while open. Use ICS alarms instead. | server | ❌ (ICS covers it) |
| Wake Lock API | High for Drive Mode. Screen stays on while navigating or reading a phone number to the GPS. | Supported in iOS 16.4+ standalone mode. Release on `visibilitychange`. | none | ✅ |

### PWA / platform
| Capability | Value | Cost / risk | Server/key | Verdict |
|---|---|---|---|---|
| **`navigator.storage.persist()`** + `estimate()` | High. Reduces the risk of the OS evicting cached trip data. | One call. Show storage used in Vault. | none | ✅ |
| **SW upgrade**: runtime caching for cross-origin tiles/API (stale-while-revalidate), versioned precache for `routes.json` etc., Range support for PMTiles | Very high. Without it none of the above works offline. | Moderate. Workbox is a heavy dependency, so hand-roll in the existing `sw.js` (keeps token/bundle hygiene). Add a "Download for offline" button with progress, plus a bundle checklist. | none | ✅ |
| Install UX | Medium. | `AddToHomeScreenHint` already exists. Add `beforeinstallprompt` for Android. Add a maskable icon (the 512 icon is marked maskable today). | none | ✅ small |
| App Shortcuts | Low-med. | Already in the manifest. Point them at Now / Drive / Vault. | none | ✅ trivial |
| Badging, Background Sync, Periodic Sync, Share Target | Low | Not on iOS or not useful here. | none | ❌ |

### Media, language
| Capability | Value | Cost / risk | Server/key | Verdict |
|---|---|---|---|---|
| **Per-stop photos** (Wikimedia Commons / Wikipedia REST) | High (the audit's "7 photos for 48 stops" issue). | A build-time script fetches CC-licensed images for about 20 landmark stops, resizes to WebP (about 60 KB), and writes attribution into `photos.json`. Restaurants and small shops often have none, so use a generated gradient or category art. No Unsplash (needs a key). Check licences and show credits. | none | ✅ (curated, committed) |
| **Photo journal** (`<input type=file accept=image/*>`, IndexedDB) | High. Feeds postcards and the "Wrapped" recap. | Store downscaled copies (max about 1600 px) and warn on storage. Stays local. | none | 🟡 Phase D |
| **Speech synthesis** (`speechSynthesis`, `ja-JP`, `zh-TW`) for the phrasebook | High. "Tap to speak to a waiter or driver". | iOS ships offline Japanese voices (e.g. Kyoko), but quality varies and voice availability must be feature-detected. | none | ✅ |
| Voice guidance / audio tour | Medium-low | TTS of leave-by alerts is doable but in-car audio on a PWA is fragile. | none | 🟡 maybe |
| Speech recognition, Chrome Translator API, OCR (Tesseract.js `jpn`) | Medium | `SpeechRecognition` on iOS needs network and Siri. Translator API is Chrome-only and experimental. OCR needs a 10–20 MB model and gives poor Japanese menu results. Deep-link to Google Translate/Lens instead. | none / heavy | ❌ |
| Expand phrasebook + allergy "Show-to-Desk" cards | High (safety). | Data-only change. Add kid-safe cards, ski-school, onsen etiquette, car trouble. | none | ✅ |

### Money, packing, family
| Capability | Value | Cost / risk | Server/key | Verdict |
|---|---|---|---|---|
| **Expense ledger** (amount, currency HKD/JPY/TWD, category, day, payer Jason/Nikki, optional note) | High. | `useLocalStorage` is enough (or IndexedDB if receipt photos are added). Live FX with a stored offline fallback. Per-day totals vs. the `costEstimate` strings. CSV export and Web Share. | none | ✅ |
| **Live FX refresh** | Medium. Fixes a stale default. | Fetch `open.er-api.com/v6/latest/HKD`, cache with a date, show "as of". | none (attribution) | ✅ small, do it early |
| **Packing: weather-aware, per person** | Medium-high. | Extends existing `PACKING_LIST`. Add `perTraveler`, with rules like "min temp < −8 °C → add the extra layer". | none | ✅ |
| Per-family-member view (Passenger Mode for kids) | Medium (audit item) | Data-driven from `kidId` plus the phrasebook. Optional. | none | 🟡 |
| Shared/synced state between two phones | Medium | Existing QR/hash sync stays. No server sync. | server | ❌ |

### Accessibility
| Capability | Value | Cost / risk | Verdict |
|---|---|---|---|
| Dynamic Type (`rem` scale, `-webkit-text-size-adjust`, test at 200%) | High | Low | ✅ |
| VoiceOver/TalkBack pass (labels, rotor order, map alternative as "list of pins") | High (Inclusivity score) | Medium. The map must have a non-visual route summary. | ✅ |
| Reduced motion for flythrough/scrub (already partly done in `globals.css`) | High | Low. Extend to MapLibre (`animate:false`). | ✅ |
| Don't rely on colour alone for cutoff states, plus a high-contrast Drive Mode | High | Low | ✅ |

## 2. Recommended shortlist for *this* trip

Ranked by value per effort, with offline risk kept in mind.

| # | Item | Why it fits this trip |
|---|---|---|
| 1 | **MapLibre Atlas map + precomputed routes + pins** (online tiles first) | The map is the biggest score gap. Furano→Sapporo is a long drive in snow and the Delica rental depends on GPS phone numbers. |
| 2 | **Offline hardening**: SW cross-origin runtime cache, `storage.persist()`, "Download for offline" button, **PMTiles extracts (after the size spike)** | Hokkaido signal gaps are the real failure mode. Do it right after (1). |
| 3 | **Weather/snow + daylight + JMA warnings + climatology** | Powder days, Blue Pond at 18:00, and drive-before-dark. Works offline from cache. |
| 4 | **Drive Mode**: Geolocation + Wake Lock + big phone number + ETA ring | Parent-driver use case. Low risk, no server. |
| 5 | **Timeline scrubber** on the map | The signature interaction. Needs (1). |
| 6 | **Expense ledger + live FX** | Three currencies. The FX default is already 5% off. |
| 7 | **TTS phrasebook + expanded cards** | Safety and kid-delight at low cost. |
| 8 | **ICS `VALARM` + Google Calendar links + Web Share postcards** | Reminders without a server. |
| 9 | **Per-stop photos (curated, build-time)** | Fixes the visual-repetition issue. |
| 10 | **A11y pass** (Dynamic Type, VoiceOver, map list mode, contrast) | Cheap and scores well. Run it with every phase. |

**Explicitly skipped:** Google Maps JS/Places, push notifications, live shared location, OCR/speech recognition/Translator API, RainViewer radar, Live Activities (needs a native wrapper), any key-gated image or AI service.

## 3. Implementation notes

### Libraries (keep it light)
| Package | Use | Size note |
|---|---|---|
| `maplibre-gl` | Map | Dynamic import on `/map` only |
| `pmtiles` | Protomaps archive protocol for MapLibre (offline) | About 10 KB gz |
| `suncalc` | Sunrise, sunset, blue hour | About 3 KB |
| (none) | Weather, FX, JMA are plain `fetch` with a small cache helper | 0 |
| (none) | Service worker stays hand-written | no Workbox |

### Data files (all generated by scripts, committed, versioned)
```
scripts/
  build-stops-geojson.ts      # schedule.ts nav targets → src/data/stops.geojson (48 pins, category, dayNumber, itemId)
  build-routes.ts             # OSRM/Valhalla per leg → src/data/routes.json (day → [{fromId,toId,mins,km,coords}])
  build-climatology.ts        # Open-Meteo archive, 5 yrs × Mar27–Apr5 per leg → src/data/climatology.json
  build-photos.ts             # Commons/Wikipedia REST → public/photos/stops/*.webp + src/data/photos.json (credits)
  build-tiles.sh              # pmtiles extract per bbox → public/tiles/*.pmtiles + glyphs/sprite (after size spike)
src/data/
  phrasebook.ts               # extend: ja + zh-TW groups, `speak` lang tag
  blockers.ts                 # PACKING_LIST: add perTraveler + weather rules
```

### Runtime modules
```
src/lib/weather.ts      # fetchForecast(leg) → cached {fetchedAt, daily, hourly}; fallback to climatology.json
src/lib/jma.ts          # fetchWarnings('016000'); map known codes to badges
src/lib/sun.ts          # suncalc wrappers for the Blue Pond and drive-before-dark logic
src/lib/currency.ts     # add refreshRates() via open.er-api.com; keep DEFAULT_RATES as the offline fallback
src/lib/ledger.ts       # Expense type, totals by day/category/payer, CSV export
src/lib/geo.ts          # watchPosition wrapper, nearest stop, distance (haversine)
src/lib/scrub.ts        # time → position on route (interpolate along polyline using item times)
src/lib/share.ts        # navigator.share with file support + download fallback
src/lib/offline.ts      # postMessage to SW to precache bundles; storage.estimate/persist
```

### Components
```
src/components/atlas/AtlasMap.tsx        # MapLibre canvas, pins, route, user dot
src/components/atlas/DaySheet.tsx        # 3-detent sheet (reuse existing ScheduleRow/Card)
src/components/atlas/TimeScrubber.tsx    # ribbon + marker, reduced-motion aware
src/components/atlas/MapListMode.tsx     # a11y alternative: ordered list of pins + route summary
src/components/today/WeatherStrip.tsx    # snow/temp/gust/sunset, "as of" label
src/components/drive/DriveMode.tsx       # wake lock, huge phone number, ETA ring, clearance warning
src/components/vault/Ledger.tsx          # expense list + add sheet + totals
src/components/vault/OfflineManager.tsx  # download bundles, storage used, persist status
src/components/vault/Phrasebook.tsx      # add a speak button
```

### Service worker changes (`public/sw.js`, bump `CACHE_NAME` to `v6`)
1. Allow cross-origin GETs from an allow-list: `tiles.openfreemap.org`, `api.open-meteo.com`, `www.jma.go.jp`, `open.er-api.com`. Use stale-while-revalidate. Cache opaque responses only if needed.
2. Precache `routes.json`, `stops.geojson`, and the pin/sprite assets.
3. For PMTiles, **do not** rely on `cache.match` with Range. Either (a) fetch the file once, store the `ArrayBuffer` in IndexedDB/OPFS, and expose a custom PMTiles `Source` that slices it, or (b) keep each extract small (under about 30 MB) and serve Range slices manually from the cached full response.
4. Message channel: `{type:'PRECACHE_BUNDLE', id}` → progress events for the Offline Manager UI.

### Phases (one per turn; verify with `npx tsc --noEmit` and `npm run build`)
| Phase | Scope | Gate |
|---|---|---|
| **S — Spike (no UI)** | Measure PMTiles sizes for each bbox at z12/13/14. Confirm GitHub Pages serves `Range`. Run the route builder on 3 legs. Report numbers. | Go/no-go on offline tiles, decided with Jay |
| **A — Atlas foundation** | `stops.geojson`, `routes.json`, `AtlasMap`, `MapListMode`, SW cross-origin cache, `persist()` | Map works online, with offline fallback to the pins list |
| **B — Context** | Weather, climatology, JMA, `suncalc`, packing rules, live FX | Works with cached data in airplane mode |
| **C — Living day** | Time scrubber, Drive Mode (geo + wake lock), Plan B swap on the map | Reduced-motion variant included |
| **D — Utilities and delight** | Ledger, TTS phrasebook, ICS `VALARM`, postcards + Web Share, curated stop photos, photo journal | |
| **E — Offline tiles and a11y audit** | PMTiles bundles if the spike passes, Dynamic Type 200%, VoiceOver pass | Test on a real iPhone |

## 4. Risks and open questions

- **Tile size and hosting** is the largest unknown. If the Hokkaido extract is too big for GitHub Pages, options are: lower max zoom (z≤12 plus the OpenFreeMap online layer), narrower bboxes (Furano–Biei and Sapporo only), or a GitHub Release asset that is downloaded once.
- **Licensing:** OSM/OpenFreeMap/Protomaps need an "© OpenStreetMap contributors" attribution, and Commons photos need per-image credits. Open-Meteo is free for non-commercial use only, which fits a family trip. FX needs attribution.
- **iOS storage:** installed Home Screen PWAs are much safer than Safari tabs, but bundles still compete for quota. Show usage, and make a bundle redownloadable.
- **Forecast timing:** real forecasts start about Mar 11 2027. Schedule a final "refresh everything on Wi-Fi" checklist item for around Mar 25 in the blockers list.
- **Time-of-year drift:** the Protomaps/OSM data is a snapshot. Rebuild tiles in the last week of March for current opening data.
- **Decisions for Jay:** (1) OK to run the size spike and add `maplibre-gl`, `pmtiles`, `suncalc`? (2) Accept a "source-of-truth" rule that the app never calls any paid or keyed service? (3) Is the expense ledger worth keeping per-payer (Jason / Nikki), or is a single running total enough? (4) Keep kid Passenger Mode in scope?

No deploys, billing, or publishing without explicit approval in chat.
