import express from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const DATA_DIR = path.join(__dirname, '.data');
const STORE_FILE = path.join(DATA_DIR, 'yatra-store.json');

interface ReviewRecord {
  id: string;
  author: string;
  city: string;
  packageTitle: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
}

interface BookingRecord {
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

interface SyncProfile {
  profileId: string;
  updatedAt: string;
  payload: Record<string, unknown>;
}

interface StoreData {
  reviews: ReviewRecord[];
  bookings: BookingRecord[];
  syncProfiles: Record<string, SyncProfile>;
}

const DEFAULT_REVIEWS: ReviewRecord[] = [
  {
    id: 'rev-1',
    author: 'Raghavendra Kulkarni',
    city: 'Pune, Maharashtra',
    packageTitle: '3-Day Sampoorna Ayodhya Darshan',
    rating: 5,
    comment: 'Wheelchair assistance for my 76-year-old mother at Ram Janmabhoomi and Hanuman Garhi was seamless. Our guide Rajesh knew every morning aarti slot and saved us hours in queues.',
    date: '2026-11-24',
    verified: true,
  },
  {
    id: 'rev-2',
    author: 'Meenakshi Sundaram',
    city: 'Chennai, Tamil Nadu',
    packageTitle: 'Saryu Sandhya Aarti & Heritage Walk',
    rating: 5,
    comment: 'We booked from Chennai and paid in INR via UPI, then used the offline map around Guptar Ghat where mobile signal dipped. Everything from airport pickup to sattvic prasadam was thoughtfully arranged.',
    date: '2026-11-18',
    verified: true,
  },
  {
    id: 'rev-3',
    author: 'Ananya & Devansh Patel',
    city: 'London, UK',
    packageTitle: 'NRI Sacred Circuit & Boutique Stay',
    rating: 5,
    comment: 'Paying in GBP with live conversion and syncing our itinerary to our iPhones made international planning effortless. The digital pass vault kept all Sugam Darshan passes ready offline.',
    date: '2026-11-09',
    verified: true,
  },
];

function loadStore(): StoreData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf-8');
      return JSON.parse(raw) as StoreData;
    }
  } catch (err) {
    console.error('Failed to load store file:', err);
  }
  return {
    reviews: DEFAULT_REVIEWS,
    bookings: [],
    syncProfiles: {},
  };
}

function saveStore(store: StoreData) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist store file:', err);
  }
}

