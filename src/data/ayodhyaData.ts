import {
  HotelStay,
  ItineraryPlan,
  PackingCategory,
  PackingItem,
  RestaurantSpot,
  SacredLandmark,
  TourPackage,
  VaultDocument,
  WeatherData,
} from '../types';

export const TOUR_PACKAGES: TourPackage[] = [
  {
    id: 'pkg-sampoorna',
    title: 'Sampoorna Ayodhya 3-Day Darshan',
    subtitle: 'Sugam Darshan coordination, Hanuman Garhi, Kanak Bhawan & Saryu Aarti',
    duration: '3 Days / 2 Nights',
    priceINR: 8900,
    slotsLeft: 6,
    image: '/src/assets/images/hero_ayodhya_temple_1796236004567.jpg',
    highlights: [
      'Morning Sugam Darshan slot guidance',
      'Private electric cab & local priest escort',
      'Reserved seating for Saryu Sandhya Aarti',
    ],
    category: 'Darshan',
    rating: 4.9,
    reviewCount: 312,
  },
  {
    id: 'pkg-saryu-aarti',
    title: 'Saryu Sandhya Aarti & Heritage Walk',
    subtitle: 'Guided twilight walk across Ram Ki Paidi, Nageshwarnath & Naya Ghat',
    duration: '1 Day Experience',
    priceINR: 2450,
    slotsLeft: 11,
    image: '/src/assets/images/saryu_ghat_aarti_1796236002253.jpg',
    highlights: [
      'Handcrafted brass diya & marigold thali included',
      'Certified Ayodhya heritage storyteller',
      'Sattvic evening snacks near Naya Ghat',
    ],
    category: 'Heritage',
    rating: 4.8,
    reviewCount: 184,
  },
  {
    id: 'pkg-senior-comfort',
    title: 'Senior & Family Comfort Yatra',
    subtitle: 'Zero-rush itinerary with wheelchair assistance & courtyard stay',
    duration: '2 Days / 1 Night',
    priceINR: 11500,
    slotsLeft: 4,
    image: '/src/assets/images/package_heritage_walk_1796236002951.jpg',
    highlights: [
      'Dedicated wheelchair & golf-cart transfers',
      'Ground-floor heritage stay within 800m of Mandir',
      '24/7 yatra caretaker & medical kit onboard',
    ],
    category: 'Family & Senior',
    rating: 4.9,
    reviewCount: 229,
  },
  {
    id: 'pkg-nri-circuit',
    title: 'International Devotee Sacred Circuit',
    subtitle: 'Airport meet-and-greet, multilingual guide & multi-currency billing',
    duration: '4 Days / 3 Nights',
    priceINR: 24800,
    slotsLeft: 3,
    image: '/src/assets/images/hotel_ayodhya_stay_1796236003495.jpg',
    highlights: [
      'AYJ Airport VIP arrival & departure pickup',
      'Multilingual guide (English, Tamil, French, Japanese)',
      'Ayodhya + Guptar Ghat + Nandigram Bharat Kund',
    ],
    category: 'International',
    rating: 5.0,
    reviewCount: 97,
  },
];

export const HOTEL_STAYS: HotelStay[] = [
  {
    id: 'hotel-saket-courtyard',
    name: 'Saket Heritage Courtyard',
    area: 'Ram Path · Near Hanuman Garhi',
    distanceToMandir: '650 m walk',
    pricePerNightINR: 4200,
    roomsAvailable: 5,
    rating: 4.8,
    amenities: ['Sattvic Breakfast', 'Elevator', 'Locker Desk', 'Airport Shuttle'],
    image: '/src/assets/images/hotel_ayodhya_stay_1796236003495.jpg',
  },
  {
    id: 'hotel-saryu-retreat',
    name: 'Saryu Ghat Pavilion Stay',
    area: 'Ram Ki Paidi · Naya Ghat',
    distanceToMandir: '1.4 km (5 min e-rickshaw)',
    pricePerNightINR: 3400,
    roomsAvailable: 8,
    rating: 4.7,
    amenities: ['Riverfront Terrace', 'Morning Yoga', 'Wheelchair Ramp', 'Pure Veg'],
    image: '/src/assets/images/saryu_ghat_aarti_1796236002253.jpg',
  },
  {
    id: 'hotel-raghav-dharamshala',
    name: 'Raghav Dham Pilgrim Suites',
    area: 'Tulsi Nagar · Near Station',
    distanceToMandir: '1.1 km walk',
    pricePerNightINR: 2100,
    roomsAvailable: 12,
    rating: 4.6,
    amenities: ['Family 4-Bed Rooms', 'Filtered Water', '24h Hot Water', 'Parking'],
    image: '/src/assets/images/package_heritage_walk_1796236002951.jpg',
  },
];

