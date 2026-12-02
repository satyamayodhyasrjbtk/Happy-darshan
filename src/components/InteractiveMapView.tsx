import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Compass,
  Download,
  ExternalLink,
  LocateFixed,
  Minus,
  Navigation,
  Plus,
  RotateCcw,
  WifiOff,
} from 'lucide-react';
import { SACRED_LANDMARKS } from '../data/ayodhyaData';
import { SacredLandmark } from '../types';
import { formatCurrency } from '../utils/offlineDb';

interface InteractiveMapViewProps {
  currency: string;
  rates: Record<string, number>;
  isOnline: boolean;
  offlineMapSaved: boolean;
  offlineMapSavedAt: string | null;
  onSaveOfflineMap: () => Promise<void>;
  onAddLandmarkToItinerary: (landmark: SacredLandmark) => void;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const InteractiveMapView: React.FC<InteractiveMapViewProps> = ({
  currency,
  rates,
  isOnline,
  offlineMapSaved,
  offlineMapSavedAt,
  onSaveOfflineMap,
  onAddLandmarkToItinerary,
}) => {
  const [filter, setFilter] = useState<'All' | SacredLandmark['type']>('All');
  const [selectedId, setSelectedId] = useState<string>('ram-janmabhoomi');
  const [routeFromId, setRouteFromId] = useState<string>('ayodhya-station');
  const [routeToId, setRouteToId] = useState<string>('ram-janmabhoomi');
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoStatus, setGeoStatus] = useState<string>('');
  const [addedId, setAddedId] = useState<string | null>(null);
  const [savingMap, setSavingMap] = useState(false);

  const visibleLandmarks = useMemo(
    () => SACRED_LANDMARKS.filter((lm) => filter === 'All' || lm.type === filter),
    [filter]
  );

  const selected = useMemo(
    () => SACRED_LANDMARKS.find((l) => l.id === selectedId) || SACRED_LANDMARKS[0],
    [selectedId]
  );

  const routeFrom = useMemo(
    () => SACRED_LANDMARKS.find((l) => l.id === routeFromId) || SACRED_LANDMARKS[6],
    [routeFromId]
  );

  const routeTo = useMemo(
    () => SACRED_LANDMARKS.find((l) => l.id === routeToId) || SACRED_LANDMARKS[0],
    [routeToId]
  );

  const routeMetrics = useMemo(() => {
    const dist = haversineKm(routeFrom.lat, routeFrom.lng, routeTo.lat, routeTo.lng);
    const roadDist = Math.max(0.2, dist * 1.25);
    const walkMins = Math.round(roadDist * 13);
    const eRickshawMins = Math.max(3, Math.round(roadDist * 4));
    const fareINR = roadDist < 1.5 ? 20 : Math.min(280, Math.round(25 + roadDist * 20));
    return {
      roadDist: roadDist.toFixed(1),
      walkMins,
      eRickshawMins,
      fareINR,
    };
  }, [routeFrom, routeTo]);

