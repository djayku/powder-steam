import type { BlockerItem, PackingItem } from '@/types/trip';

export const BLOCKERS: BlockerItem[] = [
  // 3 Critical Blockers
  {
    id: 'blk-cancel-fav-lux',
    group: 'critical',
    title: 'Cancel FAV LUX Sapporo Susukino',
    dueDate: '2027-03-01',
    refCode: 'Agoda 1811595694',
    note: 'HARD DEADLINE Mar 1, 2027. Replaced by karaksa hotel Sapporo.',
  },
  {
    id: 'blk-tw-permit',
    group: 'critical',
    title: 'Apply for Taiwan multi-entry permit',
    dueDate: '2027-03-10',
    costNote: 'NT$1,000',
    note: 'Required because we enter Taiwan twice: Mar 27 (Taipei) & Apr 4 (Taoyuan).',
  },
  {
    id: 'blk-amend-bekobe',
    group: 'critical',
    title: 'Amend BE KOBE CTS car drop-off to 13:30',
    dueDate: '2027-03-15',
    refCode: 'Trip.com 1658116932724665',
    note: 'Locks in safe buffer before BR115 15:15 CTS check-in cutoff (14:00 absolute max). Also confirm NO roof box & 4WD winter tires.',
  },

  // 6 Pre-Bookings
  {
    id: 'pre-tokuju',
    group: 'prebook',
    title: 'Book Yakiniku Tokuju (Sat Apr 3 dinner)',
    dueDate: '2027-03-05',
    note: 'Sapporo Saturday night dinner for 5 — fills early.',
  },
  {
    id: 'pre-sennari',
    group: 'prebook',
    title: 'Book Sennari shabu-shabu (Wed Mar 31 dinner)',
    dueDate: '2027-03-05',
    note: 'Furano Wednesday dinner (Kumagera is closed Wednesdays).',
  },
  {
    id: 'pre-xpark',
    group: 'prebook',
    title: 'Book Xpark Aquarium timed entry (Mon Apr 5)',
    dueDate: '2027-03-20',
    note: 'Qingpu, Taoyuan — book morning slot on Ching Ming holiday Monday.',
  },
  {
    id: 'pre-cheese-factory',
    group: 'prebook',
    title: 'Book Furano Cheese Factory workshop',
    dueDate: '2027-03-10',
    note: 'Butter / ice cream / cheese hands-on session for the 3 kids.',
  },
  {
    id: 'pre-atomic-salomon',
    group: 'prebook',
    title: 'Reserve ATOMIC Salomon Station ski rentals',
    dueDate: '2027-03-10',
    note: 'Rhythm Furano closes Mar 28 — lock sizes for Jason + 3 kids (and optional Nikki gear).',
  },
  {
    id: 'pre-pandaruman',
    group: 'prebook',
    title: 'Book Pandaruman Kids Ski School (10:00–12:00)',
    dueDate: '2027-03-05',
    note: 'Confirm 6-year-old Grade 1 eligibility in writing when booking.',
  },

  // Practical Pre-Flight Prep
  {
    id: 'prep-offline-maps',
    group: 'prep',
    title: 'Download Hokkaido & Taipei offline maps',
    dueDate: '2027-03-25',
    note: 'Download Furano/Biei/Sapporo area in Google Maps before flying (weak signal near Blue Pond).',
  },
  {
    id: 'prep-idp',
    group: 'prep',
    title: 'Verify International Driving Permit (1949 Geneva)',
    dueDate: '2027-03-15',
    note: 'Required for Japan car rental pickup at BE KOBE CTS alongside original license & passport.',
  },
  {
    id: 'prep-nav-phones',
    group: 'prep',
    title: 'Fill in TBD Japanese phone numbers & MapCodes',
    dueDate: '2027-03-24',
    note: 'Confirm Shimmer Furano address/phone, BE KOBE CTS desk phone & EVA Air PNRs from final vouchers.',
  },
];

export const PACKING_LIST: PackingItem[] = [
  // Documents & Money
  { id: 'pack-passports', category: 'documents', label: '5 Passports (6+ months validity)' },
  { id: 'pack-tw-permit', category: 'documents', label: 'Taiwan multi-entry permit printout', note: 'Needed for BOTH Mar 27 & Apr 4 arrivals' },
  { id: 'pack-idp', category: 'documents', label: 'International Driving Permit + HK driver license' },
  { id: 'pack-vouchers', category: 'documents', label: 'Offline screenshots of Agoda, Trip.com & EVA vouchers' },
  { id: 'pack-cash', category: 'documents', label: 'JPY cash + TWD cash + IC / credit cards', note: 'Small JPY bills for Furano eateries, parking (¥2,300) & Sportpia (~¥13,000)' },

  // Snow & Ski Gear
  { id: 'pack-jackets', category: 'snow-gear', label: 'Waterproof ski jackets & snow pants (×5)' },
  { id: 'pack-thermals', category: 'snow-gear', label: 'Merino / Heattech base layers (3 sets per person)' },
  { id: 'pack-gloves', category: 'snow-gear', label: 'Waterproof ski gloves + spare dry pair for kids', quantity: '5+ pairs' },
  { id: 'pack-goggles', category: 'snow-gear', label: 'Ski goggles & neck warmers / balaclavas', quantity: '×5' },
  { id: 'pack-socks', category: 'snow-gear', label: 'Tall ski socks (no cotton)', quantity: '3 pairs each' },
  { id: 'pack-snowboots', category: 'snow-gear', label: 'Waterproof grip snow boots (×5)', note: 'Essential for icy Furano walkways & Blue Pond path' },

  // Onsen & City Layers
  { id: 'pack-swimwear', category: 'onsen-layers', label: 'Swimsuits & goggles for Jozankei Lagoon', quantity: '×5', note: 'Water Kingdom Lagoon requires swimwear' },
  { id: 'pack-taipei-layers', category: 'onsen-layers', label: 'Light spring layers for Taipei & Taoyuan (18–24°C)' },
  { id: 'pack-drybag', category: 'onsen-layers', label: 'Compact wet/dry bags for Lagoon & onsen towels' },

  // Kids Essentials
  { id: 'pack-handwarmers', category: 'kids', label: 'Adhesive heat packs (Kairo) for boots & pockets', note: 'Great for 6yo at Pandaruman & Blue Pond night glow' },
  { id: 'pack-meds', category: 'kids', label: 'Kids motion-sickness bands, fever meds & lip balm' },
  { id: 'pack-snacks', category: 'kids', label: 'Plane & Hokkaido highway snacks + water bottles' },

  // Car & Tech
  { id: 'pack-phone-mount', category: 'car-tech', label: 'Car phone mount + USB-C multi-port car charger' },
  { id: 'pack-esim', category: 'car-tech', label: 'Japan + Taiwan eSIMs / roaming activated' },
  { id: 'pack-powerbank', category: 'car-tech', label: 'High-capacity power bank (cold drains iPhone batteries fast)' },
];
