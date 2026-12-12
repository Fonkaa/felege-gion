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
  Lock,
  LogOut,
  KeyRound,
  Sun,
  Moon,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

// --- DESIGN TOKENS -----------------------------------------------------------
// Two colour flows share one set of CSS variables: Ivory (light) and Noir (dark).
// Every `C.xxx` below resolves to var(--fg-xxx), so all inline styles follow the theme.
const THEMES = {
  ivory: {
    cream: '#F6F0E4',
    beige: '#ECE3D0',
    card: '#FFFCF5',
    ink: '#1B1812',
    muted: '#5E5849',
    placeholder: '#8E8672',
    hairline: '#E2D8C3',
    gold: '#C9A227',
    goldDark: '#A9861B',
    goldDeep: '#7A5C0E',
    goldSoft: '#F3E8C4',
    onGold: '#1B1405',
    danger: '#B3261E',
    dangerSoft: '#FBE9E7',
    successSoft: '#E7F3EC',
    successDeep: '#1E5E3A',
    inputBg: '#FFFFFF',
    shadow: '0 12px 32px rgba(27, 24, 18, 0.08)',
    sideBg: '#15120D',
    sideText: '#F6F0E4',
    sideMuted: '#A59D89',
    sideLine: '#2A251A',
    sideActive: 'rgba(212, 175, 55, 0.14)',
  },
  noir: {
    cream: '#0C0B09',
    beige: '#1D1A13',
    card: '#15130F',
    ink: '#F3ECDD',
    muted: '#A59D89',
    placeholder: '#7B7465',
    hairline: '#2D2819',
    gold: '#D4AF37',
    goldDark: '#B8962E',
    goldDeep: '#E2C25A',
    goldSoft: '#2E2710',
    onGold: '#16120A',
    danger: '#FF8A80',
    dangerSoft: '#2B1512',
    successSoft: '#12261A',
    successDeep: '#6FD39A',
    inputBg: '#1D1A13',
    shadow: '0 14px 40px rgba(0, 0, 0, 0.6)',
    sideBg: '#000000',
    sideText: '#F3ECDD',
    sideMuted: '#8D8570',
    sideLine: '#1F1B11',
    sideActive: 'rgba(212, 175, 55, 0.16)',
  },
} as const;

type ThemeMode = keyof typeof THEMES;
const THEME_KEY = 'fg-admin-theme';

const C = Object.fromEntries(
  Object.keys(THEMES.ivory).map((k) => [k, `var(--fg-${k})`])
) as Record<keyof (typeof THEMES)['ivory'], string>;

const themeCss = (Object.keys(THEMES) as ThemeMode[])
  .map(
    (m) =>
      `.fg-root[data-theme='${m}']{color-scheme:${m === 'noir' ? 'dark' : 'light'};${Object.entries(
        THEMES[m]
      )
        .map(([k, v]) => `--fg-${k}:${v};`)
        .join('')}}`
  )
  .join('\n');

const FONT_SERIF = '"Fraunces", Georgia, "Times New Roman", serif';
const FONT_SANS = 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

