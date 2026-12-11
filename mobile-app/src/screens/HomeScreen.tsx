import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { mobileClient } from '../api/mobileClient';

export default function HomeScreen({ navigation }: any) {
  const { t, i18n } = useTranslation();
  const [trips, setTrips] = useState<any[]>([]);
  const [filteredTrips, setFilteredTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchDynamicTrips();
  }, []);

  const fetchDynamicTrips = async () => {
    try {
      setLoading(true);
      const res = await mobileClient.get('/trips/search');
      const data = res.data || [];
      setTrips(data);
      setFilteredTrips(data);
    } catch (err) {
      setTrips([]);
      setFilteredTrips([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = (query: string) => {
    setSearchQuery(query);
    if (!query) {
      setFilteredTrips(trips);
      return;
    }
    const filtered = trips.filter((trip) => {
      const name = typeof trip.route_name === 'object' ? (trip.route_name.en + ' ' + trip.route_name.am) : trip.route_name;
      return name.toLowerCase().includes(query.toLowerCase()) || trip.plate_number.toLowerCase().includes(query.toLowerCase());
    });
    setFilteredTrips(filtered);
  };

  const getLocalizedName = (field: any) => {
    if (!field) return '';
    if (typeof field === 'string') return field;
    return field[i18n.language] || field.en || '';
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.heroImageContainer}>
        <Image
          source={require('../../assets/felege_bus.jpg')}
          style={styles.heroImage}
          resizeMode="cover"
        />
        <View style={styles.imageOverlay}>
          <Text style={styles.appName}>{t('appName')}</Text>
          <Text style={styles.tagline}>{t('tagline')}</Text>
        </View>
      </View>

      <View style={styles.contentWrap}>
        <View style={styles.topRow}>
          <Text style={styles.sectionTitle}>{t('availableRoutes')}</Text>
          <TouchableOpacity
            onPress={() => i18n.changeLanguage(i18n.language === 'en' ? 'am' : 'en')}
            style={styles.langBtn}
          >
            <Text style={styles.langText}>{t('switchLang')}</Text>
          </TouchableOpacity>
        </View>

        <TextInput
          placeholder={t('searchPlaceholder')}
          placeholderTextColor="#94a3b8"
          value={searchQuery}
          onChangeText={handleFilter}
          style={styles.searchInput}
        />

        {loading && <ActivityIndicator size="large" color="#f59e0b" style={{ marginTop: 20 }} />}

        {!loading && filteredTrips.length === 0 && (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No database trips found. Please add trips from the Admin panel.</Text>
          </View>
        )}

        {!loading && filteredTrips.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.tripCard}
            onPress={() => navigation.navigate('SeatSelection', { trip: item })}
          >
            <View style={styles.cardHeader}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.status}</Text>
              </View>
              <Text style={styles.targaText}>Targa: <Text style={styles.targaHighlight}>{item.plate_number}</Text></Text>
            </View>

            <Text style={styles.routeName}>{getLocalizedName(item.route_name)}</Text>
            
            <View style={styles.detailsRow}>
              <Text style={styles.busInfo}>🚍 {item.bus_name}</Text>
              <Text style={styles.price}>{item.base_price} ETB</Text>
            </View>

            <View style={styles.cardFooter}>
              <Text style={styles.seatsInfo}>💺 {t('seatsLeft')}: <Text style={styles.seatsHighlight}>{item.available_seats}</Text></Text>
              <View style={styles.bookActionBtn}>
                <Text style={styles.bookActionText}>{t('searchBtn')} →</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#090d16', paddingBottom: 40 },
  heroImageContainer: { width: '100%', height: 180, position: 'relative' },
  heroImage: { width: '100%', height: '100%' },
  imageOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, backgroundColor: 'rgba(9, 13, 22, 0.85)' },
  appName: { fontSize: 20, fontWeight: '900', color: '#ffffff' },
  tagline: { fontSize: 11, color: '#f59e0b', fontWeight: 'bold', marginTop: 2 },
  contentWrap: { padding: 16 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  langBtn: { backgroundColor: '#059669', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6 },
  langText: { color: '#ffffff', fontWeight: 'bold', fontSize: 11 },
  searchInput: { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', borderRadius: 10, padding: 12, color: '#ffffff', fontSize: 13, marginBottom: 14 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#ffffff' },
  emptyCard: { backgroundColor: '#0f172a', padding: 24, borderRadius: 12, alignItems: 'center', marginTop: 20 },
  emptyText: { color: '#94a3b8', fontSize: 13, textAlign: 'center' },
  tripCard: { backgroundColor: '#0f172a', borderRadius: 14, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  badge: { backgroundColor: 'rgba(37,99,235,0.2)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  badgeText: { fontSize: 10, fontWeight: 'bold', color: '#60a5fa' },
  targaText: { fontSize: 11, color: '#94a3b8' },
  targaHighlight: { color: '#f59e0b', fontWeight: 'bold' },
  routeName: { fontSize: 16, fontWeight: 'extrabold', color: '#ffffff', marginBottom: 6 },
  detailsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  busInfo: { fontSize: 12, color: '#94a3b8' },
  price: { fontSize: 16, fontWeight: '900', color: '#34d399' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)', paddingTop: 10, marginTop: 10 },
  seatsInfo: { fontSize: 12, color: '#64748b' },
  seatsHighlight: { color: '#34d399', fontWeight: 'bold' },
  bookActionBtn: { backgroundColor: '#2563eb', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  bookActionText: { color: '#ffffff', fontSize: 11, fontWeight: 'bold' },
});
