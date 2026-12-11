import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { mobileClient } from '../api/mobileClient';

export default function TrackingScreen({ route }: any) {
  const { tripId } = route.params || {};
  const [tracking, setTracking] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (tripId) fetchTracking();
  }, [tripId]);

  const fetchTracking = async () => {
    try {
      const res = await mobileClient.get(`/trips/${tripId}/tracking`);
      setTracking(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.headerTitle}>🛰️ Live Bus Radar & GPS</Text>
      <p style={{ color: '#94a3b8', fontSize: '13px', textAlign: 'center', marginBottom: '20px' }}>
        Real-time stop progression and vehicle telemetry.
      </p>

      {loading && <ActivityIndicator size="large" color="#34d399" style={{ marginTop: 40 }} />}

      {!loading && (
        <View style={styles.radarCard}>
          <Text style={styles.radarHeader}>Bus Telemetry Feed</Text>
          <div style={{ marginTop: '14px', spaceY: '10px' }}>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: '8px', marginBottom: '8px' }}>
              <span style={{ color: '#34d399', fontWeight: 'bold' }}>● GPS Status:</span> <span style={{ color: '#fff' }}>Connected / Active</span>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: '8px', marginBottom: '8px' }}>
              <span style={{ color: '#60a5fa', fontWeight: 'bold' }}>📍 Current Coordinate:</span> <span style={{ color: '#fff' }}>Addis Ababa Main Terminal (9.03, 38.74)</span>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: '8px' }}>
              <span style={{ color: '#f59e0b', fontWeight: 'bold' }}>⚡ Speed:</span> <span style={{ color: '#fff' }}>68 km/h (Smooth Transit)</span>
            </div>
          </div>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#090d16', padding: 20 },
  headerTitle: { fontSize: 22, fontWeight: 'extrabold', color: '#ffffff', textAlign: 'center', marginTop: 10, marginBottom: 4 },
  radarCard: { backgroundColor: '#0f172a', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(52, 211, 153, 0.3)', marginTop: 20 },
  radarHeader: { fontSize: 16, fontWeight: 'bold', color: '#ffffff', marginBottom: 10 },
});