const ADMIN_USER_KEY = '@felege_admin_user';
const ADMIN_TOKEN_KEY = '@felege_admin_token';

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
    account: 'Admin Account',
    logout: 'Log Out',
    loginTitle: 'Admin Sign In',
    loginSub: 'Sign in with your administrator email and password.',
    emailLabel: 'Admin Email',
    passwordLabel: 'Password',
    signInBtn: 'Sign In to Admin Suite',
    accountHeader: 'Update Login Email & Password',
    accountSub: 'Change the email or password used to access the Felege Gion admin portal.',
    newEmailLabel: 'New Login Email',
    currentPasswordLabel: 'Current Password',
    newPasswordLabel: 'New Password (Optional)',
    confirmNewPasswordLabel: 'Confirm New Password',
    saveCredentialsBtn: 'Save Email & Password',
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
    heroEyebrow: 'Executive overview',
    heroTitle: 'Command your fleet with refined clarity.',
    heroSub: 'Live trips, revenue and operations across the Felege Gion network, in one calm view.',
    themeIvory: 'Ivory',
    themeNoir: 'Noir',
    loginHeroTitle: 'Run every journey with quiet confidence.',
    loginHeroSub: 'The Felege Gion executive suite for trips, fleet, payments and passengers.',
    featLive: 'Live operations',
    featSecure: 'Secure access',
    navHome: 'Home',
    navTrips: 'Trips',
    navFleet: 'Fleet',
    navFinance: 'Finance',
    more: 'More',
    signedInAs: 'Signed in as',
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
    account: 'የአስተዳዳሪ መለያ',
    logout: 'ውጣ',
    loginTitle: 'የአስተዳዳሪ መግቢያ',
    loginSub: 'በአስተዳዳሪ ኢሜይል እና ሚስጥር ቁጥር ይግቡ።',
    emailLabel: 'የአስተዳዳሪ ኢሜይል',
    passwordLabel: 'ሚስጥር ቁጥር',
    signInBtn: 'ወደ አስተዳደር ማዕከል ግባ',
    accountHeader: 'የመግቢያ ኢሜይል እና ሚስጥር ቁጥር ያሻሽሉ',
    accountSub: 'የአስተዳደር ፖርታል መግቢያ ኢሜይል ወይም ሚስጥር ቁጥር ይቀይሩ።',
    newEmailLabel: 'አዲስ የመግቢያ ኢሜይል',
    currentPasswordLabel: 'የአሁኑ ሚስጥር ቁጥር',
    newPasswordLabel: 'አዲስ ሚስጥር ቁጥር (አማራጭ)',
    confirmNewPasswordLabel: 'አዲሱን ሚስጥር ቁጥር ያረጋግጡ',
    saveCredentialsBtn: 'ኢሜይል እና ሚስጥር ቁጥር መዝግብ',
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
    heroEyebrow: 'አጠቃላይ እይታ',
    heroTitle: 'አውቶቡሶችዎን በግልጽነት እና በቅንጦት ይምሩ።',
    heroSub: 'የፈለገ ጊዮን ጉዞዎች፣ ገቢ እና ክዋኔዎች በአንድ እይታ።',
    themeIvory: 'ነጭ',
    themeNoir: 'ጥቁር',
    loginHeroTitle: 'እያንዳንዱን ጉዞ በልበ ሙሉነት ይምሩ።',
    loginHeroSub: 'ለጉዞዎች፣ አውቶቡሶች፣ ክፍያዎች እና ተሳፋሪዎች የፈለገ ጊዮን የአስተዳደር ማዕከል።',
    featLive: 'ቀጥታ ክዋኔ',
    featSecure: 'ደህንነቱ የተጠበቀ መግቢያ',
    navHome: 'ዋና',
    navTrips: 'ጉዞዎች',
    navFleet: 'አውቶቡስ',
    navFinance: 'ገንዘብ',
    more: 'ተጨማሪ',
    signedInAs: 'የገቡት በ',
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
    'https://felege-gion.onrender.com',
    hostUrl,
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ].filter(Boolean) as string[];

  return Array.from(new Set(candidates.map((u) => u.replace(/\/+$/, ''))));
}
async function fetchJsonWithFallback(path: string, init?: RequestInit): Promise<any> {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const triedUrls: string[] = [];
  let lastError: any = new Error('Unable to reach backend server.');

  for (const baseUrl of getApiBaseUrls()) {
    const fullUrl = `${baseUrl}${cleanPath}`;
    triedUrls.push(fullUrl);
    try {
      const res = await fetch(fullUrl, init);
      const rawText = await res.text();
      let data: any = null;
      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch {
        data = null;
      }

      if (res.ok) {
        return data ?? {};
      }

      if (data && typeof data === 'object' && 'success' in data) {
        return {
          ...data,
          message: `${data.message || `HTTP ${res.status}`} [${fullUrl}]`,
        };
      }

      const snippet = rawText ? rawText.replace(/\s+/g, ' ').slice(0, 140) : 'Empty response';
      lastError = new Error(
        `HTTP ${res.status} (${res.statusText || 'Error'}) from ${fullUrl}: ${
          data?.message || snippet
        }`
      );
    } catch (err: any) {
      const detail = err?.message || String(err);
      lastError = new Error(`Network/Fetch error at ${fullUrl}: ${detail}`);
    }
  }

  throw new Error(`${lastError?.message || 'Unable to reach backend server.'} | Tried: ${triedUrls.join(' -> ')}`);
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
  backgroundColor: C.inputBg,
  border: `1px solid ${C.hairline}`,
  borderRadius: 14,
  padding: '14px 16px',
  fontSize: 14,
  color: C.ink,
  outline: 'none',
  boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 10.5,
  fontWeight: 700,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: C.muted,
  marginBottom: 8,
};

const cardStyle: React.CSSProperties = {
  backgroundColor: C.card,
  border: `1px solid ${C.hairline}`,
  borderRadius: 24,
  padding: 28,
  boxShadow: C.shadow,
};

const innerPanelStyle: React.CSSProperties = {
  backgroundColor: C.beige,
  border: `1px solid ${C.hairline}`,
  borderRadius: 16,
  padding: 18,
};

const goldBtnStyle: React.CSSProperties = {
  width: '100%',
  background: `linear-gradient(135deg, ${C.gold}, ${C.goldDark})`,
  color: C.onGold,
  fontWeight: 800,
  fontSize: 14,
  letterSpacing: '0.02em',
  padding: '16px 20px',
  borderRadius: 14,
  border: 'none',
  cursor: 'pointer',
  boxShadow: '0 10px 24px rgba(201, 162, 39, 0.28)',
};

// Brand mark: the Felege Gion coach with the livery ribbon and "river" lines (matches the app icon)
function BrandMark({ width = 120 }: { width?: number }) {
  // unique ids: gradients inside a display:none SVG would otherwise break every other instance
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const gold = `fgGold${uid}`;
  const red = `fgRed${uid}`;
  return (
    <svg
      viewBox="190 410 680 380"
      width={width}
      height={(width * 380) / 680}
      role="img"
      aria-label="Felege Gion"
      style={{ display: 'block' }}
    >
      <defs>
        <linearGradient id={gold} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F0D878" />
          <stop offset=".5" stopColor="#D4AF37" />
          <stop offset="1" stopColor="#A9861B" />
        </linearGradient>
        <linearGradient id={red} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#E0483A" />
          <stop offset="1" stopColor="#A81F1A" />
        </linearGradient>
      </defs>
      <path d="M206 706 C306 668 410 668 512 706 S718 744 818 706" fill="none" stroke={`url(#${gold})`} strokeWidth="16" strokeLinecap="round" />
      <path d="M262 748 C348 716 430 716 512 748 S676 780 762 748" fill="none" stroke={`url(#${red})`} strokeWidth="11" strokeLinecap="round" />
      <path d="M200 618 L200 478 Q200 428 250 428 L716 428 Q760 428 788 456 L842 512 Q854 526 854 544 L854 618 Q854 630 842 630 L212 630 Q200 630 200 618 Z" fill={`url(#${gold})`} />
      <path d="M238 458 H728 Q748 458 762 472 L806 520 H238 Z" fill="#14110B" />
      <g fill="#D4AF37">
        <rect x="322" y="458" width="10" height="62" />
        <rect x="408" y="458" width="10" height="62" />
        <rect x="494" y="458" width="10" height="62" />
        <rect x="580" y="458" width="10" height="62" />
        <rect x="666" y="458" width="10" height="62" />
      </g>
      <path d="M520 630 Q620 556 854 548 L854 582 Q730 592 660 630 Z" fill={`url(#${red})`} />
      <path d="M468 630 Q578 536 854 522 L854 536 Q618 556 520 630 Z" fill="#F6F0E4" opacity=".92" />
      <circle cx="338" cy="630" r="62" fill="#14110B" />
      <circle cx="726" cy="630" r="62" fill="#14110B" />
      <circle cx="338" cy="630" r="45" fill="#1F1B13" stroke={`url(#${gold})`} strokeWidth="9" />
      <circle cx="338" cy="630" r="14" fill="#D4AF37" />
      <circle cx="726" cy="630" r="45" fill="#1F1B13" stroke={`url(#${gold})`} strokeWidth="9" />
      <circle cx="726" cy="630" r="14" fill="#D4AF37" />
    </svg>
  );
}

