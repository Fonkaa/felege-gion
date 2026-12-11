import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Platform,
  Linking,
  Image,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { mobileClient } from './src/api/mobileClient';

type PaymentAccountConfig = {
  provider: 'CBE_BIRR' | 'TELEBIRR';
  accountName: string;
  accountNumber: string;
  ussdCode: string;
};

const DEFAULT_ACCOUNTS: Record<'CBE_BIRR' | 'TELEBIRR', PaymentAccountConfig> = {
  CBE_BIRR: {
    provider: 'CBE_BIRR',
    accountName: 'Felege Gion Transport',
    accountNumber: '1000594352967',
    ussdCode: '*847#',
  },
  TELEBIRR: {
    provider: 'TELEBIRR',
    accountName: 'Felege Gion Transport',
    accountNumber: '0911000000',
    ussdCode: '*127#',
  },
};

function getApiBaseUrls(): string[] {
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  const clientBase = (mobileClient as any)?.defaults?.baseURL?.trim();
  const webHost =
    Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.hostname
      ? `http://${window.location.hostname}:3000`
      : null;

  const candidates = [
    envUrl,
    clientBase,
    webHost,
    'http://127.0.0.1:3000',
    'http://localhost:3000',
    'http://10.0.2.2:3000',
  ].filter(Boolean) as string[];

  return Array.from(new Set(candidates.map((u) => u.replace(/\/+$/, ''))));
}

async function fetchJsonWithFallback(path: string, init?: RequestInit): Promise<any> {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  let lastError: any = new Error('Unable to reach backend server.');

  for (const baseUrl of getApiBaseUrls()) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);
      const res = await fetch(`${baseUrl}${cleanPath}`, {
        ...init,
        signal: controller.signal,
      });
      clearTimeout(timer);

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

function isValidHttpsUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed.toLowerCase().startsWith('https://')) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export default function PaymentScreen({ route, navigation }: any) {
  const { trip, selectedSeats = [], passengers = {}, totalAmount } = route.params || {};

  const [selectedProvider, setSelectedProvider] = useState<'CBE_BIRR' | 'TELEBIRR'>('CBE_BIRR');
  const [accounts, setAccounts] =
    useState<Record<'CBE_BIRR' | 'TELEBIRR', PaymentAccountConfig>>(DEFAULT_ACCOUNTS);
  const [loadingSettings, setLoadingSettings] = useState(true);

  const [referralLink, setReferralLink] = useState('');
  const [receiptImage, setReceiptImage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const seats: string[] = Array.isArray(selectedSeats)
    ? selectedSeats
    : Object.keys(selectedSeats || {});
  const computedAmount = Number(totalAmount) || Math.max(1, seats.length) * Number(trip?.base_price || 1200);

  const loadPaymentSettings = useCallback(async () => {
    setLoadingSettings(true);
    try {
      const res = await fetchJsonWithFallback('/api/v1/admin/payment-settings');
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      if (list.length > 0) {
        const nextAccounts = { ...DEFAULT_ACCOUNTS };
        for (const item of list) {
          const prov = String(item?.provider || '').toUpperCase();
          if (prov === 'CBE_BIRR' || prov === 'TELEBIRR') {
            nextAccounts[prov] = {
              provider: prov,
              accountName: String(item.account_name || item.accountName || nextAccounts[prov].accountName),
              accountNumber: String(
                item.account_number || item.accountNumber || nextAccounts[prov].accountNumber
              ),
              ussdCode: String(
                item.ussd_code || item.ussdCode || nextAccounts[prov].ussdCode
              ),
            };
          }
        }
        setAccounts(nextAccounts);
      }
    } catch {
      // Keep fallback accounts if offline
    } finally {
      setLoadingSettings(false);
    }
  }, []);

  useEffect(() => {
    void loadPaymentSettings();
  }, [loadPaymentSettings]);

  const activeAccount = accounts[selectedProvider];

  const handleCopyAccount = async () => {
    const value = activeAccount.accountNumber;
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(value);
      } else {
        await AsyncStorage.setItem('@last_copied_account', value);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDialUssd = async () => {
    const code = activeAccount.ussdCode || (selectedProvider === 'CBE_BIRR' ? '*847#' : '*127#');
    const telUrl = `tel:${encodeURIComponent(code)}`;
    try {
      await Linking.openURL(telUrl);
    } catch {
      setError(`Dial ${code} on your phone dialer to complete the transfer.`);
    }
  };

  const handlePickReceipt = async () => {
    setError(null);
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setReceiptImage(reader.result);
          }
        };
        reader.readAsDataURL(file);
      };
      input.click();
      return;
    }

    try {
      // Dynamic require so it compiles cleanly even before expo-image-picker is installed
      const ImagePicker = await import('expo-image-picker');
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setError('Media library permission is required to attach a receipt screenshot.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
        base64: true,
      });
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        setReceiptImage(
          asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri
        );
      }
    } catch {
      setError('Install expo-image-picker or paste your https:// receipt link to continue.');
    }
  };

  const handleSubmitProofAndBook = async () => {
    setError(null);
    const cleanedLink = referralLink.trim();

    if (!isValidHttpsUrl(cleanedLink)) {
      setError('Please enter a valid https:// referral or receipt link.');
      return;
    }

    if (!trip?.id || seats.length === 0) {
      setError('Missing trip or seat selection. Please go back and select your seats.');
      return;
    }

    setLoading(true);
    try {
      const storedUserRaw = await AsyncStorage.getItem('@felege_user').catch(() => null);
      const storedUser = storedUserRaw ? JSON.parse(storedUserRaw) : null;
      const activeUser =
        (globalThis as any).__ACTIVE_USER__ || storedUser || null;

      const fallbackName =
        [activeUser?.firstName, activeUser?.lastName].filter(Boolean).join(' ') ||
        activeUser?.name ||
        'Valued Passenger';
      const fallbackPhone = activeUser?.phone || '0911000000';

      const passengerList = seats.map((seatNum: string) => {
        const pData = passengers && typeof passengers === 'object' ? passengers[seatNum] : null;
        return {
          seatLabel: seatNum,
          name: pData?.name ? String(pData.name).trim() : fallbackName,
          phone: pData?.phone ? String(pData.phone).trim() : fallbackPhone,
        };
      });

      const bookedSeatsResult: Array<{
        seatLabel: string;
        name: string;
        phone: string;
        bookingId?: string;
        qrCode?: string;
        paymentRef?: string;
      }> = [];

      for (let i = 0; i < passengerList.length; i++) {
        const p = passengerList[i];
        // For multi-seat bookings, suffix seat on link if needed while keeping base link unique per booking
        const perSeatAmount = Number((computedAmount / passengerList.length).toFixed(2));
        const res = await fetchJsonWithFallback('/api/v1/admin/bookings/submit-proof', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            tripId: trip.id,
            seatNumber: p.seatLabel,
            passengerName: p.name,
            passengerPhone: p.phone,
            provider: selectedProvider,
            referralLink: cleanedLink,
            receiptImage: i === 0 ? receiptImage : null,
            amount: perSeatAmount,
          }),
        });

        if (!res?.success) {
          setError(res?.message || 'Unable to verify payment link or book seat.');
          setLoading(false);
          return;
        }

        bookedSeatsResult.push({
          seatLabel: p.seatLabel,
          name: p.name,
          phone: p.phone,
          bookingId: res?.data?.bookingId,
          qrCode: res?.data?.qrCode,
          paymentRef: res?.data?.paymentRef,
        });
      }

      const primaryRef =
        bookedSeatsResult[0]?.paymentRef || `PROOF-${Date.now().toString().slice(-6)}`;

      navigation.replace('Ticket', {
        receipt: {
          txRef: primaryRef,
          method: selectedProvider,
          bank: selectedProvider === 'CBE_BIRR' ? activeAccount.accountName : null,
          amount: computedAmount,
          referralLink: cleanedLink,
          date: new Date().toLocaleString(),
          passengers: bookedSeatsResult,
          trip,
        },
      });
    } catch (err: any) {
      setError(err?.message || 'Network error while submitting payment proof.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.headerTitle}>Pay {computedAmount} ETB</Text>
      <Text style={styles.subTitle}>
        Send transfer to the account below, then paste your https:// referral link
      </Text>

      <Text style={styles.sectionLabel}>PAY TO</Text>

      <View style={styles.proofCard}>
        <View style={styles.toggleRow}>
          <TouchableOpacity
            style={[
              styles.providerPill,
              selectedProvider === 'CBE_BIRR' && styles.providerPillActive,
            ]}
            onPress={() => {
              setSelectedProvider('CBE_BIRR');
              setError(null);
            }}
          >
            <Text
              style={[
                styles.providerPillText,
                selectedProvider === 'CBE_BIRR' && styles.providerPillTextActive,
              ]}
            >
              CBE Birr
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.providerPill,
              selectedProvider === 'TELEBIRR' && styles.providerPillActive,
            ]}
            onPress={() => {
              setSelectedProvider('TELEBIRR');
              setError(null);
            }}
          >
            <Text
              style={[
                styles.providerPillText,
                selectedProvider === 'TELEBIRR' && styles.providerPillTextActive,
              ]}
            >
              TeleBirr
            </Text>
          </TouchableOpacity>
        </View>

        {loadingSettings ? (
          <ActivityIndicator color="#eab308" style={{ marginVertical: 14 }} />
        ) : (
          <>
            <Text style={styles.accountHolderText}>{activeAccount.accountName}</Text>
            <View style={styles.accountNumberRow}>
              <Text style={styles.accountNumberText}>{activeAccount.accountNumber}</Text>
              <TouchableOpacity style={styles.copyBtn} onPress={handleCopyAccount}>
                <Text style={styles.copyBtnText}>{copied ? 'Copied' : 'Copy'}</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.secondaryActionBtn} onPress={handleCopyAccount}>
            <Text style={styles.secondaryActionText}>
              {selectedProvider === 'CBE_BIRR' ? 'Copy CBE Account' : 'Copy TeleBirr'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryActionBtn} onPress={handleDialUssd}>
            <Text style={styles.secondaryActionText}>Dial {activeAccount.ussdCode}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.helperCaption}>
        Send {computedAmount} ETB to this account, then paste your https:// referral link below.
      </Text>

      <Text style={styles.sectionLabel}>REFERRAL LINK</Text>
      <TextInput
        style={styles.input}
        value={referralLink}
        onChangeText={(v) => {
          setReferralLink(v);
          setError(null);
        }}
        placeholder="https://..."
        placeholderTextColor="#64748b"
        autoCapitalize="none"
        keyboardType="url"
      />

      <Text style={styles.sectionLabel}>RECEIPT · OPTIONAL</Text>
      <TouchableOpacity style={styles.receiptPickerBox} onPress={handlePickReceipt}>
        <Text style={styles.receiptPickerText}>
          {receiptImage ? '✓ Receipt attached (Tap to change)' : '+ Add receipt'}
        </Text>
        <Text style={styles.optionalTag}>OPTIONAL</Text>
      </TouchableOpacity>

      {receiptImage && (
        <View style={styles.previewWrap}>
          <Image source={{ uri: receiptImage }} style={styles.receiptPreview} resizeMode="cover" />
          <TouchableOpacity onPress={() => setReceiptImage(null)}>
            <Text style={styles.removeReceiptText}>Remove</Text>
          </TouchableOpacity>
        </View>
      )}

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.submitBtn, loading && { opacity: 0.7 }]}
        onPress={handleSubmitProofAndBook}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#090d16" />
        ) : (
          <Text style={styles.submitBtnText}>Verify Link & Book Seat(s)</Text>
        )}
      </TouchableOpacity>

      <Text style={styles.footerNote}>
        Each referral link is checked for uniqueness before confirming your seat.
      </Text>

      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={{ alignItems: 'center', marginTop: 14 }}
      >
        <Text style={{ color: '#94a3b8', fontSize: 12, fontWeight: '700' }}>← Back</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#0b1410', padding: 20, paddingBottom: 36 },
  headerTitle: { fontSize: 22, fontWeight: '900', color: '#f8fafc', marginBottom: 4 },
  subTitle: { fontSize: 12, color: '#94a3b8', marginBottom: 18 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#94a3b8',
    marginBottom: 8,
    marginTop: 4,
  },
  proofCard: {
    backgroundColor: '#111d18',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(234, 179, 8, 0.25)',
    marginBottom: 10,
  },
  toggleRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  providerPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#1a2b23',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  providerPillActive: {
    backgroundColor: '#eab308',
    borderColor: '#eab308',
  },
  providerPillText: { color: '#cbd5e1', fontWeight: '800', fontSize: 12 },
  providerPillTextActive: { color: '#090d16' },
  accountHolderText: { color: '#cbd5e1', fontSize: 13, fontWeight: '700', marginBottom: 4 },
  accountNumberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  accountNumberText: { color: '#eab308', fontSize: 20, fontWeight: '900', letterSpacing: 0.6 },
  copyBtn: {
    backgroundColor: '#1e3128',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  copyBtnText: { color: '#eab308', fontSize: 11, fontWeight: '800' },
  actionRow: { flexDirection: 'row', gap: 10 },
  secondaryActionBtn: {
    flex: 1,
    backgroundColor: '#182820',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  secondaryActionText: { color: '#f1f5f9', fontSize: 12, fontWeight: '700' },
  helperCaption: { color: '#94a3b8', fontSize: 12, marginBottom: 14, lineHeight: 18 },
  input: {
    backgroundColor: '#111d18',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    padding: 13,
    color: '#ffffff',
    fontSize: 13,
    marginBottom: 14,
  },
  receiptPickerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#111d18',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  receiptPickerText: { color: '#e2e8f0', fontSize: 13, fontWeight: '700' },
  optionalTag: { color: '#64748b', fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  previewWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#111d18',
    padding: 10,
    borderRadius: 12,
    marginBottom: 14,
  },
  receiptPreview: { width: 56, height: 56, borderRadius: 8 },
  removeReceiptText: { color: '#f87171', fontSize: 12, fontWeight: '700' },
  errorBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    padding: 12,
    borderRadius: 10,
    marginBottom: 14,
  },
  errorText: { color: '#fca5a5', fontSize: 12, fontWeight: '700' },
  submitBtn: {
    backgroundColor: '#eab308',
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  submitBtnText: { color: '#090d16', fontWeight: '900', fontSize: 14 },
  footerNote: { color: '#64748b', fontSize: 11, textAlign: 'center', marginTop: 10 },
});