export const RESTAURANT_SPOTS: RestaurantSpot[] = [
  {
    id: 'rest-kausalya',
    name: 'Kausalya Rasoi & Prasadam Bhavan',
    cuisine: 'Pure Sattvic Awadhi Thali',
    specialty: 'No-onion, no-garlic temple thali with saffron kheer & poori',
    area: 'Bhakti Path · 400m from Mandir Gate',
    avgCostForTwoINR: 520,
    rating: 4.9,
    timing: '07:00 – 22:00',
    image: '/src/assets/images/prasadam_sattvic_thali_1796236004614.jpg',
  },
  {
    id: 'rest-janaki-bhojanalaya',
    name: 'Janaki Mahal Bhojanalaya',
    cuisine: 'North & South Indian Vegetarian',
    specialty: 'Fresh masala dosa, millet khichdi & warm tulsi kahwa',
    area: 'Kanak Bhawan Road',
    avgCostForTwoINR: 420,
    rating: 4.7,
    timing: '06:30 – 21:30',
    image: '/src/assets/images/prasadam_sattvic_thali_1796236004614.jpg',
  },
];

export const SACRED_LANDMARKS: SacredLandmark[] = [
  {
    id: 'ram-janmabhoomi',
    name: 'Shri Ram Janmabhoomi Mandir',
    type: 'Temple',
    x: 420,
    y: 265,
    lat: 26.7956,
    lng: 82.1944,
    timings: '06:30 – 22:00 (Aarti: 04:30, 06:30, 12:00, 19:30, 22:00)',
    aartiHighlight: 'Shringar & Sandhya Aarti (Pass Required)',
    crowdLevel: 'High',
    wheelchairFriendly: true,
    lockerAvailable: true,
    description:
      'Sacred birthplace sanctum carved in pink Bansi Paharpur sandstone. Phones, smartwatches, and leather items must be stored at the free Pilgrim Facilitation Centre lockers before entry.',
  },
  {
    id: 'hanuman-garhi',
    name: 'Hanuman Garhi Mandir',
    type: 'Temple',
    x: 485,
    y: 245,
    lat: 26.7985,
    lng: 82.1987,
    timings: '04:00 – 22:00',
    aartiHighlight: 'Mangala Aarti at 04:00 AM',
    crowdLevel: 'High',
    wheelchairFriendly: false,
    lockerAvailable: true,
    description:
      '10th-century fortress shrine perched atop 76 stone steps; tradition holds devotees seek Lord Hanuman’s blessings here before visiting Ram Janmabhoomi.',
  },
  {
    id: 'kanak-bhawan',
    name: 'Kanak Bhawan',
    type: 'Temple',
    x: 455,
    y: 215,
    lat: 26.8001,
    lng: 82.1965,
    timings: '08:00 – 11:30 & 16:30 – 21:30',
    aartiHighlight: 'Evening Shayan Bhajan & Jhanki',
    crowdLevel: 'Moderate',
    wheelchairFriendly: true,
    lockerAvailable: false,
    description:
      'Palatial courtyard temple gifted to Devi Sita by Queen Kaikeyi, adorned with gold-crowned vigrahas and serene Bundelkhand arches.',
  },
  {
    id: 'saryu-ghat',
    name: 'Saryu Ghat & Ram Ki Paidi',
    type: 'Ghat',
    x: 560,
    y: 120,
    lat: 26.8092,
    lng: 82.2035,
    timings: 'Open 24 Hours · Maha Aarti at 18:30',
    aartiHighlight: 'Daily 1,100-Lamp Saryu Maha Aarti',
    crowdLevel: 'Moderate',
    wheelchairFriendly: true,
    lockerAvailable: false,
    description:
      'Sacred riverfront bathing steps illuminated every evening by conch shells, Vedic chanting, and hundreds of floating earthen diyas.',
  },
  {
    id: 'nageshwarnath',
    name: 'Nageshwarnath Temple',
    type: 'Temple',
    x: 525,
    y: 155,
    lat: 26.8065,
    lng: 82.2018,
    timings: '05:00 – 21:00',
    aartiHighlight: 'Rudrabhishek & Pradosh Puja',
    crowdLevel: 'Low',
    wheelchairFriendly: true,
    lockerAvailable: false,
    description:
      'Ancient Shiva temple beside Ram Ki Paidi established by Kush, son of Lord Rama, bustling gently during dawn abhishekam.',
  },
  {
    id: 'guptar-ghat',
    name: 'Guptar Ghat',
    type: 'Ghat',
    x: 130,
    y: 135,
    lat: 26.7975,
    lng: 82.1312,
    timings: '05:00 – 20:00',
    aartiHighlight: 'Peaceful Dawn Snan & Chakra Harji Temple',
    crowdLevel: 'Low',
    wheelchairFriendly: true,
    lockerAvailable: false,
    description:
      'Tranquil riverside ghat 8 km west of central Ayodhya where Lord Rama entered Jal Samadhi. Ideal for quiet meditation away from crowds.',
  },
  {
    id: 'ayodhya-station',
    name: 'Ayodhya Dham Junction (AY)',
    type: 'Transit',
    x: 475,
    y: 355,
    lat: 26.7885,
    lng: 82.2008,
    timings: '24 Hours · E-Rickshaw Stand at East Gate',
    aartiHighlight: '10 min e-rickshaw to Ram Path',
    crowdLevel: 'Moderate',
    wheelchairFriendly: true,
    lockerAvailable: true,
    description:
      'Newly rebuilt Nagara-architecture railway terminal with cloakrooms, battery buggies, and Happy Darshan pickup desk.',
  },
  {
    id: 'ayodhya-airport',
    name: 'Maharishi Valmiki Airport (AYJ)',
    type: 'Transit',
    x: 245,
    y: 410,
    lat: 26.7483,
    lng: 82.1511,
    timings: '24 Hours · Shuttle every 20 mins',
    aartiHighlight: '22 min cab transfer to Ram Path',
    crowdLevel: 'Low',
    wheelchairFriendly: true,
    lockerAvailable: true,
    description:
      'Ayodhya’s international-grade airport featuring carved sandstone murals and pre-booked Happy Darshan electric cab bays.',
  },
  {
    id: 'saket-stay',
    name: 'Saket Heritage Courtyard Stay',
    type: 'Stay',
    x: 445,
    y: 300,
    lat: 26.7928,
    lng: 82.1968,
    timings: 'Check-in 12:00 · Check-out 11:00',
    aartiHighlight: 'Walking distance to Ram Path & Mandir',
    crowdLevel: 'Low',
    wheelchairFriendly: true,
    lockerAvailable: true,
    description:
      'Verified partner heritage hotel with sattvic kitchen, luggage storage during darshan, and electric buggy access.',
  },
];