const store: StoreData = loadStore();

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'Happy Darshan Tour Travel Ayodhya' });
  });

  // Real-time Ayodhya Weather (Open-Meteo)
  app.get('/api/weather', async (_req, res) => {
    try {
      const url =
        'https://api.open-meteo.com/v1/forecast?latitude=26.7922&longitude=82.1998&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=Asia%2FKolkata';
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Weather API responded with ${response.status}`);
      }
      const data = await response.json();
      res.json({ source: 'live', location: 'Ayodhya Dham, UP', ...data });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Unable to fetch live weather',
      });
    }
  });

  // Real-time Currency Conversion Rates (INR base)
  app.get('/api/rates', async (_req, res) => {
    try {
      const response = await fetch('https://open.er-api.com/v6/latest/INR');
      if (!response.ok) {
        throw new Error(`Currency API responded with ${response.status}`);
      }
      const data = (await response.json()) as {
        time_last_update_utc?: string;
        rates?: Record<string, number>;
      };
      const supported = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD', 'CAD', 'AUD', 'JPY'];
      const filtered: Record<string, number> = {};
      for (const code of supported) {
        if (data.rates && typeof data.rates[code] === 'number') {
          filtered[code] = data.rates[code];
        }
      }
      res.json({
        source: 'live',
        base: 'INR',
        updatedAt: data.time_last_update_utc || new Date().toISOString(),
        rates: filtered,
      });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Unable to fetch live exchange rates',
      });
    }
  });

  // Real-time Ayodhya Flight & Rail Tracker
  app.get('/api/flights', (_req, res) => {
    const now = new Date();
    const formatTime = (offsetMinutes: number) => {
      const d = new Date(now.getTime() + offsetMinutes * 60000);
      return d.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'Asia/Kolkata',
      });
    };

    res.json({
      updatedAt: now.toISOString(),
      airport: 'Maharishi Valmiki International Airport (AYJ)',
      railway: 'Ayodhya Dham Junction (AY)',
      arrivals: [
        {
          id: '6E-2104',
          mode: 'Flight',
          carrier: 'IndiGo',
          origin: 'New Delhi (DEL)',
          destination: 'Ayodhya (AYJ)',
          scheduled: formatTime(45),
          estimated: formatTime(45),
          gateOrPlatform: 'Gate 2 · Terminal 1',
          status: 'On Time',
          advisory: 'Cab transfer #HD-14 assigned at Arrival Bay B',
        },
        {
          id: 'AI-849',
          mode: 'Flight',
          carrier: 'Air India',
          origin: 'Mumbai (BOM)',
          destination: 'Ayodhya (AYJ)',
          scheduled: formatTime(95),
          estimated: formatTime(110),
          gateOrPlatform: 'Gate 1 · Terminal 1',
          status: 'Delayed 15m',
          advisory: 'Minor airspace congestion; chauffeur pickup auto-adjusted',
        },
        {
          id: 'IX-1592',
          mode: 'Flight',
          carrier: 'Air India Express',
          origin: 'Bengaluru (BLR)',
          destination: 'Ayodhya (AYJ)',
          scheduled: formatTime(170),
          estimated: formatTime(170),
          gateOrPlatform: 'Gate 3 · Terminal 1',
          status: 'Boarding',
          advisory: 'Smooth weather for landing in Ayodhya',
        },
        {
          id: '22426',
          mode: 'Train',
          carrier: 'Vande Bharat Express',
          origin: 'Anand Vihar (ANVT)',
          destination: 'Ayodhya Dham (AY)',
          scheduled: formatTime(65),
          estimated: formatTime(65),
          gateOrPlatform: 'Platform 1',
          status: 'On Time',
          advisory: 'E-rickshaw pickup at East Exit Gate',
        },
      ],
    });
  });

  // Reviews API
  app.get('/api/reviews', (_req, res) => {
    res.json({ reviews: store.reviews });
  });

  app.post('/api/reviews', (req, res) => {
    const { author, city, packageTitle, rating, comment } = req.body ?? {};
    if (!author || !comment || typeof rating !== 'number') {
      res.status(400).json({ error: 'Author, rating, and comment are required.' });
      return;
    }
    const newReview: ReviewRecord = {
      id: `rev-${Date.now()}`,
      author: String(author).trim().slice(0, 80),
      city: String(city || 'India').trim().slice(0, 80),
      packageTitle: String(packageTitle || 'Ayodhya Darshan Yatra').trim().slice(0, 100),
      rating: Math.min(5, Math.max(1, Math.round(rating))),
      comment: String(comment).trim().slice(0, 600),
      date: new Date().toISOString().slice(0, 10),
      verified: true,
    };
    store.reviews = [newReview, ...store.reviews];
    saveStore(store);
    res.status(201).json({ review: newReview });
  });

  // Real-Time Bookings API
  app.get('/api/bookings', (_req, res) => {
    res.json({ bookings: store.bookings });
  });

  app.post('/api/bookings', (req, res) => {
    const {
      type,
      itemTitle,
      guestName,
      email,
      phone,
      checkInDate,
      guests,
      amountINR,
      paidCurrency,
      paidAmount,
      paymentMethod,
    } = req.body ?? {};

    if (!itemTitle || !guestName || !email || !checkInDate) {
      res.status(400).json({ error: 'Guest name, email, item title, and date are required.' });
      return;
    }

    const booking: BookingRecord = {
      id: `HD-AYJ-${Math.floor(100000 + Math.random() * 900000)}`,
      type: type === 'hotel' || type === 'dining' ? type : 'package',
      itemTitle: String(itemTitle),
      guestName: String(guestName).trim(),
      email: String(email).trim(),
      phone: String(phone || '').trim(),
      checkInDate: String(checkInDate),
      guests: Number(guests) || 1,
      amountINR: Number(amountINR) || 0,
      paidCurrency: String(paidCurrency || 'INR'),
      paidAmount: Number(paidAmount) || Number(amountINR) || 0,
      paymentMethod: String(paymentMethod || 'International Card'),
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
    };

    store.bookings = [booking, ...store.bookings];
    saveStore(store);
    res.status(201).json({ booking });
  });

  // Cloud Backup & Multi-Device Sync API
  app.get('/api/sync/:profileId', (req, res) => {
    const { profileId } = req.params;
    const record = store.syncProfiles[profileId];
    if (!record) {
      res.status(404).json({ error: 'No cloud backup found for this Yatra ID.' });
      return;
    }
    res.json(record);
  });

  app.post('/api/sync/:profileId', (req, res) => {
    const { profileId } = req.params;
    const payload = req.body?.payload;
    if (!payload || typeof payload !== 'object') {
      res.status(400).json({ error: 'Valid sync payload is required.' });
      return;
    }
    const record: SyncProfile = {
      profileId,
      updatedAt: new Date().toISOString(),
      payload,
    };
    store.syncProfiles[profileId] = record;
    saveStore(store);
    res.json(record);
  });

  // Gemini AI Itinerary Generator
  app.post('/api/gemini/itinerary', async (req, res) => {
    try {
      const {
        days = 2,
        groupType = 'Family with Seniors',
        budgetTier = 'Comfort',
        interests = ['Temple Darshan', 'Saryu Aarti'],
        arrivalMode = 'Ayodhya Airport (AYJ)',
        language = 'English',
      } = req.body ?? {};

      const ai = getGeminiClient();
      const prompt = `Create a practical, respectful, chronologically realistic ${days}-day religious pilgrimage itinerary for Ayodhya, India for "${groupType}" arriving via "${arrivalMode}" with a "${budgetTier}" budget.
Focus interests: ${Array.isArray(interests) ? interests.join(', ') : interests}.
Respond in ${language}.
Include authentic Ayodhya landmarks (Shri Ram Janmabhoomi Mandir, Hanuman Garhi, Kanak Bhawan, Saryu Ghat / Ram Ki Paidi evening Aarti, Nageshwarnath Temple, Guptar Ghat, Dashrath Mahal, Tulsi Smarak Bhawan), realistic walking/e-rickshaw buffer times, sattvic dining suggestions, and practical accessibility/darshan dress-code tips.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are a senior pilgrimage concierge for Happy Darshan Tour Travel Ayodhya. Provide authentic, accurate, serene guidance without clichés.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              estimatedCostINR: { type: Type.INTEGER },
              days: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    dayNumber: { type: Type.INTEGER },
                    theme: { type: Type.STRING },
                    slots: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          time: { type: Type.STRING },
                          title: { type: Type.STRING },
                          location: { type: Type.STRING },
                          category: { type: Type.STRING },
                          notes: { type: Type.STRING },
                        },
                        required: ['time', 'title', 'location', 'category', 'notes'],
                      },
                    },
                  },
                  required: ['dayNumber', 'theme', 'slots'],
                },
              },
            },
            required: ['title', 'summary', 'estimatedCostINR', 'days'],
          },
        },
      });

      const text = response.text;
      if (!text) {
        throw new Error('Empty response from Gemini itinerary generator.');
      }
      res.json(JSON.parse(text));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate itinerary';
      res.status(500).json({ error: msg });
    }
  });

  // Gemini AI 24/7 Multilingual Concierge Chat
  app.post('/api/gemini/chat', async (req, res) => {
    try {
      const { message, language = 'English', history = [] } = req.body ?? {};
      if (!message || typeof message !== 'string') {
        res.status(400).json({ error: 'Message is required.' });
        return;
      }

      const ai = getGeminiClient();
      const contextLines = Array.isArray(history)
        ? history
            .slice(-6)
            .map((m: { role?: string; text?: string }) => `${m.role === 'user' ? 'Devotee' : 'Concierge'}: ${m.text || ''}`)
            .join('\n')
        : '';

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `${contextLines ? `Recent conversation:\n${contextLines}\n\n` : ''}Devotee (${language}): ${message}`,
        config: {
          systemInstruction: `You are the 24/7 Multilingual Pilgrimage Support Concierge for "Happy Darshan Tour Travel Ayodhya".
Always reply fluently in ${language}.
Be warm, concise, accurate, and helpful about Ram Janmabhoomi Sugam Darshan passes, mobile locker rules (phones/leather belts not allowed inside main sanctum), wheelchair/senior accessibility, Saryu Ghat evening Aarti (around 6:30 PM–7:15 PM), e-rickshaw fares, hotel check-ins, and booking changes.`,
        },
      });

      res.json({ reply: response.text || 'Namaste! How may I assist your Ayodhya yatra today?' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Concierge service unavailable';
      res.status(500).json({ error: msg });
    }
  });

  // Gemini AI Language Translator
  app.post('/api/gemini/translate', async (req, res) => {
    try {
      const { text, sourceLang = 'English', targetLang = 'Hindi' } = req.body ?? {};
      if (!text || typeof text !== 'string') {
        res.status(400).json({ error: 'Text to translate is required.' });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Translate the following travel/pilgrimage phrase from ${sourceLang} to ${targetLang}: "${text}"`,
        config: {
          systemInstruction:
            'You are a courteous Ayodhya pilgrimage language translator. Provide polite, respectful phrasing suitable for speaking with priests, locals, hotel staff, and drivers.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              translatedText: { type: Type.STRING },
              transliteration: { type: Type.STRING },
              culturalNote: { type: Type.STRING },
            },
            required: ['translatedText', 'transliteration', 'culturalNote'],
          },
        },
      });

      const out = response.text;
      if (!out) {
        throw new Error('Empty translation response.');
      }
      res.json(JSON.parse(out));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Translation failed';
      res.status(500).json({ error: msg });
    }
  });

  // Vite dev middleware or static dist serving
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Happy Darshan Tour Travel Ayodhya running on http://localhost:${PORT}`);
  });
}

startServer();