export default function App() {
  const [lang, setLang] = useState<'en' | 'am'>('en');
  const dict = t[lang];

  // Colour flow (Ivory / Noir), remembered in this browser
  const [mode, setMode] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'noir' ? 'noir' : 'ivory';
    } catch {
      return 'ivory';
    }
  });
  const [showLoginPw, setShowLoginPw] = useState(false);
  const toggleTheme = () => {
    setMode((prev) => {
      const next: ThemeMode = prev === 'ivory' ? 'noir' : 'ivory';
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        /* storage unavailable */
      }
      return next;
    });
  };

  // Admin auth state
  const [authReady, setAuthReady] = useState(false);
  const [adminUser, setAdminUser] = useState<{ id?: string | number; email?: string; name?: string } | null>(
    null
  );
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Edit login email & password state
  const [editEmail, setEditEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [savingCredentials, setSavingCredentials] = useState(false);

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

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(ADMIN_USER_KEY);
      const savedToken = localStorage.getItem(ADMIN_TOKEN_KEY);
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        setAdminUser(parsed);
        setEditEmail(parsed?.email || '');
      }
      if (savedToken) {
        setAdminToken(savedToken);
      }
    } catch {
      // ignore storage errors
    } finally {
      setAuthReady(true);
    }
  }, []);

const handleAdminLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  setAuthError(null);
  const cleanEmail = loginEmail.trim();
  if (!cleanEmail || !loginPassword) {
    setAuthError('Please enter both email and password.');
    return;
  }

  setAuthLoading(true);
  try {
    const res = await fetchJsonWithFallback('/api/v1/admin/auth/admin-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email: cleanEmail, password: loginPassword }),
    });

    if (res?.success) {
      const nextUser = {
        ...(res.user || {}),
        email: res.user?.email || cleanEmail,
      };
      setAdminUser(nextUser);
      setEditEmail(nextUser.email || '');
      if (res.token) {
        setAdminToken(res.token);
        localStorage.setItem(ADMIN_TOKEN_KEY, res.token);
      }
      localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(nextUser));
      setLoginPassword('');
      setActiveTab('dashboard');
    } else {
      setAuthError(res?.message || 'Invalid email or password.');
    }
  } catch (err: any) {
    setAuthError(err?.message || 'Unable to reach server.');
  } finally {
    setAuthLoading(false);
  }
};
  const handleAdminLogout = useCallback(() => {
    setAdminUser(null);
    setAdminToken(null);
    setLoginPassword('');
    setAuthError(null);
    setStatusMsg(null);
    setMobileMenuOpen(false);
    localStorage.removeItem(ADMIN_USER_KEY);
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  }, []);

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    const nextEmail = editEmail.trim();
    if (!nextEmail) {
      setStatusMsg({ type: 'error', text: 'Email address is required.' });
      return;
    }
    if (!currentPassword) {
      setStatusMsg({ type: 'error', text: 'Current password is required.' });
      return;
    }
    if (newPassword && newPassword !== confirmNewPassword) {
      setStatusMsg({ type: 'error', text: 'New password and confirmation do not match.' });
      return;
    }

    setSavingCredentials(true);
    try {
      const res = await fetchJsonWithFallback('/api/v1/admin/auth/update-credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
        },
        body: JSON.stringify({
          currentEmail: adminUser?.email || nextEmail,
          email: nextEmail,
          currentPassword,
          newPassword: newPassword || undefined,
        }),
      });

      if (res?.success) {
        const updatedUser = {
          ...(adminUser || {}),
          ...(res.user || {}),
          email: res.user?.email || nextEmail,
        };
        setAdminUser(updatedUser);
        setEditEmail(updatedUser.email || '');
        localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(updatedUser));
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
        setStatusMsg({
          type: 'success',
          text: 'Admin login email and/or password updated successfully.',
        });
      } else {
        setStatusMsg({ type: 'error', text: res?.message || 'Could not update credentials.' });
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err?.message || 'Request failed.' });
    } finally {
      setSavingCredentials(false);
    }
  };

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
    if (!adminUser) return;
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
  }, [adminUser]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  useEffect(() => {
    syncPaymentFormFromList(paymentSettingsList, payProvider);
  }, [paymentSettingsList, payProvider, syncPaymentFormFromList]);

  useEffect(() => {
    if (adminUser && activeTab === 'cms') {
      fetchJsonWithFallback(`/api/v1/admin/${cmsPage}`)
        .then((data) => {
          setCmsContent(data?.content || data?.message || '');
        })
        .catch(() => setCmsContent(''));
    }
  }, [adminUser, activeTab, cmsPage]);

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
        headers: {
          'Content-Type': 'application/json',
          ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
        },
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
    { id: 'account', label: dict.account, icon: KeyRound },
  ];

  const renderLangToggle = (compact = false, onDark = false) => {
    const btn = (code: 'en' | 'am'): React.CSSProperties => ({
      padding: compact ? '5px 10px' : '5px 12px',
      borderRadius: 999,
      fontSize: compact ? 11 : 12,
      fontWeight: 800,
      letterSpacing: '0.04em',
      border: 'none',
      cursor: 'pointer',
      backgroundColor: lang === code ? C.gold : 'transparent',
      color: lang === code ? C.onGold : onDark ? C.sideMuted : C.muted,
    });
    return (
      <div
        style={{
          display: 'flex',
          backgroundColor: onDark ? 'rgba(255,255,255,0.07)' : C.beige,
          padding: 3,
          borderRadius: 999,
          border: `1px solid ${onDark ? C.sideLine : C.hairline}`,
        }}
      >
        <button type="button" onClick={() => setLang('en')} style={btn('en')} aria-pressed={lang === 'en'}>
          EN
        </button>
        <button type="button" onClick={() => setLang('am')} style={btn('am')} aria-pressed={lang === 'am'}>
          አማ
        </button>
      </div>
    );
  };

  const renderThemeToggle = (onDark = false, compact = false) => (
    <button
      type="button"
      onClick={toggleTheme}
      title={mode === 'noir' ? dict.themeIvory : dict.themeNoir}
      aria-label="Toggle colour theme"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        padding: compact ? 0 : '8px 14px',
        width: compact ? 40 : undefined,
        height: compact ? 40 : undefined,
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 800,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        cursor: 'pointer',
        flexShrink: 0,
        backgroundColor: onDark ? 'rgba(255,255,255,0.07)' : C.beige,
        color: onDark ? C.sideText : C.ink,
        border: `1px solid ${onDark ? C.sideLine : C.hairline}`,
      }}
    >
      {mode === 'noir' ? (
        <Sun size={15} color={onDark ? '#E2C25A' : C.goldDeep} strokeWidth={1.8} />
      ) : (
        <Moon size={15} color={onDark ? '#E2C25A' : C.goldDeep} strokeWidth={1.8} />
      )}
      {!compact && (mode === 'noir' ? dict.themeNoir : dict.themeIvory)}
    </button>
  );

  const statHead = (Icon: any, label: string) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
      <p style={{ ...labelStyle, margin: 0 }}>{label}</p>
      <span
        style={{
          width: 38,
          height: 38,
          borderRadius: 13,
          backgroundColor: C.goldSoft,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon size={18} color={C.goldDeep} strokeWidth={1.75} />
      </span>
    </div>
  );

  // Shared dark navigation panel (desktop sidebar + mobile drawer)
  const renderNavPanel = (isDrawer: boolean) => (
    <>
      <div style={{ overflowY: 'auto', flex: 1, minHeight: 0 }}>
        <div
          style={{
            padding: '26px 22px 22px',
            borderBottom: `1px solid ${C.sideLine}`,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 17,
              background: 'radial-gradient(circle at 30% 20%, #2E2511, #0E0C08)',
              border: `1px solid ${C.gold}`,
              boxShadow: '0 10px 24px rgba(201, 162, 39, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <BrandMark width={36} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1
              style={{
                margin: 0,
                fontFamily: FONT_SERIF,
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: '0.06em',
                color: C.sideText,
              }}
            >
              {dict.brand}
            </h1>
            <p
              style={{
                margin: '4px 0 0',
                fontSize: 10,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: C.sideMuted,
              }}
            >
              {dict.subtitle}
            </p>
          </div>
          {isDrawer && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                backgroundColor: 'rgba(255,255,255,0.07)',
                border: `1px solid ${C.sideLine}`,
                color: C.sideText,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={18} />
            </button>
          )}
        </div>

        <div
          style={{
            padding: '14px 22px',
            borderBottom: `1px solid ${C.sideLine}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <span
            style={{
              fontSize: 12,
              color: C.sideMuted,
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Languages size={14} color="#E2C25A" /> ቋንቋ / Lang
          </span>
          {renderLangToggle(false, true)}
        </div>

        <nav style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {navItems.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                type="button"
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (isDrawer) setMobileMenuOpen(false);
                }}
                style={{
                  position: 'relative',
                  width: '100%',
                  padding: '11px 16px',
                  borderRadius: 14,
                  fontSize: 13,
                  fontWeight: isActive ? 700 : 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  cursor: 'pointer',
                  textAlign: 'left',
                  backgroundColor: isActive ? C.sideActive : 'transparent',
                  color: isActive ? '#E9CB63' : C.sideMuted,
                  border: '1px solid transparent',
                }}
              >
                {isActive && (
                  <span
                    aria-hidden
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: 10,
                      bottom: 10,
                      width: 3,
                      borderRadius: 3,
                      backgroundColor: C.gold,
                    }}
                  />
                )}
                <Icon size={16} color={isActive ? '#E9CB63' : C.sideMuted} strokeWidth={1.75} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div
        style={{
          padding: '16px 22px',
          paddingBottom: 'max(16px, env(safe-area-inset-bottom))',
          borderTop: `1px solid ${C.sideLine}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          fontSize: 12,
          color: C.sideMuted,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: 999,
                backgroundColor: '#4FBF85',
                boxShadow: '0 0 0 4px rgba(79, 191, 133, 0.18)',
                display: 'inline-block',
              }}
            />
            {dict.neonSync}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {renderThemeToggle(true, true)}
            <button
              type="button"
              onClick={() => void fetchData()}
              title={dict.refreshTitle}
              aria-label={dict.refreshTitle}
              style={{
                width: 40,
                height: 40,
                borderRadius: 999,
                backgroundColor: 'rgba(255,255,255,0.07)',
                border: `1px solid ${C.sideLine}`,
                color: C.sideText,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        {adminUser?.email && (
          <div
            style={{
              padding: '10px 12px',
              borderRadius: 12,
              backgroundColor: 'rgba(255,255,255,0.05)',
              border: `1px solid ${C.sideLine}`,
              minWidth: 0,
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: 9.5,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: C.sideMuted,
              }}
            >
              {dict.signedInAs}
            </p>
            <p
              style={{
                margin: '3px 0 0',
                fontSize: 12,
                fontWeight: 600,
                color: C.sideText,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {adminUser.email}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={handleAdminLogout}
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: 12,
            backgroundColor: 'rgba(255,138,128,0.10)',
            border: '1px solid rgba(255,138,128,0.35)',
            color: '#FF8A80',
            fontWeight: 700,
            fontSize: 12,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <LogOut size={14} /> {dict.logout}
        </button>
      </div>
    </>
  );

  const styleTag = (
    <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Inter:wght@400;500;600;700;800&display=swap');
        ${themeCss}

        .fg-root { -webkit-font-smoothing: antialiased; -webkit-tap-highlight-color: transparent; }
        .fg-root ::selection { background: var(--fg-gold); color: var(--fg-onGold); }
        .fg-root ::placeholder { color: var(--fg-placeholder); }
        .fg-root input, .fg-root select, .fg-root textarea, .fg-root button { font-family: inherit; }
        .fg-root input:focus, .fg-root select:focus, .fg-root textarea:focus {
          border-color: var(--fg-gold) !important;
          box-shadow: 0 0 0 3px var(--fg-goldSoft);
        }
        .fg-root button { transition: filter .15s ease, transform .15s ease, background-color .15s ease; }
        .fg-root button:hover:not(:disabled) { filter: brightness(1.06); }
        .fg-root button:active:not(:disabled) { transform: translateY(1px) scale(.99); }
        .fg-root button:disabled { opacity: .65; cursor: progress; }
        .fg-root button:focus-visible { outline: 2px solid var(--fg-gold); outline-offset: 2px; }
        .fg-root *::-webkit-scrollbar { width: 10px; height: 10px; }
        .fg-root *::-webkit-scrollbar-thumb { background: var(--fg-hairline); border-radius: 10px; }

        .fg-fade { animation: fgFade .45s ease both; }
        @keyframes fgFade { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        @keyframes fgSlide { from { transform: translateX(-100%); } to { transform: none; } }
        @keyframes fgFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @media (prefers-reduced-motion: reduce) {
          .fg-fade, .fg-drawer, .fg-drawer-backdrop { animation: none !important; }
          .fg-root button { transition: none; }
        }

        /* ---------- app shell ---------- */
        .fg-shell { display: flex; flex: 1; min-height: 100vh; }
        .fg-sidebar {
          display: none;
          width: 292px;
          background-color: ${C.sideBg};
          border-right: 1px solid ${C.sideLine};
          flex-direction: column;
          position: sticky;
          top: 0;
          height: 100vh;
          flex-shrink: 0;
        }
        .fg-mobile-bar {
          background-color: ${C.card};
          border-bottom: 1px solid ${C.hairline};
          position: sticky;
          top: 0;
          z-index: 40;
        }
        .fg-desktop-header { display: none; }
        .fg-main { flex: 1; max-width: 1320px; width: 100%; margin: 0 auto; padding: 18px 16px 120px; box-sizing: border-box; }
        .fg-grid-4 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
        .fg-grid-2 { display: grid; grid-template-columns: repeat(1, minmax(0, 1fr)); gap: 18px; }
        .fg-hero-mark { position: absolute; right: 28px; bottom: 18px; opacity: .22; display: none; }

        /* ---------- mobile drawer + bottom nav ---------- */
        .fg-drawer-wrap { position: fixed; inset: 0; z-index: 80; display: flex; }
        .fg-drawer-backdrop { position: absolute; inset: 0; background: rgba(0,0,0,.6); backdrop-filter: blur(3px); animation: fgFadeIn .2s ease both; }
        .fg-drawer {
          position: relative; width: min(88vw, 340px); height: 100%;
          background: ${C.sideBg}; border-right: 1px solid ${C.sideLine};
          display: flex; flex-direction: column; animation: fgSlide .28s cubic-bezier(.2,.8,.2,1) both;
          box-shadow: 24px 0 60px rgba(0,0,0,.45);
        }
        .fg-bottom-nav {
          position: fixed; left: 12px; right: 12px; bottom: calc(12px + env(safe-area-inset-bottom)); z-index: 50;
          display: flex; justify-content: space-around; gap: 4px; padding: 8px;
          background: ${C.sideBg}; border: 1px solid ${C.sideLine}; border-radius: 22px;
          box-shadow: 0 18px 40px rgba(0,0,0,.35);
        }
        .fg-bottom-nav button {
          flex: 1; min-width: 0; min-height: 52px; border: none; background: transparent; cursor: pointer;
          border-radius: 16px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
          color: ${C.sideMuted}; font-size: 10px; font-weight: 700; letter-spacing: .04em;
        }
        .fg-bottom-nav button[aria-current='page'] { background: ${C.sideActive}; color: #E9CB63; }

        /* ---------- login ---------- */
        .fg-login { min-height: 100vh; display: grid; grid-template-columns: 1fr; }
        .fg-login-brand { display: none; }
        .fg-login-mobile-hero {
          position: relative; overflow: hidden; padding: 34px 24px 56px;
          background: linear-gradient(135deg, #0E0C08 0%, #1E190C 55%, #3A2E10 100%);
        }
        .fg-login-panel { display: flex; align-items: center; justify-content: center; padding: 0 20px 40px; }
        .fg-login-tools { display: none; justify-content: flex-end; gap: 8px; margin-bottom: 6px; }
        .fg-login-card { width: 100%; max-width: 440px; margin-top: -32px; position: relative; z-index: 2; }

        @media (max-width: 639px) {
          .fg-main [style*="padding: 28px"] { padding: 20px !important; }
          .fg-main [style*="border-radius: 24px"] { border-radius: 20px !important; }
          .fg-grid-4 > div { padding: 16px !important; }
          .fg-grid-4 > div:nth-child(n+3) { grid-column: span 2; }
          .fg-hero { padding: 28px 22px !important; border-radius: 24px !important; }
          .fg-root input, .fg-root select, .fg-root textarea { font-size: 16px !important; }
        }
        @media (min-width: 640px) {
          .fg-main { padding: 24px 24px 120px; }
          .fg-grid-4 { gap: 16px; }
          .fg-hero-mark { display: block; }
        }
        @media (min-width: 768px) {
          .fg-sidebar { display: flex; }
          .fg-mobile-bar, .fg-bottom-nav, .fg-drawer-wrap { display: none !important; }
          .fg-desktop-header {
            display: flex;
            background-color: ${C.cream};
            border-bottom: 1px solid ${C.hairline};
            padding: 22px 40px;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            position: sticky;
            top: 0;
            z-index: 30;
          }
          .fg-main { padding: 36px 40px 56px; }
        }
        @media (min-width: 960px) {
          .fg-login { grid-template-columns: 1.1fr 1fr; }
          .fg-login-brand {
            display: flex; flex-direction: column; justify-content: space-between; position: relative; overflow: hidden;
            padding: 56px 56px 48px;
            background: radial-gradient(120% 90% at 20% 10%, #3A2E10 0%, #17130B 45%, #0A0906 100%);
          }
          .fg-login-mobile-hero { display: none; }
          .fg-login-panel { padding: 40px; }
          .fg-login-card { margin-top: 0; }
          .fg-login-tools { display: flex; }
        }
        @media (min-width: 1024px) {
          .fg-grid-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 22px; }
          .fg-grid-4 > div:nth-child(n+3) { grid-column: auto; }
          .fg-grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px; }
        }
      `}</style>
  );

  if (!authReady) {
    return (
      <div
        className="fg-root"
        data-theme={mode}
        style={{
          minHeight: '100vh',
          backgroundColor: C.cream,
          color: C.muted,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT_SANS,
          fontSize: 13,
          fontWeight: 600,
        }}
      >
        {styleTag}
        <BrandMark width={120} />
        <span style={{ letterSpacing: '0.18em', textTransform: 'uppercase', fontSize: 11 }}>Loading…</span>
      </div>
    );
  }

  if (!adminUser) {
    return (
      <div
        className="fg-root"
        data-theme={mode}
        style={{
          minHeight: '100vh',
          backgroundColor: C.cream,
          color: C.ink,
          fontFamily: FONT_SANS,
        }}
      >
        {styleTag}
        <div className="fg-login">
          {/* Brand panel (desktop) */}
          <section className="fg-login-brand" aria-hidden="false">
            <div
              aria-hidden
              style={{
                position: 'absolute',
                right: -140,
                top: -140,
                width: 560,
                height: 560,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(212,175,55,0.30), rgba(212,175,55,0) 65%)',
              }}
            />
            <div
              aria-hidden
              style={{
                position: 'absolute',
                left: -120,
                bottom: -180,
                width: 520,
                height: 520,
                borderRadius: '50%',
                border: '1px solid rgba(212,175,55,0.22)',
              }}
            />
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 18,
                  background: 'radial-gradient(circle at 30% 20%, #2E2511, #0E0C08)',
                  border: '1px solid #D4AF37',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <BrandMark width={38} />
              </div>
              <div>
                <p style={{ margin: 0, fontFamily: FONT_SERIF, fontSize: 20, fontWeight: 700, letterSpacing: '0.08em', color: '#F6F0E4' }}>
                  {dict.brand}
                </p>
                <p style={{ margin: '4px 0 0', fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#A59D89' }}>
                  {dict.subtitle}
                </p>
              </div>
            </div>

            <div style={{ position: 'relative' }}>
              <div style={{ marginBottom: 28, opacity: 0.95 }}>
                <BrandMark width={340} />
              </div>
              <p style={{ margin: '0 0 14px', fontSize: 11, fontWeight: 700, letterSpacing: '0.24em', textTransform: 'uppercase', color: '#E2C25A' }}>
                {dict.heroEyebrow}
              </p>
              <h2 style={{ margin: 0, maxWidth: 520, fontFamily: FONT_SERIF, fontSize: 'clamp(32px, 3.4vw, 48px)', lineHeight: 1.12, fontWeight: 700, color: '#F6F0E4' }}>
                {dict.loginHeroTitle}
              </h2>
              <p style={{ margin: '18px 0 0', maxWidth: 460, fontSize: 15, lineHeight: 1.7, color: 'rgba(246,240,228,0.68)' }}>
                {dict.loginHeroSub}
              </p>
            </div>

            <div style={{ position: 'relative', display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {[dict.featLive, dict.featSecure, 'English · አማርኛ'].map((f) => (
                <span
                  key={f}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '9px 14px',
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#F6F0E4',
                    border: '1px solid rgba(212,175,55,0.35)',
                    backgroundColor: 'rgba(212,175,55,0.08)',
                  }}
                >
                  <Sparkles size={13} color="#E2C25A" /> {f}
                </span>
              ))}
            </div>
          </section>

          {/* Mobile hero */}
          <section className="fg-login-mobile-hero">
            <div
              aria-hidden
              style={{
                position: 'absolute',
                right: -80,
                top: -90,
                width: 320,
                height: 320,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(212,175,55,0.40), rgba(212,175,55,0) 65%)',
              }}
            />
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 15,
                    background: 'radial-gradient(circle at 30% 20%, #2E2511, #0E0C08)',
                    border: '1px solid #D4AF37',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <BrandMark width={32} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ margin: 0, fontFamily: FONT_SERIF, fontSize: 17, fontWeight: 700, letterSpacing: '0.06em', color: '#F6F0E4' }}>
                    {dict.brand}
                  </p>
                  <p style={{ margin: '3px 0 0', fontSize: 9.5, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#A59D89' }}>
                    {dict.subtitle}
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {renderThemeToggle(true, true)}
                {renderLangToggle(true, true)}
              </div>
            </div>
            <h2 style={{ position: 'relative', margin: '28px 0 0', fontFamily: FONT_SERIF, fontSize: 28, lineHeight: 1.15, fontWeight: 700, color: '#F6F0E4', maxWidth: 360 }}>
              {dict.loginHeroTitle}
            </h2>
          </section>

          {/* Form panel */}
          <section className="fg-login-panel">
            <div className="fg-login-card">
              <div
                style={{
                  ...cardStyle,
                  padding: 32,
                  borderRadius: 28,
                }}
              >
                <div
                  className="fg-login-tools"
                >
                  {renderThemeToggle(false, true)}
                  {renderLangToggle(true)}
                </div>

                <p style={{ margin: '0 0 10px', fontSize: 11, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: C.goldDeep, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Lock size={13} color={C.goldDeep} /> {dict.loginTitle}
                </p>
                <h2 style={{ margin: '0 0 8px', fontFamily: FONT_SERIF, fontSize: 30, lineHeight: 1.15, fontWeight: 700, color: C.ink }}>
                  {dict.signInBtn}
                </h2>
                <p style={{ margin: '0 0 26px', fontSize: 13, lineHeight: 1.6, color: C.muted }}>{dict.loginSub}</p>

                {authError && (
                  <div
                    role="alert"
                    style={{
                      padding: '12px 14px',
                      borderRadius: 14,
                      border: `1px solid ${C.danger}`,
                      backgroundColor: C.dangerSoft,
                      color: C.danger,
                      fontSize: 12.5,
                      fontWeight: 700,
                      marginBottom: 18,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <AlertTriangle size={16} /> {authError}
                  </div>
                )}

                <form onSubmit={handleAdminLogin} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  <div>
                    <label style={labelStyle} htmlFor="fg-email">
                      {dict.emailLabel}
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Mail size={17} color={C.goldDeep} strokeWidth={1.75} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                      <input
                        id="fg-email"
                        type="email"
                        required
                        autoComplete="username"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="admin@felegegion.com"
                        style={{ ...inputStyle, paddingLeft: 46, minHeight: 54 }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={labelStyle} htmlFor="fg-password">
                      {dict.passwordLabel}
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Lock size={17} color={C.goldDeep} strokeWidth={1.75} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                      <input
                        id="fg-password"
                        type={showLoginPw ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        style={{ ...inputStyle, paddingLeft: 46, paddingRight: 50, minHeight: 54 }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPw((v) => !v)}
                        aria-label={showLoginPw ? 'Hide password' : 'Show password'}
                        style={{
                          position: 'absolute',
                          right: 8,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          width: 38,
                          height: 38,
                          borderRadius: 10,
                          border: 'none',
                          background: 'transparent',
                          color: C.muted,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {showLoginPw ? <EyeOff size={18} strokeWidth={1.75} /> : <Eye size={18} strokeWidth={1.75} />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    style={{
                      ...goldBtnStyle,
                      marginTop: 6,
                      minHeight: 56,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 10,
                    }}
                  >
                    {authLoading ? (
                      '...'
                    ) : (
                      <>
                        {dict.signInBtn} <ArrowRight size={18} strokeWidth={2.2} />
                      </>
                    )}
                  </button>
                </form>
              </div>
              <p style={{ margin: '18px 0 0', textAlign: 'center', fontSize: 11, letterSpacing: '0.08em', color: C.muted }}>
                © 2026 Felege Gion · {dict.version}
              </p>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fg-root"
      data-theme={mode}
      style={{
        minHeight: '100vh',
        backgroundColor: C.cream,
        color: C.ink,
        display: 'flex',
        flexDirection: 'column',
        fontFamily: FONT_SANS,
      }}
    >
      {styleTag}

      <div className="fg-shell">
        {/* Desktop Sidebar (always dark for a premium feel) */}
        <aside className="fg-sidebar">{renderNavPanel(false)}</aside>

        {/* Main Column */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          {/* Mobile Top Header */}
          <div className="fg-mobile-bar">
            <div style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  backgroundColor: C.beige,
                  border: `1px solid ${C.hairline}`,
                  color: C.ink,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Menu size={20} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 13,
                    background: 'radial-gradient(circle at 30% 20%, #2E2511, #0E0C08)',
                    border: `1px solid ${C.gold}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <BrandMark width={28} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <h1
                    style={{
                      margin: 0,
                      fontFamily: FONT_SERIF,
                      fontSize: 15,
                      fontWeight: 700,
                      letterSpacing: '0.05em',
                      color: C.ink,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {dict.brand}
                  </h1>
                  <p
                    style={{
                      margin: '2px 0 0',
                      fontSize: 9.5,
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      color: C.goldDeep,
                      fontWeight: 700,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {navItems.find((n) => n.id === activeTab)?.label || dict.dashboard}
                  </p>
                </div>
              </div>

              {renderThemeToggle(false, true)}
              {renderLangToggle(true)}
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="fg-drawer-wrap" role="dialog" aria-modal="true" aria-label="Menu">
              <div className="fg-drawer-backdrop" onClick={() => setMobileMenuOpen(false)} />
              <div className="fg-drawer">{renderNavPanel(true)}</div>
            </div>
          )}

          <nav className="fg-bottom-nav" aria-label="Quick navigation">
            {[
              { id: 'dashboard', label: dict.navHome, icon: LayoutDashboard },
              { id: 'operations', label: dict.navTrips, icon: Calendar },
              { id: 'fleet', label: dict.navFleet, icon: Bus },
              { id: 'finance', label: dict.navFinance, icon: DollarSign },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  style={{ gap: 4 }}
                >
                  <Icon size={19} strokeWidth={isActive ? 2.1 : 1.7} />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button type="button" onClick={() => setMobileMenuOpen(true)} style={{ gap: 4 }}>
              <Menu size={19} strokeWidth={1.7} />
              <span>{dict.more}</span>
            </button>
          </nav>

          {/* Desktop Header */}
          <header className="fg-desktop-header">
            <div>
              <p
                style={{
                  margin: '0 0 6px',
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: C.goldDeep,
                }}
              >
                {dict.brand} · {dict.subtitle}
              </p>
              <h2
                style={{
                  margin: 0,
                  fontFamily: FONT_SERIF,
                  fontSize: 28,
                  lineHeight: 1.15,
                  fontWeight: 700,
                  color: C.ink,
                }}
              >
                {navItems.find((n) => n.id === activeTab)?.label || dict.dashboard}
              </h2>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {adminUser?.email && (
                <span
                  style={{
                    fontSize: 12,
                    color: C.muted,
                    fontWeight: 600,
                    maxWidth: 220,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {adminUser.email}
                </span>
              )}
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  color: C.goldDeep,
                  backgroundColor: C.goldSoft,
                  border: `1px solid ${C.gold}`,
                  padding: '7px 14px',
                  borderRadius: 999,
                }}
              >
                {dict.version}
              </span>
              {renderLangToggle(false)}
              {renderThemeToggle()}
            </div>
          </header>

          <main className="fg-main fg-fade" key={activeTab}>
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
              <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
                <div
                  className="fg-hero"
                  style={{
                    position: 'relative',
                    overflow: 'hidden',
                    borderRadius: 28,
                    padding: '40px 36px',
                    background: 'linear-gradient(120deg, #0E0C08 0%, #1E190C 55%, #3A2E10 100%)',
                    border: `1px solid ${C.hairline}`,
                    boxShadow: C.shadow,
                  }}
                >
                  <div
                    aria-hidden
                    style={{
                      position: 'absolute',
                      right: -70,
                      top: -90,
                      width: 360,
                      height: 360,
                      borderRadius: '50%',
                      background:
                        'radial-gradient(circle, rgba(212,175,55,0.40), rgba(212,175,55,0) 65%)',
                    }}
                  />
                  <div className="fg-hero-mark" aria-hidden>
                    <BrandMark width={260} />
                  </div>
                  <p
                    style={{
                      position: 'relative',
                      margin: '0 0 12px',
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: '0.22em',
                      textTransform: 'uppercase',
                      color: '#E2C25A',
                    }}
                  >
                    {dict.heroEyebrow}
                  </p>
                  <h2
                    style={{
                      position: 'relative',
                      margin: 0,
                      maxWidth: 560,
                      fontFamily: FONT_SERIF,
                      fontSize: 'clamp(26px, 4vw, 40px)',
                      lineHeight: 1.15,
                      fontWeight: 700,
                      color: '#F6F0E4',
                    }}
                  >
                    {dict.heroTitle}
                  </h2>
                  <p
                    style={{
                      position: 'relative',
                      margin: '14px 0 22px',
                      maxWidth: 500,
                      fontSize: 14,
                      lineHeight: 1.65,
                      color: 'rgba(246,240,228,0.72)',
                    }}
                  >
                    {dict.heroSub}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('operations')}
                    style={{
                      position: 'relative',
                      background: 'linear-gradient(135deg, #D4AF37, #B8962E)',
                      color: '#16120A',
                      fontWeight: 800,
                      fontSize: 13,
                      padding: '14px 22px',
                      borderRadius: 14,
                      border: 'none',
                      cursor: 'pointer',
                      boxShadow: '0 10px 24px rgba(201,162,39,0.35)',
                    }}
                  >
                    {dict.scheduleTripBtn}
                  </button>
                </div>

                <div className="fg-grid-4">
                  <div style={cardStyle}>
                    {statHead(Calendar, dict.totalTrips)}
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
                    {statHead(Bus, dict.activeFleet)}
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
                    {statHead(Users, dict.bookings)}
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
                    {statHead(Wallet, dict.totalRevenue)}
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
                        color: C.onGold,
                        fontWeight: 800,
                        padding: '11px 18px',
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
                          color: active ? C.onGold : C.muted,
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

            {/* 10. ADMIN ACCOUNT (EDIT EMAIL & PASSWORD) */}
            {activeTab === 'account' && (
              <div style={{ ...cardStyle, maxWidth: 640, margin: '0 auto' }}>
                <h3
                  style={{
                    margin: '0 0 6px',
                    fontFamily: FONT_SERIF,
                    fontSize: 20,
                    fontWeight: 700,
                    color: C.ink,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <KeyRound size={20} color={C.goldDeep} /> {dict.accountHeader}
                </h3>
                <p style={{ margin: '0 0 20px', fontSize: 12, color: C.muted }}>
                  {dict.accountSub}
                </p>

                <form
                  onSubmit={handleUpdateCredentials}
                  style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
                >
                  <div>
                    <label style={labelStyle}>{dict.newEmailLabel}</label>
                    <input
                      type="email"
                      required
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>{dict.currentPasswordLabel}</label>
                    <input
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>{dict.newPasswordLabel}</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>{dict.confirmNewPasswordLabel}</label>
                    <input
                      type="password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      style={inputStyle}
                    />
                  </div>

                  <button type="submit" disabled={savingCredentials} style={goldBtnStyle}>
                    {savingCredentials ? '...' : dict.saveCredentialsBtn}
                  </button>
                </form>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}