export const DEFAULT_ITINERARY: ItineraryPlan = {
  title: '2-Day Sacred Ayodhya Darshan',
  summary: 'Balanced pace for families & seniors covering Hanuman Garhi, Ram Janmabhoomi, Kanak Bhawan, and Saryu Maha Aarti.',
  estimatedCostINR: 8900,
  days: [
    {
      dayNumber: 1,
      theme: 'Arrival, Hanuman Garhi & Saryu Sandhya Aarti',
      slots: [
        {
          id: 'slot-1',
          time: '09:30 AM',
          title: 'Arrival & Hotel Check-In',
          location: 'Saket Heritage Courtyard, Ram Path',
          category: 'Stay',
          notes: 'Leave heavy luggage at hotel; carry only photo ID and water bottle.',
          completed: true,
        },
        {
          id: 'slot-2',
          time: '11:00 AM',
          title: 'Hanuman Garhi & Kanak Bhawan',
          location: 'Bhakti Path',
          category: 'Temple',
          notes: 'Visit Hanuman Garhi first, followed by peaceful Kanak Bhawan courtyard.',
          completed: false,
        },
        {
          id: 'slot-3',
          time: '01:00 PM',
          title: 'Sattvic Prasadam Lunch',
          location: 'Kausalya Rasoi',
          category: 'Dining',
          notes: 'Traditional no-onion no-garlic Awadhi thali and rest until 4 PM.',
          completed: false,
        },
        {
          id: 'slot-4',
          time: '06:00 PM',
          title: 'Saryu Ghat Sandhya Maha Aarti',
          location: 'Ram Ki Paidi / Naya Ghat',
          category: 'Aarti',
          notes: 'Arrive 30 mins early for front riverfront steps and diya offering.',
          completed: false,
        },
      ],
    },
    {
      dayNumber: 2,
      theme: 'Morning Sugam Darshan & Guptar Ghat',
      slots: [
        {
          id: 'slot-5',
          time: '07:00 AM',
          title: 'Shri Ram Janmabhoomi Sugam Darshan',
          location: 'Janmabhoomi Path',
          category: 'Temple',
          notes: 'Store mobile phones & smartwatches at Gate Locker Counter 2.',
          completed: false,
        },
        {
          id: 'slot-6',
          time: '10:30 AM',
          title: 'Nageshwarnath & Dashrath Mahal',
          location: 'Ram Kot',
          category: 'Heritage',
          notes: 'Short e-rickshaw hop; calm mid-morning courtyard visit.',
          completed: false,
        },
        {
          id: 'slot-7',
          time: '04:00 PM',
          title: 'Guptar Ghat Sunset Meditation',
          location: 'Guptar Ghat, Cantonment Bank',
          category: 'Ghat',
          notes: 'Serene Saryu bank away from city bustle before departure.',
          completed: false,
        },
      ],
    },
  ],
};

