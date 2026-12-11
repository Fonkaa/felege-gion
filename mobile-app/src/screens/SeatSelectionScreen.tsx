import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, TextInput } from 'react-native';
import { useTranslation } from 'react-i18next';

export default function SeatSelectionScreen({ route, navigation }: any) {
  const { trip } = route.params;
  const { t } = useTranslation();
  const [seats, setSeats] = useState<any[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [passengers, setPassengers] = useState<{ [key: string]: { name: string; phone: string } }>({});

  useEffect(() => {
    loadSeats();
  }, [trip.id]);

  const loadSeats = () => {
    // Base 12 executive seats
    const initialSeats = Array.from({ length: 12 }, (_, i) => {
      const label = `${Math.floor(i / 4) + 1}${['A', 'B', 'C', 'D'][i % 4]}`;
      return {
        id: `seat-${i + 1}`,
        seat_label: label,
        status: i === 2 || i === 5 ? 'BOOKED' : 'AVAILABLE', // default mock booked
        price: i < 4 ? 1400 : 1200,
      };
    });

    // Check localStorage for any confirmed bookings for this specific trip
    try {
      const bookedReceipts = JSON.parse(localStorage.getItem('felegegion_booked_receipts') || '[]');
      const tripReceipts = bookedReceipts.filter((r: any) => r.trip?.id === trip.id);
      
      const bookedSeatLabels: string[] = [];
      tripReceipts.forEach((r: any) => {
        if (r.passengers) {
          r.passengers.forEach((p: any) => bookedSeatLabels.push(p.seatLabel));
        }
      });

      // Mark booked seats as BOOKED so they lock automatically with 🔒
      initialSeats.forEach((s) => {
        if (bookedSeatLabels.includes(s.seat_label)) {
          s.status = 'BOOKED';
        }
      });
    } catch (e) {}

    setSeats(initialSeats);
  };

  const handleSeatPress = (seatLabel: string, status: string) => {
    if (status === 'BOOKED' || status === 'HELD') {
      Alert.alert('Unavailable', 'This seat is already booked and locked.');
      return;
    }
    if (selectedSeats.includes(seatLabel)) {
      setSelectedSeats(selectedSeats.filter(s => s !== seatLabel));
      const updated = { ...passengers };
      delete updated[seatLabel];
      setPassengers(updated);
    } else {
      if (selectedSeats.length >= 6) {
        Alert.alert('Limit Reached', t('maxSeatsNotice'));
        return;
      }
      setSelectedSeats([...selectedSeats, seatLabel]);
      setPassengers({ ...passengers, [seatLabel]: { name: 'Abebe Kebede', phone: '+251911223344' } });
    }
  };

  const updatePassengerField = (seatLabel: string, field: 'name' | 'phone', value: string) => {
    setPassengers({ ...passengers, [seatLabel]: { ...passengers[seatLabel], [field]: value } });
  };

  const handleProceedToPayment = () => {
    if (selectedSeats.length === 0) {
      Alert.alert('Error', 'Please select at least one seat.');
      return;
    }
    const totalAmount = selectedSeats.reduce((sum, s) => {
      const st = seats.find(x => x.seat_label === s);
      return sum + (st?.price || 1200);
    }, 0);

    navigation.navigate('Payment', {
      trip,
      selectedSeats,
      passengers,
      totalAmount
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.headerTitle}>{t('selectSeatTitle')}</Text>
      <Text style={styles.subTitle}>Select seats & fill passenger details below</Text>

      <View style={styles.busContainer}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', width: '100%', maxWidth: '320px', padding: '10px' }}>
          {seats.map((seat) => {
            const isSelected = selectedSeats.includes(seat.seat_label);
            const isTaken = seat.status === 'BOOKED' || seat.status === 'HELD';
            return (
              <button
                key={seat.id}
                disabled={isTaken}
                onClick={() => handleSeatPress(seat.seat_label, seat.status)}
                style={{
                  height: '50px',
                  borderRadius: '8px',
                  border: isTaken ? '1px solid #475569' : isSelected ? '2px solid #60a5fa' : '1px solid #334155',
                  backgroundColor: isTaken ? '#334155' : isSelected ? '#2563eb' : '#1e293b',
                  color: isTaken ? '#94a3b8' : isSelected ? '#ffffff' : '#e2e8f0',
                  fontWeight: 'bold',
                  cursor: isTaken ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span style={{ fontSize: '13px' }}>{seat.seat_label} {isTaken ? '🔒' : ''}</span>
                <span style={{ fontSize: '9px', opacity: 0.8 }}>{seat.price} ETB</span>
              </button>
            );
          })}
        </div>
      </View>

      {selectedSeats.length > 0 && (
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Passenger Information ({selectedSeats.length})</Text>
          {selectedSeats.map(s => (
            <View key={s} style={styles.seatGroup}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <Text style={styles.seatLabelText}>Seat {s}</Text>
                <TouchableOpacity onPress={() => setSelectedSeats(selectedSeats.filter(item => item !== s))} style={styles.removeBtn}>
                  <Text style={styles.removeText}>✕ Remove</Text>
                </TouchableOpacity>
              </div>
              <TextInput style={styles.input} placeholder="Full Name" placeholderTextColor="#64748b" value={passengers[s]?.name || ''} onChangeText={v => updatePassengerField(s, 'name', v)} />
              <TextInput style={styles.input} placeholder="Phone Number" placeholderTextColor="#64748b" value={passengers[s]?.phone || ''} onChangeText={v => updatePassengerField(s, 'phone', v)} />
            </View>
          ))}
        </View>
      )}

      <TouchableOpacity style={[styles.btn, selectedSeats.length === 0 && styles.disabled]} disabled={selectedSeats.length === 0} onPress={handleProceedToPayment}>
        <Text style={styles.btnText}>Proceed to Chapa Checkout →</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#090d16', padding: 20 },
  headerTitle: { fontSize: 20, fontWeight: 'extrabold', color: '#ffffff', textAlign: 'center', marginBottom: 4 },
  subTitle: { fontSize: 11, color: '#f59e0b', textAlign: 'center', marginBottom: 16, fontWeight: 'bold' },
  busContainer: { backgroundColor: '#0f172a', padding: 16, borderRadius: 16, alignItems: 'center', marginBottom: 16 },
  formCard: { backgroundColor: '#0f172a', padding: 16, borderRadius: 16, marginBottom: 20 },
  formTitle: { fontSize: 14, fontWeight: 'bold', color: '#ffffff', marginBottom: 10 },
  seatGroup: { marginBottom: 12, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  seatLabelText: { fontSize: 12, fontWeight: 'bold', color: '#60a5fa' },
  removeBtn: { backgroundColor: 'rgba(239, 68, 68, 0.2)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  removeText: { color: '#f87171', fontSize: 10, fontWeight: 'bold' },
  input: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', borderRadius: 8, padding: 8, fontSize: 13, marginBottom: 6, backgroundColor: 'rgba(255,255,255,0.05)', color: '#ffffff' },
  btn: { backgroundColor: '#2563eb', padding: 14, borderRadius: 10, alignItems: 'center' },
  disabled: { backgroundColor: '#334155' },
  btnText: { color: '#ffffff', fontWeight: 'bold', fontSize: 14 }
});
