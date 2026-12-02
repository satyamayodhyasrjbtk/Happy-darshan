import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  CloudSun,
  Download,
  MapPin,
  Moon,
  Share2,
  Star,
  Sun,
  Utensils,
  WifiOff,
} from 'lucide-react';
import {
  CURRENCY_SYMBOLS,
  HOTEL_STAYS,
  RESTAURANT_SPOTS,
  TOUR_PACKAGES,
} from '../data/ayodhyaData';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { CurrencyCode, ReviewItem, WeatherData } from '../types';
import { formatCurrency } from '../utils/offlineDb';
import { BookableTarget } from './BookingModal';

interface ExploreViewProps {
  currency: CurrencyCode;
  onChangeCurrency: (c: CurrencyCode) => void;
  rates: Record<string, number>;
  ratesSource: string;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  isOnline: boolean;
  weather: WeatherData;
  reviews: ReviewItem[];
  onSubmitReview: (review: {
    author: string;
    city: string;
    packageTitle: string;
    rating: number;
    comment: string;
  }) => Promise<void>;
  onOpenBooking: (target: BookableTarget) => void;
  onNavigateTab: (tab: 'map' | 'dashboard' | 'vault') => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  currency,
  onChangeCurrency,
  rates,
  ratesSource,
  darkMode,
  onToggleDarkMode,
  isOnline,
  weather,
  reviews,
  onSubmitReview,
  onOpenBooking,
  onNavigateTab,
}) => {
  const [pkgFilter, setPkgFilter] = useState<string>('All');
  const [shareFeedback, setShareFeedback] = useState<string>('');
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  // Review form state
  const [revAuthor, setRevAuthor] = useState('');
  const [revCity, setRevCity] = useState('');
  const [revPackage, setRevPackage] = useState(TOUR_PACKAGES[0].title);
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revSubmitting, setRevSubmitting] = useState(false);
  const [revSuccess, setRevSuccess] = useState(false);

  const filteredPackages = TOUR_PACKAGES.filter(
    (p) => pkgFilter === 'All' || p.category === pkgFilter
  );

  const handleShareHighlight = async (title: string) => {
    const shareText = `Planning my sacred Ayodhya yatra with Happy Darshan Tour Travel Ayodhya — ${title}.`;
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Happy Darshan Tour Travel Ayodhya',
          text: shareText,
          url: shareUrl,
        });
        setShareFeedback('Shared via device sheet');
        setTimeout(() => setShareFeedback(''), 2500);
        return;
      } catch {
        // User dismissed or unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      setShareFeedback('Trip highlight copied to clipboard');
      setTimeout(() => setShareFeedback(''), 2500);
    } catch {
      setShareFeedback('Ready to share');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revAuthor.trim() || !revComment.trim()) return;
    setRevSubmitting(true);
    await onSubmitReview({
      author: revAuthor.trim(),
      city: revCity.trim() || 'India',
      packageTitle: revPackage,
      rating: revRating,
      comment: revComment.trim(),
    });
    setRevAuthor('');
    setRevCity('');
    setRevComment('');
    setRevRating(5);
    setRevSubmitting(false);
    setRevSuccess(true);
    setTimeout(() => setRevSuccess(false), 3000);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-12 sm:space-y-16">
      {/* Workspace Utility Strip (below top bar) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161B22] px-4 py-3">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-stone-700 dark:text-stone-300">
          <div className="inline-flex items-center gap-2 font-medium">
            <CloudSun className="w-4 h-4 text-amber-700 dark:text-amber-400" />
            <span className="tabular-nums">
              Ayodhya Dham: {Math.round(weather.current.temperature_2m)}°C · Humidity{' '}
              {weather.current.relative_humidity_2m}%
            </span>
          </div>
          <span aria-hidden="true" className="hidden sm:inline text-stone-300 dark:text-stone-700">
            /
          </span>
          <span className="text-stone-500 dark:text-stone-400 tabular-nums">
            Sunset {weather.daily.sunset?.[0]?.slice(11, 16) || '17:14'} IST
          </span>
          {!isOnline && (
            <span className="inline-flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-400">
              <WifiOff className="w-3.5 h-3.5" />
              Offline Cache Active
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="global-currency">
            Display Currency
          </label>
          <select
            id="global-currency"
            value={currency}
            onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
            title={`Rates: ${ratesSource}`}
            className="min-h-[40px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 text-xs font-medium text-stone-900 dark:text-stone-100 cursor-pointer"
          >
            {Object.keys(CURRENCY_SYMBOLS).map((code) => (
              <option key={code} value={code}>
                {code} ({CURRENCY_SYMBOLS[code]})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-xs font-medium text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-stone-700" />}
            <span>{darkMode ? 'Daylight' : 'Night'}</span>
          </button>

          {!isInstalled && isInstallable && (
            <button
              type="button"
              onClick={install}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Install App
            </button>
          )}

          {!isInstalled && !isInstallable && isIOS && (
            <button
              type="button"
              onClick={() => setShowIOSGuide(true)}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-medium text-stone-800 dark:text-stone-100 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Add to iPhone
            </button>
          )}
        </div>
      </div>

      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
          <p className="text-xs font-medium tracking-wide text-amber-700 dark:text-amber-400">
            Happy Darshan Tour Travel Ayodhya · Verified Local Concierge
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-stone-900 dark:text-white leading-[1.12]">
            Seamless Sacred Journeys Through Ayodhya Dham
          </h1>
          <p className="text-base text-stone-600 dark:text-stone-300 leading-relaxed max-w-xl">
            Book verified Sugam Darshan packages, heritage stays near Ram Path, and private e-rickshaw circuits—backed by AI itinerary planning, offline vector maps, and an encrypted digital pass vault.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() =>
                onOpenBooking({
                  type: 'package',
                  title: TOUR_PACKAGES[0].title,
                  subtitle: TOUR_PACKAGES[0].subtitle,
                  priceINR: TOUR_PACKAGES[0].priceINR,
                })
              }
              className="min-h-[48px] inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Reserve Darshan Package
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('map')}
              className="min-h-[48px] inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#161B22] text-stone-900 dark:text-white text-sm font-medium hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors cursor-pointer"
            >
              <MapPin className="w-4 h-4 text-amber-700 dark:text-amber-400" />
              Explore Offline Map
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-stone-200 dark:border-stone-800">
            <div>
              <p className="font-mono text-xl sm:text-2xl font-semibold text-stone-900 dark:text-white tabular-nums">
                4.9 / 5
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">820+ Devotee Reviews</p>
            </div>
            <div>
              <p className="font-mono text-xl sm:text-2xl font-semibold text-stone-900 dark:text-white tabular-nums">
                9 Currencies
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">Live FX Gateway</p>
            </div>
            <div>
              <p className="font-mono text-xl sm:text-2xl font-semibold text-stone-900 dark:text-white tabular-nums">
                100% Offline
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">Passes, Map & SOS</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 min-h-[280px] sm:min-h-[380px] bg-gradient-to-br from-amber-900 to-stone-900">
          <img
            src="/src/assets/images/hero_ayodhya_temple_1796236004567.jpg"
            alt="Carved sandstone temple complex in Ayodhya at golden sunrise"
            referrerPolicy="no-referrer"
            className="w-full h-full lg:h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 text-white">
            <p className="text-xs text-amber-200 font-medium">
              Shri Ram Janmabhoomi & Saryu Circuit
            </p>
            <p className="font-display text-lg sm:text-xl font-medium mt-1">
              Real-time Sugam Darshan coordination, wheelchair support & local guides.
            </p>
          </div>
        </div>
      </section>

      {/* 01. Real-Time Pilgrimage Packages */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
              01. Curated Pilgrimage Packages
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-white mt-1">
              Real-Time Darshan & Yatra Availability
            </h2>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-stone-200/70 dark:bg-stone-800/80">
            {['All', 'Darshan', 'Heritage', 'Family & Senior', 'International'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setPkgFilter(cat)}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  pkgFilter === cat
                    ? 'bg-white dark:bg-[#161B22] text-stone-900 dark:text-white shadow-sm'
                    : 'text-stone-600 dark:text-stone-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredPackages.map((pkg) => (
            <article
              key={pkg.id}
              className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161B22] overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/9] relative bg-stone-200 dark:bg-stone-800">
                  <img
                    src={pkg.image}
                    alt={pkg.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                    <span>{pkg.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{pkg.duration}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums font-medium text-amber-700 dark:text-amber-400">
                      {pkg.slotsLeft} slots left today
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-semibold text-stone-900 dark:text-white">
                    {pkg.title}
                  </h3>
                  <p className="text-sm text-stone-600 dark:text-stone-300">{pkg.subtitle}</p>

                  <ul className="space-y-1.5 pt-1 text-xs text-stone-600 dark:text-stone-300">
                    {pkg.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="px-5 py-4 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-stone-500 dark:text-stone-400 block">
                    Per Devotee
                  </span>
                  <span className="font-mono text-lg font-bold text-stone-900 dark:text-white tabular-nums">
                    {formatCurrency(pkg.priceINR, currency, rates)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={`Share ${pkg.title}`}
                    onClick={() => handleShareHighlight(pkg.title)}
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-800 cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenBooking({
                        type: 'package',
                        title: pkg.title,
                        subtitle: `${pkg.duration} · ${pkg.subtitle}`,
                        priceINR: pkg.priceINR,
                      })
                    }
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Book Real-Time
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 02. Integrated Stays & Sattvic Prasadam Dining */}
      <section className="space-y-6">
        <div>
          <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
            02. Verified Stays & Sattvic Dining
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-white mt-1">
            Walkable Ashram Suites & Temple Prasadam Kitchens
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            {HOTEL_STAYS.map((hotel) => (
              <div
                key={hotel.id}
                className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161B22] p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-stretch"
              >
                <div className="sm:w-44 shrink-0 rounded-xl overflow-hidden bg-stone-200 dark:bg-stone-800 aspect-[4/3] sm:aspect-auto">
                  <img
                    src={hotel.image}
                    alt={hotel.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                      <span>{hotel.area}</span>
                      <span aria-hidden="true">·</span>
                      <span>{hotel.distanceToMandir}</span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-stone-900 dark:text-white mt-1">
                      {hotel.name}
                    </h3>
                    <p className="text-xs text-stone-600 dark:text-stone-300 mt-1">
                      {hotel.amenities.join(' · ')}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-stone-100 dark:border-stone-800">
                    <div>
                      <span className="font-mono text-base font-bold text-stone-900 dark:text-white tabular-nums">
                        {formatCurrency(hotel.pricePerNightINR, currency, rates)}
                      </span>
                      <span className="text-xs text-stone-500 dark:text-stone-400"> / night</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenBooking({
                          type: 'hotel',
                          title: hotel.name,
                          subtitle: `${hotel.area} · ${hotel.distanceToMandir}`,
                          priceINR: hotel.pricePerNightINR,
                        })
                      }
                      className="min-h-[42px] px-4 py-2 rounded-xl border border-amber-700 dark:border-amber-500 text-amber-800 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Book Room ({hotel.roomsAvailable} left)
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 space-y-4">
            {RESTAURANT_SPOTS.map((rest) => (
              <div
                key={rest.id}
                className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161B22] overflow-hidden"
              >
                <div className="aspect-[16/9] bg-stone-200 dark:bg-stone-800">
                  <img
                    src={rest.image}
                    alt={rest.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                    <span>{rest.cuisine}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{rest.timing}</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-stone-900 dark:text-white">
                    {rest.name}
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-stone-300">{rest.specialty}</p>
                  <div className="flex items-center justify-between pt-3 border-t border-stone-100 dark:border-stone-800">
                    <span className="font-mono text-sm font-semibold text-stone-900 dark:text-white tabular-nums">
                      {formatCurrency(rest.avgCostForTwoINR, currency, rates)} for 2
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenBooking({
                          type: 'dining',
                          title: `Table at ${rest.name}`,
                          subtitle: `${rest.cuisine} · ${rest.area}`,
                          priceINR: Math.round(rest.avgCostForTwoINR / 2),
                        })
                      }
                      className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-semibold cursor-pointer"
                    >
                      <Utensils className="w-3.5 h-3.5" />
                      Reserve Thali
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 03. Community Devotee Reviews & Social Sharing */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
              03. Devotee Community & Reviews
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-white mt-1">
              Pilgrim Stories & Verified Feedback
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {shareFeedback && (
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                {shareFeedback}
              </span>
            )}
            <button
              type="button"
              onClick={() => handleShareHighlight('Sampoorna Ayodhya Yatra')}
              className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#161B22] text-xs font-medium text-stone-800 dark:text-stone-100 hover:bg-stone-50 dark:hover:bg-stone-800 cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-amber-700 dark:text-amber-400" />
              Share Yatra Highlights
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 grid grid-cols-1 gap-4">
            {reviews.map((rev) => (
              <article
                key={rev.id}
                className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161B22] p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
                  <span>
                    {rev.packageTitle} · {rev.date}
                  </span>
                  <div className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-stone-700 dark:text-stone-200 leading-relaxed">
                  “{rev.comment}”
                </p>
                <p className="text-xs font-semibold text-stone-900 dark:text-white">
                  {rev.author} — <span className="font-normal text-stone-500 dark:text-stone-400">{rev.city}</span>
                </p>
              </article>
            ))}
          </div>

          <form
            onSubmit={handleReviewSubmit}
            className="lg:col-span-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161B22] p-5 space-y-4"
          >
            <h3 className="font-display text-lg font-semibold text-stone-900 dark:text-white">
              Share Your Ayodhya Experience
            </h3>
            <div className="space-y-3">
              <input
                type="text"
                required
                value={revAuthor}
                onChange={(e) => setRevAuthor(e.target.value)}
                placeholder="Your Full Name"
                className="w-full min-h-[44px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3.5 text-sm text-stone-900 dark:text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={revCity}
                  onChange={(e) => setRevCity(e.target.value)}
                  placeholder="City / Country"
                  className="w-full min-h-[44px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3.5 text-sm text-stone-900 dark:text-white"
                />
                <select
                  aria-label="Star rating"
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  className="w-full min-h-[44px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 text-sm text-stone-900 dark:text-white"
                >
                  <option value={5}>5 Stars — Blissful</option>
                  <option value={4}>4 Stars — Smooth</option>
                  <option value={3}>3 Stars — Good</option>
                </select>
              </div>
              <select
                aria-label="Select package reviewed"
                value={revPackage}
                onChange={(e) => setRevPackage(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 text-sm text-stone-900 dark:text-white"
              >
                {TOUR_PACKAGES.map((p) => (
                  <option key={p.id} value={p.title}>
                    {p.title}
                  </option>
                ))}
              </select>
              <textarea
                required
                rows={3}
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="How was your darshan, guide, stay, or Saryu Aarti experience?"
                className="w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 p-3.5 text-sm text-stone-900 dark:text-white"
              />
            </div>

            {revSuccess && (
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Thank you! Your review has been published to the devotee wall.
              </p>
            )}

            <button
              type="submit"
              disabled={revSubmitting}
              className="w-full min-h-[44px] rounded-xl bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {revSubmitting ? 'Publishing...' : 'Post Devotee Review'}
            </button>
          </form>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-stone-200 dark:border-stone-800 pt-8 pb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-stone-500 dark:text-stone-400">
        <div>
          <span className="font-display text-sm font-semibold text-stone-900 dark:text-white">
            Happy Darshan Tour Travel Ayodhya
          </span>
          <p className="mt-1">Ram Path Sector 3, Ayodhya Dham, Uttar Pradesh · +91 5278 224 900</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" onClick={() => onNavigateTab('map')} className="hover:text-stone-900 dark:hover:text-white cursor-pointer">
            Offline Map
          </button>
          <button type="button" onClick={() => onNavigateTab('dashboard')} className="hover:text-stone-900 dark:hover:text-white cursor-pointer">
            AI Itinerary
          </button>
          <button type="button" onClick={() => onNavigateTab('vault')} className="hover:text-stone-900 dark:hover:text-white cursor-pointer">
            Emergency & Vault
          </button>
        </div>
      </footer>

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#161B22] border border-stone-200 dark:border-stone-800 p-6 shadow-xl space-y-3">
            <h3 className="font-display text-lg font-semibold text-stone-900 dark:text-white">
              Install Happy Darshan on iPhone / iPad
            </h3>
            <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
              1. Tap the <strong>Share</strong> icon in Safari.<br />
              2. Select <strong>Add to Home Screen</strong> for full offline access to your darshan passes and Ayodhya map.
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-sm font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