export const DEFAULT_VAULT_DOCS: VaultDocument[] = [
  {
    id: 'doc-sugam',
    title: 'Shri Ram Janmabhoomi Sugam Darshan Pass',
    category: 'Darshan Pass',
    referenceCode: 'SRJBT-2026-88412',
    notes: 'Slot: 07:00 AM – 09:00 AM · Reporting Gate 3 · Carry original Passport / Aadhaar.',
    updatedAt: '2026-12-01',
  },
  {
    id: 'doc-hotel',
    title: 'Saket Heritage Courtyard Voucher',
    category: 'Hotel Voucher',
    referenceCode: 'HD-STAY-4091',
    notes: '2 Adults + 1 Senior · Ground Floor Courtyard Suite · Sattvic Breakfast Included.',
    updatedAt: '2026-12-01',
  },
  {
    id: 'doc-flight',
    title: 'IndiGo 6E-2104 DEL → AYJ Boarding Pass',
    category: 'Flight / Rail Ticket',
    referenceCode: 'PNR: X7K9M2',
    notes: 'Seat 12A, 12B · Chauffeur Ramesh (+91 98390 44210) at Arrival Bay B.',
    updatedAt: '2026-12-02',
  },
];

export const PHRASEBOOK_ITEMS = [
  {
    id: 'ph-1',
    english: 'Jai Shri Ram — Greetings!',
    hindi: 'जय श्री राम, नमस्ते!',
    transliteration: 'Jai Shri Ram, Namaste!',
    context: 'Warm traditional Ayodhya greeting',
  },
  {
    id: 'ph-2',
    english: 'Where is the mobile phone locker counter?',
    hindi: 'मोबाइल लॉकर काउंटर किस तरफ है?',
    transliteration: 'Mobile locker counter kis taraf hai?',
    context: 'Required before entering Ram Janmabhoomi sanctum',
  },
  {
    id: 'ph-3',
    english: 'How much for an e-rickshaw to Saryu Ghat?',
    hindi: 'सरयू घाट तक ई-रिक्शा का कितना किराया होगा?',
    transliteration: 'Saryu Ghat tak e-rickshaw ka kitna kiraya hoga?',
    context: 'Local transit (standard shared ₹20, reserved ₹100–150)',
  },
  {
    id: 'ph-4',
    english: 'Is wheelchair assistance available here?',
    hindi: 'क्या यहाँ व्हीलचेयर की सुविधा उपलब्ध है?',
    transliteration: 'Kya yahan wheelchair ki suvidha uplabdh hai?',
    context: 'Senior & accessibility support at gates',
  },
  {
    id: 'ph-5',
    english: 'Please serve pure sattvic food without onion or garlic.',
    hindi: 'कृपया बिना प्याज़-लहसुन का शुद्ध सात्विक भोजन दें।',
    transliteration: 'Kripaya bina pyaaz-lahsun ka shuddh sattvic bhojan dein.',
    context: 'Dining & Prasadam ordering',
  },
];

