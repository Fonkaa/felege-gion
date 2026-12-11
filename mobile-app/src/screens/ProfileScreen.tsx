import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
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

function collectNavigators(navigation: any): any[] {
  const chain: any[] = [];
  const seen = new Set<any>();
  let current = navigation;

  while (current && !seen.has(current)) {
    seen.add(current);
    chain.push(current);
    current = typeof current.getParent === 'function' ? current.getParent() : null;
  }

  return chain;
}

function resetToAuthScreen(navigation: any): boolean {
  const navChain = collectNavigators(navigation);

  for (const nav of navChain) {
    const state = nav?.getState?.();
    const routeNames: string[] = Array.isArray(state?.routeNames) ? state.routeNames : [];
    const targetRoute =
      routeNames.find((name) => /^(login|auth|signin|sign_in|otp|welcome)$/i.test(name)) ||
      routeNames.find((name) => /login|auth|sign|otp/i.test(name));

    if (targetRoute && typeof nav.reset === 'function') {
      try {
        nav.reset({
          index: 0,
          routes: [{ name: targetRoute }],
        });
        return true;
      } catch {
        // continue checking other navigators in chain
      }
    }
  }

  return false;
}

export default function ProfileScreen({ user, onUpdateUser, onLogout, navigation }: any) {
  const { t, i18n } = useTranslation();
  const [name, setName] = useState(user?.name || 'Abdulbasit Abate');
  const [phone, setPhone] = useState(user?.phone || '+251960724272');
  const [email, setEmail] = useState(user?.email || 'abdulbasit@felegegion.et');
  const [loggingOut, setLoggingOut] = useState(false);
  const [stats, setStats] = useState({
    tripsCompleted: 0,
    totalBookings: 0,
    totalRevenue: 0,
  });

  useEffect(() => {
    fetchLiveStats();
  }, []);

  useEffect(() => {
    if (user?.name) setName(user.name);
    if (user?.phone) setPhone(user.phone);
    if (user?.email) setEmail(user.email);
  }, [user?.name, user?.phone, user?.email]);

  const fetchLiveStats = async () => {
    try {
      const res = await mobileClient.get('/trips/stats');
      if (res.data) setStats(res.data);
    } catch {
      // keep default stats on transient error
    }
  };

  const handleSaveProfile = () => {
    const updated = { ...user, name, phone, email };
    (globalThis as any).__ACTIVE_USER__ = updated;
    onUpdateUser?.(updated);
    Alert.alert('Success', 'Executive profile settings updated successfully.');
  };

  const notifyBackendLogout = async (activePhone?: string) => {
    const token = (globalThis as any).__AUTH_TOKEN__;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    for (const baseUrl of getApiBaseUrls()) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 2500);
        await fetch(`${baseUrl}/auth/logout`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ phone: activePhone || phone }),
          signal: controller.signal,
        });
        clearTimeout(timer);
        return;
      } catch {
        // try next candidate base URL
      }
    }
  };

  const clearClientSession = () => {
    (globalThis as any).__ACTIVE_USER__ = null;
    (globalThis as any).__CURRENT_USER__ = null;
    (globalThis as any).__AUTH_TOKEN__ = null;
    (globalThis as any).__USER_PHONE__ = null;

    if ((mobileClient as any)?.defaults?.headers?.common?.Authorization) {
      delete (mobileClient as any).defaults.headers.common.Authorization;
    }
  };

  const performLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);

    try {
      const currentPhone =
        (globalThis as any).__ACTIVE_USER__?.phone || user?.phone || phone;

      await notifyBackendLogout(currentPhone);
      clearClientSession();

      let handledByParent = false;
      if (typeof onLogout === 'function') {
        await onLogout();
        handledByParent = true;
      }

      const resetDone = resetToAuthScreen(navigation);

      if (!handledByParent && !resetDone) {
        Alert.alert(
          'Session Cleared',
          'Local session was cleared, but no onLogout handler or Login route was found on the parent navigator.'
        );
      }
    } catch {
      Alert.alert('Error', 'Unable to log out right now. Please try again.');
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.heroBanner}>
        <View style={styles.avatarRing}>
          <Text style={styles.avatarText}>👑</Text>
        </View>
        <Text style={styles.userName}>{name}</Text>
        <Text style={styles.userRole}>Executive Supply Chain & Fleet Manager</Text>

        <View style={styles.badgeRow}>
          <View style={styles.goldBadge}>
            <Text style={styles.goldBadgeText}>{t('vipTier')}</Text>
          </View>
          <View style={styles.emeraldBadge}>
            <Text style={styles.emeraldBadgeText}>{t('verifiedId')}</Text>
          </View>
        </View>
      </View>

      {/* Dynamic Statistics Grid from Database */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statVal}>{stats.tripsCompleted}</Text>
          <Text style={styles.statLabel}>{t('tripsCompleted')}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statVal}>{stats.totalBookings}</Text>
          <Text style={styles.statLabel}>Active Bookings</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statVal}>{stats.totalRevenue} ETB</Text>
          <Text style={styles.statLabel}>System Revenue</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t('localizationTitle')}</Text>
        <Text style={styles.cardSub}>{t('localizationSub')}</Text>
        <View style={styles.langRow}>
          <TouchableOpacity
            style={[
              styles.langBtn,
              i18n.language === 'en' && styles.langBtnActive,
            ]}
            onPress={() => i18n.changeLanguage('en')}
          >
            <Text style={styles.langBtnText}>🇬🇧 English</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.langBtn,
              i18n.language === 'am' && styles.langBtnActive,
            ]}
            onPress={() => i18n.changeLanguage('am')}
          >
            <Text style={styles.langBtnText}>🇪🇹 አማርኛ</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t('accountSettings')}</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('fullName')}</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholderTextColor="#64748b"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('phoneNumber')}</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholderTextColor="#64748b"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('emailAddress')}</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholderTextColor="#64748b"
          />
        </View>

        <TouchableOpacity style={styles.saveBtn} onPress={handleSaveProfile}>
          <Text style={styles.saveBtnText}>{t('saveCredentials')}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.logoutBtn}
        onPress={performLogout}
        disabled={loggingOut}
        activeOpacity={0.7}
        hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
      >
        <Text style={styles.logoutBtnText}>
          {loggingOut ? 'Logging out...' : t('logoutSession') || 'Log Out'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#090d16', padding: 20, paddingBottom: 48 },
  heroBanner: {
    backgroundColor: '#0f172a',
    padding: 28,
    borderRadius: 28,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(245, 158, 11, 0.4)',
  },
  avatarRing: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2.5,
    borderColor: '#f59e0b',
    marginBottom: 14,
  },
  avatarText: { fontSize: 34 },
  userName: { fontSize: 22, fontWeight: '900', color: '#ffffff', marginBottom: 4 },
  userRole: { fontSize: 12, color: '#94a3b8', fontWeight: 'bold', marginBottom: 12 },
  badgeRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  goldBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  goldBadgeText: {
    color: '#fbbf24',
    fontSize: 10,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  emeraldBadge: {
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.3)',
  },
  emeraldBadgeText: {
    color: '#34d399',
    fontSize: 10,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#0f172a',
    padding: 14,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  statVal: { fontSize: 15, fontWeight: '900', color: '#f59e0b', marginBottom: 2 },
  statLabel: {
    fontSize: 9,
    color: '#94a3b8',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#0f172a',
    padding: 22,
    borderRadius: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  cardTitle: { fontSize: 16, fontWeight: '800', color: '#ffffff', marginBottom: 4 },
  cardSub: { fontSize: 12, color: '#94a3b8', marginBottom: 14 },
  langRow: { flexDirection: 'row', gap: 12, marginTop: 12 },
  langBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: '#162032',
    alignItems: 'center',
  },
  langBtnActive: {
    borderWidth: 2,
    borderColor: '#f59e0b',
    backgroundColor: 'rgba(245,158,11,0.2)',
  },
  langBtnText: { color: '#ffffff', fontWeight: 'bold', fontSize: 13 },
  inputGroup: { marginBottom: 14 },
  label: { fontSize: 11, fontWeight: 'bold', color: '#94a3b8', marginBottom: 6 },
  input: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 14,
    color: '#ffffff',
    fontSize: 13,
  },
  saveBtn: {
    backgroundColor: '#2563eb',
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  saveBtnText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 13,
    textTransform: 'uppercase',
  },
  logoutBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    padding: 18,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    marginBottom: 30,
  },
  logoutBtnText: { color: '#f87171', fontWeight: 'bold', fontSize: 13 },
});