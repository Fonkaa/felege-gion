from pathlib import Path

# Detect admin-portal directory whether run from root or inside admin-portal
ADMIN_DIR = Path(".") if Path("vite.config.ts").exists() and Path("src").exists() else Path("admin-portal")

files = {
    "index.html": """<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Felegegion Bus | Admin & Booking Portal</title>
  </head>
  <body class="bg-slate-50 text-slate-900">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
""",

    "vite.config.ts": """import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
""",

    "tsconfig.json": """{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": false,
    "esModuleInterop": true
  },
  "include": ["src"]
}
""",

    "tailwind.config.js": """/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
""",

    "postcss.config.js": """export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
""",

    "src/index.css": """@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
}
""",

    "src/i18n/i18n.ts": """import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      brand: 'Felegegion Bus Platform',
      testModeBanner: 'TEST MODE ACTIVE — Simulated SMS (OTP: 123456) & Simulated Payment Provider',
      navDashboard: 'Dashboard & KPIs',
      navBooking: 'Trips, Seat Map & Booking',
      navFleet: 'Fleet & Targa Registry',
      navTracking: 'Live Tracking & Alerts',
      totalTrips: 'Scheduled Trips',
      activeBuses: 'Active Buses',
      confirmedBookings: 'Confirmed Bookings',
      totalRevenue: 'Total Revenue (ETB)',
      availableTrips: 'Available Trips (Live from Neon DB)',
      selectSeats: 'Interactive Seat Map (Max 6 Seats)',
      passengerName: 'Passenger Full Name',
      passengerPhone: 'Passenger Phone (+251...)',
      paymentOutcome: 'Simulated Payment Outcome (Test Mode)',
      payAndIssue: 'Confirm Payment & Issue QR E-Ticket',
      registerNewBus: 'Register New Bus (Unique Targa)',
      plateNumber: 'Plate Number (Targa)',
      busNameCode: 'Bus Name / Fleet Code',
      capacity: 'Seat Capacity',
      addBusBtn: 'Register Bus',
      seatsLeft: 'seats left',
      holdNotice: 'Selected seats are locked for 10 minutes via atomic DB + memory lock.',
      ticketIssued: 'E-Ticket Generated Successfully!',
      departureAlertsTitle: 'Automated Departure Alert Schedule (FR-NOTI-01)',
      liveStopProgress: 'Live Route & Stop Progress (FR-TRK-03)',
    },
  },
  am: {
    translation: {
      brand: 'ፈለገጊዮን ባስ ዲጂታል ሲስተም',
      testModeBanner: 'የሙከራ ሁኔታ (TEST MODE) — የሙከራ ኤስኤምኤስ (OTP: 123456) እና የሙከራ ክፍያ',
      navDashboard: 'ዳሽቦርድ እና አፈጻጸም',
      navBooking: 'ጉዞዎች፣ ወንበር መምረጫ እና ቲኬት',
      navFleet: 'የባሶች እና ታርጋ መዝገብ',
      navTracking: 'ቀጥታ ክትትል እና ማሳወቂያ',
      totalTrips: 'የታቀዱ ጉዞዎች',
      activeBuses: 'በስራ ላይ ያሉ ባሶች',
      confirmedBookings: 'የተረጋገጡ ቲኬቶች',
      totalRevenue: 'ጠቅላላ ገቢ (ETB)',
      availableTrips: 'ክፍት ጉዞዎች (ከ Neon ዳታቤዝ)',
      selectSeats: 'የወንበር መምረጫ (ቢበዛ 6 ወንበር)',
      passengerName: 'የተጓዥ ሙሉ ስም',
      passengerPhone: 'የተጓዥ ስልክ ቁጥር (+251...)',
      paymentOutcome: 'የሙከራ ክፍያ ውጤት መምረጫ',
      payAndIssue: 'ክፍያ አረጋግጥ እና QR ቲኬት አውጣ',
      registerNewBus: 'አዲስ ባስ መመዝገቢያ (ልዩ ታርጋ)',
      plateNumber: 'የሰሌዳ ቁጥር (ታርጋ)',
      busNameCode: 'የባስ ስም / መለያ ኮድ',
      capacity: 'የወንበር ብዛት',
      addBusBtn: 'ባስ መዝግብ',
      seatsLeft: 'ክፍት ወንበሮች',
      holdNotice: 'የተመረጡ ወንበሮች ለ 10 ደቂቃዎች በሲስተሙ ተይዘዋል።',
      ticketIssued: 'የኤሌክትሮኒክ ቲኬት (E-Ticket) በተሳካ ሁኔታ ተዘጋጅቷል!',
      departureAlertsTitle: 'የመነሻ ሰዓት ማስታወሻ መርሐግብር (FR-NOTI-01)',
      liveStopProgress: 'የጉዞ እና የፌርማታዎች ቀጥታ ክትትል (FR-TRK-03)',
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;
""",

    "src/api/adminClient.ts": """import axios from 'axios';

export const apiClient = axios.create({
  baseURL: 'http://localhost:3000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});
""",

    "src/App.tsx": """import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { apiClient } from './api/adminClient';
import {
  Bus,
  Ticket,
  LayoutDashboard,
  MapPin,
  Globe,
  CheckCircle2,
  AlertTriangle,
  QrCode,
  Bell,
  PlusCircle,
  RefreshCw,
} from 'lucide-react';

export default function App() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as 'en' | 'am';

  const [activeTab, setActiveTab] = useState<'dashboard' | 'booking' | 'fleet' | 'tracking'>('dashboard');
  const [stats, setStats] = useState({ totalTrips: 0, activeBuses: 0, confirmedBookings: 0, totalRevenueEtb: 0 });
  const [trips, setTrips] = useState<any[]>([]);
  const [buses, setBuses] = useState<any[]>([]);

  // Seat Selection & Booking state
  const [selectedTrip, setSelectedTrip] = useState<any | null>(null);
  const [seats, setSeats] = useState<any[]>([]);
  const [selectedSeatLabels, setSelectedSeatLabels] = useState<string[]>([]);
  const [passengerName, setPassengerName] = useState('Abebe Kebede');
  const [passengerPhone, setPassengerPhone] = useState('+251911223344');
  const [testOutcome, setTestOutcome] = useState<'SUCCESS' | 'FAILURE'>('SUCCESS');
  const [issuedTickets, setIssuedTickets] = useState<any[]>([]);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Fleet Registration state
  const [plateNumber, setPlateNumber] = useState('');
  const [nameCode, setNameCode] = useState('');
  const [capacity, setCapacity] = useState(45);

  const getLocalized = (field: any) => {
    if (!field) return '';
    if (typeof field === 'string') return field;
    return field[lang] || field.en || '';
  };

  const fetchAllData = async () => {
    try {
      const [dashRes, tripsRes, busesRes] = await Promise.all([
        apiClient.get('/admin/dashboard'),
        apiClient.get('/trips/search'),
        apiClient.get('/admin/buses'),
      ]);
      setStats(dashRes.data);
      setTrips(tripsRes.data);
      setBuses(busesRes.data);
      if (!selectedTrip && tripsRes.data.length > 0) {
        handleSelectTrip(tripsRes.data[0]);
      }
    } catch (err: any) {
      console.error('Error fetching data:', err);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleSelectTrip = async (trip: any) => {
    setSelectedTrip(trip);
    setSelectedSeatLabels([]);
    setIssuedTickets([]);
    setStatusMsg(null);
    try {
      const res = await apiClient.get(`/trips/${trip.id}/seats`);
      setSeats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleSeat = (seat: any) => {
    if (seat.status === 'BOOKED') return;
    if (selectedSeatLabels.includes(seat.seat_label)) {
      setSelectedSeatLabels(selectedSeatLabels.filter((s) => s !== seat.seat_label));
    } else {
      if (selectedSeatLabels.length >= 6) {
        setStatusMsg({ type: 'error', text: 'BR-03: Maximum 6 seats allowed per booking.' });
        return;
      }
      setSelectedSeatLabels([...selectedSeatLabels, seat.seat_label]);
    }
  };

  const handleBookAndPay = async () => {
    if (!selectedTrip || selectedSeatLabels.length === 0) return;
    setStatusMsg(null);
    try {
      // 1. Create booking & hold seats atomically
      const passengers = selectedSeatLabels.map((label) => ({
        seatLabel: label,
        name: passengerName,
        phone: passengerPhone,
      }));

      const bookRes = await apiClient.post('/bookings', {
        tripId: selectedTrip.id,
        userPhone: passengerPhone,
        passengers,
      });

      const { bookingId, totalAmount } = bookRes.data;

      // 2. Initiate Test Mode Payment
      const payRes = await apiClient.post('/payments/initiate', {
        bookingId,
        amount: totalAmount,
        currency: 'ETB',
        testOutcome,
      });

      if (payRes.data.success) {
        const tktRes = await apiClient.get(`/bookings/${bookingId}/ticket`);
        setIssuedTickets(tktRes.data);
        setStatusMsg({
          type: 'success',
          text: `${t('ticketIssued')} Ref: ${payRes.data.paymentReference}`,
        });
      } else {
        setStatusMsg({
          type: 'error',
          text: 'Test Payment Failed — Held seats have been automatically released (FR-PAY-06).',
        });
      }

      // Refresh seats and dashboard KPIs
      const updatedSeats = await apiClient.get(`/trips/${selectedTrip.id}/seats`);
      setSeats(updatedSeats.data);
      setSelectedSeatLabels([]);
      fetchAllData();
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message;
      setStatusMsg({ type: 'error', text: msg });
    }
  };

  const handleRegisterBus = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    try {
      await apiClient.post('/admin/buses', {
        plateNumber,
        nameCode,
        capacity: Number(capacity),
      });
      setPlateNumber('');
      setNameCode('');
      setStatusMsg({ type: 'success', text: 'Bus registered with unique normalized Targa!' });
      fetchAllData();
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message;
      setStatusMsg({ type: 'error', text: msg });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Test Mode Banner (Section 10) */}
      <div className="bg-amber-500 text-slate-950 px-4 py-1.5 text-xs font-bold text-center tracking-wide">
        {t('testModeBanner')}
      </div>

      {/* Top Navigation */}
      <header className="bg-slate-900 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4 shadow-md">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Bus className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold">{t('brand')}</h1>
            <p className="text-xs text-slate-400">IEEE 830 / ISO 29148 SRS v1.0 — Connected to Neon PostgreSQL</p>
          </div>
        </div>

        <nav className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${
              activeTab === 'dashboard' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            {t('navDashboard')}
          </button>
          <button
            onClick={() => setActiveTab('booking')}
            className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${
              activeTab === 'booking' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Ticket className="w-4 h-4" />
            {t('navBooking')}
          </button>
          <button
            onClick={() => setActiveTab('fleet')}
            className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${
              activeTab === 'fleet' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Bus className="w-4 h-4" />
            {t('navFleet')}
          </button>
          <button
            onClick={() => setActiveTab('tracking')}
            className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${
              activeTab === 'tracking' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <MapPin className="w-4 h-4" />
            {t('navTracking')}
          </button>
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchAllData}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
            title="Refresh Live Data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => i18n.changeLanguage(lang === 'en' ? 'am' : 'en')}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 px-3 py-2 rounded-lg text-sm font-bold"
          >
            <Globe className="w-4 h-4" />
            {lang === 'en' ? 'አማርኛ (Amharic)' : 'English'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-6">
        {statusMsg && (
          <div
            className={`p-4 rounded-xl border flex items-center gap-3 ${
              statusMsg.type === 'success'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-red-50 border-red-300 text-red-900'
            }`}
          >
            {statusMsg.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
            )}
            <span className="font-medium text-sm">{statusMsg.text}</span>
          </div>
        )}

        {/* TAB 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                <p className="text-xs font-semibold uppercase text-slate-500">{t('totalTrips')}</p>
                <p className="text-3xl font-extrabold text-slate-900 mt-2">{stats.totalTrips}</p>
              </div>
              <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                <p className="text-xs font-semibold uppercase text-slate-500">{t('activeBuses')}</p>
                <p className="text-3xl font-extrabold text-blue-600 mt-2">{stats.activeBuses}</p>
              </div>
              <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                <p className="text-xs font-semibold uppercase text-slate-500">{t('confirmedBookings')}</p>
                <p className="text-3xl font-extrabold text-emerald-600 mt-2">{stats.confirmedBookings}</p>
              </div>
              <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                <p className="text-xs font-semibold uppercase text-slate-500">{t('totalRevenue')}</p>
                <p className="text-3xl font-extrabold text-amber-600 mt-2">
                  {stats.totalRevenueEtb.toLocaleString()} ETB
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-base font-bold text-slate-800 mb-4">{t('availableTrips')}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {trips.map((trip) => (
                  <div
                    key={trip.id}
                    className="border border-slate-200 rounded-xl p-4 flex items-center justify-between hover:border-blue-400 transition"
                  >
                    <div className="space-y-1">
                      <span className="inline-block text-xs font-bold bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded">
                        {trip.status}
                      </span>
                      <h3 className="font-bold text-slate-900 text-base">{getLocalized(trip.route_name)}</h3>
                      <p className="text-xs text-slate-600">
                        {trip.bus_name} • <span className="font-mono font-bold text-slate-900">Targa: {trip.plate_number}</span>
                      </p>
                      <p className="text-xs text-slate-500">{getLocalized(trip.bus_type)}</p>
                    </div>
                    <div className="text-right space-y-2">
                      <p className="text-lg font-extrabold text-emerald-700">{trip.base_price} ETB</p>
                      <p className="text-xs font-semibold text-slate-600">
                        {trip.available_seats} {t('seatsLeft')}
                      </p>
                      <button
                        onClick={() => {
                          handleSelectTrip(trip);
                          setActiveTab('booking');
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                      >
                        Book / View Seats
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: INTERACTIVE SEAT MAP & BOOKING */}
        {activeTab === 'booking' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Trip Selector & Seat Map */}
            <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{t('selectSeats')}</h2>
                  <p className="text-xs text-slate-500">{t('holdNotice')}</p>
                </div>
                <select
                  value={selectedTrip?.id || ''}
                  onChange={(e) => {
                    const found = trips.find((tr) => tr.id === e.target.value);
                    if (found) handleSelectTrip(found);
                  }}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm font-medium"
                >
                  {trips.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {getLocalized(tr.route_name)} ({tr.plate_number}) - {tr.base_price} ETB
                    </option>
                  ))}
                </select>
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-4 text-xs font-semibold">
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-slate-100 border border-slate-300 inline-block" /> Available
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-amber-100 border border-amber-400 inline-block" /> VIP (+150 ETB)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-blue-600 inline-block" /> Selected
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-slate-400 inline-block" /> Booked / Held
                </span>
              </div>

              {/* 2x2 Bus Seat Grid */}
              <div className="max-w-xs mx-auto bg-slate-100 p-5 rounded-2xl border-2 border-slate-300 space-y-3">
                <div className="bg-slate-300 text-slate-700 text-xs font-bold py-2 px-4 rounded-lg text-center">
                  DRIVER CABIN • TARGA: {selectedTrip?.plate_number}
                </div>

                <div className="grid grid-cols-4 gap-3 pt-2">
                  {seats.map((seat) => {
                    const isSelected = selectedSeatLabels.includes(seat.seat_label);
                    const isTaken = seat.status === 'BOOKED' || seat.status === 'HELD';
                    const isVip = seat.category === 'VIP';

                    return (
                      <button
                        key={seat.id}
                        disabled={isTaken}
                        onClick={() => toggleSeat(seat)}
                        className={`h-12 rounded-xl font-bold text-xs flex flex-col items-center justify-center border transition ${
                          isTaken
                            ? 'bg-slate-400 text-slate-100 border-slate-400 cursor-not-allowed'
                            : isSelected
                            ? 'bg-blue-600 text-white border-blue-700 shadow-md scale-105'
                            : isVip
                            ? 'bg-amber-100 text-amber-900 border-amber-400 hover:bg-amber-200'
                            : 'bg-white text-slate-800 border-slate-300 hover:border-blue-500'
                        }`}
                      >
                        <span>{seat.seat_label}</span>
                        <span className="text-[10px] font-normal opacity-80">{seat.price}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Checkout & QR Ticket */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
              <h3 className="text-base font-bold text-slate-900 border-b pb-2">
                Booking & Test Payment (FR-PAY-03)
              </h3>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t('passengerName')}</label>
                <input
                  type="text"
                  value={passengerName}
                  onChange={(e) => setPassengerName(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t('passengerPhone')}</label>
                <input
                  type="text"
                  value={passengerPhone}
                  onChange={(e) => setPassengerPhone(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t('paymentOutcome')}</label>
                <select
                  value={testOutcome}
                  onChange={(e) => setTestOutcome(e.target.value as 'SUCCESS' | 'FAILURE')}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-semibold"
                >
                  <option value="SUCCESS">SUCCESS (Confirm & Generate E-Ticket)</option>
                  <option value="FAILURE">FAILURE (Simulate Declined & Release Seats)</option>
                </select>
              </div>

              <div className="bg-slate-50 p-3 rounded-lg border text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600">Selected Seats:</span>
                  <span className="font-bold">{selectedSeatLabels.join(', ') || 'None'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Total Fare:</span>
                  <span className="font-extrabold text-emerald-700">
                    {seats
                      .filter((s) => selectedSeatLabels.includes(s.seat_label))
                      .reduce((sum, s) => sum + s.price, 0)}{' '}
                    ETB
                  </span>
                </div>
              </div>

              <button
                disabled={selectedSeatLabels.length === 0}
                onClick={handleBookAndPay}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold py-2.5 rounded-xl text-sm transition"
              >
                {t('payAndIssue')}
              </button>

              {/* Issued QR Tickets */}
              {issuedTickets.length > 0 && (
                <div className="mt-4 pt-4 border-t space-y-3">
                  <h4 className="text-xs font-bold uppercase text-emerald-700 flex items-center gap-1.5">
                    <QrCode className="w-4 h-4" /> Generated E-Tickets (FR-TKT-01)
                  </h4>
                  {issuedTickets.map((tk) => (
                    <div
                      key={tk.id}
                      className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs space-y-1"
                    >
                      <div className="flex justify-between font-bold text-slate-900">
                        <span>Seat: {tk.seat_label}</span>
                        <span className="bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded text-[10px]">
                          TEST RECEIPT
                        </span>
                      </div>
                      <p>Passenger: {tk.passenger_name}</p>
                      <p>Bus Targa: {tk.plate_number}</p>
                      <p className="font-mono font-bold text-emerald-800 pt-1">QR: {tk.qr_code}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: FLEET & UNIQUE TARGA REGISTRY */}
        {activeTab === 'fleet' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={handleRegisterBus}
              className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4 h-fit"
            >
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-blue-600" />
                {t('registerNewBus')}
              </h2>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t('plateNumber')}</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 3-C55443"
                  value={plateNumber}
                  onChange={(e) => setPlateNumber(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t('busNameCode')}</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. FG-03 Gion"
                  value={nameCode}
                  onChange={(e) => setNameCode(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t('capacity')}</label>
                <input
                  type="number"
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-sm"
              >
                {t('addBusBtn')}
              </button>
            </form>

            <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-base font-bold text-slate-900 mb-4">{t('navFleet')}</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b text-xs uppercase text-slate-500">
                      <th className="py-3 px-2">Targa (Plate)</th>
                      <th className="py-3 px-2">Bus Name</th>
                      <th className="py-3 px-2">Type</th>
                      <th className="py-3 px-2">Capacity</th>
                      <th className="py-3 px-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {buses.map((b) => (
                      <tr key={b.id}>
                        <td className="py-3 px-2 font-mono font-bold text-blue-700">{b.plate_number}</td>
                        <td className="py-3 px-2 font-medium">{b.name_code}</td>
                        <td className="py-3 px-2 text-slate-600">{getLocalized(b.bus_type_name)}</td>
                        <td className="py-3 px-2">{b.capacity}</td>
                        <td className="py-3 px-2">
                          <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded">
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: LIVE TRACKING & DEPARTURE ALERTS */}
        {activeTab === 'tracking' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-600" />
                {t('liveStopProgress')}
              </h2>
              <p className="text-xs text-slate-500">
                Active Bus: <span className="font-bold text-slate-800">FG-01 Abay (Targa: 3-A12345)</span> • ETA Next Stop: 18 mins
              </p>

              <div className="space-y-3 pt-2">
                {[
                  { stop: { en: 'Addis Ababa (Meskel Square)', am: 'አዲስ አበባ (መስቀል አደባባይ)' }, state: 'DEPARTED', time: '06:00 AM' },
                  { stop: { en: 'Sululta Check-point', am: 'ሱሉልታ ኬላ' }, state: 'DEPARTED', time: '06:45 AM' },
                  { stop: { en: 'Fiche Station', am: 'ፍቼ መናኸሪያ' }, state: 'ARRIVED', time: '08:15 AM (Current)' },
                  { stop: { en: 'Dejen Bridge', am: 'ደጀን ድልድይ' }, state: 'UPCOMING', time: 'ETA 10:00 AM' },
                  { stop: { en: 'Bahir Dar Terminal', am: 'ባህር ዳር ዋና መናኸሪያ' }, state: 'UPCOMING', time: 'ETA 02:30 PM' },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-lg border bg-slate-50">
                    <div>
                      <p className="font-bold text-sm text-slate-900">{getLocalized(item.stop)}</p>
                      <p className="text-xs text-slate-500">{item.time}</p>
                    </div>
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded ${
                        item.state === 'DEPARTED'
                          ? 'bg-slate-200 text-slate-700'
                          : item.state === 'ARRIVED'
                          ? 'bg-emerald-600 text-white animate-pulse'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {item.state}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Bell className="w-5 h-5 text-amber-500" />
                {t('departureAlertsTitle')}
              </h2>
              <div className="space-y-2.5 text-sm">
                {[
                  { t: 'T-30 min', desc: 'First reminder: Boarding point, Targa, and seat number', ch: 'Push + In-App' },
                  { t: 'T-20 min', desc: '10-minute interval reminder: Head to boarding point', ch: 'Push + In-App' },
                  { t: 'T-10 min', desc: 'Switches to 5-minute rapid interval', ch: 'Push + In-App + SMS' },
                  { t: 'T-5 min', desc: 'Final boarding call: Bus about to depart', ch: 'Push + In-App + SMS' },
                  { t: 'T-0', desc: 'Departure notice or delay broadcast', ch: 'Push + In-App' },
                ].map((al, i) => (
                  <div key={i} className="p-3 rounded-lg border border-amber-200 bg-amber-50/60 flex justify-between items-center">
                    <div>
                      <span className="font-mono font-extrabold text-amber-900">{al.t}</span>
                      <p className="text-xs text-slate-700 mt-0.5">{al.desc}</p>
                    </div>
                    <span className="text-[11px] font-semibold bg-white border px-2 py-1 rounded text-slate-700">
                      {al.ch}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
""",

    "src/main.tsx": """import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import './i18n/i18n';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
"""
}

for rel_path, content in files.items():
    target = ADMIN_DIR / rel_path
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content, encoding="utf-8")
    print(f"[✓] Written: {target}")

print("\n[+] Admin Portal & Bilingual Booking UI successfully configured!")