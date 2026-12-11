import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { mobileClient } from '../api/mobileClient';

export default function AdminDashboardScreen({ onLogout }: any) {
  const [stats, setStats] = useState({ totalTrips: 0, totalBookings: 0, totalRevenue: 0, totalBuses: 0 });
  const [trips, setTrips] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'trips' | 'bookings'>('overview');

  // New Trip form state
  const [routeId, setRouteId] = useState('route-1');
  const [busId, setBusId] = useState('bus-1');
  const [basePrice, setBasePrice] = useState('1200');
  const [departureTime, setDepartureTime] = useState('2026-06-15 08:00:00');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const statsRes = await mobileClient.get('/admin/dashboard-stats');
      if (statsRes.data?.success) setStats(statsRes.data.data);

      const tripsRes = await mobileClient.get('/admin/trips');
      if (tripsRes.data?.success) setTrips(tripsRes.data.data);

      const bookingsRes = await mobileClient.get('/admin/bookings');
      if (bookingsRes.data?.success) setBookings(bookingsRes.data.data);
    } catch (e) {}
  };

  const handleCreateTrip = async () => {
    try {
      const res = await mobileClient.post('/admin/trips', {
        routeId,
        busId,
        basePrice: parseFloat(basePrice),
        departureTime,
        availableSeats: 18
      });
      if (res.data?.success) {
        Alert.alert('Success', 'New trip scheduled successfully in the database.');
        fetchAdminData();
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to create trip.');
    }
  };

  const handleDeleteTrip = async (id: string) => {
    try {
      await mobileClient.delete(`/admin/trips/${id}`);
      fetchAdminData();
      Alert.alert('Deleted', 'Trip removed successfully.');
    } catch (e) {}
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Admin Top Header */}
      <View style={styles.headerCard}>
        <View>
          <Text style={styles.headerTitle}>🛡️ Felegegion Admin Control</Text>
          <Text style={styles.headerSub}>Database Management & Fleet Operations</Text>
        </View>
        <TouchableOpacity onPress={onLogout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Navigation Tabs */}
      <View style={styles.tabRow}>
        <TouchableOpacity onPress={() => setActiveTab('overview')} style={[styles.tabBtn, activeTab === 'overview' && styles.activeTab]}>
          <Text style={[styles.tabText, activeTab === 'overview' && styles.activeTabText]}>📊 Overview</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setActiveTab('trips')} style={[styles.tabBtn, activeTab === 'trips' && styles.activeTab]}>
          <Text style={[styles.tabText, activeTab === 'trips' && styles.activeTabText]}>🚍 Manage Trips</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setActiveTab('bookings')} style={[styles.tabBtn, activeTab === 'bookings' && styles.activeTab]}>
          <Text style={[styles.tabText, activeTab === 'bookings' && styles.activeTabText]}>🎫 Bookings ({bookings.length})</Text>
        </TouchableOpacity>
      </View>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <View>
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{stats.totalTrips}</Text>
              <Text style={styles.statLabel}>Active Trips</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{stats.totalBookings}</Text>
              <Text style={styles.statLabel}>Total Bookings</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{stats.totalRevenue} ETB</Text>
              <Text style={styles.statLabel}>Chapa Revenue</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{stats.totalBuses}</Text>
              <Text style={styles.statLabel}>Fleet Buses</Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>➕ Schedule New Database Trip</Text>
            <View style={styles.inputRow}>
              <TextInput style={styles.input} placeholder="Route ID (e.g. route-1)" placeholderTextColor="#64748b" value={routeId} onChangeText={setRouteId} />
              <TextInput style={styles.input} placeholder="Bus ID (e.g. bus-1)" placeholderTextColor="#64748b" value={busId} onChangeText={setBusId} />
            </View>
            <View style={styles.inputRow}>
              <TextInput style={styles.input} placeholder="Base Price (ETB)" placeholderTextColor="#64748b" value={basePrice} onChangeText={setBasePrice} />
              <TextInput style={styles.input} placeholder="Departure YYYY-MM-DD HH:MM:SS" placeholderTextColor="#64748b" value={departureTime} onChangeText={setDepartureTime} />
            </View>
            <TouchableOpacity style={styles.actionBtn} onPress={handleCreateTrip}>
              <Text style={styles.actionBtnText}>Save Trip to Database</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* TRIPS TAB */}
      {activeTab === 'trips' && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🚍 Database Trips Fleet ({trips.length})</Text>
          {trips.map((trip: any) => (
            <View key={trip.id} style={styles.itemRow}>
              <View>
                <Text style={styles.itemTitle}>{typeof trip.route_name === 'object' ? trip.route_name.en : trip.route_name}</Text>
                <Text style={styles.itemSub}>Targa: {trip.plate_number} | Price: {trip.base_price} ETB | Seats Left: {trip.available_seats}</Text>
              </View>
              <TouchableOpacity onPress={() => handleDeleteTrip(trip.id)} style={styles.deleteBtn}>
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {/* BOOKINGS TAB */}
      {activeTab === 'bookings' && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🎫 Passenger Bookings Manifest ({bookings.length})</Text>
          {bookings.map((bk: any, idx: number) => (
            <View key={idx} style={styles.itemRow}>
              <View>
                <Text style={styles.itemTitle}>Seat #{bk.seat_number || '1A'} — {bk.passenger_name}</Text>
                <Text style={styles.itemSub}>Phone: {bk.passenger_phone} | Status: {bk.status}</Text>
              </View>
              <Text style={{ color: '#34d399', fontWeight: 'bold', fontSize: 11 }}>CONFIRMED</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#090d16', padding: 20 },
  headerCard: { backgroundColor: '#0f172a', padding: 18, borderRadius: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, borderWidth: 1, borderColor: 'rgba(245, 158, 11, 0.4)' },
  headerTitle: { fontSize: 18, fontWeight: '900', color: '#ffffff' },
  headerSub: { fontSize: 11, color: '#f59e0b', fontWeight: 'bold', marginTop: 2 },
  logoutBtn: { backgroundColor: 'rgba(239, 68, 68, 0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.4)' },
  logoutText: { color: '#f87171', fontWeight: 'bold', fontSize: 12 },
  tabRow: { flexDirection: 'row', backgroundColor: '#0f172a', padding: 6, borderRadius: 14, marginBottom: 16, gap: 6 },
  tabBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  activeTab: { backgroundColor: '#2563eb' },
  tabText: { color: '#94a3b8', fontSize: 12, fontWeight: 'bold' },
  activeTabText: { color: '#ffffff' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, marginBottom: 16 },
  statBox: { width: '48%', backgroundColor: '#0f172a', padding: 16, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  statNum: { fontSize: 18, fontWeight: '900', color: '#f59e0b', marginBottom: 2 },
  statLabel: { fontSize: 11, color: '#94a3b8', fontWeight: 'bold' },
  card: { backgroundColor: '#0f172a', padding: 18, borderRadius: 20, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  cardTitle: { fontSize: 15, fontWeight: 'extrabold', color: '#ffffff', marginBottom: 12 },
  inputRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  input: { flex: 1, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', borderRadius: 10, padding: 12, color: '#ffffff', fontSize: 13 },
  actionBtn: { backgroundColor: '#059669', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 6 },
  actionBtnText: { color: '#ffffff', fontWeight: 'bold', fontSize: 13 },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.03)', padding: 12, borderRadius: 10, marginBottom: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  itemTitle: { fontSize: 13, fontWeight: 'bold', color: '#ffffff', marginBottom: 2 },
  itemSub: { fontSize: 11, color: '#94a3b8' },
  deleteBtn: { backgroundColor: 'rgba(239, 68, 68, 0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  deleteText: { color: '#f87171', fontSize: 11, fontWeight: 'bold' }
});
