import React, { useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';

export default function TicketScreen({ route, navigation }: any) {
  const { receipt } = route.params || {};
  const receiptRef = useRef<any>(null);

  const trip = receipt?.trip;
  const passengers = receipt?.passengers || [];
  const routeNameStr = trip ? (typeof trip.route_name === 'object' ? trip.route_name.en : trip.route_name) : 'Addis Ababa -> Bahir Dar';
  const [origin, destination] = routeNameStr.includes('->') ? routeNameStr.split('->').map((s: string) => s.trim()) : ['Addis Ababa', 'Bahir Dar'];

  const handleDownloadPdf = () => {
    const receiptHtml = receiptRef.current ? receiptRef.current.innerHTML : '';
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Felegegion Premier - Luxury E-Ticket & Receipt</title>
            <style>
              body { font-family: 'Inter', sans-serif; padding: 30px; background: #090d16; color: #fff; }
              .luxury-ticket { background: #0f172a; border: 2px solid #f59e0b; padding: 30px; border-radius: 24px; max-width: 650px; margin: 0 auto; }
            </style>
          </head>
          <body>
            <div class="luxury-ticket">${receiptHtml}</div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
    }
  };

  const openGoogleMaps = () => {
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination + ' Ethiopia bus station')}`;
    window.open(mapsUrl, '_blank');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.luxuryBannerHeader}>
        <Text style={styles.crownIcon}>👑</Text>
        <Text style={styles.headerTitle}>Verified Executive E-Ticket</Text>
        <Text style={styles.headerSubtitle}>Felegegion Premier Intercity Fleet</Text>
      </View>

      {/* Robust Map Widget with fallback click handler */}
      <TouchableOpacity activeOpacity={0.9} onPress={openGoogleMaps} style={styles.mapCard}>
        <View style={styles.mapHeaderRow}>
          <Text style={styles.mapHeader}>🗺️ Route: {origin} ➔ {destination}</Text>
          <Text style={styles.mapActionText}>Open Google Maps ↗</Text>
        </View>
        <div style={{ width: '100%', height: '150px', borderRadius: '12px', background: '#1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '10px', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
          <div style={{ textAlign: 'center', color: '#34d399', fontSize: '13px', fontWeight: 'bold' }}>
            📍 Tap to launch live GPS route to {destination}
          </div>
        </div>
      </TouchableOpacity>

      <div ref={receiptRef}>
        <div style={{ backgroundColor: '#0f172a', padding: '24px', borderRadius: '24px', border: '2px solid rgba(245, 158, 11, 0.5)', marginBottom: '20px', color: '#ffffff' }}>
          <div style={{ textAlign: 'center', marginBottom: '16px', borderBottom: '1px solid rgba(245, 158, 11, 0.2)', paddingBottom: '12px' }}>
            <div style={{ color: '#f59e0b', fontSize: '18px', fontWeight: '900', letterSpacing: '2px' }}>💎 FELEGEGION PREMIER</div>
            <div style={{ color: '#34d399', fontSize: '11px', fontWeight: 'bold', marginTop: '4px' }}>CHAPA SECURE SETTLEMENT VERIFIED</div>
            <div style={{ color: '#94a3b8', fontSize: '10px', marginTop: '2px', fontFamily: 'monospace' }}>TxRef: {receipt?.txRef || 'CHAPA-TX-9988'}</div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '13px' }}><span style={{ color: '#94a3b8' }}>Payment Method:</span><span style={{ fontWeight: 'bold', color: '#f59e0b' }}>{receipt?.method} {receipt?.bank ? `(${receipt.bank})` : ''}</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '13px' }}><span style={{ color: '#94a3b8' }}>Total Settled Amount:</span><span style={{ fontWeight: '900', color: '#34d399', fontSize: '15px' }}>{receipt?.amount} ETB</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '13px' }}><span style={{ color: '#94a3b8' }}>Bus Targa:</span><span style={{ fontWeight: 'bold', color: '#ffffff' }}>{trip?.plate_number || '3-A12345'}</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '13px' }}><span style={{ color: '#94a3b8' }}>Issuance Timestamp:</span><span style={{ fontWeight: 'bold', color: '#ffffff' }}>{receipt?.date}</span></div>

          <div style={{ height: '1px', background: 'rgba(255,255,255,0.08)', margin: '16px 0' }} />

          <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#34d399', marginBottom: '12px' }}>👥 Executive Passenger Manifest ({passengers.length})</div>

          {passengers.map((p: any, idx: number) => (
            <div key={idx} style={{ backgroundColor: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '12px', marginBottom: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '12px', fontWeight: 'extrabold', color: '#60a5fa', marginBottom: '2px' }}>Seat #{p.seatLabel}</div>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#ffffff', marginBottom: '2px' }}>{p.name}</div>
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>Contact: {p.phone}</div>
            </div>
          ))}
        </div>
      </div>

      <TouchableOpacity style={styles.downloadPdfBtn} onPress={handleDownloadPdf}>
        <Text style={styles.downloadPdfText}>📥 Download Isolated Luxury PDF Receipt</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.doneBtn} onPress={() => navigation.navigate('Home')}>
        <Text style={styles.doneText}>Return to Executive Dashboard</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#090d16', padding: 20 },
  luxuryBannerHeader: { alignItems: 'center', marginBottom: 20, backgroundColor: '#0f172a', padding: 18, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(245, 158, 11, 0.3)' },
  crownIcon: { fontSize: 28, marginBottom: 4 },
  headerTitle: { fontSize: 20, fontWeight: '900', color: '#ffffff' },
  headerSubtitle: { fontSize: 11, color: '#f59e0b', fontWeight: 'bold', marginTop: 2, textTransform: 'uppercase' },
  mapCard: { backgroundColor: '#0f172a', padding: 16, borderRadius: 20, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(52, 211, 153, 0.3)' },
  mapHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  mapHeader: { fontSize: 13, fontWeight: 'bold', color: '#34d399' },
  mapActionText: { fontSize: 11, color: '#60a5fa', fontWeight: 'bold' },
  downloadPdfBtn: { backgroundColor: '#059669', padding: 16, borderRadius: 14, alignItems: 'center', marginBottom: 12 },
  downloadPdfText: { color: '#ffffff', fontWeight: 'bold', fontSize: 14 },
  doneBtn: { backgroundColor: '#1e293b', padding: 16, borderRadius: 14, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  doneText: { color: '#ffffff', fontWeight: 'bold', fontSize: 14 }
});
