import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  Bus,
  LayoutDashboard,
  Calendar,
  PlusCircle,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  DollarSign,
  MapPin,
  Users,
  TrendingUp,
  Clock,
  Globe,
  Compass,
  Languages,
  Menu,
  X,
  BellRing,
  FileText,
  Wallet,
} from 'lucide-react';

const C = {
  cream: '#F5EEE2',
  beige: '#EDE5D5',
  card: '#FBF7EE',
  ink: '#1E2421',
  muted: '#55605B',
  placeholder: '#7C847F',
  hairline: '#DDD5C5',
  gold: '#C9A227',
  goldDark: '#B28F1C',
  goldDeep: '#7A5C0E',
  goldSoft: '#F1E4B8',
  danger: '#B3261E',
  dangerSoft: '#FBE9E7',
  successSoft: '#E7F3EC',
  successDeep: '#1E5E3A',
  white: '#FFFFFF',
};

const FONT_SERIF = 'Georgia, "Times New Roman", serif';

const t = {
  en: {
    brand: 'FELEGE GION',
    subtitle: 'Executive Admin Suite',
    neonSync: 'Neon DB Live',
    version: 'Admin v2.8 Ultra',
    dashboard: 'Dashboard & Analytics',
    operations: 'Operations & Trips',
    cities: 'Cities & Regions',
    routes: 'Route Network',
    stations: 'Departure Terminals',
    fleet: 'Fleet & Buses',
    payments: 'Payment Accounts',
    broadcast: 'Broadcast & Alerts',
    finance: 'Finance & Ledger',
    cms: 'App Content (CMS)',
    totalTrips: 'Total Trips',
    activeFleet: 'Active Fleet',
    bookings: 'Bookings',
    totalRevenue: 'Total Revenue',
    activeTripsTitle: 'Active Passenger Trips',
    scheduleTripBtn: '+ Schedule Trip',
    noTrips: 'No active trips scheduled yet.',
    busLabel: 'Bus',
    targaLabel: 'Targa',
    fareLabel: 'Base Fare',
    scheduleNewTripHeader: 'Schedule Passenger Trip with Exact Departure Time',
    selectRouteLabel: 'Select Destination Route',
    selectTerminalLabel: 'Starting Departure Terminal',
    selectBusLabel: 'Assign Fleet Bus & Seats',
    departureTimeLabel: 'Departure Date & Time (with Seconds)',
    fareEtbLabel: 'Base Fare (ETB)',
    publishTripBtn: 'Publish Trip & Sync with App',
    broadcastHeader: 'Live SMS/Push Reminder Broadcast Template',
    broadcastSub:
      'Customize the automated alert text sent before departure. Use placeholders: {name}, {plate}, {seat}, {route}',
    saveBroadcastBtn: 'Save & Apply Broadcast Template',
    tenMinAlertHeader: '10-Minute Pre-Departure Global Alert',
    tenMinAlertSub:
      'Send an immediate global alert to passengers when 10 minutes remain before the bus leaves the starting terminal.',
    targetTripLabel: 'Target Trip (Optional)',
    allActiveRoutesOption: 'All Active Routes / General',
    tenMinMessageLabel: '10-Minute Alert Message',
    sendTenMinAlertBtn: 'Send 10-Minute Global Alert',
    addCityHeader: 'Add Operational City',
    cityNameLabel: 'City Name',
    regionLabel: 'Region / State',
    saveCityBtn: 'Save City',
    configuredCities: 'Configured Cities',
    activeStatus: 'Active',
    createRouteHeader: 'Create Origin & Destination Route',
    originCity: 'Origin City',
    destinationCity: 'Destination City',
    distanceKm: 'Distance (KM)',
    saveRouteBtn: 'Save Route',
    routeNetwork: 'Route Network',
    addTerminalHeader: 'Add Starting Terminal / Station',
    terminalName: 'Terminal Name',
    locatedInCity: 'Located in City',
    saveTerminalBtn: 'Save Terminal',
    configuredTerminals: 'Configured Terminals',
    registerBusHeader: 'Register Bus & Seat Capacity',
    plateNumber: 'Plate Number (Targa)',
    busCodeName: 'Bus Code Name',
    totalSeatsCapacity: 'Total Seats Capacity',
    registerBusBtn: 'Register Bus',
    registeredFleet: 'Registered Fleet',
    financialLedgerHeader: 'Financial Reports & Revenue Ledger',
    grossRevenue: 'Total Gross Revenue',
    confirmedTickets: 'Total Confirmed Tickets',
    refreshTitle: 'Refresh',
    dismiss: 'Dismiss',
    cmsHeader: 'Dynamic App Information (CMS)',
    cmsSub:
      'Manage Contact Us, About Us, Terms & Conditions, and Privacy Policy dynamically for mobile users.',
    saveCmsBtn: 'Save & Publish Content',
    paymentAccountsHeader: 'Dynamic TeleBirr & CBE Birr Payment Accounts',
    paymentAccountsSub:
      'Update recipient names, TeleBirr numbers, CBE Birr account numbers, and USSD codes shown in the mobile app.',
    savePaymentBtn: 'Save Payment Account',
  },
  am: {
    brand: 'ፈለገ ጊዮን',
    subtitle: 'የአስተዳደር ማዕከል',
    neonSync: 'የኔዎን ዳታቤዝ',
    version: 'አስተዳደር v2.8',
    dashboard: 'ዳሽቦርድ እና ትንታኔ',
    operations: 'የክዋኔ እና ጉዞዎች',
    cities: 'ከተሞች እና ክልሎች',
    routes: 'የጉዞ መስመሮች',
    stations: 'መነሻ ጣቢያዎች',
    fleet: 'አውቶቡሶች',
    payments: 'የክፍያ አካውንቶች',
    broadcast: 'ማስታወቂያ እና መልዕክቶች',
    finance: 'ፋይናንስ',
    cms: 'የመተግበሪያ መረጃዎች (CMS)',
    totalTrips: 'አጠቃላይ ጉዞዎች',
    activeFleet: 'ንቁ አውቶቡሶች',
    bookings: 'ቦታ ማስያዣዎች',
    totalRevenue: 'አጠቃላይ ገቢ',
    activeTripsTitle: 'ንቁ የተሳፋሪ ጉዞዎች',
    scheduleTripBtn: '+ ጉዞ መዝግብ',
    noTrips: 'እስካሁን የተመዘገበ ጉዞ የለም።',
    busLabel: 'አውቶቡስ',
    targaLabel: 'ታርጋ',
    fareLabel: 'መነሻ ዋጋ',
    scheduleNewTripHeader: 'ትክክለኛ የመነሻ ሰዓት በመምረጥ አዲስ ጉዞ መዝግብ',
    selectRouteLabel: 'የመድረሻ መስመር ይምረጡ',
    selectTerminalLabel: 'መነሻ ጣቢያ ይምረጡ',
    selectBusLabel: 'አውቶቡስ እና መቀመጫ ይመድቡ',
    departureTimeLabel: 'የመነሻ ቀን እና ሰዓት (ከሰከንዶች ጋር)',
    fareEtbLabel: 'የቲኬት ዋጋ (ብር)',
    publishTripBtn: 'ጉዞውን መዝግብ እና አገናኝ',
    broadcastHeader: 'የማስታወሻ መልዕክት ማስተካከያ (SMS/Push Template)',
    broadcastSub: 'ጉዞ ከመጀመሩ በፊት የሚላከውን መልዕክት አስተካክል፡፡',
    saveBroadcastBtn: 'መልዕክቱን መዝግብ',
    tenMinAlertHeader: 'ከመነሻ 10 ደቂቃ ሲቀር የሚላክ አጠቃላይ ማስጠንቀቂያ',
    tenMinAlertSub:
      'አውቶቡሱ ከመነሻ ጣቢያ ለመነሳት 10 ደቂቃ ሲቀረው ለተሳፋሪዎች ፈጣን አጠቃላይ ማስታወቂያ ይላኩ።',
    targetTripLabel: 'ጉዞ ይምረጡ (አማራጭ)',
    allActiveRoutesOption: 'ሁሉም ንቁ ጉዞዎች / አጠቃላይ',
    tenMinMessageLabel: 'የ10 ደቂቃ ማስታወቂያ መልዕክት',
    sendTenMinAlertBtn: 'የ10 ደቂቃ አጠቃላይ ማስጠንቀቂያ ላክ',
    addCityHeader: 'አዲስ ከተማ ጨምር',
    cityNameLabel: 'የከተማው ስም',
    regionLabel: 'ክልል / አካባቢ',
    saveCityBtn: 'ከተማውን መዝግብ',
    configuredCities: 'የተመዘገቡ ከተሞች',
    activeStatus: 'ንቁ',
    createRouteHeader: 'የመነሻ እና መድረሻ መስመር ፍጠር',
    originCity: 'የመነሻ ከተማ',
    destinationCity: 'የመድረሻ ከተማ',
    distanceKm: 'ርቀት (ኪ.ሜ)',
    saveRouteBtn: 'መስመሩን መዝግብ',
    routeNetwork: 'የጉዞ መስመር አውታር',
    addTerminalHeader: 'መነሻ ጣቢያ ጨምር',
    terminalName: 'የተርሚናሉ ስም',
    locatedInCity: 'የሚገኝበት ከተማ',
    saveTerminalBtn: 'ተርሚናሉን መዝግብ',
    configuredTerminals: 'የተመዘገቡ ተርሚናሎች',
    registerBusHeader: 'አውቶቡስ እና መቀመጫ መዝግብ',
    plateNumber: 'የታርጋ ቁጥር',
    busCodeName: 'የአውቶቡስ ስም ኮድ',
    totalSeatsCapacity: 'አጠቃላይ የመቀመጫ ብዛት',
    registerBusBtn: 'አውቶቡሱን መዝግብ',
    registeredFleet: 'የተመዘገቡ አውቶቡሶች',
    financialLedgerHeader: 'የፋይናንስ ሪፖርቶች እና ገቢ ግራፍ',
    grossRevenue: 'አጠቃላይ ገቢ',
    confirmedTickets: 'የተሸጡ ቲኬቶች',
    refreshTitle: 'አድስ',
    dismiss: 'ዝጋ',
    cmsHeader: 'የሞባይል መተግበሪያ ገጾች ማስተካከያ',
    cmsSub: 'ያግኙን፣ ስለ እኛ፣ ደንቦች እና ግላዊነት ፖሊሲ እዚህ አስተካክለው ለተጠቃሚዎች ያድርሱ።',
    saveCmsBtn: 'ይዘቱን መዝግብ እና አሳተም',
    paymentAccountsHeader: 'የቴሌብር እና የኢትዮጵያ ንግድ ባንክ ክፍያ አካውንቶች',
    paymentAccountsSub: 'በሞባይል መተግበሪያ የሚታዩ የክፍያ ስም፣ ስልክ/አካውንት ቁጥር እና USSD ያስተካክሉ።',
    savePaymentBtn: 'የክፍያ አካውንት መዝግብ',
  },
};

