import { useEffect, useState } from 'react';
import { BookingModal, BookableTarget } from './components/BookingModal';
import { DashboardView } from './components/DashboardView';
import { ExploreView } from './components/ExploreView';
import { InteractiveMapView } from './components/InteractiveMapView';
import { Navbar } from './components/Navbar';
import { SupportChatDrawer } from './components/SupportChatDrawer';
import { VaultToolsView } from './components/VaultToolsView';
import {
  DEFAULT_ITINERARY,
  DEFAULT_VAULT_DOCS,
  FALLBACK_RATES,
  FALLBACK_WEATHER,
  generateSmartPackingList,
  getMissingWeatherEssentials,
  normalizePackingList,
  SACRED_LANDMARKS,
  TOUR_PACKAGES,
} from './data/ayodhyaData';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  AppTab,
  BookingItem,
  CurrencyCode,
  ExpenseEntry,
  FlightArrival,
  ItineraryPlan,
  PackingItem,
  ReviewItem,
  SacredLandmark,
  VaultDocument,
  WeatherData,
} from './types';
import { idbGet, idbSet } from './utils/offlineDb';

const INITIAL_EXPENSES: ExpenseEntry[] = [
  {
    id: 'exp-1',
    title: 'Saryu Aarti Brass Diya & Marigold Thali',
    category: 'Offerings',
    amountINR: 250,
    date: '2026-12-02',
  },
  {
    id: 'exp-2',
    title: 'Kausalya Rasoi Sattvic Thali (2 Guests)',
    category: 'Prasadam & Dining',
    amountINR: 520,
    date: '2026-12-02',
  },
  {
    id: 'exp-3',
    title: 'Ayodhya Dham Junction to Ram Path E-Rickshaw',
    category: 'Local Transport',
    amountINR: 80,
    date: '2026-12-02',
  },
];

