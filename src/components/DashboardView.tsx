import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Award,
  Bell,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  Cloud,
  CloudSun,
  Download,
  Luggage,
  Plane,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Wallet,
} from 'lucide-react';
import {
  AYODHYA_PACKING_TIPS,
  CURRENCY_SYMBOLS,
  getAyodhyaSeasonContext,
  getMissingWeatherEssentials,
  MissingWeatherAlert,
  PACKING_CATEGORIES,
} from '../data/ayodhyaData';
import {
  BookingItem,
  CurrencyCode,
  ExpenseEntry,
  FlightArrival,
  ItineraryPlan,
  PackingCategory,
  PackingItem,
  WeatherData,
} from '../types';
import { downloadItineraryICS, formatCurrency } from '../utils/offlineDb';

interface DashboardViewProps {
  currency: CurrencyCode;
  rates: Record<string, number>;
  ratesUpdatedAt: string;
  isOnline: boolean;
  weather: WeatherData;
  itinerary: ItineraryPlan;
  onUpdateItinerary: (plan: ItineraryPlan) => void;
  packingList: PackingItem[];
  onTogglePackingItem: (id: string) => void;
  onAddPackingItem: (label: string, category: PackingItem['category']) => void;
  onDeletePackingItem: (id: string) => void;
  onRefreshPackingByWeather: () => void;
  expenses: ExpenseEntry[];
  budgetLimitINR: number;
  onUpdateBudgetLimit: (limit: number) => void;
  onAddExpense: (entry: Omit<ExpenseEntry, 'id'>) => void;
  onDeleteExpense: (id: string) => void;
  bookings: BookingItem[];
  flights: FlightArrival[];
  onRefreshFlights: () => Promise<void>;
  loyaltyPoints: number;
  onRedeemPoints: (cost: number, perkTitle: string) => void;
  syncId: string;
  lastSyncedAt: string | null;
  onCloudBackup: (customId?: string) => Promise<void>;
  onCloudRestore: (customId: string) => Promise<boolean>;
}