function getApiBaseUrls(): string[] {
  const envUrl = (import.meta as any)?.env?.VITE_API_URL?.trim();
  const hostUrl =
    typeof window !== 'undefined' && window.location?.hostname
      ? `http://${window.location.hostname}:3000`
      : null;

  const candidates = [
    envUrl,
    hostUrl,
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ].filter(Boolean) as string[];

  return Array.from(new Set(candidates.map((u) => u.replace(/\/+$/, ''))));
}

async function fetchJsonWithFallback(path: string, init?: RequestInit): Promise<any> {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  let lastError: any = new Error('Unable to reach backend server.');

  for (const baseUrl of getApiBaseUrls()) {
    try {
      const res = await fetch(`${baseUrl}${cleanPath}`, init);
      if (res.ok) {
        return await res.json();
      }
      lastError = new Error(`Request failed with status ${res.status}`);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError;
}

function formatLocalWithSeconds(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function formatDateTimeWithSeconds(value: any): string {
  if (!value) return '';
  const str = String(value).trim();
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(str)
    ? str.replace(' ', 'T')
    : str;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return str;
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  backgroundColor: C.white,
  border: `1px solid ${C.hairline}`,
  borderRadius: 10,
  padding: '11px 14px',
  fontSize: 13,
  color: C.ink,
  outline: 'none',
  boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: C.muted,
  marginBottom: 8,
};

const cardStyle: React.CSSProperties = {
  backgroundColor: C.card,
  border: `1px solid ${C.hairline}`,
  borderRadius: 16,
  padding: 24,
  boxShadow: '0 2px 10px rgba(30, 36, 33, 0.04)',
};

const innerPanelStyle: React.CSSProperties = {
  backgroundColor: C.beige,
  border: `1px solid ${C.hairline}`,
  borderRadius: 12,
  padding: 16,
};

const goldBtnStyle: React.CSSProperties = {
  width: '100%',
  backgroundColor: C.gold,
  color: C.ink,
  fontWeight: 700,
  fontSize: 13,
  padding: '13px 18px',
  borderRadius: 10,
  border: `1px solid ${C.goldDark}`,
  cursor: 'pointer',
};

export default function App() {
  const [lang, setLang] = useState<'en' | 'am'>('en');
  const dict = t[lang];

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  const [stats, setStats] = useState<any>({
    totalTrips: 0,
    activeBuses: 0,
    totalRevenueEtb: 0,
    confirmedBookings: 0,
    recentTransactions: [],
  });
  const [trips, setTrips] = useState<any[]>([]);
  const [buses, setBuses] = useState<any[]>([]);
  const [routes, setRoutes] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [stations, setStations] = useState<any[]>([]);

  // Payment Account states
  const [payProvider, setPayProvider] = useState<'CBE_BIRR' | 'TELEBIRR'>('CBE_BIRR');
  const [payAccountName, setPayAccountName] = useState('Felege Gion Transport');
  const [payAccountNumber, setPayAccountNumber] = useState('1000594352967');
  const [payUssdCode, setPayUssdCode] = useState('*847#');
  const [paymentSettingsList, setPaymentSettingsList] = useState<any[]>([]);

  // Form states
  const [newTripRouteId, setNewTripRouteId] = useState('');
  const [newTripBusId, setNewTripBusId] = useState('');
  const [newTripStationId, setNewTripStationId] = useState('');
  const [newTripPrice, setNewTripPrice] = useState(1200);
  const [newTripDepartureTime, setNewTripDepartureTime] = useState(() =>
    formatLocalWithSeconds(new Date(Date.now() + 6 * 60 * 60 * 1000))
  );

  const selectedRouteRef = useRef('');
  const selectedBusRef = useRef('');
  const selectedStationRef = useRef('');
  const originCityRef = useRef('');
  const destCityRef = useRef('');
  const stationCityRef = useRef('');

  selectedRouteRef.current = newTripRouteId;
  selectedBusRef.current = newTripBusId;
  selectedStationRef.current = newTripStationId;

  const [broadcastMessage, setBroadcastMessage] = useState(
    'Dear {name}, your bus ({plate}) for seat #{seat} departs soon! Please be at the terminal.'
  );

  // 10-Minute Pre-Departure Global Alert states
  const [alertTripId, setAlertTripId] = useState('');
  const [alertMessage, setAlertMessage] = useState(
    '10 minutes left until the bus leaves the starting terminal. Please board immediately.'
  );

  // CMS States
  const [cmsPage, setCmsPage] = useState('contact-us');
  const [cmsContent, setCmsContent] = useState('');

  const [cityName, setCityName] = useState('');
  const [cityRegion, setCityRegion] = useState('Ethiopia');

  const [originCityId, setOriginCityId] = useState('');
  const [destCityId, setDestCityId] = useState('');
  const [routeDistance, setRouteDistance] = useState(500);

  originCityRef.current = originCityId;
  destCityRef.current = destCityId;

  const [stationName, setStationName] = useState('');
  const [stationCityId, setStationCityId] = useState('');
  stationCityRef.current = stationCityId;

  const [plateNumber, setPlateNumber] = useState('');
  const [nameCode, setNameCode] = useState('');
  const [capacity, setCapacity] = useState(45);

  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const syncPaymentFormFromList = useCallback((list: any[], provider: 'CBE_BIRR' | 'TELEBIRR') => {
    const found = list.find((item) => String(item?.provider || '').toUpperCase() === provider);
    if (found) {
      setPayAccountName(found.account_name || 'Felege Gion Transport');
      setPayAccountNumber(found.account_number || '');
      setPayUssdCode(found.ussd_code || (provider === 'CBE_BIRR' ? '*847#' : '*127#'));
    } else {
      setPayAccountName('Felege Gion Transport');
      setPayAccountNumber(provider === 'CBE_BIRR' ? '1000594352967' : '0911000000');
      setPayUssdCode(provider === 'CBE_BIRR' ? '*847#' : '*127#');
    }
  }, []);

  const fetchData = useCallback(async () => {
    try {
      const [dashRes, tripsRes, busesRes, routesRes, citiesRes, stationsRes, broadcastRes, payRes] =
        await Promise.all([
          fetchJsonWithFallback('/api/v1/admin/dashboard').catch(() => ({})),
          fetchJsonWithFallback('/api/v1/admin/trips').catch(() => []),
          fetchJsonWithFallback('/api/v1/admin/buses').catch(() => []),
          fetchJsonWithFallback('/api/v1/admin/routes').catch(() => []),
          fetchJsonWithFallback('/api/v1/admin/cities').catch(() => []),
          fetchJsonWithFallback('/api/v1/admin/stations').catch(() => []),
          fetchJsonWithFallback('/api/v1/admin/broadcast-message').catch(() => ({})),
          fetchJsonWithFallback('/api/v1/admin/payment-settings')
            .catch(() => fetchJsonWithFallback('/api/v1/payments/settings'))
            .catch(() => ({ data: [] })),
        ]);

      const tripsArr = Array.isArray(tripsRes) ? tripsRes : [];
      const busesArr = Array.isArray(busesRes) ? busesRes : [];
      const routesArr = Array.isArray(routesRes) ? routesRes : [];
      const citiesArr = Array.isArray(citiesRes) ? citiesRes : [];
      const stationsArr = Array.isArray(stationsRes) ? stationsRes : [];
      const payArr = Array.isArray(payRes?.data)
        ? payRes.data
        : Array.isArray(payRes)
          ? payRes
          : [];

      setStats({
        totalTrips: tripsArr.length,
        activeBuses: busesArr.length,
        totalRevenueEtb: dashRes?.totalRevenueEtb ?? 0,
        confirmedBookings: dashRes?.confirmedBookings ?? 0,
        recentTransactions: dashRes?.recentTransactions ?? [],
      });

      setTrips(tripsArr);
      setBuses(busesArr);
      setRoutes(routesArr);
      setCities(citiesArr);
      setStations(stationsArr);
      setPaymentSettingsList(payArr);

      if (broadcastRes?.template) {
        setBroadcastMessage(broadcastRes.template);
      }

      if (routesArr.length > 0 && !selectedRouteRef.current) {
        setNewTripRouteId(routesArr[0].id);
      }
      if (busesArr.length > 0 && !selectedBusRef.current) {
        setNewTripBusId(busesArr[0].id);
      }
      if (stationsArr.length > 0 && !selectedStationRef.current) {
        setNewTripStationId(stationsArr[0].id);
      }
      if (citiesArr.length > 0) {
        if (!originCityRef.current) setOriginCityId(citiesArr[0].id);
        if (!destCityRef.current) setDestCityId(citiesArr[citiesArr.length > 1 ? 1 : 0].id);
        if (!stationCityRef.current) setStationCityId(citiesArr[0].id);
      }
    } catch (err) {
      console.error('Failed to fetch data:', err);
    }
  }, []);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  useEffect(() => {
    syncPaymentFormFromList(paymentSettingsList, payProvider);
  }, [paymentSettingsList, payProvider, syncPaymentFormFromList]);

  useEffect(() => {
    if (activeTab === 'cms') {
      fetchJsonWithFallback(`/api/v1/admin/${cmsPage}`)
        .then((data) => {
          setCmsContent(data?.content || data?.message || '');
        })
        .catch(() => setCmsContent(''));
    }
  }, [activeTab, cmsPage]);

  const handleAction = async (
    endpoint: string,
    body: any,
    successText: string,
    switchToTab?: string
  ) => {
    setStatusMsg(null);
    try {
      const res = await fetchJsonWithFallback(`/api/v1/admin/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (res?.success) {
        setStatusMsg({ type: 'success', text: successText });
        await fetchData();
        if (switchToTab) {
          setActiveTab(switchToTab);
        }
      } else {
        setStatusMsg({ type: 'error', text: res?.message || 'Operation failed' });
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err?.message || 'Request failed' });
    }
  };

  const handleSendTenMinAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenTrip = trips.find((tr) => String(tr.id) === String(alertTripId));
    const personalized = chosenTrip
      ? alertMessage
          .replace('{route}', `${chosenTrip.origin_city || ''} -> ${chosenTrip.dest_city || ''}`)
          .replace('{plate}', chosenTrip.plate_number || '')
      : alertMessage;

    await handleAction(
      'global-alerts',
      {
        tripId: alertTripId || null,
        minutesBefore: 10,
        message: personalized,
      },
      lang === 'am'
        ? 'የ10 ደቂቃ አጠቃላይ የመነሻ ማስጠንቀቂያ ተልኳል!'
        : '10-minute global departure alert sent!'
    );
  };

  const navItems = [
    { id: 'dashboard', label: dict.dashboard, icon: LayoutDashboard },
    { id: 'operations', label: dict.operations, icon: Calendar },
    { id: 'cities', label: dict.cities, icon: Globe },
    { id: 'routes', label: dict.routes, icon: Compass },
    { id: 'stations', label: dict.stations, icon: MapPin },
    { id: 'fleet', label: dict.fleet, icon: Bus },
    { id: 'payments', label: dict.payments, icon: Wallet },
    { id: 'broadcast', label: dict.broadcast, icon: BellRing },
    { id: 'cms', label: dict.cms, icon: FileText },
    { id: 'finance', label: dict.finance, icon: DollarSign },
  ];

  const renderLangToggle = (compact = false) => (
    <div
      style={{
        display: 'flex',
        backgroundColor: C.beige,
        padding: 3,
        borderRadius: 10,
        border: `1px solid ${C.hairline}`,
      }}
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        style={{
          padding: compact ? '3px 8px' : '4px 10px',
          borderRadius: 7,
          fontSize: compact ? 10 : 12,
          fontWeight: 700,
          border: 'none',
          cursor: 'pointer',
          backgroundColor: lang === 'en' ? C.gold : 'transparent',
          color: lang === 'en' ? C.ink : C.muted,
        }}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('am')}
        style={{
          padding: compact ? '3px 8px' : '4px 10px',
          borderRadius: 7,
          fontSize: compact ? 10 : 12,
          fontWeight: 700,
          border: 'none',
          cursor: 'pointer',
          backgroundColor: lang === 'am' ? C.gold : 'transparent',
          color: lang === 'am' ? C.ink : C.muted,
        }}
      >
        አማ
      </button>
    </div>
  );

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: C.cream,
        color: C.ink,
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}
    >
      <style>{`
        .fg-shell { display: flex; flex: 1; min-height: 100vh; }
        .fg-sidebar {
          display: none;
          width: 280px;
          background-color: ${C.card};
          border-right: 1px solid ${C.hairline};
          flex-direction: column;
          justify-content: space-between;
          position: sticky;
          top: 0;
          height: 100vh;
          flex-shrink: 0;
        }
        .fg-mobile-bar {
          display: flex;
          flex-direction: column;
          background-color: ${C.card};
          border-bottom: 1px solid ${C.hairline};
          position: sticky;
          top: 0;
          z-index: 40;
        }
        .fg-desktop-header { display: none; }
        .fg-main { flex: 1; max-width: 1280px; width: 100%; margin: 0 auto; padding: 20px; box-sizing: border-box; }
        .fg-grid-4 { display: grid; grid-template-columns: repeat(1, minmax(0, 1fr)); gap: 16px; }
        .fg-grid-2 { display: grid; grid-template-columns: repeat(1, minmax(0, 1fr)); gap: 20px; }
        @media (min-width: 640px) {
          .fg-grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (min-width: 768px) {
          .fg-sidebar { display: flex; }
          .fg-mobile-bar { display: none; }
          .fg-desktop-header {
            display: flex;
            background-color: ${C.card};
            border-bottom: 1px solid ${C.hairline};
            padding: 16px 32px;
            align-items: center;
            justify-content: space-between;
            position: sticky;
            top: 0;
            z-index: 30;
          }
          .fg-main { padding: 32px; }
        }
        @media (min-width: 1024px) {
          .fg-grid-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px; }
          .fg-grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; }
        }
      `}</style>

      <div className="fg-shell">
        {/* Desktop Sidebar */}
        <aside className="fg-sidebar">
          <div style={{ overflowY: 'auto' }}>
            <div
              style={{
                padding: 22,
                borderBottom: `1px solid ${C.hairline}`,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 10,
                  backgroundColor: C.gold,
                  border: `1px solid ${C.goldDark}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Bus size={20} color={C.ink} strokeWidth={1.8} />
              </div>
              <div>
                <h1
                  style={{
                    margin: 0,
                    fontFamily: FONT_SERIF,
                    fontSize: 16,
                    fontWeight: 700,
                    color: C.ink,
                  }}
                >
                  {dict.brand}
                </h1>
                <p style={{ margin: '2px 0 0', fontSize: 11, color: C.muted }}>{dict.subtitle}</p>
              </div>
            </div>

            <div
              style={{
                padding: '12px 22px',
                borderBottom: `1px solid ${C.hairline}`,
                backgroundColor: C.beige,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span
                style={{
                  fontSize: 12,
                  color: C.muted,
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Languages size={14} color={C.goldDeep} /> ቋንቋ / Lang
              </span>
              {renderLangToggle(false)}
            </div>

            <nav style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {navItems.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    type="button"
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: 10,
                      fontSize: 12,
                      fontWeight: isActive ? 700 : 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      cursor: 'pointer',
                      textAlign: 'left',
                      backgroundColor: isActive ? C.goldSoft : 'transparent',
                      color: isActive ? C.ink : C.muted,
                      border: isActive ? `1px solid ${C.gold}` : '1px solid transparent',
                    }}
                  >
                    <Icon size={15} color={isActive ? C.goldDeep : C.muted} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div
            style={{
              padding: '12px 20px',
              borderTop: `1px solid ${C.hairline}`,
              backgroundColor: C.beige,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 12,
              color: C.muted,
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: C.successDeep,
                  display: 'inline-block',
                }}
              />
              {dict.neonSync}
            </span>
            <button
              type="button"
              onClick={() => void fetchData()}
              title={dict.refreshTitle}
              style={{
                padding: 6,
                borderRadius: 8,
                backgroundColor: C.card,
                border: `1px solid ${C.hairline}`,
                color: C.ink,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </aside>

        {/* Main Column */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          {/* Mobile Top Header */}
          <div className="fg-mobile-bar">
            <div
              style={{
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 9,
                    backgroundColor: C.gold,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Bus size={18} color={C.ink} strokeWidth={1.8} />
                </div>
                <div>
                  <h1
                    style={{
                      margin: 0,
                      fontFamily: FONT_SERIF,
                      fontSize: 15,
                      fontWeight: 700,
                      color: C.ink,
                    }}
                  >
                    {dict.brand}
                  </h1>
                  <p style={{ margin: 0, fontSize: 10, color: C.muted }}>{dict.subtitle}</p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {renderLangToggle(true)}
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  aria-label="Toggle Menu"
                  style={{
                    padding: 8,
                    borderRadius: 10,
                    backgroundColor: C.beige,
                    border: `1px solid ${C.hairline}`,
                    color: C.ink,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
              </div>
            </div>

            {mobileMenuOpen && (
              <div
                style={{
                  backgroundColor: C.card,
                  borderTop: `1px solid ${C.hairline}`,
                  padding: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                {navItems.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      type="button"
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setMobileMenuOpen(false);
                      }}
                      style={{
                        width: '100%',
                        padding: '11px 12px',
                        borderRadius: 10,
                        fontSize: 12,
                        fontWeight: isActive ? 700 : 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        cursor: 'pointer',
                        textAlign: 'left',
                        backgroundColor: isActive ? C.goldSoft : 'transparent',
                        color: isActive ? C.ink : C.muted,
                        border: isActive ? `1px solid ${C.gold}` : '1px solid transparent',
                      }}
                    >
                      <Icon size={15} color={isActive ? C.goldDeep : C.muted} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Desktop Header */}
          <header className="fg-desktop-header">
            <h2
              style={{
                margin: 0,
                fontFamily: FONT_SERIF,
                fontSize: 20,
                fontWeight: 700,
                color: C.ink,
              }}
            >
              {navItems.find((n) => n.id === activeTab)?.label || dict.dashboard}
            </h2>
            <span style={{ fontSize: 12, color: C.muted, fontWeight: 600 }}>{dict.version}</span>
          </header>

          <main className="fg-main">
            {statusMsg && (
              <div
                style={{
                  padding: '14px 18px',
                  borderRadius: 12,
                  border: `1px solid ${
                    statusMsg.type === 'success' ? C.successDeep : C.danger
                  }`,
                  backgroundColor:
                    statusMsg.type === 'success' ? C.successSoft : C.dangerSoft,
                  color: statusMsg.type === 'success' ? C.successDeep : C.danger,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  marginBottom: 24,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {statusMsg.type === 'success' ? (
                    <CheckCircle2 size={18} />
                  ) : (
                    <AlertTriangle size={18} />
                  )}
                  <span style={{ fontWeight: 700, fontSize: 13 }}>{statusMsg.text}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setStatusMsg(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'inherit',
                    fontSize: 12,
                    fontWeight: 700,
                    textDecoration: 'underline',
                    cursor: 'pointer',
                  }}
                >
                  {dict.dismiss}
                </button>
              </div>
            )}

            {/* 1. DASHBOARD */}
            {activeTab === 'dashboard' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                <div className="fg-grid-4">
                  <div style={cardStyle}>
                    <p style={labelStyle}>{dict.totalTrips}</p>
                    <p
                      style={{
                        margin: '8px 0 0',
                        fontFamily: FONT_SERIF,
                        fontSize: 32,
                        fontWeight: 700,
                        color: C.ink,
                      }}
                    >
                      {stats.totalTrips}
                    </p>
                  </div>
                  <div style={cardStyle}>
                    <p style={labelStyle}>{dict.activeFleet}</p>
                    <p
                      style={{
                        margin: '8px 0 0',
                        fontFamily: FONT_SERIF,
                        fontSize: 32,
                        fontWeight: 700,
                        color: C.ink,
                      }}
                    >
                      {stats.activeBuses}
                    </p>
                  </div>
                  <div style={cardStyle}>
                    <p style={labelStyle}>{dict.bookings}</p>
                    <p
                      style={{
                        margin: '8px 0 0',
                        fontFamily: FONT_SERIF,
                        fontSize: 32,
                        fontWeight: 700,
                        color: C.ink,
                      }}
                    >
                      {stats.confirmedBookings}
                    </p>
                  </div>
                  <div style={cardStyle}>
                    <p style={labelStyle}>{dict.totalRevenue}</p>
                    <p
                      style={{
                        margin: '8px 0 0',
                        fontFamily: FONT_SERIF,
                        fontSize: 28,
                        fontWeight: 700,
                        color: C.goldDeep,
                      }}
                    >
                      {Number(stats.totalRevenueEtb || 0).toLocaleString()}{' '}
                      <span style={{ fontSize: 13, fontWeight: 600, color: C.muted }}>ETB</span>
                    </p>
                  </div>
                </div>

                <div style={cardStyle}>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      marginBottom: 20,
                    }}
                  >
                    <h3
                      style={{
                        margin: 0,
                        fontFamily: FONT_SERIF,
                        fontSize: 18,
                        fontWeight: 700,
                        color: C.ink,
                      }}
                    >
                      {dict.activeTripsTitle}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('operations')}
                      style={{
                        backgroundColor: C.gold,
                        color: C.ink,
                        fontWeight: 700,
                        padding: '9px 16px',
                        borderRadius: 10,
                        fontSize: 12,
                        border: `1px solid ${C.goldDark}`,
                        cursor: 'pointer',
                      }}
                    >
                      {dict.scheduleTripBtn}
                    </button>
                  </div>

                  {trips.length === 0 ? (
                    <p
                      style={{
                        textAlign: 'center',
                        padding: '44px 16px',
                        color: C.muted,
                        backgroundColor: C.beige,
                        borderRadius: 12,
                        border: `1px solid ${C.hairline}`,
                        fontSize: 13,
                        margin: 0,
                      }}
                    >
                      {dict.noTrips}
                    </p>
                  ) : (
                    <div className="fg-grid-2">
                      {trips.map((tr) => (
                        <div
                          key={tr.id}
                          style={{
                            ...innerPanelStyle,
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                          }}
                        >
                          <div>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 8,
                              }}
                            >
                              <span
                                style={{
                                  fontSize: 11,
                                  fontWeight: 700,
                                  backgroundColor: C.goldSoft,
                                  color: C.goldDeep,
                                  border: `1px solid ${C.gold}`,
                                  padding: '3px 10px',
                                  borderRadius: 8,
                                }}
                              >
                                {tr.status}
                              </span>
                              <span
                                style={{
                                  fontSize: 12,
                                  color: C.muted,
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  fontWeight: 600,
                                }}
                              >
                                <MapPin size={13} color={C.danger} />{' '}
                                {tr.station_name || 'Terminal'}
                              </span>
                            </div>
                            <h4
                              style={{
                                margin: '12px 0 4px',
                                fontFamily: FONT_SERIF,
                                fontWeight: 700,
                                color: C.ink,
                                fontSize: 16,
                              }}
                            >
                              {tr.origin_city || 'Origin'} &rarr; {tr.dest_city || 'Destination'}
                            </h4>
                            <p style={{ margin: 0, fontSize: 12, color: C.muted }}>
                              {dict.busLabel}: <strong style={{ color: C.ink }}>{tr.bus_name}</strong>{' '}
                              | {dict.targaLabel}:{' '}
                              <strong style={{ fontFamily: 'monospace', color: C.goldDeep }}>
                                {tr.plate_number}
                              </strong>
                            </p>
                          </div>
                          <div
                            style={{
                              marginTop: 16,
                              paddingTop: 12,
                              borderTop: `1px solid ${C.hairline}`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              fontSize: 12,
                            }}
                          >
                            <span
                              style={{
                                color: C.muted,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 5,
                              }}
                            >
                              <Clock size={13} /> {formatDateTimeWithSeconds(tr.departure_time)}
                            </span>
                            <span
                              style={{
                                fontFamily: FONT_SERIF,
                                fontSize: 16,
                                fontWeight: 700,
                                color: C.goldDeep,
                              }}
                            >
                              {tr.base_price} ETB
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. OPERATIONS & TRIPS */}
            {activeTab === 'operations' && (
              <div style={{ ...cardStyle, maxWidth: 680, margin: '0 auto' }}>
                <h3
                  style={{
                    margin: '0 0 20px',
                    fontFamily: FONT_SERIF,
                    fontSize: 20,
                    fontWeight: 700,
                    color: C.ink,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <Calendar size={22} color={C.goldDeep} /> {dict.scheduleNewTripHeader}
                </h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const normalizedLocal =
                      newTripDepartureTime.length === 16
                        ? `${newTripDepartureTime}:00`
                        : newTripDepartureTime;
                    void handleAction(
                      'trips',
                      {
                        routeId: newTripRouteId || routes[0]?.id || null,
                        busId: newTripBusId || buses[0]?.id || null,
                        stationId: newTripStationId || stations[0]?.id || 'station-kality-term',
                        basePrice: Number(newTripPrice),
                        departureTime: normalizedLocal.replace('T', ' '),
                      },
                      'Trip scheduled successfully!',
                      'dashboard'
                    );
                  }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
                >
                  <div>
                    <label style={labelStyle}>{dict.selectRouteLabel}</label>
                    <select
                      value={newTripRouteId}
                      onChange={(e) => setNewTripRouteId(e.target.value)}
                      style={inputStyle}
                    >
                      {routes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.origin_name || 'Origin'} &rarr; {r.dest_name || 'Destination'} (
                          {r.distance_km} km)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>{dict.selectTerminalLabel}</label>
                    <select
                      value={newTripStationId}
                      onChange={(e) => setNewTripStationId(e.target.value)}
                      style={inputStyle}
                    >
                      {stations.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.city_name})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>{dict.selectBusLabel}</label>
                    <select
                      value={newTripBusId}
                      onChange={(e) => setNewTripBusId(e.target.value)}
                      style={inputStyle}
                    >
                      {buses.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name_code} (Targa: {b.plate_number}) — {b.capacity} Seats
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>{dict.departureTimeLabel}</label>
                    <input
                      type="datetime-local"
                      step="1"
                      value={newTripDepartureTime}
                      onChange={(e) => setNewTripDepartureTime(e.target.value)}
                      style={{ ...inputStyle, fontFamily: 'monospace' }}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>{dict.fareEtbLabel}</label>
                    <input
                      type="number"
                      value={newTripPrice}
                      onChange={(e) => setNewTripPrice(Number(e.target.value))}
                      style={{ ...inputStyle, fontFamily: 'monospace', fontWeight: 700 }}
                    />
                  </div>
                  <button type="submit" style={goldBtnStyle}>
                    {dict.publishTripBtn}
                  </button>
                </form>
              </div>
            )}

            {/* 3. CITIES & REGIONS */}
            {activeTab === 'cities' && (
              <div className="fg-grid-2">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleAction(
                      'cities',
                      { name: cityName, region: cityRegion },
                      'City added successfully!'
                    );
                    setCityName('');
                  }}
                  style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 16 }}
                >
                  <h3
                    style={{
                      margin: 0,
                      fontFamily: FONT_SERIF,
                      fontSize: 18,
                      fontWeight: 700,
                      color: C.ink,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <Globe size={18} color={C.goldDeep} /> {dict.addCityHeader}
                  </h3>
                  <div>
                    <label style={labelStyle}>{dict.cityNameLabel}</label>
                    <input
                      type="text"
                      required
                      value={cityName}
                      onChange={(e) => setCityName(e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>{dict.regionLabel}</label>
                    <input
                      type="text"
                      value={cityRegion}
                      onChange={(e) => setCityRegion(e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                  <button type="submit" style={goldBtnStyle}>
                    {dict.saveCityBtn}
                  </button>
                </form>

                <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <h3
                    style={{
                      margin: 0,
                      fontFamily: FONT_SERIF,
                      fontSize: 18,
                      fontWeight: 700,
                      color: C.ink,
                    }}
                  >
                    {dict.configuredCities} ({cities.length})
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {cities.map((c) => (
                      <div
                        key={c.id}
                        style={{
                          ...innerPanelStyle,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <div>
                          <h4 style={{ margin: 0, fontWeight: 700, color: C.ink, fontSize: 13 }}>
                            {c.name}
                          </h4>
                          <p style={{ margin: '2px 0 0', fontSize: 11, color: C.muted }}>{c.region}</p>
                        </div>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            backgroundColor: C.goldSoft,
                            color: C.goldDeep,
                            padding: '4px 10px',
                            borderRadius: 8,
                          }}
                        >
                          {dict.activeStatus}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 4. ROUTES MANAGEMENT */}
            {activeTab === 'routes' && (
              <div className="fg-grid-2">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleAction(
                      'routes',
                      {
                        originCityId,
                        destinationCityId: destCityId,
                        distanceKm: routeDistance,
                      },
                      'Route created successfully!'
                    );
                  }}
                  style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 16 }}
                >
                  <h3
                    style={{
                      margin: 0,
                      fontFamily: FONT_SERIF,
                      fontSize: 18,
                      fontWeight: 700,
                      color: C.ink,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <Compass size={18} color={C.goldDeep} /> {dict.createRouteHeader}
                  </h3>
                  <div>
                    <label style={labelStyle}>{dict.originCity}</label>
                    <select
                      value={originCityId}
                      onChange={(e) => setOriginCityId(e.target.value)}
                      style={inputStyle}
                    >
                      {cities.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>{dict.destinationCity}</label>
                    <select
                      value={destCityId}
                      onChange={(e) => setDestCityId(e.target.value)}
                      style={inputStyle}
                    >
                      {cities.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>{dict.distanceKm}</label>
                    <input
                      type="number"
                      value={routeDistance}
                      onChange={(e) => setRouteDistance(Number(e.target.value))}
                      style={inputStyle}
                    />
                  </div>
                  <button type="submit" style={goldBtnStyle}>
                    {dict.saveRouteBtn}
                  </button>
                </form>

                <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <h3
                    style={{
                      margin: 0,
                      fontFamily: FONT_SERIF,
                      fontSize: 18,
                      fontWeight: 700,
                      color: C.ink,
                    }}
                  >
                    {dict.routeNetwork} ({routes.length})
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {routes.map((r) => (
                      <div
                        key={r.id}
                        style={{
                          ...innerPanelStyle,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <div>
                          <h4 style={{ margin: 0, fontWeight: 700, color: C.ink, fontSize: 13 }}>
                            {r.origin_name || 'Origin'} &rarr; {r.dest_name || 'Destination'}
                          </h4>
                          <p style={{ margin: '3px 0 0', fontSize: 11, color: C.muted }}>
                            {dict.distanceKm}: {r.distance_km} KM
                          </p>
                        </div>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            fontFamily: 'monospace',
                            color: C.goldDeep,
                            backgroundColor: C.goldSoft,
                            padding: '4px 10px',
                            borderRadius: 8,
                          }}
                        >
                          {dict.activeStatus}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 5. DEPARTURE STATIONS & TERMINALS */}
            {activeTab === 'stations' && (
              <div className="fg-grid-2">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleAction(
                      'stations',
                      { name: stationName, cityId: stationCityId },
                      'Terminal added successfully!'
                    );
                    setStationName('');
                  }}
                  style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 16 }}
                >
                  <h3
                    style={{
                      margin: 0,
                      fontFamily: FONT_SERIF,
                      fontSize: 18,
                      fontWeight: 700,
                      color: C.ink,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <MapPin size={18} color={C.goldDeep} /> {dict.addTerminalHeader}
                  </h3>
                  <div>
                    <label style={labelStyle}>{dict.terminalName}</label>
                    <input
                      type="text"
                      required
                      value={stationName}
                      onChange={(e) => setStationName(e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>{dict.locatedInCity}</label>
                    <select
                      value={stationCityId}
                      onChange={(e) => setStationCityId(e.target.value)}
                      style={inputStyle}
                    >
                      {cities.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button type="submit" style={goldBtnStyle}>
                    {dict.saveTerminalBtn}
                  </button>
                </form>

                <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <h3
                    style={{
                      margin: 0,
                      fontFamily: FONT_SERIF,
                      fontSize: 18,
                      fontWeight: 700,
                      color: C.ink,
                    }}
                  >
                    {dict.configuredTerminals} ({stations.length})
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {stations.map((s) => (
                      <div
                        key={s.id}
                        style={{
                          ...innerPanelStyle,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <div>
                          <h4 style={{ margin: 0, fontWeight: 700, color: C.ink, fontSize: 13 }}>
                            {s.name}
                          </h4>
                          <p style={{ margin: '3px 0 0', fontSize: 11, color: C.muted }}>
                            {dict.locatedInCity}: {s.city_name || '-'}
                          </p>
                        </div>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            backgroundColor: C.goldSoft,
                            color: C.goldDeep,
                            padding: '4px 10px',
                            borderRadius: 8,
                          }}
                        >
                          {dict.activeStatus}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 6. FLEET & BUSES */}
            {activeTab === 'fleet' && (
              <div className="fg-grid-2">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleAction(
                      'buses',
                      { plateNumber, nameCode, capacity: Number(capacity) },
                      'Bus registered successfully!'
                    );
                    setPlateNumber('');
                    setNameCode('');
                  }}
                  style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 16 }}
                >
                  <h3
                    style={{
                      margin: 0,
                      fontFamily: FONT_SERIF,
                      fontSize: 18,
                      fontWeight: 700,
                      color: C.ink,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <PlusCircle size={18} color={C.goldDeep} /> {dict.registerBusHeader}
                  </h3>
                  <div>
                    <label style={labelStyle}>{dict.plateNumber}</label>
                    <input
                      type="text"
                      required
                      value={plateNumber}
                      onChange={(e) => setPlateNumber(e.target.value)}
                      style={{ ...inputStyle, fontFamily: 'monospace' }}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>{dict.busCodeName}</label>
                    <input
                      type="text"
                      required
                      value={nameCode}
                      onChange={(e) => setNameCode(e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>{dict.totalSeatsCapacity}</label>
                    <input
                      type="number"
                      value={capacity}
                      onChange={(e) => setCapacity(Number(e.target.value))}
                      style={{ ...inputStyle, fontFamily: 'monospace', fontWeight: 700 }}
                    />
                  </div>
                  <button type="submit" style={goldBtnStyle}>
                    {dict.registerBusBtn}
                  </button>
                </form>

                <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <h3
                    style={{
                      margin: 0,
                      fontFamily: FONT_SERIF,
                      fontSize: 18,
                      fontWeight: 700,
                      color: C.ink,
                    }}
                  >
                    {dict.registeredFleet} ({buses.length})
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {buses.map((b) => (
                      <div
                        key={b.id}
                        style={{
                          ...innerPanelStyle,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <div>
                          <h4 style={{ margin: 0, fontWeight: 700, color: C.ink, fontSize: 13 }}>
                            {b.name_code}
                          </h4>
                          <p
                            style={{
                              margin: '3px 0 0',
                              fontSize: 11,
                              fontFamily: 'monospace',
                              color: C.goldDeep,
                            }}
                          >
                            {dict.targaLabel}: {b.plate_number}
                          </p>
                        </div>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            backgroundColor: C.goldSoft,
                            color: C.goldDeep,
                            border: `1px solid ${C.gold}`,
                            padding: '4px 10px',
                            borderRadius: 8,
                          }}
                        >
                          {b.capacity} Seats
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 6B. DYNAMIC PAYMENT ACCOUNTS */}
            {activeTab === 'payments' && (
              <div className="fg-grid-2">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleAction(
                      'payment-settings',
                      {
                        provider: payProvider,
                        accountName: payAccountName,
                        accountNumber: payAccountNumber,
                        ussdCode: payUssdCode,
                        isActive: true,
                      },
                      `${payProvider} payment account updated!`
                    );
                  }}
                  style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 16 }}
                >
                  <div>
                    <h3
                      style={{
                        margin: 0,
                        fontFamily: FONT_SERIF,
                        fontSize: 18,
                        fontWeight: 700,
                        color: C.ink,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <Wallet size={18} color={C.goldDeep} /> {dict.paymentAccountsHeader}
                    </h3>
                    <p style={{ margin: '6px 0 0', fontSize: 12, color: C.muted }}>
                      {dict.paymentAccountsSub}
                    </p>
                  </div>

                  <div>
                    <label style={labelStyle}>Payment Channel</label>
                    <select
                      value={payProvider}
                      onChange={(e) => setPayProvider(e.target.value as 'CBE_BIRR' | 'TELEBIRR')}
                      style={inputStyle}
                    >
                      <option value="CBE_BIRR">CBE Birr / Bank Account</option>
                      <option value="TELEBIRR">TeleBirr Phone / Merchant</option>
                    </select>
                  </div>

                  <div>
                    <label style={labelStyle}>Recipient / Account Holder Name</label>
                    <input
                      type="text"
                      required
                      value={payAccountName}
                      onChange={(e) => setPayAccountName(e.target.value)}
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>
                      {payProvider === 'TELEBIRR' ? 'TeleBirr Phone Number' : 'Account Number'}
                    </label>
                    <input
                      type="text"
                      required
                      value={payAccountNumber}
                      onChange={(e) => setPayAccountNumber(e.target.value)}
                      style={{
                        ...inputStyle,
                        fontFamily: 'monospace',
                        color: C.goldDeep,
                        fontWeight: 700,
                      }}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>USSD Dial Code</label>
                    <input
                      type="text"
                      value={payUssdCode}
                      onChange={(e) => setPayUssdCode(e.target.value)}
                      style={{ ...inputStyle, fontFamily: 'monospace' }}
                    />
                  </div>

                  <button type="submit" style={goldBtnStyle}>
                    {dict.savePaymentBtn}
                  </button>
                </form>

                <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <h3
                    style={{
                      margin: 0,
                      fontFamily: FONT_SERIF,
                      fontSize: 18,
                      fontWeight: 700,
                      color: C.ink,
                    }}
                  >
                    Active Mobile Payment Channels ({paymentSettingsList.length})
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {paymentSettingsList.map((item) => (
                      <div
                        key={item.id || item.provider}
                        style={{
                          ...innerPanelStyle,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                        }}
                      >
                        <div>
                          <span
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              padding: '2px 8px',
                              borderRadius: 6,
                              backgroundColor: C.goldSoft,
                              color: C.goldDeep,
                            }}
                          >
                            {item.provider}
                          </span>
                          <h4 style={{ margin: '6px 0 2px', fontWeight: 700, color: C.ink, fontSize: 13 }}>
                            {item.account_name}
                          </h4>
                          <p
                            style={{
                              margin: 0,
                              fontSize: 12,
                              fontFamily: 'monospace',
                              color: C.goldDeep,
                              fontWeight: 700,
                            }}
                          >
                            {item.account_number} {item.ussd_code ? `• ${item.ussd_code}` : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const prov =
                              String(item.provider).toUpperCase() === 'TELEBIRR'
                                ? 'TELEBIRR'
                                : 'CBE_BIRR';
                            setPayProvider(prov);
                            syncPaymentFormFromList(paymentSettingsList, prov);
                          }}
                          style={{
                            fontSize: 12,
                            fontWeight: 600,
                            backgroundColor: C.card,
                            border: `1px solid ${C.hairline}`,
                            color: C.ink,
                            padding: '6px 12px',
                            borderRadius: 8,
                            cursor: 'pointer',
                          }}
                        >
                          Edit
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 7. BROADCAST & 10-MINUTE GLOBAL ALERTS */}
            {activeTab === 'broadcast' && (
              <div
                style={{
                  maxWidth: 680,
                  margin: '0 auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 24,
                }}
              >
                <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <h3
                    style={{
                      margin: 0,
                      fontFamily: FONT_SERIF,
                      fontSize: 20,
                      fontWeight: 700,
                      color: C.ink,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <BellRing size={20} color={C.goldDeep} /> {dict.broadcastHeader}
                  </h3>
                  <p style={{ margin: 0, fontSize: 12, color: C.muted, lineHeight: 1.6 }}>
                    {dict.broadcastSub}
                  </p>

                  <textarea
                    rows={4}
                    value={broadcastMessage}
                    onChange={(e) => setBroadcastMessage(e.target.value)}
                    style={{ ...inputStyle, fontFamily: 'monospace' }}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      void handleAction(
                        'broadcast-message',
                        { message: broadcastMessage },
                        'Broadcast template updated successfully!'
                      )
                    }
                    style={goldBtnStyle}
                  >
                    {dict.saveBroadcastBtn}
                  </button>
                </div>

                <form
                  onSubmit={handleSendTenMinAlert}
                  style={{
                    ...cardStyle,
                    border: `1px solid ${C.gold}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                  }}
                >
                  <div>
                    <h3
                      style={{
                        margin: 0,
                        fontFamily: FONT_SERIF,
                        fontSize: 18,
                        fontWeight: 700,
                        color: C.goldDeep,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <Clock size={18} color={C.goldDeep} /> {dict.tenMinAlertHeader}
                    </h3>
                    <p style={{ margin: '6px 0 0', fontSize: 12, color: C.muted, lineHeight: 1.6 }}>
                      {dict.tenMinAlertSub}
                    </p>
                  </div>

                  <div>
                    <label style={labelStyle}>{dict.targetTripLabel}</label>
                    <select
                      value={alertTripId}
                      onChange={(e) => setAlertTripId(e.target.value)}
                      style={inputStyle}
                    >
                      <option value="">{dict.allActiveRoutesOption}</option>
                      {trips.map((tr) => (
                        <option key={tr.id} value={tr.id}>
                          {tr.origin_city} &rarr; {tr.dest_city} ({tr.plate_number})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={labelStyle}>{dict.tenMinMessageLabel}</label>
                    <textarea
                      rows={3}
                      required
                      value={alertMessage}
                      onChange={(e) => setAlertMessage(e.target.value)}
                      style={inputStyle}
                    />
                  </div>

                  <button type="submit" style={goldBtnStyle}>
                    {dict.sendTenMinAlertBtn}
                  </button>
                </form>
              </div>
            )}

            {/* 8. DYNAMIC APP INFORMATION (CMS) */}
            {activeTab === 'cms' && (
              <div
                style={{
                  ...cardStyle,
                  maxWidth: 780,
                  margin: '0 auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 18,
                }}
              >
                <div>
                  <h3
                    style={{
                      margin: 0,
                      fontFamily: FONT_SERIF,
                      fontSize: 20,
                      fontWeight: 700,
                      color: C.ink,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <FileText size={20} color={C.goldDeep} /> {dict.cmsHeader}
                  </h3>
                  <p style={{ margin: '6px 0 0', fontSize: 12, color: C.muted }}>{dict.cmsSub}</p>
                </div>

                <div
                  style={{
                    display: 'flex',
                    backgroundColor: C.beige,
                    padding: 6,
                    borderRadius: 12,
                    border: `1px solid ${C.hairline}`,
                    gap: 6,
                    overflowX: 'auto',
                  }}
                >
                  {[
                    { key: 'contact-us', label: 'Contact Us' },
                    { key: 'about-us', label: 'About Us' },
                    { key: 'terms', label: 'Terms & Conditions' },
                    { key: 'privacy', label: 'Privacy Policy' },
                  ].map((item) => {
                    const active = cmsPage === item.key;
                    return (
                      <button
                        type="button"
                        key={item.key}
                        onClick={() => setCmsPage(item.key)}
                        style={{
                          padding: '8px 14px',
                          borderRadius: 8,
                          fontSize: 12,
                          fontWeight: 700,
                          border: active ? `1px solid ${C.goldDark}` : '1px solid transparent',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                          backgroundColor: active ? C.gold : 'transparent',
                          color: active ? C.ink : C.muted,
                        }}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label style={labelStyle}>Content for [{cmsPage.toUpperCase()}]</label>
                  <textarea
                    rows={8}
                    value={cmsContent}
                    onChange={(e) => setCmsContent(e.target.value)}
                    style={{ ...inputStyle, lineHeight: 1.6 }}
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    void handleAction(
                      cmsPage,
                      { content: cmsContent },
                      `${cmsPage} content updated successfully!`
                    )
                  }
                  style={goldBtnStyle}
                >
                  {dict.saveCmsBtn}
                </button>
              </div>
            )}

            {/* 9. FINANCE & LEDGER */}
            {activeTab === 'finance' && (
              <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 22 }}>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <h3
                    style={{
                      margin: 0,
                      fontFamily: FONT_SERIF,
                      fontSize: 20,
                      fontWeight: 700,
                      color: C.ink,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <DollarSign size={20} color={C.goldDeep} /> {dict.financialLedgerHeader}
                  </h3>
                  <span
                    style={{
                      fontSize: 11,
                      backgroundColor: C.goldSoft,
                      color: C.goldDeep,
                      border: `1px solid ${C.gold}`,
                      padding: '5px 12px',
                      borderRadius: 10,
                      fontFamily: 'monospace',
                      fontWeight: 700,
                    }}
                  >
                    Live Secure Ledger
                  </span>
                </div>

                <div className="fg-grid-2">
                  <div style={innerPanelStyle}>
                    <p style={labelStyle}>{dict.grossRevenue}</p>
                    <p
                      style={{
                        margin: '8px 0 0',
                        fontFamily: FONT_SERIF,
                        fontSize: 32,
                        fontWeight: 700,
                        color: C.goldDeep,
                      }}
                    >
                      {Number(stats.totalRevenueEtb || 0).toLocaleString()}{' '}
                      <span style={{ fontSize: 13, color: C.muted }}>ETB</span>
                    </p>
                  </div>
                  <div style={innerPanelStyle}>
                    <p style={labelStyle}>{dict.confirmedTickets}</p>
                    <p
                      style={{
                        margin: '8px 0 0',
                        fontFamily: FONT_SERIF,
                        fontSize: 32,
                        fontWeight: 700,
                        color: C.ink,
                      }}
                    >
                      {stats.confirmedBookings}{' '}
                      <span style={{ fontSize: 13, color: C.muted }}>Seats</span>
                    </p>
                    <div
                      style={{
                        marginTop: 12,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 12,
                        color: C.goldDeep,
                        fontWeight: 700,
                      }}
                    >
                      <Users size={15} /> Active Passenger Manifests
                    </div>
                  </div>
                </div>

                <div style={{ ...innerPanelStyle, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <h4
                    style={{
                      margin: 0,
                      fontFamily: FONT_SERIF,
                      fontSize: 15,
                      fontWeight: 700,
                      color: C.ink,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <TrendingUp size={16} color={C.goldDeep} /> Revenue Flow
                  </h4>
                  <div
                    style={{
                      height: 176,
                      width: '100%',
                      display: 'flex',
                      alignItems: 'flex-end',
                      gap: 12,
                      padding: '24px 8px 0',
                      borderBottom: `1px solid ${C.hairline}`,
                      borderLeft: `1px solid ${C.hairline}`,
                      boxSizing: 'border-box',
                    }}
                  >
                    {[40, 65, 45, 80, 55, 95, 100].map((val, idx) => (
                      <div
                        key={idx}
                        style={{
                          flex: 1,
                          backgroundColor: C.card,
                          border: `1px solid ${C.hairline}`,
                          borderTopLeftRadius: 10,
                          borderTopRightRadius: 10,
                          overflow: 'hidden',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'flex-end',
                          height: '100%',
                        }}
                      >
                        <div
                          style={{
                            height: `${val}%`,
                            width: '100%',
                            background: `linear-gradient(to top, ${C.goldDark}, ${C.gold})`,
                          }}
                        />
                      </div>
                    ))}
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 10,
                      fontFamily: 'monospace',
                      color: C.muted,
                      padding: '0 8px',
                    }}
                  >
                    <span>Mon</span>
                    <span>Tue</span>
                    <span>Wed</span>
                    <span>Thu</span>
                    <span>Fri</span>
                    <span>Sat</span>
                    <span>Sun</span>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}