export const EMERGENCY_CONTACTS = [
  {
    id: 'em-1',
    service: 'Happy Darshan 24/7 Yatra Control Room',
    number: '+91 5278 224 900',
    note: 'Immediate multilingual guide, lost-item & cab dispatch',
  },
  {
    id: 'em-2',
    service: 'Ayodhya Tourist Police & Unified Helpline',
    number: '112',
    note: 'Police, Ambulance & Fire emergency across Uttar Pradesh',
  },
  {
    id: 'em-3',
    service: 'Shri Ram Mandir Pilgrim Helpdesk',
    number: '+91 5278 292 000',
    note: 'Sanctum lost-and-found, wheelchair & senior assistance',
  },
  {
    id: 'em-4',
    service: 'Saryu Ghat River Rescue & Medical Post',
    number: '108',
    note: 'Rapid ambulance & Naya Ghat water safety unit',
  },
  {
    id: 'em-5',
    service: 'Rajarshi Dashrath District Hospital',
    number: '+91 5278 222 104',
    note: '24/7 emergency trauma & cardiac care near Civil Lines',
  },
];

export const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
  AED: 'د.إ',
  SGD: 'S$',
  CAD: 'C$',
  AUD: 'A$',
  JPY: '¥',
};

export const FALLBACK_RATES: Record<string, number> = {
  INR: 1,
  USD: 0.0119,
  EUR: 0.0112,
  GBP: 0.0094,
  AED: 0.0437,
  SGD: 0.0159,
  CAD: 0.0167,
  AUD: 0.0183,
  JPY: 1.82,
};

export const FALLBACK_WEATHER = {
  source: 'cached-offline',
  location: 'Ayodhya Dham, UP',
  current: {
    temperature_2m: 23,
    relative_humidity_2m: 58,
    weather_code: 1,
    wind_speed_10m: 9,
  },
  daily: {
    time: ['2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05'],
    weather_code: [1, 0, 2, 0],
    temperature_2m_max: [25, 26, 24, 25],
    temperature_2m_min: [11, 12, 11, 10],
    sunrise: ['2026-12-02T06:34', '2026-12-03T06:35', '2026-12-04T06:36', '2026-12-05T06:36'],
    sunset: ['2026-12-02T17:14', '2026-12-03T17:14', '2026-12-04T17:14', '2026-12-05T17:14'],
  },
};

export function getAyodhyaSeasonContext(weather: WeatherData) {
  const month = new Date().getMonth(); // 0 = Jan, 11 = Dec
  const currentTemp = Math.round(weather.current.temperature_2m);
  const minTemp = Math.round(weather.daily.temperature_2m_min?.[0] ?? currentTemp - 8);
  const maxTemp = Math.round(weather.daily.temperature_2m_max?.[0] ?? currentTemp + 4);
  const humidity = Math.round(weather.current.relative_humidity_2m);
  const code = weather.current.weather_code;

  let season: 'Winter' | 'Summer' | 'Monsoon' = 'Winter';
  let advisory = 'Crisp mornings along Saryu Ghat with pleasant afternoon darshan sun.';

  if (month >= 2 && month <= 5) {
    season = 'Summer';
    advisory = 'Warm temple courtyards during midday; prioritize dawn darshan and hydration.';
  } else if (month >= 6 && month <= 9) {
    season = 'Monsoon';
    advisory = 'Intermittent showers and riverfront humidity; pack quick-dry footwear.';
  }

  // Override / refine with live temperature or rain signals
  const isCool = minTemp <= 15 || currentTemp <= 18;
  const isHot = maxTemp >= 32 || currentTemp >= 31;
  const isRainy = code >= 51 || (weather.daily.weather_code?.[0] ?? 0) >= 51 || humidity >= 78;

  if (isRainy) {
    advisory = 'Rain or high humidity detected in Ayodhya forecast — keep passes waterproofed.';
  } else if (isCool) {
    advisory = `Early dawn & Saryu Aarti dips to ${minTemp}°C — layer warm woollens for temple queues.`;
  } else if (isHot) {
    advisory = `Daytime highs near ${maxTemp}°C — carry cotton layers, electrolytes, and thick socks.`;
  }

  return {
    season,
    currentTemp,
    minTemp,
    maxTemp,
    humidity,
    isCool,
    isHot,
    isRainy,
    advisory,
  };
}

