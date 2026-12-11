import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, TextInput } from 'react-native';
import { useTranslation } from 'react-i18next';

export default function HomeScreen() {
  const { t, i18n } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'en' ? 'am' : 'en';
    i18n.changeLanguage(nextLang);
  };

  const sampleTrips = [
    { id: '1', busName: 'Felegegion Express', plate: '3-12345', route: 'Addis Ababa → Adama', time: '08:00 AM', status: 'Boarding', price: '350 ETB' },
    { id: '2', busName: 'Luxury Liner', plate: '3-98765', route: 'Addis Ababa → Hawassa', time: '09:30 AM', status: 'Scheduled', price: '600 ETB' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('welcome')}</Text>
        <TouchableOpacity style={styles.langButton} onPress={toggleLanguage}>
          <Text style={styles.langText}>{i18n.language === 'en' ? 'አማርኛ' : 'English'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchCard}>
        <TextInput
          style={styles.input}
          placeholder="Search origin, destination..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <Text style={styles.sectionTitle}>Available Trips</Text>
      <FlatList
        data={sampleTrips}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.tripCard}>
            <View>
              <Text style={styles.busName}>{item.busName} ({item.plate})</Text>
              <Text style={styles.route}>{item.route}</Text>
              <Text style={styles.time}>Departure: {item.time}</Text>
            </View>
            <View style={styles.badgeContainer}>
              <Text style={styles.badgeText}>{item.status}</Text>
              <Text style={styles.price}>{item.price}</Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa', padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#1f2937' },
  langButton: { backgroundColor: '#e5e7eb', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  langText: { fontWeight: '600', color: '#374151' },
  searchCard: { backgroundColor: '#ffffff', padding: 12, borderRadius: 12, marginBottom: 16, elevation: 2 },
  input: { height: 40, borderColor: '#d1d5db', borderWidth: 1, borderRadius: 8, paddingHorizontal: 8 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 12, color: '#374151' },
  tripCard: { backgroundColor: '#ffffff', padding: 16, borderRadius: 12, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', elevation: 1 },
  busName: { fontWeight: 'bold', fontSize: 16, color: '#111827' },
  route: { color: '#4b5563', marginVertical: 4 },
  time: { fontSize: 12, color: '#6b7280' },
  badgeContainer: { alignItems: 'flex-end', justifyContent: 'space-between' },
  badgeText: { backgroundColor: '#dbeafe', color: '#1e40af', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, fontSize: 12, fontWeight: '600' },
  price: { fontWeight: 'bold', color: '#059669', fontSize: 16 }
});