import { ItineraryPlan } from '../types';

const DB_NAME = 'happy_darshan_ayodhya_db';
const DB_VERSION = 1;
const STORE_NAME = 'kv_store';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function idbGet<T>(key: string, fallback: T): Promise<T> {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result !== undefined ? (req.result as T) : fallback);
      req.onerror = () => resolve(fallback);
    });
  } catch {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  }
}

export async function idbSet<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback to localStorage if IndexedDB fails
  }
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota full
  }
}

export function formatCurrency(amountINR: number, currency: string, rates: Record<string, number>): string {
  const rate = rates[currency] ?? 1;
  const converted = amountINR * rate;
  const digits = currency === 'JPY' || currency === 'INR' ? 0 : 2;
  try {
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(converted);
  } catch {
    return `${currency} ${converted.toFixed(digits)}`;
  }
}

export function downloadItineraryICS(plan: ItineraryPlan, startDateStr: string) {
  const baseDate = new Date(startDateStr || new Date().toISOString().slice(0, 10));
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Happy Darshan Tour Travel Ayodhya//Yatra Planner//EN',
    'CALSCALE:GREGORIAN',
  ];

  plan.days.forEach((day) => {
    const dayDate = new Date(baseDate);
    dayDate.setDate(baseDate.getDate() + (day.dayNumber - 1));
    const yyyymmdd = dayDate.toISOString().slice(0, 10).replace(/-/g, '');

    day.slots.forEach((slot, idx) => {
      const hourMatch = slot.time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
      let hour = 8 + idx * 2;
      let minute = 0;
      if (hourMatch) {
        hour = parseInt(hourMatch[1], 10);
        minute = parseInt(hourMatch[2], 10);
        const meridiem = hourMatch[3]?.toUpperCase();
        if (meridiem === 'PM' && hour < 12) hour += 12;
        if (meridiem === 'AM' && hour === 12) hour = 0;
      }
      const startTime = `${String(hour).padStart(2, '0')}${String(minute).padStart(2, '0')}00`;
      const endHour = Math.min(23, hour + 1);
      const endTime = `${String(endHour).padStart(2, '0')}${String(minute).padStart(2, '0')}00`;

      lines.push('BEGIN:VEVENT');
      lines.push(`UID:hd-${yyyymmdd}-${day.dayNumber}-${idx}@happydarshanayodhya.in`);
      lines.push(`DTSTART;TZID=Asia/Kolkata:${yyyymmdd}T${startTime}`);
      lines.push(`DTEND;TZID=Asia/Kolkata:${yyyymmdd}T${endTime}`);
      lines.push(`SUMMARY:${slot.title.replace(/[,;]/g, ' ')}`);
      lines.push(`LOCATION:${slot.location.replace(/[,;]/g, ' ')}`);
      lines.push(`DESCRIPTION:${slot.notes.replace(/[\r\n]/g, ' ')}`);
      lines.push('END:VEVENT');
    });
  });

  lines.push('END:VCALENDAR');
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'happy-darshan-ayodhya-yatra.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