const INTEREST_OPTIONS = [
  'Sugam Darshan',
  'Saryu Sandhya Aarti',
  'Heritage Temples',
  'Guptar Ghat',
  'Sattvic Prasadam',
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  currency,
  rates,
  ratesUpdatedAt,
  isOnline,
  weather,
  itinerary,
  onUpdateItinerary,
  packingList,
  onTogglePackingItem,
  onAddPackingItem,
  onDeletePackingItem,
  onRefreshPackingByWeather,
  expenses,
  budgetLimitINR,
  onUpdateBudgetLimit,
  onAddExpense,
  onDeleteExpense,
  bookings,
  flights,
  onRefreshFlights,
  loyaltyPoints,
  onRedeemPoints,
  syncId,
  lastSyncedAt,
  onCloudBackup,
  onCloudRestore,
}) => {
  const [subTab, setSubTab] = useState<'itinerary' | 'packing' | 'budget' | 'transit' | 'loyalty'>('itinerary');
  const [packTab, setPackTab] = useState<'All' | PackingCategory>('Religious');
  const [customPackLabel, setCustomPackLabel] = useState('');
  const [customPackCat, setCustomPackCat] = useState<PackingCategory>('Religious');

  const seasonContext = useMemo(() => getAyodhyaSeasonContext(weather), [weather]);
  const packedCount = useMemo(() => packingList.filter((p) => p.checked).length, [packingList]);
  const packingPercent = useMemo(
    () => (packingList.length > 0 ? Math.round((packedCount / packingList.length) * 100) : 0),
    [packedCount, packingList.length]
  );
  const categoryStats = useMemo(() => {
    const map: Record<PackingCategory, { total: number; checked: number }> = {
      Religious: { total: 0, checked: 0 },
      Clothing: { total: 0, checked: 0 },
      Toiletries: { total: 0, checked: 0 },
      Electronics: { total: 0, checked: 0 },
      Documents: { total: 0, checked: 0 },
    };
    for (const item of packingList) {
      if (map[item.category]) {
        map[item.category].total += 1;
        if (item.checked) map[item.category].checked += 1;
      }
    }
    return map;
  }, [packingList]);
  const filteredPacking = useMemo(
    () => packingList.filter((p) => packTab === 'All' || p.category === packTab),
    [packingList, packTab]
  );
  const missingWeatherAlerts = useMemo(
    () => getMissingWeatherEssentials(weather, packingList),
    [weather, packingList]
  );
  const [packNotifFeedback, setPackNotifFeedback] = useState('');
  const [autoWeatherAlerts, setAutoWeatherAlerts] = useState(true);
  const [lastNotifiedSig, setLastNotifiedSig] = useState('');
  const [showProTips, setShowProTips] = useState(false);

  // AI Itinerary Generator state
  const [aiDays, setAiDays] = useState(2);
  const [aiGroup, setAiGroup] = useState('Family with Seniors');
  const [aiBudget, setAiBudget] = useState('Comfort');
  const [aiArrival, setAiArrival] = useState('Ayodhya Airport (AYJ)');
  const [aiLanguage, setAiLanguage] = useState('English');
  const [aiInterests, setAiInterests] = useState<string[]>(['Sugam Darshan', 'Saryu Sandhya Aarti']);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [startDate, setStartDate] = useState('2026-12-18');

  // Manual slot addition
  const [manualDay, setManualDay] = useState(1);
  const [manualTime, setManualTime] = useState('05:30 PM');
  const [manualTitle, setManualTitle] = useState('');
  const [manualLocation, setManualLocation] = useState('');

  // Expense form
  const [expTitle, setExpTitle] = useState('');
  const [expCategory, setExpCategory] = useState<ExpenseEntry['category']>('Prasadam & Dining');
  const [expAmount, setExpAmount] = useState('');

  // Currency converter state
  const [convAmount, setConvAmount] = useState('100');
  const [convFrom, setConvFrom] = useState<CurrencyCode>('USD');
  const [convTo, setConvTo] = useState<CurrencyCode>('INR');

  // Notifications & Sync
  const [notifStatus, setNotifStatus] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const [alertMessage, setAlertMessage] = useState('');
  const [syncInput, setSyncInput] = useState(syncId);
  const [syncMessage, setSyncMessage] = useState('');
  const [syncBusy, setSyncBusy] = useState(false);

  const totalSpentINR = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amountINR, 0),
    [expenses]
  );

  const budgetPercent = Math.min(100, Math.round((totalSpentINR / Math.max(1, budgetLimitINR)) * 100));

  const convertedValue = useMemo(() => {
    const val = parseFloat(convAmount) || 0;
    const fromRate = rates[convFrom] ?? 1;
    const toRate = rates[convTo] ?? 1;
    const inINR = val / fromRate;
    return inINR * toRate;
  }, [convAmount, convFrom, convTo, rates]);

  const loyaltyTier =
    loyaltyPoints >= 2500 ? 'Dham Patron' : loyaltyPoints >= 1000 ? 'Tirtha Yatri' : 'Bhakt';

  const handleToggleInterest = (item: string) => {
    setAiInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleGenerateAI = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiError('');
    if (!isOnline) {
      setAiError('AI generation requires connectivity. You can still edit and add itinerary stops offline below.');
      return;
    }
    setAiLoading(true);
    try {
      const res = await fetch('/api/gemini/itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          days: aiDays,
          groupType: aiGroup,
          budgetTier: aiBudget,
          arrivalMode: aiArrival,
          interests: aiInterests,
          language: aiLanguage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate AI itinerary');
      }
      const normalized: ItineraryPlan = {
        title: data.title,
        summary: data.summary,
        estimatedCostINR: data.estimatedCostINR,
        days: (data.days || []).map((d: { dayNumber: number; theme: string; slots: Array<{ time: string; title: string; location: string; category: string; notes: string }> }) => ({
          dayNumber: d.dayNumber,
          theme: d.theme,
          slots: (d.slots || []).map((s, idx) => ({
            id: `ai-${Date.now()}-${d.dayNumber}-${idx}`,
            ...s,
            completed: false,
          })),
        })),
      };
      onUpdateItinerary(normalized);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI itinerary planner');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddManualSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTitle.trim()) return;
    const nextDays = itinerary.days.map((d) =>
      d.dayNumber === manualDay
        ? {
            ...d,
            slots: [
              ...d.slots,
              {
                id: `manual-${Date.now()}`,
                time: manualTime || '04:00 PM',
                title: manualTitle.trim(),
                location: manualLocation.trim() || 'Ayodhya Dham',
                category: 'Custom',
                notes: 'Added to personal yatra schedule',
                completed: false,
              },
            ],
          }
        : d
    );
    onUpdateItinerary({ ...itinerary, days: nextDays });
    setManualTitle('');
    setManualLocation('');
  };

  const handleToggleSlotComplete = (dayNum: number, slotId: string) => {
    const nextDays = itinerary.days.map((d) =>
      d.dayNumber === dayNum
        ? {
            ...d,
            slots: d.slots.map((s) => (s.id === slotId ? { ...s, completed: !s.completed } : s)),
          }
        : d
    );
    onUpdateItinerary({ ...itinerary, days: nextDays });
  };

  const handleDeleteSlot = (dayNum: number, slotId: string) => {
    const nextDays = itinerary.days.map((d) =>
      d.dayNumber === dayNum
        ? { ...d, slots: d.slots.filter((s) => s.id !== slotId) }
        : d
    );
    onUpdateItinerary({ ...itinerary, days: nextDays });
  };

  const handleEnablePush = async () => {
    if (typeof Notification === 'undefined') {
      setAlertMessage('Push notifications are not supported in this browser; in-app travel alerts remain active.');
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifStatus(perm);
    if (perm === 'granted') {
      new Notification('Happy Darshan Ayodhya Alerts Active', {
        body: 'You will receive real-time AYJ flight updates, Sugam Darshan slot reminders, and Saryu Aarti weather advisories.',
        icon: '/pwa-192x192.png',
      });
      setAlertMessage('Push notifications enabled and verified.');
    } else {
      setAlertMessage('Browser notifications declined; alerts will display inside your dashboard.');
    }
  };

  const handleTestAlert = () => {
    const msg = 'Flight AI-849 BOM → AYJ updated: Gate 1 · Pickup chauffeur adjusted by +15 mins.';
    setAlertMessage(msg);
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification('Ayodhya Travel Alert', { body: msg, icon: '/pwa-192x192.png' });
    }
  };

  const dispatchPackingWeatherNotification = async (manual = false) => {
    if (missingWeatherAlerts.length === 0) {
      if (manual) {
        setPackNotifFeedback('All weather-essential items are already packed.');
      }
      return;
    }

    const summary = missingWeatherAlerts.map((a) => a.label).join(', ');
    const body = `Ayodhya weather (${seasonContext.minTemp}°–${seasonContext.maxTemp}°C): Remember to pack ${summary}.`;

    if (typeof Notification !== 'undefined') {
      let perm = Notification.permission;
      if (manual && perm === 'default') {
        perm = await Notification.requestPermission();
        setNotifStatus(perm);
      }
      if (perm === 'granted') {
        new Notification('Ayodhya Weather Packing Reminder', {
          body,
          icon: '/pwa-192x192.png',
        });
        setPackNotifFeedback(`Push alert sent for ${missingWeatherAlerts.length} missing weather item(s).`);
        return;
      }
    }

    setPackNotifFeedback(
      manual
        ? `Reminder active: ${missingWeatherAlerts.length} weather essential(s) still need packing.`
        : ''
    );
  };

  React.useEffect(() => {
    if (subTab !== 'packing' || !autoWeatherAlerts || missingWeatherAlerts.length === 0) return;
    const sig = `${seasonContext.minTemp}-${seasonContext.maxTemp}-${missingWeatherAlerts.map((a) => a.id).join(',')}`;
    if (sig === lastNotifiedSig) return;
    setLastNotifiedSig(sig);
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      const summary = missingWeatherAlerts.map((a) => a.label).join(', ');
      new Notification('Ayodhya Weather Packing Reminder', {
        body: `Forecast ${seasonContext.minTemp}°–${seasonContext.maxTemp}°C: Missing or unpacked — ${summary}.`,
        icon: '/pwa-192x192.png',
      });
      setPackNotifFeedback(`Auto-notified for ${missingWeatherAlerts.length} weather item(s).`);
    }
  }, [subTab, autoWeatherAlerts, missingWeatherAlerts, seasonContext, lastNotifiedSig]);

  const handleResolveWeatherAlert = (alert: MissingWeatherAlert) => {
    if (alert.status === 'unchecked' && alert.existingItemId) {
      onTogglePackingItem(alert.existingItemId);
    } else {
      onAddPackingItem(alert.label, alert.category);
    }
  };

  const handleCloudSync = async (mode: 'backup' | 'restore') => {
    setSyncBusy(true);
    setSyncMessage('');
    try {
      if (mode === 'backup') {
        await onCloudBackup(syncInput.trim() || syncId);
        setSyncMessage('All itineraries, expenses, and preferences backed up to cloud.');
      } else {
        const ok = await onCloudRestore(syncInput.trim() || syncId);
        setSyncMessage(
          ok
            ? 'Cloud backup restored to this device.'
            : 'No cloud backup found for that Yatra Sync ID yet.'
        );
      }
    } finally {
      setSyncBusy(false);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header & Sub-navigation */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-5">
        <div>
          <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
            Pilgrim Command Center · Syncs Offline & Cloud
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-white mt-1">
            My Ayodhya Yatra Dashboard
          </h1>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-stone-200/70 dark:bg-stone-800/80">
          {(
            [
              { id: 'itinerary', label: 'AI Itinerary' },
              { id: 'packing', label: 'Packing List' },
              { id: 'budget', label: 'Budget & FX' },
              { id: 'transit', label: 'Flights & Alerts' },
              { id: 'loyalty', label: 'Rewards & Cloud' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`min-h-[40px] px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                subTab === t.id
                  ? 'bg-white dark:bg-[#161B22] text-stone-900 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-tab 1: AI Itinerary & Calendar Sync */}
      {subTab === 'itinerary' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* AI Generator Panel */}
          <form
            onSubmit={handleGenerateAI}
            className="lg:col-span-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161B22] p-5 space-y-4"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-700 dark:text-amber-400" />
              <h2 className="font-display text-lg font-semibold text-stone-900 dark:text-white">
                AI Pilgrimage Planner
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">
                  Duration
                </label>
                <select
                  value={aiDays}
                  onChange={(e) => setAiDays(Number(e.target.value))}
                  className="w-full min-h-[42px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 text-xs text-stone-900 dark:text-white"
                >
                  {[1, 2, 3, 4, 5].map((d) => (
                    <option key={d} value={d}>
                      {d} {d === 1 ? 'Day' : 'Days'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">
                  Budget Tier
                </label>
                <select
                  value={aiBudget}
                  onChange={(e) => setAiBudget(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 text-xs text-stone-900 dark:text-white"
                >
                  <option>Standard</option>
                  <option>Comfort</option>
                  <option>Heritage Luxury</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">
                Travel Group
              </label>
              <select
                value={aiGroup}
                onChange={(e) => setAiGroup(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 text-xs text-stone-900 dark:text-white"
              >
                <option>Family with Seniors</option>
                <option>Solo Devotee</option>
                <option>Couple</option>
                <option>International Pilgrims</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">
                  Arrival Point
                </label>
                <select
                  value={aiArrival}
                  onChange={(e) => setAiArrival(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-2.5 text-xs text-stone-900 dark:text-white"
                >
                  <option>Ayodhya Airport (AYJ)</option>
                  <option>Ayodhya Dham Junction</option>
                  <option>Lucknow Road</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">
                  Language
                </label>
                <select
                  value={aiLanguage}
                  onChange={(e) => setAiLanguage(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-2.5 text-xs text-stone-900 dark:text-white"
                >
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Tamil</option>
                  <option>Telugu</option>
                  <option>Bengali</option>
                  <option>Gujarati</option>
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-2">
                Focus Interests
              </span>
              <div className="flex flex-wrap gap-1.5">
                {INTEREST_OPTIONS.map((item) => {
                  const selected = aiInterests.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => handleToggleInterest(item)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        selected
                          ? 'border-amber-700 bg-amber-50 dark:border-amber-500 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                          : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            {aiError && <p className="text-xs text-red-600 dark:text-red-400">{aiError}</p>}

            <button
              type="submit"
              disabled={aiLoading}
              className="w-full min-h-[44px] rounded-xl bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              {aiLoading ? 'Crafting Sacred Schedule...' : 'Generate Personalized Plan'}
            </button>
          </form>

          {/* Editable Itinerary Timeline */}
          <div className="lg:col-span-8 space-y-5">
            <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161B22] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 dark:border-stone-800 pb-4">
                <div>
                  <h2 className="font-display text-xl font-semibold text-stone-900 dark:text-white">
                    {itinerary.title}
                  </h2>
                  <p className="text-xs text-stone-600 dark:text-stone-300 mt-1">
                    {itinerary.summary} · Est. {formatCurrency(itinerary.estimatedCostINR, currency, rates)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="date"
                    aria-label="Itinerary start date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="min-h-[40px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 text-xs text-stone-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => downloadItineraryICS(itinerary, startDate)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-semibold text-stone-800 dark:text-stone-100 hover:bg-stone-50 dark:hover:bg-stone-800 cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                    Sync Calendar (.ics)
                  </button>
                </div>
              </div>

              <div className="space-y-6">
                {itinerary.days.map((day) => (
                  <div key={day.dayNumber} className="space-y-3">
                    <h3 className="text-sm font-semibold text-stone-900 dark:text-white">
                      Day {day.dayNumber}: {day.theme}
                    </h3>
                    <div className="divide-y divide-stone-100 dark:divide-stone-800 rounded-xl border border-stone-200 dark:border-stone-800">
                      {day.slots.map((slot) => (
                        <div
                          key={slot.id}
                          className="p-3.5 flex items-start justify-between gap-3"
                        >
                          <div className="flex items-start gap-3">
                            <button
                              type="button"
                              aria-label={`Mark ${slot.title} complete`}
                              onClick={() => handleToggleSlotComplete(day.dayNumber, slot.id)}
                              className={`mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 cursor-pointer ${
                                slot.completed
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : 'border-stone-300 dark:border-stone-600'
                              }`}
                            >
                              {slot.completed && <Check className="w-3.5 h-3.5" />}
                            </button>
                            <div>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                                <span className="font-mono font-medium text-amber-700 dark:text-amber-400 tabular-nums">
                                  {slot.time}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{slot.location}</span>
                              </div>
                              <p
                                className={`text-sm font-semibold mt-0.5 ${
                                  slot.completed
                                    ? 'line-through text-stone-400'
                                    : 'text-stone-900 dark:text-white'
                                }`}
                              >
                                {slot.title}
                              </p>
                              <p className="text-xs text-stone-600 dark:text-stone-300 mt-0.5">
                                {slot.notes}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            aria-label={`Remove ${slot.title}`}
                            onClick={() => handleDeleteSlot(day.dayNumber, slot.id)}
                            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-stone-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Custom Stop (Offline-capable) */}
              <form
                onSubmit={handleAddManualSlot}
                className="pt-4 border-t border-stone-100 dark:border-stone-800 grid grid-cols-1 sm:grid-cols-12 gap-2"
              >
                <select
                  aria-label="Day number"
                  value={manualDay}
                  onChange={(e) => setManualDay(Number(e.target.value))}
                  className="sm:col-span-2 min-h-[42px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-2.5 text-xs text-stone-900 dark:text-white"
                >
                  {itinerary.days.map((d) => (
                    <option key={d.dayNumber} value={d.dayNumber}>
                      Day {d.dayNumber}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={manualTime}
                  onChange={(e) => setManualTime(e.target.value)}
                  placeholder="05:30 PM"
                  className="sm:col-span-2 min-h-[42px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 text-xs text-stone-900 dark:text-white"
                />
                <input
                  type="text"
                  required
                  value={manualTitle}
                  onChange={(e) => setManualTitle(e.target.value)}
                  placeholder="Add custom darshan or stop..."
                  className="sm:col-span-4 min-h-[42px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 text-xs text-stone-900 dark:text-white"
                />
                <input
                  type="text"
                  value={manualLocation}
                  onChange={(e) => setManualLocation(e.target.value)}
                  placeholder="Location"
                  className="sm:col-span-2 min-h-[42px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 text-xs text-stone-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 min-h-[42px] inline-flex items-center justify-center gap-1 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Sub-tab 2: Budget Tracker & Live Currency Converter */}
      {subTab === 'budget' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Expense Tracker */}
          <div className="lg:col-span-7 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161B22] p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 dark:border-stone-800 pb-4">
              <div className="flex items-center gap-4">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                  <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" strokeWidth="6" className="text-stone-200 dark:text-stone-800" />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeDasharray={`${(budgetPercent / 100) * 163.36} 163.36`}
                    strokeLinecap="round"
                    className={budgetPercent > 90 ? 'text-red-600' : 'text-amber-600'}
                  />
                </svg>
                <div>
                  <p className="text-xs text-stone-500 dark:text-stone-400">Daily Yatra Expense Tracker</p>
                  <p className="font-mono text-2xl font-bold text-stone-900 dark:text-white tabular-nums">
                    {formatCurrency(totalSpentINR, currency, rates)}
                  </p>
                  <p className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                    {budgetPercent}% of {formatCurrency(budgetLimitINR, currency, rates)} budget
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-stone-500 dark:text-stone-400">Budget Cap (INR):</span>
                <input
                  type="number"
                  min={1000}
                  step={500}
                  value={budgetLimitINR}
                  onChange={(e) => onUpdateBudgetLimit(Math.max(1000, Number(e.target.value) || 1000))}
                  className="w-28 min-h-[40px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 font-mono tabular-nums text-stone-900 dark:text-white"
                />
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const amt = Number(expAmount);
                if (!expTitle.trim() || !amt) return;
                onAddExpense({
                  title: expTitle.trim(),
                  category: expCategory,
                  amountINR: amt,
                  date: new Date().toISOString().slice(0, 10),
                });
                setExpTitle('');
                setExpAmount('');
              }}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2"
            >
              <input
                type="text"
                required
                value={expTitle}
                onChange={(e) => setExpTitle(e.target.value)}
                placeholder="Expense (e.g. E-rickshaw to Saryu Ghat)"
                className="sm:col-span-5 min-h-[42px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 text-xs text-stone-900 dark:text-white"
              />
              <select
                aria-label="Expense category"
                value={expCategory}
                onChange={(e) => setExpCategory(e.target.value as ExpenseEntry['category'])}
                className="sm:col-span-3 min-h-[42px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-2.5 text-xs text-stone-900 dark:text-white"
              >
                <option>Darshan & Puja</option>
                <option>Accommodation</option>
                <option>Prasadam & Dining</option>
                <option>Local Transport</option>
                <option>Offerings</option>
              </select>
              <input
                type="number"
                required
                min={1}
                value={expAmount}
                onChange={(e) => setExpAmount(e.target.value)}
                placeholder="₹ INR"
                className="sm:col-span-2 min-h-[42px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 font-mono text-xs tabular-nums text-stone-900 dark:text-white"
              />
              <button
                type="submit"
                className="sm:col-span-2 min-h-[42px] inline-flex items-center justify-center gap-1 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold cursor-pointer"
              >
                <Wallet className="w-3.5 h-3.5" />
                Log
              </button>
            </form>

            <div className="divide-y divide-stone-100 dark:divide-stone-800">
              {expenses.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <p className="font-medium text-stone-900 dark:text-white">{item.title}</p>
                    <p className="text-xs text-stone-500 dark:text-stone-400">
                      {item.category} · {item.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-semibold text-stone-900 dark:text-white tabular-nums">
                      {formatCurrency(item.amountINR, currency, rates)}
                    </span>
                    <button
                      type="button"
                      aria-label={`Delete ${item.title}`}
                      onClick={() => onDeleteExpense(item.id)}
                      className="text-stone-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live Currency Converter */}
          <div className="lg:col-span-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161B22] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-stone-900 dark:text-white">
                Real-Time Currency Converter
              </h2>
              <span className="text-xs text-stone-500 dark:text-stone-400">
                {ratesUpdatedAt ? `Updated ${ratesUpdatedAt.slice(0, 16)}` : 'Cached rates'}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">
                  Amount
                </label>
                <input
                  type="number"
                  value={convAmount}
                  onChange={(e) => setConvAmount(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3.5 font-mono text-base tabular-nums text-stone-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-5 gap-2 items-center">
                <select
                  aria-label="From currency"
                  value={convFrom}
                  onChange={(e) => setConvFrom(e.target.value as CurrencyCode)}
                  className="col-span-2 min-h-[44px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 text-sm font-medium text-stone-900 dark:text-white"
                >
                  {Object.keys(CURRENCY_SYMBOLS).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <button
                  type="button"
                  aria-label="Swap currencies"
                  onClick={() => {
                    setConvFrom(convTo);
                    setConvTo(convFrom);
                  }}
                  className="col-span-1 min-h-[44px] flex items-center justify-center rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 cursor-pointer"
                >
                  <ArrowLeftRight className="w-4 h-4" />
                </button>
                <select
                  aria-label="To currency"
                  value={convTo}
                  onChange={(e) => setConvTo(e.target.value as CurrencyCode)}
                  className="col-span-2 min-h-[44px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 text-sm font-medium text-stone-900 dark:text-white"
                >
                  {Object.keys(CURRENCY_SYMBOLS).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="rounded-xl bg-stone-50 dark:bg-stone-900/70 border border-stone-200 dark:border-stone-800 p-4">
              <p className="text-xs text-stone-500 dark:text-stone-400">Converted Equivalent</p>
              <p className="font-mono text-2xl font-bold text-stone-900 dark:text-white tabular-nums mt-1">
                {CURRENCY_SYMBOLS[convTo]}{' '}
                {convertedValue.toLocaleString(undefined, {
                  maximumFractionDigits: convTo === 'JPY' ? 0 : 2,
                })}{' '}
                {convTo}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Sub-tab 3: Real-Time Flight & Train Status + Push Alerts */}
      {subTab === 'transit' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161B22] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Bell className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-lg font-semibold text-stone-900 dark:text-white">
                  Real-Time Flight & Local Travel Push Notifications
                </h2>
                <p className="text-xs text-stone-600 dark:text-stone-300 mt-0.5">
                  Status: {notifStatus === 'granted' ? 'Subscribed' : notifStatus} {alertMessage ? `· ${alertMessage}` : ''}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleEnablePush}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold cursor-pointer"
              >
                Enable Push Alerts
              </button>
              <button
                type="button"
                onClick={handleTestAlert}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-medium text-stone-800 dark:text-stone-100 cursor-pointer"
              >
                Test Alert
              </button>
              <button
                type="button"
                onClick={onRefreshFlights}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-medium text-stone-800 dark:text-stone-100 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {flights.map((f) => (
              <div
                key={f.id}
                className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161B22] p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-stone-900 dark:text-white">
                    <Plane className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                    {f.carrier} · {f.id}
                  </span>
                  <span
                    className={`font-semibold ${
                      f.status.includes('Delayed')
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {f.status}
                  </span>
                </div>
                <p className="text-sm font-semibold text-stone-900 dark:text-white">
                  {f.origin} → {f.destination}
                </p>
                <p className="font-mono text-xs text-stone-600 dark:text-stone-300 tabular-nums">
                  Scheduled {f.scheduled} IST · Est. {f.estimated} IST · {f.gateOrPlatform}
                </p>
                <p className="text-xs text-stone-500 dark:text-stone-400">{f.advisory}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sub-tab 4: Loyalty Rewards, Bookings & Cloud Sync */}
      {subTab === 'loyalty' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Loyalty Program */}
          <div className="lg:col-span-7 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161B22] p-5 space-y-5">
            <div className="flex items-center justify-between gap-4 border-b border-stone-100 dark:border-stone-800 pb-4">
              <div className="flex items-center gap-3">
                <Award className="w-7 h-7 text-amber-700 dark:text-amber-400" />
                <div>
                  <p className="text-xs text-stone-500 dark:text-stone-400">Saryu Seva Devotee Loyalty</p>
                  <h2 className="font-display text-xl font-semibold text-stone-900 dark:text-white">
                    Tier: {loyaltyTier}
                  </h2>
                </div>
              </div>
              <div className="text-right">
                <p className="font-mono text-2xl font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                  {loyaltyPoints} pts
                </p>
                <p className="text-xs text-stone-500 dark:text-stone-400">Earned across bookings</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { title: 'Saryu Boat Aarti Front-Row Pass', cost: 400 },
                { title: 'Temple Prasadam Gift Box (2 kg)', cost: 250 },
                { title: 'AYJ Airport Lounge & Fast-Track Transfer', cost: 750 },
                { title: 'Senior Electric Buggy Priority Escort', cost: 300 },
              ].map((perk) => (
                <div
                  key={perk.title}
                  className="rounded-xl border border-stone-200 dark:border-stone-800 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-stone-900 dark:text-white">{perk.title}</p>
                    <p className="font-mono text-xs text-stone-500 dark:text-stone-400 tabular-nums mt-1">
                      {perk.cost} Seva Points
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={loyaltyPoints < perk.cost}
                    onClick={() => onRedeemPoints(perk.cost, perk.title)}
                    className="min-h-[40px] rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    {loyaltyPoints >= perk.cost ? 'Redeem Reward' : 'Need More Points'}
                  </button>
                </div>
              ))}
            </div>

            {/* Confirmed Bookings */}
            <div className="pt-3 border-t border-stone-100 dark:border-stone-800 space-y-2.5">
              <h3 className="text-sm font-semibold text-stone-900 dark:text-white">
                Your Confirmed Bookings ({bookings.length})
              </h3>
              {bookings.length === 0 ? (
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  No reservations yet. Book a darshan package, room, or sattvic meal from Explore to earn +250 points.
                </p>
              ) : (
                bookings.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-xl border border-stone-200 dark:border-stone-800 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-stone-900 dark:text-white">{b.itemTitle}</p>
                      <p className="text-stone-500 dark:text-stone-400">
                        Ref {b.id} · {b.checkInDate} · {b.guests} Guests
                      </p>
                    </div>
                    <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {b.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Cloud Backup & Multi-Device Sync */}
          <div className="lg:col-span-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161B22] p-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <Cloud className="w-5 h-5 text-amber-700 dark:text-amber-400" />
              <h2 className="font-display text-lg font-semibold text-stone-900 dark:text-white">
                Cloud Backup & Multi-Device Sync
              </h2>
            </div>
            <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
              Back up your itinerary, budget expenses, loyalty points, and vault preferences across iOS, Android, and desktop using your Yatra Sync ID.
            </p>

            <div>
              <label className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">
                Yatra Sync ID
              </label>
              <input
                type="text"
                value={syncInput}
                onChange={(e) => setSyncInput(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3.5 font-mono text-sm text-stone-900 dark:text-white"
              />
            </div>

            {lastSyncedAt && (
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Last cloud backup: {new Date(lastSyncedAt).toLocaleString()}
              </p>
            )}
            {syncMessage && (
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{syncMessage}</p>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={syncBusy || !isOnline}
                onClick={() => handleCloudSync('backup')}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                <Cloud className="w-4 h-4" />
                Back Up Now
              </button>
              <button
                type="button"
                disabled={syncBusy || !isOnline}
                onClick={() => handleCloudSync('restore')}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-100 text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Restore ID
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sub-tab 5: Smart Packing Checklist (Season & Weather Aware, Works 100% Offline) */}
      {subTab === 'packing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Weather & Season Summary Card */}
          <div className="lg:col-span-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161B22] p-5 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Luggage className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0" />
                <div>
                  <h2 className="font-display text-lg font-semibold text-stone-900 dark:text-white">
                    Smart Packing Checklist
                  </h2>
                  <p className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                    {seasonContext.season} Season · {packedCount} of {packingList.length} packed
                  </p>
                </div>
              </div>

              <div
                className="relative w-16 h-16 shrink-0 flex items-center justify-center"
                role="progressbar"
                aria-valuenow={packingPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Packing readiness percentage"
              >
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    className="text-stone-200 dark:text-stone-800"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeDasharray={`${(packingPercent / 100) * 163.36} 163.36`}
                    strokeLinecap="round"
                    className={`transition-all duration-300 ${
                      packingPercent === 100
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-amber-500'
                    }`}
                  />
                </svg>
                <span className="absolute font-mono text-xs font-semibold text-stone-900 dark:text-white tabular-nums">
                  {packingPercent}%
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900/60 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-stone-600 dark:text-stone-300">
                <span className="inline-flex items-center gap-1.5 font-medium text-stone-900 dark:text-white">
                  <CloudSun className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                  Ayodhya Forecast
                </span>
                <span className="font-mono tabular-nums">
                  {seasonContext.minTemp}°–{seasonContext.maxTemp}°C · {seasonContext.humidity}% RH
                </span>
              </div>
              <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                {seasonContext.advisory}
              </p>
            </div>

            <button
              type="button"
              onClick={onRefreshPackingByWeather}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs font-semibold text-stone-800 dark:text-stone-100 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
              Sync Suggestions to Weather
            </button>

            <div className="rounded-xl border border-stone-200 dark:border-stone-800 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-stone-900 dark:text-white">
                  Missing Item Weather Alerts
                </span>
                <button
                  type="button"
                  onClick={() => setAutoWeatherAlerts((v) => !v)}
                  className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                    autoWeatherAlerts
                      ? 'border-amber-700 bg-amber-50 dark:border-amber-500 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                      : 'border-stone-300 dark:border-stone-700 text-stone-500 dark:text-stone-400'
                  }`}
                >
                  Auto-Notify: {autoWeatherAlerts ? 'On' : 'Off'}
                </button>
              </div>
              <button
                type="button"
                onClick={() => dispatchPackingWeatherNotification(true)}
                className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-semibold cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" />
                Send Weather Packing Alert
              </button>
              {packNotifFeedback && (
                <p className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">
                  {packNotifFeedback}
                </p>
              )}
            </div>

            {/* Add Custom Item Offline */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!customPackLabel.trim()) return;
                onAddPackingItem(customPackLabel.trim(), customPackCat);
                setCustomPackLabel('');
              }}
              className="pt-3 border-t border-stone-100 dark:border-stone-800 space-y-2.5"
            >
              <p className="text-xs font-semibold text-stone-900 dark:text-white">
                Add Personal Item (Works Offline)
              </p>
              <input
                type="text"
                required
                value={customPackLabel}
                onChange={(e) => setCustomPackLabel(e.target.value)}
                placeholder="e.g. Tulsi Mala, Knee Brace, Extra Glasses"
                className="w-full min-h-[42px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 text-xs text-stone-900 dark:text-white"
              />
              <div className="flex gap-2">
                <select
                  aria-label="Packing item category"
                  value={customPackCat}
                  onChange={(e) => setCustomPackCat(e.target.value as PackingCategory)}
                  className="flex-1 min-h-[42px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-2.5 text-xs text-stone-900 dark:text-white"
                >
                  {PACKING_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="min-h-[42px] inline-flex items-center gap-1 px-4 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
            </form>
          </div>

          {/* Interactive Offline Checklist */}
          <div className="lg:col-span-8 space-y-4">
            {missingWeatherAlerts.length > 0 && (
              <div
                role="alert"
                className="rounded-2xl border border-amber-300 dark:border-amber-700 bg-amber-50/80 dark:bg-amber-950/30 p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700 dark:text-amber-400" />
                    <h3 className="text-sm font-semibold">
                      Weather Alert: {missingWeatherAlerts.length} Essential{' '}
                      {missingWeatherAlerts.length === 1 ? 'Item Needs' : 'Items Need'} Attention
                    </h3>
                  </div>
                  <span className="text-xs text-amber-800 dark:text-amber-300 tabular-nums">
                    Ayodhya {seasonContext.minTemp}°–{seasonContext.maxTemp}°C
                  </span>
                </div>

                <div className="divide-y divide-amber-200/70 dark:divide-amber-800/50">
                  {missingWeatherAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                    >
                      <div>
                        <p className="text-xs font-semibold text-stone-900 dark:text-white">
                          {alert.label}
                          <span className="font-normal text-amber-800 dark:text-amber-300">
                            {' '}· {alert.status === 'missing' ? 'Missing from list' : 'Not yet packed'}
                          </span>
                        </p>
                        <p className="text-[11px] text-stone-600 dark:text-stone-300">{alert.reason}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleResolveWeatherAlert(alert)}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {alert.status === 'missing' ? 'Add to List' : 'Mark Packed'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161B22] p-5 space-y-4">
              {/* Tabbed Category Bar */}
              <div className="flex flex-col gap-3 border-b border-stone-100 dark:border-stone-800 pb-4">
                <div
                  role="tablist"
                  aria-label="Packing list categories"
                  className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-stone-200/70 dark:bg-stone-800/80"
                >
                  {PACKING_CATEGORIES.map((cat) => {
                    const stats = categoryStats[cat];
                    const active = packTab === cat;
                    return (
                      <button
                        key={cat}
                        role="tab"
                        aria-selected={active}
                        type="button"
                        onClick={() => {
                          setPackTab(cat);
                          setCustomPackCat(cat);
                        }}
                        className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-white dark:bg-[#161B22] text-stone-900 dark:text-white shadow-sm'
                            : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
                        }`}
                      >
                        <span>{cat}</span>
                        <span className="ml-1.5 font-mono text-[11px] text-stone-500 dark:text-stone-400 tabular-nums">
                          {stats.checked}/{stats.total}
                        </span>
                      </button>
                    );
                  })}
                  <button
                    role="tab"
                    aria-selected={packTab === 'All'}
                    type="button"
                    onClick={() => setPackTab('All')}
                    className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      packTab === 'All'
                        ? 'bg-white dark:bg-[#161B22] text-stone-900 dark:text-white shadow-sm'
                        : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
                    }`}
                  >
                    All ({packedCount}/{packingList.length})
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 text-xs text-stone-500 dark:text-stone-400">
                  <span className="font-medium text-stone-700 dark:text-stone-200">
                    {packTab === 'All' ? 'All Categories' : `${packTab} Essentials`}
                  </span>
                  <span className="tabular-nums">
                    {isOnline ? 'Saved offline & ready for cloud backup' : 'Offline mode — ticks saved locally'}
                  </span>
                </div>
              </div>

              {filteredPacking.length === 0 ? (
                <div className="py-8 text-center space-y-3">
                  <p className="text-sm text-stone-600 dark:text-stone-300">
                    No items in {packTab} yet. Add a custom item on the left or restore defaults.
                  </p>
                  <button
                    type="button"
                    onClick={onRefreshPackingByWeather}
                    className="min-h-[40px] px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-semibold text-stone-800 dark:text-stone-100 cursor-pointer"
                  >
                    Restore Weather Defaults
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-stone-100 dark:divide-stone-800">
                  {filteredPacking.map((item) => (
                    <div
                      key={item.id}
                      className="py-3 flex items-start justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => onTogglePackingItem(item.id)}
                        className="flex-1 flex items-start gap-3 text-left min-h-[44px] cursor-pointer"
                      >
                        <span
                          className={`mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                            item.checked
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-900'
                          }`}
                        >
                          {item.checked && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <div>
                          <p
                            className={`text-sm font-medium ${
                              item.checked
                                ? 'line-through text-stone-400 dark:text-stone-500'
                                : 'text-stone-900 dark:text-white'
                            }`}
                          >
                            {item.label}
                          </p>
                          <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                            {packTab === 'All' ? `${item.category} · ` : ''}
                            {item.reason}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        aria-label={`Remove ${item.label}`}
                        onClick={() => onDeletePackingItem(item.id)}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-stone-400 hover:text-red-600 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Collapsible Pro Packing Tips */}
            <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161B22] overflow-hidden">
              <button
                type="button"
                aria-expanded={showProTips}
                onClick={() => setShowProTips((open) => !open)}
                className="w-full min-h-[56px] px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-stone-50 dark:hover:bg-stone-900/60 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <BookOpen className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0" />
                  <div>
                    <h3 className="font-display text-base font-semibold text-stone-900 dark:text-white">
                      Pro Packing Tips for Ayodhya Pilgrimage
                    </h3>
                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                      Fabric choices, sanctum dress code etiquette, locker rules & ghat essentials
                    </p>
                  </div>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-stone-500 dark:text-stone-400 shrink-0 transition-transform duration-200 ${
                    showProTips ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showProTips && (
                <div className="px-5 pb-5 pt-2 border-t border-stone-100 dark:border-stone-800 divide-y divide-stone-100 dark:divide-stone-800">
                  {AYODHYA_PACKING_TIPS.map((tip, index) => (
                    <div key={tip.id} className="py-3.5 space-y-1">
                      <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                        0{index + 1}. {tip.topic}
                      </p>
                      <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                        {tip.advice}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