  const userDistanceKm = useMemo(() => {
    if (!userCoords) return null;
    return haversineKm(userCoords.lat, userCoords.lng, selected.lat, selected.lng).toFixed(1);
  }, [userCoords, selected]);

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setGeoStatus('GPS unavailable on this device; showing central Ram Path reference.');
      setUserCoords({ lat: 26.7942, lng: 82.1965 });
      return;
    }
    setGeoStatus('Locating GPS coordinates...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoStatus('Live GPS coordinates locked.');
      },
      () => {
        setUserCoords({ lat: 26.7942, lng: 82.1965 });
        setGeoStatus('Using Ram Path Pilgrim Centre GPS reference.');
      },
      { timeout: 6000 }
    );
  };

  const handleDownloadOfflinePack = async () => {
    setSavingMap(true);
    await onSaveOfflineMap();
    setSavingMap(false);
  };

  const handleAddToYatra = (lm: SacredLandmark) => {
    onAddLandmarkToItinerary(lm);
    setAddedId(lm.id);
    setTimeout(() => setAddedId(null), 2200);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header & Offline Pack Control */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-5">
        <div>
          <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
            Interactive Ayodhya Dham Circuit
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-stone-100 mt-1">
            Sacred Pilgrimage Map & Offline Navigator
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-300 mt-1 max-w-2xl">
            Navigate temples, Saryu ghats, locker counters, and transit hubs with zero mobile data dependency.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleLocateMe}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#161B22] text-stone-800 dark:text-stone-100 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <LocateFixed className="w-4 h-4 text-amber-700 dark:text-amber-400" />
            Locate Me
          </button>

          <button
            type="button"
            onClick={handleDownloadOfflinePack}
            disabled={savingMap}
            className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-colors cursor-pointer ${
              offlineMapSaved
                ? 'bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600'
                : 'bg-amber-700 text-white hover:bg-amber-800 dark:bg-amber-600'
            }`}
          >
            {offlineMapSaved ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
            {savingMap
              ? 'Caching Map Pack...'
              : offlineMapSaved
              ? 'Offline Map Ready'
              : 'Save Offline Map Pack'}
          </button>
        </div>
      </div>

      {(!isOnline || offlineMapSavedAt || geoStatus) && (
        <div className="flex flex-wrap items-center gap-4 text-xs text-stone-600 dark:text-stone-300">
          {!isOnline && (
            <span className="inline-flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-400">
              <WifiOff className="w-3.5 h-3.5" />
              Offline Mode active — routing from local Ayodhya vector cache
            </span>
          )}
          {offlineMapSavedAt && (
            <span>
              Cached on device: {new Date(offlineMapSavedAt).toLocaleString()}
            </span>
          )}
          {geoStatus && <span>· {geoStatus}</span>}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-stone-200/70 dark:bg-stone-800/80">
          {(['All', 'Temple', 'Ghat', 'Transit', 'Stay'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                filter === tab
                  ? 'bg-white dark:bg-[#161B22] text-stone-900 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Route Planner Bar */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-stone-500 dark:text-stone-400 font-medium">Route:</span>
          <select
            aria-label="Route starting point"
            value={routeFromId}
            onChange={(e) => setRouteFromId(e.target.value)}
            className="min-h-[40px] rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#161B22] px-3 py-1.5 text-stone-900 dark:text-stone-100"
          >
            {SACRED_LANDMARKS.map((l) => (
              <option key={l.id} value={l.id}>
                From: {l.name}
              </option>
            ))}
          </select>
          <span className="text-stone-400">→</span>
          <select
            aria-label="Route destination"
            value={routeToId}
            onChange={(e) => setRouteToId(e.target.value)}
            className="min-h-[40px] rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#161B22] px-3 py-1.5 text-stone-900 dark:text-stone-100"
          >
            {SACRED_LANDMARKS.map((l) => (
              <option key={l.id} value={l.id}>
                To: {l.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Split: Interactive Map Canvas + Inspector Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Map Canvas */}
        <div className="lg:col-span-8 relative rounded-2xl border border-stone-200 dark:border-stone-800 bg-[#F3EFE6] dark:bg-[#121820] overflow-hidden min-h-[380px] sm:min-h-[460px] select-none">
          {/* Map Controls */}
          <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.25).toFixed(2)))}
              className="w-10 h-10 rounded-xl bg-white/95 dark:bg-[#161B22]/95 border border-stone-200 dark:border-stone-700 flex items-center justify-center text-stone-800 dark:text-stone-100 shadow-sm hover:bg-stone-50 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.25).toFixed(2)))}
              className="w-10 h-10 rounded-xl bg-white/95 dark:bg-[#161B22]/95 border border-stone-200 dark:border-stone-700 flex items-center justify-center text-stone-800 dark:text-stone-100 shadow-sm hover:bg-stone-50 cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Reset map view"
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
              className="w-10 h-10 rounded-xl bg-white/95 dark:bg-[#161B22]/95 border border-stone-200 dark:border-stone-700 flex items-center justify-center text-stone-800 dark:text-stone-100 shadow-sm hover:bg-stone-50 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Route Summary Strip */}
          <div className="absolute bottom-3 left-3 right-3 sm:right-auto z-20 rounded-xl bg-white/95 dark:bg-[#161B22]/95 border border-stone-200 dark:border-stone-700 px-3.5 py-2.5 shadow-sm">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              <span className="font-semibold text-stone-900 dark:text-white inline-flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                {routeMetrics.roadDist} km
              </span>
              <span className="text-stone-600 dark:text-stone-300 tabular-nums">
                Walk ~{routeMetrics.walkMins} min
              </span>
              <span className="text-stone-600 dark:text-stone-300 tabular-nums">
                E-Rickshaw ~{routeMetrics.eRickshawMins} min ({formatCurrency(routeMetrics.fareINR, currency, rates)})
              </span>
            </div>
          </div>

          {/* Interactive SVG Vector Map */}
          <div
            className={`w-full h-full min-h-[380px] sm:min-h-[460px] ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
            onPointerDown={(e) => {
              setDragging(true);
              dragStartRef.current = {
                x: e.clientX,
                y: e.clientY,
                panX: pan.x,
                panY: pan.y,
              };
            }}
            onPointerMove={(e) => {
              if (!dragging || !dragStartRef.current) return;
              const dx = e.clientX - dragStartRef.current.x;
              const dy = e.clientY - dragStartRef.current.y;
              setPan({
                x: Math.max(-180, Math.min(180, dragStartRef.current.panX + dx)),
                y: Math.max(-140, Math.min(140, dragStartRef.current.panY + dy)),
              });
            }}
            onPointerUp={() => setDragging(false)}
            onPointerLeave={() => setDragging(false)}
          >
            <svg
              viewBox="0 0 700 480"
              className="w-full h-full"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: 'center center',
                transition: dragging ? 'none' : 'transform 160ms ease-out',
              }}
            >
              {/* Grid lines */}
              <defs>
                <pattern id="ayodhyaGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" className="text-stone-300/40 dark:text-stone-700/35" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="700" height="480" fill="url(#ayodhyaGrid)" />

              {/* Sacred Saryu River */}
              <path
                d="M -20 128 C 110 112, 220 155, 360 120 C 490 88, 595 95, 725 132 L 725 60 L -20 60 Z"
                className="fill-sky-200/75 dark:fill-sky-900/45"
              />
              <path
                d="M -20 128 C 110 112, 220 155, 360 120 C 490 88, 595 95, 725 132"
                fill="none"
                className="stroke-sky-500/60 dark:stroke-sky-500/40"
                strokeWidth="3"
              />
              <text x="275" y="98" className="fill-sky-800 dark:fill-sky-300 text-[12px] font-medium tracking-wide">
                Sacred Saryu River
              </text>

              {/* Major Corridors: Ram Path, Bhakti Path, Janmabhoomi Path */}
              <path
                d="M 110 315 Q 310 305 445 300 T 625 235"
                fill="none"
                className="stroke-stone-400/75 dark:stroke-stone-600"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path
                d="M 485 245 L 420 265 L 445 300 L 475 355"
                fill="none"
                className="stroke-amber-500/45 dark:stroke-amber-400/35"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M 245 410 Q 350 365 445 300"
                fill="none"
                className="stroke-stone-400/65 dark:stroke-stone-600"
                strokeWidth="5"
                strokeDasharray="6 5"
              />
              <path
                d="M 130 135 Q 280 200 420 265"
                fill="none"
                className="stroke-stone-400/55 dark:stroke-stone-600"
                strokeWidth="4"
              />
              <path
                d="M 455 215 L 525 155 L 560 120"
                fill="none"
                className="stroke-stone-400/75 dark:stroke-stone-600"
                strokeWidth="4"
              />

              <text x="290" y="328" className="fill-stone-600 dark:fill-stone-400 text-[10px] font-medium">
                Ram Path Corridor
              </text>
              <text x="515" y="198" className="fill-stone-600 dark:fill-stone-400 text-[10px] font-medium">
                Naya Ghat Rd
              </text>

              {/* Active Route Line */}
              <line
                x1={routeFrom.x}
                y1={routeFrom.y}
                x2={routeTo.x}
                y2={routeTo.y}
                className="stroke-amber-700 dark:stroke-amber-400"
                strokeWidth="3.5"
                strokeDasharray="7 5"
              />

              {/* Landmarks */}
              {visibleLandmarks.map((lm) => {
                const isSelected = lm.id === selected.id;
                const isEndpoint = lm.id === routeFrom.id || lm.id === routeTo.id;
                const pinFill =
                  lm.type === 'Temple'
                    ? '#B45309'
                    : lm.type === 'Ghat'
                    ? '#0369A1'
                    : lm.type === 'Transit'
                    ? '#475569'
                    : '#15803D';

                return (
                  <g
                    key={lm.id}
                    transform={`translate(${lm.x}, ${lm.y})`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedId(lm.id);
                    }}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle r="20" fill={pinFill} fillOpacity="0.18" stroke={pinFill} strokeWidth="1.5" />
                    )}
                    {isEndpoint && !isSelected && (
                      <circle r="15" fill="none" stroke="#D97706" strokeWidth="1.5" strokeDasharray="3 2" />
                    )}
                    <circle
                      r={isSelected ? 10 : 8}
                      fill={pinFill}
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                    />
                    <g transform="translate(13, 4)">
                      <rect
                        x="-4"
                        y="-11"
                        width={Math.min(185, lm.name.length * 6.3 + 10)}
                        height="16"
                        rx="4"
                        className={
                          isSelected
                            ? 'fill-stone-900 dark:fill-amber-600'
                            : 'fill-white/90 dark:fill-stone-900/90'
                        }
                      />
                      <text
                        x="1"
                        y="0"
                        className={`text-[10px] font-medium ${
                          isSelected
                            ? 'fill-white'
                            : 'fill-stone-800 dark:fill-stone-100'
                        }`}
                      >
                        {lm.name.length > 26 ? `${lm.name.slice(0, 24)}…` : lm.name}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Selected Landmark Detail Card */}
        <div className="lg:col-span-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161B22] p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
              <span>{selected.type}</span>
              <span aria-hidden="true">·</span>
              <span>Crowd: {selected.crowdLevel}</span>
              {userDistanceKm && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{userDistanceKm} km away</span>
                </>
              )}
            </div>

            <div>
              <h2 className="font-display text-xl font-semibold text-stone-900 dark:text-white">
                {selected.name}
              </h2>
              <p className="text-sm text-stone-600 dark:text-stone-300 mt-2 leading-relaxed">
                {selected.description}
              </p>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-stone-100 dark:border-stone-800 text-xs">
              <div>
                <span className="text-stone-500 dark:text-stone-400 block">Darshan & Opening Hours</span>
                <span className="font-medium text-stone-900 dark:text-stone-100 tabular-nums">
                  {selected.timings}
                </span>
              </div>
              <div>
                <span className="text-stone-500 dark:text-stone-400 block">Key Spiritual Highlight</span>
                <span className="font-medium text-stone-900 dark:text-stone-100">
                  {selected.aartiHighlight}
                </span>
              </div>
              <div className="flex items-center gap-3 text-stone-600 dark:text-stone-300 pt-1">
                <span>Wheelchair: {selected.wheelchairFriendly ? 'Accessible' : '76 Steps'}</span>
                <span aria-hidden="true">·</span>
                <span>Lockers: {selected.lockerAvailable ? 'Available' : 'None'}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-stone-100 dark:border-stone-800">
            <button
              type="button"
              onClick={() => handleAddToYatra(selected)}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white transition-colors cursor-pointer"
            >
              {addedId === selected.id ? (
                <>
                  <Check className="w-4 h-4" />
                  Added to My Yatra
                </>
              ) : (
                <>
                  <Compass className="w-4 h-4" />
                  Add Stop to My Yatra
                </>
              )}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRouteToId(selected.id)}
                className="min-h-[42px] px-3 py-2 text-xs font-medium rounded-xl border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors cursor-pointer"
              >
                Set as Destination
              </button>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${selected.lat},${selected.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
              >
                Live Maps
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
