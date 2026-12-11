import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ticket, Globe, Search, X, Home, User } from 'lucide-react-native';
import { mobileClient } from '../api/mobileClient';

function getApiBaseUrls(): string[] {
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  const clientBase = (mobileClient as any)?.defaults?.baseURL?.trim();
  const candidates = [
    envUrl,
    clientBase,
    'http://127.0.0.1:3000',
    'http://localhost:3000',
    'http://10.0.2.2:3000',
  ].filter(Boolean) as string[];

  return Array.from(new Set(candidates.map((u) => u.replace(/\/+$/, ''))));
}

function resolveUserPhone(navigation: any, route: any): string {
  const fromRoute =
    route?.params?.user?.phone ||
    route?.params?.phone ||
    route?.params?.userPhone;

  if (fromRoute) return String(fromRoute).trim();

  const fromGlobal =
    (globalThis as any).__ACTIVE_USER__?.phone ||
    (globalThis as any).__CURRENT_USER__?.phone ||
    (globalThis as any).__USER_PHONE__;

  if (fromGlobal) return String(fromGlobal).trim();

  const navRoutes = navigation?.getState?.()?.routes || [];
  for (const r of navRoutes) {
    const p = r?.params?.user?.phone || r?.params?.phone;
    if (p) return String(p).trim();
  }

  return '';
}