export const PACKING_CATEGORIES: PackingCategory[] = [
  'Religious',
  'Clothing',
  'Toiletries',
  'Electronics',
  'Documents',
];

export function normalizePackingCategory(category: string, label = ''): PackingCategory {
  if ((PACKING_CATEGORIES as string[]).includes(category)) {
    return category as PackingCategory;
  }
  const lower = `${category} ${label}`.toLowerCase();
  if (lower.includes('temple') || lower.includes('puja') || lower.includes('aarti') || lower.includes('locker')) {
    return 'Religious';
  }
  if (lower.includes('attire') || lower.includes('shawl') || lower.includes('sock') || lower.includes('umbrella') || lower.includes('hat')) {
    return 'Clothing';
  }
  if (lower.includes('power') || lower.includes('cable') || lower.includes('charger') || lower.includes('adapter')) {
    return 'Electronics';
  }
  if (lower.includes('id') || lower.includes('pass') || lower.includes('voucher') || lower.includes('sleeve')) {
    return 'Documents';
  }
  return 'Toiletries';
}

export function normalizePackingList(items: PackingItem[]): PackingItem[] {
  return items.map((item) => ({
    ...item,
    category: normalizePackingCategory(item.category, item.label),
  }));
}

export function generateSmartPackingList(weather: WeatherData): PackingItem[] {
  const ctx = getAyodhyaSeasonContext(weather);
  const items: PackingItem[] = [
    // Religious
    {
      id: 'pack-locker-pouch',
      label: 'Small Non-Leather Cloth Pouch for Cash & Locker Token',
      category: 'Religious',
      reason: 'Leather belts, wallets, and smartwatches are restricted inside Mandir',
      checked: false,
    },
    {
      id: 'pack-slip-ons',
      label: 'Easy Slip-On Sandals & Washable Temple Socks',
      category: 'Religious',
      reason: 'Quick removal at shoe counters; socks protect feet on stone floors',
      checked: false,
    },
    {
      id: 'pack-puja-kit',
      label: 'Tulsi / Rudraksha Japa Mala & Pocket Hanuman Chalisa',
      category: 'Religious',
      reason: 'Ideal for morning Hanuman Garhi queue & Saryu Ghat meditation',
      checked: false,
    },
    {
      id: 'pack-aarti-offerings',
      label: 'Small Brass Diya & Cotton Wicks for Saryu Sandhya Aarti',
      category: 'Religious',
      reason: 'Eco-friendly riverfront offering along Ram Ki Paidi steps',
      checked: false,
    },

    // Clothing
    {
      id: 'pack-modest-attire',
      label: 'Traditional / Modest Cotton Kurta, Saree, or Salwar Sets',
      category: 'Clothing',
      reason: 'Comfortable and respectful for Hanuman Garhi, Kanak Bhawan & Aarti',
      checked: false,
    },

    // Toiletries
    {
      id: 'pack-hygiene-kit',
      label: 'Travel Soap, Wet Wipes, Pocket Tissues & Microfiber Towel',
      category: 'Toiletries',
      reason: 'Handy after Saryu Snan and long temple courtyard walks',
      checked: false,
    },
    {
      id: 'pack-firstaid',
      label: 'Personal Prescription Meds, Band-Aids & Pain Relief Balm',
      category: 'Toiletries',
      reason: 'Helpful after climbing 76 steps at Hanuman Garhi',
      checked: false,
    },

    // Electronics
    {
      id: 'pack-powerbank',
      label: '10,000mAh Power Bank & USB Charging Cable',
      category: 'Electronics',
      reason: 'Keeps offline map & digital vault powered during full-day circuits',
      checked: false,
    },
    {
      id: 'pack-adapter-audio',
      label: 'Universal Wall Adapter & Wired Earphones for Bhajans',
      category: 'Electronics',
      reason: 'Compatible with Indian Type-D/M heritage hotel sockets',
      checked: false,
    },

    // Documents
    {
      id: 'pack-id-proof',
      label: 'Original Government Photo ID (Aadhaar / Passport)',
      category: 'Documents',
      reason: 'Mandatory verification at Shri Ram Janmabhoomi Sugam Darshan gates',
      checked: false,
    },
    {
      id: 'pack-pass-print',
      label: 'Offline / Printed Sugam Darshan Pass & Hotel Voucher',
      category: 'Documents',
      reason: 'Mobile phones remain in lockers inside the main sanctum',
      checked: false,
    },
  ];

  if (ctx.season === 'Winter' || ctx.isCool) {
    items.push(
      {
        id: 'pack-winter-shawl',
        label: 'Warm Woollen Shawl or Packable Fleece Jacket',
        category: 'Clothing',
        reason: `Ayodhya morning & Saryu Ghat evening lows drop to ${ctx.minTemp}°C`,
        checked: false,
      },
      {
        id: 'pack-winter-socks',
        label: 'Thick Thermal / Woollen Temple Socks',
        category: 'Clothing',
        reason: 'Essential for chilly dawn Mangala Aarti marble pathways',
        checked: false,
      },
      {
        id: 'pack-moisturizer',
        label: 'Lip Balm, Hand Sanitizer & Moisturizing Cream',
        category: 'Toiletries',
        reason: `Dry ${ctx.season.toLowerCase()} breeze along Ram Ki Paidi`,
        checked: false,
      }
    );
  }

  if (ctx.season === 'Summer' || ctx.isHot) {
    items.push(
      {
        id: 'pack-summer-ors',
        label: 'ORS / Electrolyte Sachets & Insulated Water Bottle',
        category: 'Toiletries',
        reason: `Daytime temperatures reach ${ctx.maxTemp}°C in Ayodhya`,
        checked: false,
      },
      {
        id: 'pack-summer-hat',
        label: 'Breathable Cotton Scarf / Sunhat & UV Sunglasses',
        category: 'Clothing',
        reason: 'Sun protection along open Ram Path & Janmabhoomi Path walkways',
        checked: false,
      }
    );
  }

  if (ctx.season === 'Monsoon' || ctx.isRainy) {
    items.push(
      {
        id: 'pack-monsoon-umbrella',
        label: 'Compact Foldable Umbrella or Light Rain Poncho',
        category: 'Clothing',
        reason: `Humidity at ${ctx.humidity}% with seasonal shower risk`,
        checked: false,
      },
      {
        id: 'pack-monsoon-pouch',
        label: 'Zip-Lock Waterproof Sleeve for Passes & ID',
        category: 'Documents',
        reason: 'Keeps printed darshan passes dry near Saryu Ghat',
        checked: false,
      }
    );
  }

  return items;
}

