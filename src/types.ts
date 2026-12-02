export type AppTab = 'explore' | 'map' | 'dashboard' | 'vault';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'SGD' | 'CAD' | 'AUD' | 'JPY';

export interface TourPackage {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  priceINR: number;
  slotsLeft: number;
  image: string;
  highlights: string[];
  category: 'Darshan' | 'Heritage' | 'Family & Senior' | 'International';
  rating: number;
  reviewCount: number;
}

export interface HotelStay {
  id: string;
  name: string;
  area: string;
  distanceToMandir: string;
  pricePerNightINR: number;
  roomsAvailable: number;
  rating: number;
  amenities: string[];
  image: string;
}

export interface RestaurantSpot {
  id: string;
  name: string;
  cuisine: string;
  specialty: string;
  area: string;
  avgCostForTwoINR: number;
  rating: number;
  timing: string;
  image: string;
}

export interface SacredLandmark {
  id: string;
  name: string;
  type: 'Temple' | 'Ghat' | 'Transit' | 'Stay';
  x: number;
  y: number;
  lat: number;
  lng: number;
  timings: string;
  aartiHighlight: string;
  crowdLevel: 'Low' | 'Moderate' | 'High';
  wheelchairFriendly: boolean;
  lockerAvailable: boolean;
  description: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  city: string;
  packageTitle: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
}

export interface BookingItem {
  id: string;
  type: 'package' | 'hotel' | 'dining';
  itemTitle: string;
  guestName: string;
  email: string;
  phone: string;
  checkInDate: string;
  guests: number;
  amountINR: number;
  paidCurrency: string;
  paidAmount: number;
  paymentMethod: string;
  status: 'Confirmed';
  createdAt: string;
}

export interface ItinerarySlot {
  id: string;
  time: string;
  title: string;
  location: string;
  category: string;
  notes: string;
  completed?: boolean;
}

export interface ItineraryDay {
  dayNumber: number;
  theme: string;
  slots: ItinerarySlot[];
}

export interface ItineraryPlan {
  title: string;
  summary: string;
  estimatedCostINR: number;
  days: ItineraryDay[];
}

export interface ExpenseEntry {
  id: string;
  title: string;
  category: 'Darshan & Puja' | 'Accommodation' | 'Prasadam & Dining' | 'Local Transport' | 'Offerings';
  amountINR: number;
  date: string;
}

export interface VaultDocument {
  id: string;
  title: string;
  category: 'Darshan Pass' | 'Flight / Rail Ticket' | 'Hotel Voucher' | 'ID Proof' | 'Yatra Photo';
  referenceCode: string;
  notes: string;
  updatedAt: string;
  fileDataUrl?: string;
  fileName?: string;
}

export interface FlightArrival {
  id: string;
  mode: 'Flight' | 'Train';
  carrier: string;
  origin: string;
  destination: string;
  scheduled: string;
  estimated: string;
  gateOrPlatform: string;
  status: string;
  advisory: string;
}

export interface WeatherData {
  source: string;
  location: string;
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    weather_code: number;
    wind_speed_10m: number;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    sunrise: string[];
    sunset: string[];
  };
}

export type PackingCategory =
  | 'Religious'
  | 'Clothing'
  | 'Toiletries'
  | 'Electronics'
  | 'Documents';

export interface PackingItem {
  id: string;
  label: string;
  category: PackingCategory;
  reason: string;
  checked: boolean;
  isCustom?: boolean;
}