// --- MY TICKETS SCREEN (Per-User History, Manifest & Search) ---
export function MyTicketsScreen({ navigation, route }: any) {
  const [lang, setLang] = useState<'en' | 'am'>('en');
  const [searchQuery, setSearchQuery] = useState('');
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusNote, setStatusNote] = useState<string>('');

  const currentUserPhone = resolveUserPhone(navigation, route);

  const dictTickets = {
    en: {
      myTicketsTitle: '🎫 My Booked Tickets',
      verifiedPayment: '💎 CHAPA SECURE VERIFIED PAYMENT',
      searchPlaceholder: 'Search by route, destination or targa...',
      viewMap: '🗺️ View Route on Google Maps',
      noTickets: 'No tickets found in your account history.',
      noPhone: 'No logged-in phone number found. Please sign in again.',
      seat: 'Seat Number',
      passenger: 'Passenger',
      busPlate: 'Bus Targa',
      departureTime: 'Departure Time',
      fare: 'Settled Fare',
    },
    am: {
      myTicketsTitle: '🎫 የያዟቸው ቲኬቶች',
      verifiedPayment: '💎 በቻፓ ደህንነቱ የተረጋገጠ ክፍያ',
      searchPlaceholder: 'በመስመር፣ መድረሻ ወይም ታርጋ ፈልግ...',
      viewMap: '🗺️ ጉዞውን በ Google ካርታ ይመልከቱ',
      noTickets: 'በመለያዎ ታሪክ ውስጥ ምንም ቲኬቶች አልተገኙም።',
      noPhone: 'የተመዘገበ ስልክ ቁጥር አልተገኘም። እባክዎ እንደገና ይግቡ።',
      seat: 'መቀመጫ ቁጥር',
      passenger: 'ተሳፋሪ',
      busPlate: 'የባስ ታርጋ',
      departureTime: 'የመነሻ ሰዓት',
      fare: 'የተከፈለ ዋጋ',
    },
  };

  const tkt = dictTickets[lang];

  const fetchUserTickets = useCallback(async () => {
    const cleanPhone = String(currentUserPhone || '').trim();
    if (!cleanPhone) {
      setTickets([]);
      setStatusNote(tkt.noPhone);
      return;
    }

    setLoading(true);
    setStatusNote('');

    const baseUrls = getApiBaseUrls();
    let rows: any[] | null = null;

    for (const baseUrl of baseUrls) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        const url = `${baseUrl}/api/v1/admin/bookings/passenger?phone=${encodeURIComponent(
          cleanPhone
        )}`;
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timer);

        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            rows = data;
            break;
          }
        }
      } catch {
        // try next candidate URL
      }
    }

    if (!rows) {
      setTickets([]);
      setStatusNote(`Could not reach backend for ${cleanPhone}.`);
      setLoading(false);
      return;
    }

    const normalized = rows.map((row: any, index: number) => {
      const origin = row.origin_city || 'Origin';
      const destination = row.dest_city || 'Destination';
      return {
        id: String(row.id ?? `bk-${index}`),
        origin,
        destination,
        route: row.route_name || `${origin} ➔ ${destination}`,
        busTarga: row.plate_number || row.bus_name || 'N/A',
        departure: row.departure_time
          ? new Date(row.departure_time).toLocaleString()
          : 'Scheduled',
        seat: String(row.seat_number ?? '-'),
        name: row.passenger_name || 'Passenger',
        phone: row.passenger_phone || cleanPhone,
        amount: `${row.base_price ?? 1200} ETB`,
        txRef: row.qr_code || `BOOKING-${row.id}`,
      };
    });

    setTickets(normalized);
    setLoading(false);
  }, [currentUserPhone, tkt.noPhone]);

  useEffect(() => {
    fetchUserTickets();
  }, [fetchUserTickets]);

  const removeTicket = (id: string) => {
    setTickets((prev) => prev.filter((t) => t.id !== id));
  };

  const filteredTickets = tickets.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      String(item.route).toLowerCase().includes(q) ||
      String(item.destination).toLowerCase().includes(q) ||
      String(item.busTarga).toLowerCase().includes(q) ||
      String(item.name).toLowerCase().includes(q)
    );
  });

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Header */}
      <View style={styles.topBar}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Ticket color="#3b82f6" size={22} />
          <Text style={styles.topBarTitle}>{tkt.myTicketsTitle}</Text>
        </View>
        <TouchableOpacity
          onPress={() => setLang(lang === 'en' ? 'am' : 'en')}
          style={styles.langToggleMini}
        >
          <Globe size={12} color="#3b82f6" />
          <Text style={styles.langTextMini}>{lang === 'en' ? 'አማ' : 'EN'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.contentArea}>
        {/* Search Bar */}
        <View style={styles.searchBarContainer}>
          <Search size={18} color="#64748b" />
          <TextInput
            style={styles.searchInput}
            placeholder={tkt.searchPlaceholder}
            placeholderTextColor="#64748b"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {loading ? (
          <View style={styles.emptyBox}>
            <ActivityIndicator size="small" color="#3b82f6" />
          </View>
        ) : filteredTickets.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              {statusNote || tkt.noTickets}
            </Text>
          </View>
        ) : (
          filteredTickets.map((item) => {
            const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${item.origin} to ${item.destination}`
            )}`;
            return (
              <View key={item.id} style={styles.luxuryTicketCard}>
                <View style={styles.cardHeaderRow}>
                  <Text style={styles.chapaVerifiedBadge}>{tkt.verifiedPayment}</Text>
                  <TouchableOpacity
                    style={styles.xDismissBtn}
                    onPress={() => removeTicket(item.id)}
                  >
                    <X size={14} color="#f87171" />
                  </TouchableOpacity>
                </View>

                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 8,
                  }}
                >
                  <Text style={styles.luxuryRouteText}>{item.route}</Text>
                  <Text style={styles.luxuryPriceText}>{item.amount}</Text>
                </View>

                <View style={styles.luxuryDivider} />

                <View style={styles.tripDetailGrid}>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>{tkt.busPlate}</Text>
                    <Text style={styles.detailVal}>{item.busTarga}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>{tkt.seat}</Text>
                    <Text style={styles.detailVal}>Seat #{item.seat}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>{tkt.passenger}</Text>
                    <Text style={styles.detailVal}>{item.name}</Text>
                  </View>
                </View>

                <Text style={styles.departureMeta}>
                  ⏰ {tkt.departureTime}: {item.departure}
                </Text>
                <Text style={styles.txRefMeta}>REF: {item.txRef}</Text>

                <TouchableOpacity
                  style={styles.mapButtonLuxury}
                  onPress={() => Linking.openURL(mapUrl)}
                >
                  <Text style={styles.mapButtonText}>{tkt.viewMap}</Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate('Main', { initialTab: 'dashboard' })}
        >
          <Home size={20} color="#64748b" />
          <Text style={styles.navText}>Dashboard</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={fetchUserTickets}>
          <Ticket size={20} color="#3b82f6" />
          <Text style={[styles.navText, { color: '#3b82f6' }]}>My Tickets</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate('Main', { initialTab: 'profile' })}
        >
          <User size={20} color="#64748b" />
          <Text style={styles.navText}>Profile</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#090d16' },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  topBarTitle: { fontSize: 17, fontWeight: '800', color: '#ffffff' },
  langToggleMini: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(59, 130, 246, 0.14)',
  },
  langTextMini: { color: '#93c5fd', fontSize: 12, fontWeight: '700' },
  contentArea: { padding: 18, paddingBottom: 32 },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#0f172a',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  searchInput: { flex: 1, color: '#ffffff', fontSize: 14 },
  emptyBox: {
    backgroundColor: '#0f172a',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  emptyText: { color: '#94a3b8', fontSize: 13, textAlign: 'center' },
  luxuryTicketCard: {
    backgroundColor: '#0f172a',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
    marginBottom: 14,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  chapaVerifiedBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    color: '#fbbf24',
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  xDismissBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.18)',
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  luxuryRouteText: { color: '#ffffff', fontSize: 15, fontWeight: '800', flex: 1 },
  luxuryPriceText: { color: '#f59e0b', fontSize: 14, fontWeight: '900' },
  luxuryDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginVertical: 10,
  },
  tripDetailGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 10,
  },
  detailItem: { flex: 1 },
  detailLabel: { color: '#94a3b8', fontSize: 11, marginBottom: 2 },
  detailVal: { color: '#ffffff', fontSize: 12, fontWeight: '700' },
  departureMeta: { color: '#cbd5e1', fontSize: 12, marginBottom: 4 },
  txRefMeta: { color: '#64748b', fontSize: 11, marginBottom: 12 },
  mapButtonLuxury: {
    backgroundColor: '#1d4ed8',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  mapButtonText: { color: '#ffffff', fontSize: 12, fontWeight: '700' },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 10,
    backgroundColor: '#0f172a',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  navItem: { alignItems: 'center', gap: 3 },
  navText: { color: '#64748b', fontSize: 11, fontWeight: '600' },
});