export interface MissingWeatherAlert {
  id: string;
  label: string;
  category: PackingCategory;
  reason: string;
  status: 'missing' | 'unchecked';
  existingItemId?: string;
}

export function getMissingWeatherEssentials(
  weather: WeatherData,
  packingList: PackingItem[]
): MissingWeatherAlert[] {
  const ctx = getAyodhyaSeasonContext(weather);
  const requirements: Array<{
    id: string;
    label: string;
    category: PackingCategory;
    reason: string;
    pattern: RegExp;
  }> = [];

  if (ctx.isCool || ctx.season === 'Winter') {
    requirements.push(
      {
        id: 'pack-winter-shawl',
        label: 'Warm Woollen Shawl or Packable Fleece Jacket',
        category: 'Clothing',
        reason: `Low temperature ${ctx.minTemp}°C forecast for dawn & Saryu Aarti`,
        pattern: /jacket|shawl|sweater|fleece|warm|woollen|thermal\s*top|cardigan/i,
      },
      {
        id: 'pack-winter-socks',
        label: 'Thick Thermal / Woollen Temple Socks',
        category: 'Clothing',
        reason: `Protects feet on cold temple marble at ${ctx.minTemp}°C`,
        pattern: /sock|thermal/i,
      }
    );
  }

  if (ctx.isRainy || ctx.season === 'Monsoon') {
    requirements.push(
      {
        id: 'pack-monsoon-umbrella',
        label: 'Compact Foldable Umbrella or Light Rain Poncho',
        category: 'Clothing',
        reason: `Rain / ${ctx.humidity}% humidity expected in Ayodhya`,
        pattern: /umbrella|rain|poncho/i,
      },
      {
        id: 'pack-monsoon-pouch',
        label: 'Zip-Lock Waterproof Sleeve for Passes & ID',
        category: 'Documents',
        reason: 'Protects printed darshan passes from showers',
        pattern: /waterproof|zip-?lock|rain.*pouch/i,
      }
    );
  }

  if (ctx.isHot || ctx.season === 'Summer') {
    requirements.push(
      {
        id: 'pack-summer-ors',
        label: 'ORS / Electrolyte Sachets & Insulated Water Bottle',
        category: 'Toiletries',
        reason: `Highs near ${ctx.maxTemp}°C along open temple queues`,
        pattern: /ors|electrolyte|water\s*bottle|hydration/i,
      },
      {
        id: 'pack-summer-hat',
        label: 'Breathable Cotton Scarf / Sunhat & UV Sunglasses',
        category: 'Clothing',
        reason: `UV & heat protection for ${ctx.maxTemp}°C daytime walks`,
        pattern: /sunhat|hat|cap|scarf|sunglasses/i,
      }
    );
  }

  const alerts: MissingWeatherAlert[] = [];
  for (const req of requirements) {
    const match = packingList.find(
      (item) => item.id === req.id || req.pattern.test(item.label)
    );
    if (!match) {
      alerts.push({
        id: req.id,
        label: req.label,
        category: req.category,
        reason: req.reason,
        status: 'missing',
      });
    } else if (!match.checked) {
      alerts.push({
        id: req.id,
        label: match.label,
        category: req.category,
        reason: req.reason,
        status: 'unchecked',
        existingItemId: match.id,
      });
    }
  }

  return alerts;
}