export default function App() {
  const isOnline = useOnlineStatus();
  const [activeTab, setActiveTab] = useState<AppTab>('explore');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [currency, setCurrency] = useState<CurrencyCode>('INR');

  // Cached & Live API state
  const [rates, setRates] = useState<Record<string, number>>(FALLBACK_RATES);
  const [ratesUpdatedAt, setRatesUpdatedAt] = useState<string>('');
  const [ratesSource, setRatesSource] = useState<string>('cached');
  const [weather, setWeather] = useState<WeatherData>(FALLBACK_WEATHER);
  const [flights, setFlights] = useState<FlightArrival[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);

  // User persistent offline state
  const [itinerary, setItinerary] = useState<ItineraryPlan>(DEFAULT_ITINERARY);
  const [packingList, setPackingList] = useState<PackingItem[]>(() =>
    generateSmartPackingList(FALLBACK_WEATHER)
  );
  const [expenses, setExpenses] = useState<ExpenseEntry[]>(INITIAL_EXPENSES);
  const [budgetLimitINR, setBudgetLimitINR] = useState<number>(15000);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [vaultDocs, setVaultDocs] = useState<VaultDocument[]>(DEFAULT_VAULT_DOCS);
  const [vaultPin, setVaultPin] = useState<string>('1234');
  const [loyaltyPoints, setLoyaltyPoints] = useState<number>(650);
  const [offlineMapSaved, setOfflineMapSaved] = useState<boolean>(false);
  const [offlineMapSavedAt, setOfflineMapSavedAt] = useState<string | null>(null);
  const [syncId, setSyncId] = useState<string>('AYJ-YATRI-2026');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Booking Modal target
  const [bookingTarget, setBookingTarget] = useState<BookableTarget | null>(null);

  // Hydrate offline IndexedDB state
  useEffect(() => {
    let active = true;
    (async () => {
      const [
        savedTheme,
        savedCurr,
        savedItinerary,
        savedPacking,
        savedExpenses,
        savedLimit,
        savedBookings,
        savedDocs,
        savedPin,
        savedPoints,
        savedMap,
        savedRates,
        savedWeather,
        savedSyncId,
        savedSyncTime,
      ] = await Promise.all([
        idbGet<boolean>('hd_dark_mode', false),
        idbGet<CurrencyCode>('hd_currency', 'INR'),
        idbGet<ItineraryPlan>('hd_itinerary', DEFAULT_ITINERARY),
        idbGet<PackingItem[] | null>('hd_packing_list', null),
        idbGet<ExpenseEntry[]>('hd_expenses', INITIAL_EXPENSES),
        idbGet<number>('hd_budget_limit', 15000),
        idbGet<BookingItem[]>('hd_bookings', []),
        idbGet<VaultDocument[]>('hd_vault_docs', DEFAULT_VAULT_DOCS),
        idbGet<string>('hd_vault_pin', '1234'),
        idbGet<number>('hd_loyalty_points', 650),
        idbGet<{ savedAt: string } | null>('hd_offline_map', null),
        idbGet<{ rates: Record<string, number>; updatedAt: string } | null>('hd_cached_rates', null),
        idbGet<WeatherData | null>('hd_cached_weather', null),
        idbGet<string>('hd_sync_id', 'AYJ-YATRI-2026'),
        idbGet<string | null>('hd_last_synced', null),
      ]);

      if (!active) return;
      setDarkMode(savedTheme);
      setCurrency(savedCurr);
      setItinerary(savedItinerary);
      if (savedPacking && savedPacking.length > 0) {
        setPackingList(normalizePackingList(savedPacking));
      } else if (savedWeather) {
        setPackingList(generateSmartPackingList(savedWeather));
      }
      setExpenses(savedExpenses);
      setBudgetLimitINR(savedLimit);
      setBookings(savedBookings);
      setVaultDocs(savedDocs);
      setVaultPin(savedPin);
      setLoyaltyPoints(savedPoints);
      if (savedMap) {
        setOfflineMapSaved(true);
        setOfflineMapSavedAt(savedMap.savedAt);
      }
      if (savedRates) {
        setRates(savedRates.rates);
        setRatesUpdatedAt(savedRates.updatedAt);
      }
      if (savedWeather) {
        setWeather(savedWeather);
      }
      setSyncId(savedSyncId);
      setLastSyncedAt(savedSyncTime);
      setHydrated(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    if (hydrated) {
      idbSet('hd_dark_mode', darkMode);
    }
  }, [darkMode, hydrated]);

  // Persist user data to IndexedDB whenever updated
  useEffect(() => {
    if (!hydrated) return;
    idbSet('hd_currency', currency);
  }, [currency, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    idbSet('hd_itinerary', itinerary);
  }, [itinerary, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    idbSet('hd_packing_list', packingList);
  }, [packingList, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    idbSet('hd_expenses', expenses);
  }, [expenses, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    idbSet('hd_budget_limit', budgetLimitINR);
  }, [budgetLimitINR, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    idbSet('hd_bookings', bookings);
  }, [bookings, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    idbSet('hd_vault_docs', vaultDocs);
  }, [vaultDocs, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    idbSet('hd_vault_pin', vaultPin);
  }, [vaultPin, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    idbSet('hd_loyalty_points', loyaltyPoints);
  }, [loyaltyPoints, hydrated]);

  // Fetch live weather, currency rates, flights, and reviews when online
  const refreshLiveData = async () => {
    if (!isOnline) return;

    fetch('/api/weather')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.current) {
          setWeather(data);
          idbSet('hd_cached_weather', data);
          const missing = getMissingWeatherEssentials(data, packingList);
          if (
            missing.length > 0 &&
            typeof Notification !== 'undefined' &&
            Notification.permission === 'granted'
          ) {
            new Notification('Ayodhya Weather Packing Alert', {
              body: `Based on live Ayodhya weather, remember to pack: ${missing
                .slice(0, 3)
                .map((m) => m.label)
                .join(', ')}.`,
              icon: '/pwa-192x192.png',
            });
          }
        }
      })
      .catch(() => {});

    fetch('/api/rates')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.rates) {
          setRates(data.rates);
          setRatesUpdatedAt(data.updatedAt || '');
          setRatesSource('live');
          idbSet('hd_cached_rates', { rates: data.rates, updatedAt: data.updatedAt || '' });
        }
      })
      .catch(() => {});

    fetch('/api/flights')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.arrivals) setFlights(data.arrivals);
      })
      .catch(() => {});

    fetch('/api/reviews')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.reviews) {
          setReviews(data.reviews);
          idbSet('hd_cached_reviews', data.reviews);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    refreshLiveData();
    // Also load cached reviews if offline
    idbGet<ReviewItem[]>('hd_cached_reviews', []).then((cached) => {
      if (cached.length > 0 && reviews.length === 0) {
        setReviews(cached);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline]);

  const handleSaveOfflineMap = async () => {
    const savedAt = new Date().toISOString();
    await idbSet('hd_offline_map', {
      savedAt,
      landmarks: SACRED_LANDMARKS,
    });
    setOfflineMapSaved(true);
    setOfflineMapSavedAt(savedAt);
  };

  const handleAddLandmarkToItinerary = (landmark: SacredLandmark) => {
    const firstDay = itinerary.days[0];
    if (!firstDay) return;
    const newSlot = {
      id: `map-${Date.now()}`,
      time: '04:30 PM',
      title: `Visit ${landmark.name}`,
      location: landmark.name,
      category: landmark.type,
      notes: `${landmark.timings} · ${landmark.aartiHighlight}`,
      completed: false,
    };
    setItinerary({
      ...itinerary,
      days: itinerary.days.map((d, idx) =>
        idx === 0 ? { ...d, slots: [...d.slots, newSlot] } : d
      ),
    });
  };

  const handleBookingConfirmed = (booking: BookingItem) => {
    setBookings((prev) => [booking, ...prev]);
    setLoyaltyPoints((pts) => pts + 250);
    setVaultDocs((prev) => [
      {
        id: `doc-${booking.id}`,
        title: `${booking.itemTitle} Confirmation`,
        category: booking.type === 'hotel' ? 'Hotel Voucher' : 'Darshan Pass',
        referenceCode: booking.id,
        notes: `${booking.guestName} · ${booking.checkInDate} · ${booking.guests} Guests · Paid ${booking.paidAmount} ${booking.paidCurrency}`,
        updatedAt: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
  };

  const handleSubmitReview = async (payload: {
    author: string;
    city: string;
    packageTitle: string;
    rating: number;
    comment: string;
  }) => {
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = (await res.json()) as { review: ReviewItem };
        setReviews((prev) => [data.review, ...prev]);
        return;
      }
    } catch {
      // Offline fallback
    }
    const localReview: ReviewItem = {
      id: `rev-${Date.now()}`,
      ...payload,
      date: new Date().toISOString().slice(0, 10),
      verified: true,
    };
    setReviews((prev) => [localReview, ...prev]);
  };

  const handleRedeemPoints = (cost: number, perkTitle: string) => {
    if (loyaltyPoints < cost) return;
    setLoyaltyPoints((pts) => pts - cost);
    setVaultDocs((prev) => [
      {
        id: `perk-${Date.now()}`,
        title: `Redeemed Perk: ${perkTitle}`,
        category: 'Darshan Pass',
        referenceCode: `SEVA-${Math.floor(1000 + Math.random() * 9000)}`,
        notes: `Redeemed via Saryu Seva Loyalty (${cost} pts). Present to Happy Darshan escort.`,
        updatedAt: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
  };

  const handleRefreshPackingByWeather = () => {
    const fresh = generateSmartPackingList(weather);
    setPackingList((prev) => {
      const checkedById = new Map(prev.map((item) => [item.id, item.checked]));
      const customItems = prev.filter((item) => item.isCustom);
      const mergedFresh = fresh.map((item) => ({
        ...item,
        checked: checkedById.get(item.id) ?? false,
      }));
      return [...mergedFresh, ...customItems];
    });
  };

  const handleCloudBackup = async (customId?: string) => {
    const id = customId || syncId;
    setSyncId(id);
    await idbSet('hd_sync_id', id);
    const res = await fetch(`/api/sync/${encodeURIComponent(id)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        payload: {
          currency,
          darkMode,
          itinerary,
          packingList,
          expenses,
          budgetLimitINR,
          loyaltyPoints,
          bookings,
          vaultDocs: vaultDocs.map(({ fileDataUrl: _omit, ...meta }) => meta),
        },
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setLastSyncedAt(data.updatedAt);
      await idbSet('hd_last_synced', data.updatedAt);
    }
  };

  const handleCloudRestore = async (customId: string): Promise<boolean> => {
    const res = await fetch(`/api/sync/${encodeURIComponent(customId)}`);
    if (!res.ok) return false;
    const data = await res.json();
    const p = data.payload;
    if (p?.itinerary) setItinerary(p.itinerary);
    if (Array.isArray(p?.packingList)) setPackingList(normalizePackingList(p.packingList));
    if (p?.expenses) setExpenses(p.expenses);
    if (typeof p?.budgetLimitINR === 'number') setBudgetLimitINR(p.budgetLimitINR);
    if (typeof p?.loyaltyPoints === 'number') setLoyaltyPoints(p.loyaltyPoints);
    if (p?.currency) setCurrency(p.currency);
    if (typeof p?.darkMode === 'boolean') setDarkMode(p.darkMode);
    if (Array.isArray(p?.bookings)) setBookings(p.bookings);
    setSyncId(customId);
    setLastSyncedAt(data.updatedAt);
    await idbSet('hd_sync_id', customId);
    await idbSet('hd_last_synced', data.updatedAt);
    return true;
  };

  return (
    <div className="min-h-screen bg-[#FAFAF7] dark:bg-[#0E1116] text-stone-900 dark:text-stone-100 pb-20 md:pb-8 transition-colors">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onPrimaryBook={() =>
          setBookingTarget({
            type: 'package',
            title: TOUR_PACKAGES[0].title,
            subtitle: TOUR_PACKAGES[0].subtitle,
            priceINR: TOUR_PACKAGES[0].priceINR,
          })
        }
      />

      <main>
        {activeTab === 'explore' && (
          <ExploreView
            currency={currency}
            onChangeCurrency={setCurrency}
            rates={rates}
            ratesSource={ratesSource}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((d) => !d)}
            isOnline={isOnline}
            weather={weather}
            reviews={reviews}
            onSubmitReview={handleSubmitReview}
            onOpenBooking={setBookingTarget}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'map' && (
          <InteractiveMapView
            currency={currency}
            rates={rates}
            isOnline={isOnline}
            offlineMapSaved={offlineMapSaved}
            offlineMapSavedAt={offlineMapSavedAt}
            onSaveOfflineMap={handleSaveOfflineMap}
            onAddLandmarkToItinerary={handleAddLandmarkToItinerary}
          />
        )}

        {activeTab === 'dashboard' && (
          <DashboardView
            currency={currency}
            rates={rates}
            ratesUpdatedAt={ratesUpdatedAt}
            isOnline={isOnline}
            weather={weather}
            itinerary={itinerary}
            onUpdateItinerary={setItinerary}
            packingList={packingList}
            onTogglePackingItem={(id) =>
              setPackingList((prev) =>
                prev.map((item) =>
                  item.id === id ? { ...item, checked: !item.checked } : item
                )
              )
            }
            onAddPackingItem={(label, category) =>
              setPackingList((prev) => [
                {
                  id: `pack-custom-${Date.now()}`,
                  label,
                  category,
                  reason: 'Personal yatra item added offline',
                  checked: false,
                  isCustom: true,
                },
                ...prev,
              ])
            }
            onDeletePackingItem={(id) =>
              setPackingList((prev) => prev.filter((item) => item.id !== id))
            }
            onRefreshPackingByWeather={handleRefreshPackingByWeather}
            expenses={expenses}
            budgetLimitINR={budgetLimitINR}
            onUpdateBudgetLimit={setBudgetLimitINR}
            onAddExpense={(entry) =>
              setExpenses((prev) => [{ id: `exp-${Date.now()}`, ...entry }, ...prev])
            }
            onDeleteExpense={(id) =>
              setExpenses((prev) => prev.filter((item) => item.id !== id))
            }
            bookings={bookings}
            flights={flights}
            onRefreshFlights={refreshLiveData}
            loyaltyPoints={loyaltyPoints}
            onRedeemPoints={handleRedeemPoints}
            syncId={syncId}
            lastSyncedAt={lastSyncedAt}
            onCloudBackup={handleCloudBackup}
            onCloudRestore={handleCloudRestore}
          />
        )}

        {activeTab === 'vault' && (
          <VaultToolsView
            isOnline={isOnline}
            docs={vaultDocs}
            onAddDoc={(doc) => setVaultDocs((prev) => [doc, ...prev])}
            onUpdateDoc={(doc) =>
              setVaultDocs((prev) => prev.map((d) => (d.id === doc.id ? doc : d)))
            }
            onDeleteDoc={(id) =>
              setVaultDocs((prev) => prev.filter((d) => d.id !== id))
            }
            vaultPin={vaultPin}
            onUpdateVaultPin={setVaultPin}
          />
        )}
      </main>

      <BookingModal
        target={bookingTarget}
        currency={currency}
        rates={rates}
        onClose={() => setBookingTarget(null)}
        onBookingConfirmed={handleBookingConfirmed}
      />

      <SupportChatDrawer isOnline={isOnline} />
    </div>
  );
}