export const AYODHYA_PACKING_TIPS = [
  {
    id: 'tip-dress-code',
    topic: 'Local Dress Code Etiquette',
    advice:
      'Choose modest attire covering shoulders and knees—such as cotton kurtas, sarees, salwar suits, or full-length trousers—for Shri Ram Janmabhoomi Mandir, Hanuman Garhi, and Kanak Bhawan. Avoid shorts, sleeveless tops, or ripped denim inside sanctums.',
  },
  {
    id: 'tip-fabrics',
    topic: 'Breathable Fabrics & Layering',
    advice:
      'Pack handloom cotton or linen for daytime temple walks, paired with a light woollen shawl or fleece jacket during winter months (Nov–Feb) when 4:30 AM Mangala Aarti and evening Saryu Ghat breezes turn brisk.',
  },
  {
    id: 'tip-no-leather',
    topic: 'Zero-Leather & Sanctum Locker Protocol',
    advice:
      'Leather belts, leather wallets, smartwatches, cameras, and phones are prohibited inside Ram Janmabhoomi Mandir. Bring a small cotton cloth pouch for cash, ID, and locker tokens.',
  },
  {
    id: 'tip-footwear',
    topic: 'Footwear & Marble Floor Comfort',
    advice:
      'Wear easy slip-on sandals for fast removal at temple shoe counters, and keep a dedicated pair of washable cotton or thermal socks for chilly winter dawn or sunlit midday stone courtyards.',
  },
  {
    id: 'tip-saryu',
    topic: 'Saryu Ghat Snan & Rain Protection',
    advice:
      'If taking a sacred dip at Ram Ki Paidi or Guptar Ghat, carry a compact microfiber towel, spare cotton outfit, and a zip-lock pouch so paper passes and Aadhaar/passports stay dry.',
  },
];



