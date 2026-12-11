import React, { useState, useEffect, useCallback, useMemo, createContext, useContext } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  Modal,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  StatusBar,
  AppState,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer, CommonActions, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Constants from 'expo-constants';
import * as ImagePicker from 'expo-image-picker';
import * as Notifications from 'expo-notifications';
import {
  Home,
  Ticket,
  User,
  Globe,
  Search,
  X,
  CheckCircle2,
  Clock,
  ChevronRight,
  Download,
  ArrowLeft,
  Bus,
  Sun,
  Moon,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Newspaper,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Send,
  Bell,
} from 'lucide-react-native';

const Stack = createNativeStackNavigator();

// --- DESIGN TOKENS: two colour flows (Ivory = light, Noir = dark), both with a gold accent ---
const HERO_IMG = require('./assets/felege_bus.jpg');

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
    dark: '#15120D',
    onDark: '#F6F0E4',
    inputBg: '#FFFFFF',
    takenBg: '#DDD3BE',
    takenText: '#8E8672',
    danger: '#B3261E',
    dangerBg: '#FBE9E7',
    dangerBorder: '#E8B4AE',
    overlay: 'rgba(21,18,13,0.6)',
    shadowOp: 0.09,
    white: '#FFFFFF',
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
    dark: '#000000',
    onDark: '#F3ECDD',
    inputBg: '#1D1A13',
    takenBg: '#24201A',
    takenText: '#6F6858',
    danger: '#FF8A80',
    dangerBg: '#2B1512',
    dangerBorder: '#5A2A25',
    overlay: 'rgba(0,0,0,0.78)',
    shadowOp: 0.55,
    white: '#FFFFFF',
  },
};
type ThemeMode = keyof typeof THEMES;
type Theme = (typeof THEMES)['ivory'];
const THEME_KEY = '@felege_theme';
const FONT_SERIF = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, "Times New Roman", serif',
}) as string;
const BTN_HEIGHT = 58;
const SP = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };

function makeStyles(C: Theme) {
  const lift = {
    shadowColor: '#000',
    shadowOpacity: C.shadowOp,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 4,
  } as const;
  const goldGlow = {
    shadowColor: C.gold,
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  } as const;

  return StyleSheet.create({
    container: { flex: 1, backgroundColor: C.cream },

    // ---------- auth ----------
    authContainer: { flex: 1, backgroundColor: C.dark },
    authScroll: { flexGrow: 1, backgroundColor: C.cream },
    authHero: { width: '100%', justifyContent: 'flex-end' },
    authHeroShade: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(8,7,5,0.35)' },
    authHeroFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 190 },
    authHeroTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: SP.lg - 4,
      paddingTop: SP.md,
    },
    authHeroCopy: { paddingHorizontal: SP.lg, paddingBottom: 52 },
    authHeroEyebrow: {
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 2,
      textTransform: 'uppercase',
      color: '#E2C25A',
      marginBottom: SP.sm,
    },
    authHeroTitle: {
      fontFamily: FONT_SERIF,
      fontSize: 34,
      lineHeight: 40,
      fontWeight: '700',
      color: '#F6F0E4',
    },
    authSheet: {
      marginTop: -30,
      backgroundColor: C.cream,
      borderTopLeftRadius: 32,
      borderTopRightRadius: 32,
      paddingHorizontal: SP.lg,
      paddingTop: SP.md,
      paddingBottom: SP.xl,
      flexGrow: 1,
    },
    sheetGrab: {
      alignSelf: 'center',
      width: 44,
      height: 4,
      borderRadius: 2,
      backgroundColor: C.hairline,
      marginBottom: SP.lg - 4,
    },
    authTitle: {
      fontFamily: FONT_SERIF,
      fontSize: 30,
      lineHeight: 36,
      fontWeight: '700',
      color: C.ink,
      marginBottom: SP.lg - 4,
    },
    fieldWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: C.inputBg,
      borderWidth: 1,
      borderColor: C.hairline,
      borderRadius: 16,
      paddingHorizontal: 16,
      minHeight: 58,
      marginBottom: 12,
    },
    fieldInput: { flex: 1, color: C.ink, fontSize: 15, paddingVertical: 12 },
    ghostBtn: {
      minHeight: 54,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: C.hairline,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 12,
    },
    ghostBtnText: { color: C.goldDeep, fontWeight: '700', fontSize: 14, letterSpacing: 0.3 },
    welcomeText: { fontSize: 12, fontWeight: '700', color: C.goldDeep },
    pillOnImage: {
      backgroundColor: 'rgba(255,255,255,0.14)',
      borderColor: 'rgba(255,255,255,0.28)',
    },

    // ---------- brand ----------
    brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    brandTile: {
      width: 46,
      height: 46,
      borderRadius: 15,
      backgroundColor: C.gold,
      alignItems: 'center',
      justifyContent: 'center',
      ...goldGlow,
    },
    brandText: {
      fontFamily: FONT_SERIF,
      fontSize: 18,
      fontWeight: '700',
      color: C.ink,
      letterSpacing: 0.4,
    },
    brandSub: {
      fontSize: 10,
      color: C.muted,
      marginTop: 2,
      letterSpacing: 1.2,
      textTransform: 'uppercase',
    },

    // ---------- type ----------
    eyebrow: {
      fontSize: 11,
      fontWeight: '700',
      color: C.goldDeep,
      letterSpacing: 2,
      textTransform: 'uppercase',
      marginBottom: SP.sm,
    },
    h2: {
      fontFamily: FONT_SERIF,
      fontSize: 30,
      lineHeight: 36,
      fontWeight: '700',
      color: C.ink,
      marginBottom: SP.md,
    },
    sectionHeader: {
      fontFamily: FONT_SERIF,
      fontSize: 18,
      fontWeight: '700',
      color: C.ink,
      marginBottom: 10,
    },
    stepRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      paddingBottom: SP.md - 2,
      marginBottom: SP.md - 2,
      borderBottomWidth: 1,
      borderBottomColor: C.hairline,
    },
    stepNum: { fontFamily: FONT_SERIF, fontSize: 40, fontWeight: '700', color: C.gold },
    stepTitle: { fontFamily: FONT_SERIF, fontSize: 19, fontWeight: '700', color: C.ink, flex: 1 },

    // ---------- bars + pills ----------
    topBar: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: SP.lg - 4,
      paddingVertical: 12,
      backgroundColor: C.cream,
      borderBottomWidth: 1,
      borderBottomColor: C.hairline,
    },
    topBarTitle: { fontFamily: FONT_SERIF, fontSize: 21, fontWeight: '700', color: C.ink },
    langToggleMini: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingHorizontal: 13,
      minHeight: 38,
      minWidth: 38,
      borderRadius: 19,
      backgroundColor: C.beige,
      borderWidth: 1,
      borderColor: C.hairline,
    },
    langTextMini: { color: C.ink, fontSize: 12, fontWeight: '700', letterSpacing: 0.4 },
    contentArea: { padding: SP.lg - 4, paddingBottom: SP.xl + 16 },

    // ---------- dashboard + live news ----------
    dashHero: {
      height: 168,
      borderRadius: 26,
      marginBottom: SP.md,
      padding: SP.lg - 4,
      justifyContent: 'flex-end',
      overflow: 'hidden',
      ...lift,
    },
    dashHeroShade: {
      ...StyleSheet.absoluteFillObject,
      borderRadius: 26,
      backgroundColor: 'rgba(8,7,5,0.52)',
    },
    dashHeroEyebrow: {
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 2,
      textTransform: 'uppercase',
      color: '#E2C25A',
      marginBottom: 6,
    },
    dashHeroTitle: {
      fontFamily: FONT_SERIF,
      fontSize: 26,
      lineHeight: 31,
      fontWeight: '700',
      color: '#F6F0E4',
    },

    newBroadcastBanner: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      backgroundColor: C.goldSoft,
      borderWidth: 1.5,
      borderColor: C.gold,
      borderRadius: 20,
      padding: 14,
      marginBottom: SP.md,
      ...lift,
    },
    newBroadcastTitle: {
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 1,
      textTransform: 'uppercase',
      color: C.goldDeep,
    },
    newBroadcastHeading: {
      fontSize: 15,
      fontWeight: '800',
      color: C.ink,
      marginBottom: 2,
    },
    newBroadcastBody: {
      fontSize: 13,
      color: C.ink,
      lineHeight: 18,
    },
    newBroadcastCta: {
      fontSize: 12,
      fontWeight: '700',
      color: C.goldDeep,
      marginTop: 6,
    },

    newsHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 8,
    },
    newsBadge: {
      backgroundColor: C.goldSoft,
      color: C.goldDeep,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1,
      textTransform: 'uppercase',
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 10,
      overflow: 'hidden',
    },
    newsStoredBadge: {
      backgroundColor: C.beige,
      color: C.muted,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1,
      textTransform: 'uppercase',
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 10,
      overflow: 'hidden',
    },
    newsTimeText: { fontSize: 11, color: C.muted },

    newsFeedCard: {
      backgroundColor: C.card,
      borderWidth: 1,
      borderColor: C.hairline,
      borderRadius: 24,
      padding: SP.lg - 4,
      marginBottom: SP.md + 2,
      ...lift,
    },
    newsFeedCardLatest: {
      borderColor: C.gold,
      borderWidth: 1.5,
    },
    newsFeedTitle: {
      fontFamily: FONT_SERIF,
      fontSize: 20,
      fontWeight: '700',
      color: C.ink,
      marginTop: 10,
      marginBottom: 6,
    },
    newsFeedBody: {
      fontSize: 14,
      color: C.ink,
      lineHeight: 21,
      marginTop: 10,
    },
    newsReactionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginTop: 14,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: C.hairline,
    },
    newsReactionBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 14,
      backgroundColor: C.beige,
      borderWidth: 1,
      borderColor: C.hairline,
    },
    newsReactionBtnLiked: {
      backgroundColor: C.gold,
      borderColor: C.gold,
    },
    newsReactionBtnDisliked: {
      backgroundColor: C.dangerBg,
      borderColor: C.dangerBorder,
    },
    newsReactionText: {
      fontSize: 13,
      fontWeight: '700',
      color: C.ink,
    },
    newsCommentToggleBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      marginLeft: 'auto',
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 12,
      backgroundColor: C.beige,
    },
    newsCommentCounterText: {
      fontSize: 12,
      fontWeight: '700',
      color: C.ink,
    },
    newsCommentsBox: {
      marginTop: 12,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: C.hairline,
      gap: 8,
    },
    newsCommentItem: {
      backgroundColor: C.beige,
      borderRadius: 14,
      padding: 10,
    },
    newsCommentMeta: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 3,
    },
    newsCommentAuthor: {
      fontSize: 12,
      fontWeight: '800',
      color: C.goldDeep,
    },
    newsCommentTime: {
      fontSize: 10,
      color: C.muted,
    },
    newsCommentText: {
      fontSize: 13,
      color: C.ink,
      lineHeight: 18,
    },
    newsCommentInputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 4,
    },
    newsCommentInput: {
      flex: 1,
      borderWidth: 1,
      borderColor: C.hairline,
      borderRadius: 14,
      paddingHorizontal: 14,
      minHeight: 44,
      fontSize: 13,
      backgroundColor: C.inputBg,
      color: C.ink,
    },
    newsCommentSendBtn: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: C.gold,
      alignItems: 'center',
      justifyContent: 'center',
      ...goldGlow,
    },

    departureAlertBanner: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      backgroundColor: C.goldSoft,
      borderWidth: 1,
      borderColor: C.gold,
      borderRadius: 18,
      padding: 14,
      marginBottom: SP.md,
    },
    departureAlertTitle: {
      fontSize: 12,
      fontWeight: '800',
      color: C.goldDeep,
      marginBottom: 3,
      letterSpacing: 0.4,
    },
    departureAlertBody: { fontSize: 13, fontWeight: '500', color: C.ink, lineHeight: 19 },

    searchBarContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: C.card,
      borderRadius: 16,
      paddingHorizontal: 16,
      minHeight: 54,
      marginBottom: SP.lg,
      borderWidth: 1,
      borderColor: C.hairline,
    },
    searchInput: { flex: 1, color: C.ink, fontSize: 15 },
    emptyBox: {
      backgroundColor: C.card,
      padding: SP.lg,
      borderRadius: 22,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: C.hairline,
    },
    emptyText: { color: C.muted, fontSize: 14, textAlign: 'center', lineHeight: 22 },

    tripCard: {
      backgroundColor: C.card,
      padding: SP.lg - 4,
      paddingTop: SP.lg - 2,
      borderRadius: 24,
      marginBottom: SP.md + 2,
      borderWidth: 1,
      borderColor: C.hairline,
      overflow: 'hidden',
      ...lift,
    },
    tripAccent: { position: 'absolute', top: 0, left: 0, right: 0, height: 3, backgroundColor: C.gold },
    tripRouteTitle: {
      fontFamily: FONT_SERIF,
      fontSize: 21,
      lineHeight: 26,
      fontWeight: '700',
      color: C.ink,
      flex: 1,
      paddingRight: 10,
    },
    tripFareText: { fontFamily: FONT_SERIF, fontSize: 21, fontWeight: '700', color: C.goldDeep },
    tripMetaText: { fontSize: 13, color: C.muted, marginBottom: SP.xs, lineHeight: 20 },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6, marginBottom: 10 },
    infoChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 14,
      backgroundColor: C.beige,
    },
    infoChipGold: { backgroundColor: C.goldSoft },
    infoChipText: { fontSize: 12, fontWeight: '700', color: C.ink },
    selectSeatsBtn: {
      flexDirection: 'row',
      gap: 10,
      backgroundColor: C.gold,
      minHeight: BTN_HEIGHT,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: SP.md - 4,
      ...goldGlow,
    },
    selectSeatsBtnText: { color: C.onGold, fontWeight: '800', fontSize: 15, letterSpacing: 0.3 },

    // ---------- seat map ----------
    legendRow: { flexDirection: 'row', gap: 18, marginBottom: SP.md },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    legendDot: { width: 14, height: 14, borderRadius: 5, borderWidth: 1 },
    legendText: { fontSize: 12, color: C.muted, fontWeight: '600' },
    busShell: {
      backgroundColor: C.card,
      borderRadius: 30,
      borderWidth: 1,
      borderColor: C.hairline,
      paddingHorizontal: 10,
      paddingTop: 10,
      paddingBottom: 14,
      marginBottom: SP.lg - 4,
      ...lift,
    },
    busFront: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 12,
      marginBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor: C.hairline,
    },
    busFrontText: { fontSize: 10, letterSpacing: 3, fontWeight: '800', color: C.goldDeep },
    seatRow: { flexDirection: 'row', marginBottom: 8 },
    aisle: { width: 22 },
    seatTile: {
      flex: 1,
      marginHorizontal: 4,
      height: 62,
      borderRadius: 16,
      backgroundColor: C.inputBg,
      borderWidth: 1,
      borderColor: C.hairline,
      alignItems: 'center',
      justifyContent: 'center',
    },
    seatTileSelected: { backgroundColor: C.gold, borderColor: C.gold, ...goldGlow },
    seatTileTaken: { backgroundColor: C.takenBg, borderColor: C.takenBg },
    seatTileLabel: { fontSize: 14, fontWeight: '800', color: C.ink },
    seatTilePrice: { fontSize: 10, color: C.muted, marginTop: 3, fontWeight: '600' },

    // ---------- cards / forms ----------
    cardBox: {
      backgroundColor: C.card,
      padding: SP.lg - 4,
      borderRadius: 24,
      marginBottom: SP.md + 2,
      borderWidth: 1,
      borderColor: C.hairline,
      ...lift,
    },
    headerTitle: {
      fontFamily: FONT_SERIF,
      fontSize: 32,
      lineHeight: 38,
      fontWeight: '700',
      color: C.ink,
      marginBottom: SP.xs,
    },
    subTitle: { fontSize: 15, color: C.muted, marginBottom: SP.md, lineHeight: 24 },
    label: {
      fontSize: 12,
      fontWeight: '700',
      color: C.muted,
      marginBottom: 8,
      letterSpacing: 0.4,
    },
    input: {
      borderWidth: 1,
      borderColor: C.hairline,
      borderRadius: 16,
      paddingHorizontal: 16,
      minHeight: 54,
      fontSize: 15,
      marginBottom: 12,
      backgroundColor: C.inputBg,
      color: C.ink,
    },
    channelChip: {
      flex: 1,
      minHeight: 50,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: C.hairline,
      backgroundColor: C.beige,
      alignItems: 'center',
      justifyContent: 'center',
    },
    channelChipActive: { borderColor: C.gold, backgroundColor: C.goldSoft },
    channelChipText: { fontSize: 14, fontWeight: '700', color: C.muted },
    channelChipTextActive: { color: C.goldDeep },
    accountInfoBox: {
      backgroundColor: C.beige,
      borderRadius: 18,
      padding: 16,
      marginBottom: SP.md - 2,
      gap: 6,
    },
    accountInfoLine: { fontSize: 13, color: C.muted },
    attachReceiptBtn: {
      borderWidth: 1,
      borderColor: C.gold,
      paddingHorizontal: 14,
      minHeight: 46,
      justifyContent: 'center',
      borderRadius: 14,
    },
    attachReceiptText: { fontSize: 13, fontWeight: '700', color: C.goldDeep },
    receiptPreview: {
      width: '100%',
      height: 160,
      borderRadius: 18,
      marginBottom: SP.md - 4,
      borderWidth: 1,
      borderColor: C.hairline,
    },
    inlineTotalRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 14,
      borderTopWidth: 1,
      borderTopColor: C.hairline,
      marginBottom: 12,
    },
    inlineTotalLabel: { fontSize: 14, fontWeight: '600', color: C.muted },
    inlineTotalValue: { fontFamily: FONT_SERIF, fontSize: 26, fontWeight: '700', color: C.goldDeep },
    errorBox: {
      backgroundColor: C.dangerBg,
      borderWidth: 1,
      borderColor: C.dangerBorder,
      padding: 12,
      borderRadius: 14,
      marginBottom: 12,
    },
    errorText: { color: C.danger, fontSize: 13, fontWeight: '700' },
    payBtn: {
      backgroundColor: C.gold,
      minHeight: BTN_HEIGHT,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: SP.md,
      ...goldGlow,
    },
    payBtnText: {
      color: C.onGold,
      fontWeight: '800',
      fontSize: 15,
      textAlign: 'center',
      letterSpacing: 0.3,
    },

    // ---------- ticket / receipt ----------
    ticketCard: {
      backgroundColor: C.card,
      borderRadius: 28,
      padding: SP.lg,
      borderWidth: 1,
      borderColor: C.hairline,
      ...lift,
    },
    ticketHeader: {
      fontFamily: FONT_SERIF,
      fontSize: 28,
      fontWeight: '700',
      color: C.ink,
      textAlign: 'center',
    },
    ticketSub: {
      fontSize: 12,
      color: C.muted,
      textAlign: 'center',
      marginTop: 4,
      letterSpacing: 1,
      textTransform: 'uppercase',
    },
    divider: { height: 1, backgroundColor: C.hairline, marginVertical: SP.md },
    receiptRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
    receiptLabel: { fontSize: 14, color: C.muted },
    receiptValue: { fontSize: 14, fontWeight: '700', color: C.ink },
    receiptValueGreen: { fontFamily: FONT_SERIF, fontSize: 20, fontWeight: '700', color: C.goldDeep },
    manifestPassengerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: C.beige,
      padding: 14,
      borderRadius: 16,
      marginBottom: SP.sm,
    },
    manifestSeatBadge: { fontSize: 12, fontWeight: '800', color: C.goldDeep, letterSpacing: 0.4 },
    manifestNameText: { fontSize: 14, fontWeight: '700', color: C.ink },
    manifestPhoneText: { fontSize: 13, color: C.muted },
    pdfButton: {
      flexDirection: 'row',
      gap: 8,
      borderWidth: 1,
      borderColor: C.ink,
      minHeight: BTN_HEIGHT,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pdfButtonText: { color: C.ink, fontWeight: '700', fontSize: 14 },
    returnDashboardBtn: {
      backgroundColor: C.gold,
      minHeight: BTN_HEIGHT,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      ...goldGlow,
    },
    returnDashboardText: { color: C.onGold, fontWeight: '800', fontSize: 15 },

    // ---------- my tickets ----------
    luxuryTicketCard: {
      backgroundColor: C.card,
      padding: SP.lg - 4,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: C.hairline,
      marginBottom: SP.md + 2,
      ...lift,
    },
    cardHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    chapaVerifiedBadge: {
      backgroundColor: C.goldSoft,
      color: C.goldDeep,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.2,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 10,
      overflow: 'hidden',
    },
    xDismissBtn: {
      backgroundColor: C.beige,
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    luxuryRouteText: {
      fontFamily: FONT_SERIF,
      color: C.ink,
      fontSize: 20,
      fontWeight: '700',
      flex: 1,
      paddingRight: 8,
    },
    luxuryPriceText: { fontFamily: FONT_SERIF, color: C.goldDeep, fontSize: 20, fontWeight: '700' },
    luxuryDivider: { height: 1, backgroundColor: C.hairline, marginVertical: 12 },
    tripDetailGrid: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: SP.sm,
      marginBottom: 12,
    },
    detailItem: { flex: 1 },
    detailLabel: {
      color: C.muted,
      fontSize: 10,
      marginBottom: 4,
      letterSpacing: 1,
      textTransform: 'uppercase',
    },
    detailVal: { color: C.ink, fontSize: 13, fontWeight: '700' },
    timeBox: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: SP.md - 2 },
    timeText: { color: C.muted, fontSize: 13 },
    mapButtonLuxury: {
      borderWidth: 1,
      borderColor: C.gold,
      minHeight: 50,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    mapButtonText: { color: C.goldDeep, fontSize: 13, fontWeight: '800', letterSpacing: 0.3 },

    // ---------- profile ----------
    profileHeaderBanner: {
      backgroundColor: C.dark,
      paddingVertical: SP.xl + 4,
      alignItems: 'center',
      borderBottomLeftRadius: 32,
      borderBottomRightRadius: 32,
    },
    avatarContainer: { marginBottom: 12 },
    avatarCircle: {
      width: 92,
      height: 92,
      borderRadius: 46,
      backgroundColor: C.cream,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 3,
      borderColor: C.gold,
      ...goldGlow,
    },
    profileNameText: { fontFamily: FONT_SERIF, color: C.onDark, fontSize: 24, fontWeight: '700' },
    menuRowItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: C.cream,
      paddingHorizontal: SP.lg - 4,
      minHeight: 62,
      borderBottomWidth: 1,
      borderBottomColor: C.hairline,
    },
    menuRowText: { fontSize: 15, fontWeight: '600', color: C.ink },
    expandableFormBox: {
      backgroundColor: C.card,
      padding: SP.lg - 4,
      borderBottomWidth: 1,
      borderBottomColor: C.hairline,
    },
    formBoxHeading: {
      fontFamily: FONT_SERIF,
      fontSize: 19,
      fontWeight: '700',
      color: C.ink,
      marginBottom: 12,
    },
    luxuryInputField: {
      borderWidth: 1,
      borderColor: C.hairline,
      borderRadius: 16,
      paddingHorizontal: 16,
      minHeight: 54,
      fontSize: 15,
      marginBottom: 12,
      backgroundColor: C.inputBg,
      color: C.ink,
    },
    glowPrimaryBtn: {
      backgroundColor: C.gold,
      minHeight: BTN_HEIGHT,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: SP.xs,
      ...goldGlow,
    },
    glowPrimaryBtnText: { color: C.onGold, fontWeight: '800', fontSize: 15 },

    // ---------- cms / drawer ----------
    cmsHeaderBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: SP.lg - 4,
      paddingVertical: 14,
      backgroundColor: C.cream,
      borderBottomWidth: 1,
      borderBottomColor: C.hairline,
    },
    cmsCloseBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    cmsCloseText: { fontSize: 13, fontWeight: '700', color: C.ink },
    cmsHeaderTitle: { fontFamily: FONT_SERIF, fontSize: 19, fontWeight: '700', color: C.ink },
    cmsContentArea: { padding: SP.lg - 4 },
    cmsCard: {
      backgroundColor: C.card,
      padding: SP.lg - 2,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: C.hairline,
    },
    cmsBodyText: { fontSize: 16, color: C.muted, lineHeight: 27 },
    modalBackdrop: {
      flex: 1,
      backgroundColor: C.overlay,
      justifyContent: 'center',
      padding: SP.lg - 4,
    },
    drawerCard: {
      backgroundColor: C.cream,
      borderRadius: 28,
      padding: SP.lg - 2,
      borderWidth: 1,
      borderColor: C.hairline,
    },
    drawerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 18,
      borderBottomWidth: 1,
      borderBottomColor: C.hairline,
    },
    drawerFooter: {
      fontSize: 11,
      color: C.muted,
      textAlign: 'center',
      marginTop: SP.lg - 4,
      letterSpacing: 0.3,
    },

    // ---------- bottom nav ----------
    bottomNav: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      paddingTop: 10,
      paddingBottom: 14,
      backgroundColor: C.cream,
      borderTopWidth: 1,
      borderTopColor: C.hairline,
    },
    navItem: { alignItems: 'center', gap: 4, minWidth: 68, minHeight: 46, justifyContent: 'center' },
    navText: { color: C.muted, fontSize: 11, fontWeight: '700', letterSpacing: 0.4 },
    navBadge: {
      position: 'absolute',
      top: -5,
      right: -9,
      minWidth: 16,
      height: 16,
      borderRadius: 8,
      backgroundColor: C.gold,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 3,
    },
    navBadgeText: {
      fontSize: 9,
      fontWeight: '800',
      color: C.onGold,
    },
  });
}

type Styles = ReturnType<typeof makeStyles>;
const ThemeContext = createContext<{
  C: Theme;
  styles: Styles;
  mode: ThemeMode;
  toggleTheme: () => void;
}>({
  C: THEMES.ivory,
  styles: makeStyles(THEMES.ivory),
  mode: 'ivory',
  toggleTheme: () => {},
});
const useTheme = () => useContext(ThemeContext);

const SCHEDULED_ALERTS_KEY = '@felege_scheduled_10m_alerts';
const LAST_SEEN_NEWS_ID_KEY = '@felege_last_seen_news_id';
const NEWS_ENGAGEMENT_KEY = '@felege_news_engagement_v1';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

function getApiBaseUrls(): string[] {
  const env = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (env) return [env.replace(/\/+$/, '')];

  if (Platform.OS === 'web') return ['http://localhost:3000'];

  const hostUri = Constants.expoConfig?.hostUri;
  const host = hostUri ? hostUri.split(':')[0] : '127.0.0.1';
  return [`http://${host}:3000`];
}

async function fetchJsonWithFallback(path: string, init?: RequestInit): Promise<any> {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const isRead = !init?.method || init.method.toUpperCase() === 'GET';
  const bases = getApiBaseUrls();
  const targets = isRead ? bases : bases.slice(0, 1);
  let lastError: any = new Error('Unable to reach backend server.');

  for (const baseUrl of targets) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(`${baseUrl}${cleanPath}`, { ...init, signal: controller.signal });
      if (response.ok) return await response.json();
      lastError = new Error(`Request failed with status ${response.status}`);
    } catch (err) {
      lastError = err;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError;
}

function parseSqlTimestamp(value: any): Date | null {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  const str = String(value).trim();
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(str)
    ? str.replace(' ', 'T')
    : str;
  const d = new Date(normalized);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatDateTimeWithSeconds(value: any): string {
  const parsed = parseSqlTimestamp(value);
  if (!parsed) return String(value || '');
  return parsed.toLocaleString(undefined, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function parseLocalizedRouteName(
  rawRoute: any,
  lang: 'en' | 'am',
  origin?: string,
  dest?: string
): string {
  if (rawRoute && typeof rawRoute === 'object') {
    return (
      rawRoute[lang] ||
      rawRoute.en ||
      rawRoute.am ||
      `${origin || 'Origin'} ➔ ${dest || 'Destination'}`
    );
  }

  if (typeof rawRoute === 'string') {
    const trimmed = rawRoute.trim();
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed);
        return (
          parsed?.[lang] ||
          parsed?.en ||
          parsed?.am ||
          `${origin || 'Origin'} ➔ ${dest || 'Destination'}`
        );
      } catch {
        // fall through
      }
    }
    if (trimmed) return trimmed;
  }

  return `${origin || 'Origin'} ➔ ${dest || 'Destination'}`;
}

function resolveNewsPlaceholders(template: string, user: any, latestTicket?: any): string {
  const passengerName =
    latestTicket?.passenger_name ||
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') ||
    user?.name ||
    'Passenger';
  const plate = latestTicket?.plate_number || latestTicket?.bus_name || 'Assigned Bus';
  const seat = latestTicket?.seat_number || 'Reserved';
  const route =
    latestTicket?.origin_city && latestTicket?.dest_city
      ? `${latestTicket.origin_city} ➔ ${latestTicket.dest_city}`
      : 'Your Route';

  return String(template || '')
    .replace(/\{name\}/gi, passengerName)
    .replace(/\{plate\}/gi, plate)
    .replace(/\{seat\}/gi, String(seat))
    .replace(/\{route\}/gi, route);
}

function isTripActiveAndAvailable(trip: any): boolean {
  const status = String(trip?.status || 'SCHEDULED').toUpperCase();
  if (status === 'COMPLETED' || status === 'CANCELLED') {
    return false;
  }

  const postedDate = parseSqlTimestamp(trip?.created_at || trip?.departure_time);
  if (postedDate) {
    const twentyFourHoursMs = 24 * 60 * 60 * 1000;
    if (Date.now() - postedDate.getTime() > twentyFourHoursMs) {
      return false;
    }
  }

  const capacity = Number(trip?.bus_capacity ?? trip?.capacity ?? 18);
  const bookedCount = Array.isArray(trip?.booked_seats) ? trip.booked_seats.length : 0;
  const remaining =
    trip?.available_seats !== undefined && trip?.available_seats !== null
      ? Number(trip.available_seats)
      : capacity - bookedCount;

  return remaining > 0;
}

async function ensureNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('departure-alerts', {
      name: 'Bus Departure Alerts & News',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      sound: 'default',
    });
  }

  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;

  const requested = await Notifications.requestPermissionsAsync();
  return Boolean(requested.granted);
}

async function scheduleTenMinuteLocalAlertsForTrips(tripsList: any[], lang: 'en' | 'am') {
  if (Platform.OS === 'web' || !Array.isArray(tripsList) || tripsList.length === 0) return;

  const hasPermission = await ensureNotificationPermissions();
  if (!hasPermission) return;

  let scheduledMap: Record<string, string> = {};
  try {
    const raw = await AsyncStorage.getItem(SCHEDULED_ALERTS_KEY);
    if (raw) scheduledMap = JSON.parse(raw);
  } catch {
    scheduledMap = {};
  }

  const now = Date.now();
  const tenMinutesMs = 10 * 60 * 1000;
  let updated = false;

  for (const tr of tripsList) {
    if (!tr?.id || !tr?.departure_time) continue;
    const depDate = parseSqlTimestamp(tr.departure_time);
    if (!depDate) continue;

    const alertTimeMs = depDate.getTime() - tenMinutesMs;
    const key = `${tr.id}_${depDate.toISOString()}`;

    if (scheduledMap[key]) continue;
    if (alertTimeMs <= now) continue;

    const routeLabel = parseLocalizedRouteName(tr.route_name, lang, tr.origin_city, tr.dest_city);
    const busLabel = tr.plate_number || tr.bus_name || '';

    const title =
      lang === 'am' ? '⏰ ከመነሻ 10 ደቂቃ ቀርቷል' : '⏰ 10 Minutes Until Bus Departure';

    const body =
      lang === 'am'
        ? `${routeLabel} (${busLabel}) ከመነሻ ጣቢያ ለመነሳት 10 ደቂቃ ቀርቷል። እባክዎ አሁኑኑ ይግቡ።`
        : `10 minutes left until ${routeLabel} (${busLabel}) leaves the starting terminal. Please board immediately.`;

    try {
      const notifId = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          sound: 'default',
          ...(Platform.OS === 'android' ? { channelId: 'departure-alerts' } : {}),
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: new Date(alertTimeMs),
        },
      });
      scheduledMap[key] = notifId;
      updated = true;
    } catch {
      // ignore individual schedule errors
    }
  }

  if (updated) {
    await AsyncStorage.setItem(SCHEDULED_ALERTS_KEY, JSON.stringify(scheduledMap)).catch(() => {});
  }
}

const translations = {
  en: {
    welcome: 'Welcome to Felegegion Bus',
    brand: 'FELEGE GION',
    loginTitle: 'Passenger Executive Portal',
    signupTitle: 'Create Account',
    phonePlaceholder: 'Phone Number (e.g. 0911223344)',
    passwordPlaceholder: 'Password',
    confirmPasswordPlaceholder: 'Confirm Password',
    firstNamePlaceholder: 'First Name',
    lastNamePlaceholder: 'Last Name',
    loginBtn: 'Sign In',
    signupBtn: 'Register Account',
    switchToSignup: "Don't have an account? Sign Up",
    switchToLogin: 'Already have an account? Sign In',
    dashboard: 'Dashboard',
    newsTab: 'News',
    myTickets: 'My Tickets',
    profile: 'Profile',
    logout: 'Log Out',
    searchPlaceholder: 'Search cities, terminals, buses...',
    allRoutes: 'All Luxury Routes',
    noTrips: 'No active trips found in database.',
    selectSeats: 'Select Seats',
    backToTrips: '← Back to Routes',
    seatSelectionTitle: 'Select Bus Seats',
    seatSubtitle: 'Tap seats to reserve your space.',
    passengerDetailsTitle: 'Passenger Manifest Details',
    fullNameLabel: 'Full Legal Name',
    phoneLabel: 'Mobile Contact',
    availableSeatsLabel: 'Available Seats:',
    startingTime: 'Starting Time:',
    brandSubtitle: 'Luxury Intercity Travel',
    eyebrowRoutes: "Today's departures",
    step1Eyebrow: 'Step 1 · Choose seats',
    drawerFooter: '© 2026 Felege Gion. Secure travel bookings enabled.',
    greeting: 'Welcome back',
    heroEyebrow: 'First-class intercity travel',
    heroTitle: 'Arrive in refined comfort.',
    legendAvail: 'Available',
    legendSelected: 'Selected',
    legendTaken: 'Taken',
    frontLabel: 'FRONT',
    newsSectionTitle: 'News',
    newNewsAlertTitle: 'Update',
    newNewsBannerTitle: 'NEW BROADCAST',
    tapToOpenNews: 'Tap to view in News, react & comment →',
    latestUpdateBadge: 'LATEST UPDATE',
    storedNewsBadge: 'STORED UPDATE',
    commentsLabel: 'Comments',
    commentPlaceholder: 'Write a comment on this update...',
    noNewsYet: 'No updates published yet.',

    profileTitle: 'Executive Profile',
    accountSettings: 'Account & Security Controls',
    saveChanges: 'Save Secure Changes',
    successMsg: 'Profile successfully synchronized with database!',
    closeSection: 'Collapse Panel',

    myTicketsTitle: 'My Booked Tickets',
    verifiedPayment: 'VERIFIED PAYMENT PROOF',
    searchTicketsPlaceholder: 'Search by route, destination or targa...',
    viewMap: 'View Route on Google Maps',
    noTickets: 'No tickets found in your account history.',
    seatNum: 'Seat Number',
    passenger: 'Passenger',
    busPlate: 'Bus Targa',
    departureTime: 'Departure Time',
    successPayment: 'Booking Confirmed!',
    chapaReceipt: 'Verified Unique Receipt Proof',
    transactionRef: 'Reference:',
    paymentMethod: 'Channel:',
    totalPaid: 'Total Amount:',
    returnDashboard: 'Return to Dashboard',
    downloadPdf: 'Download / Print PDF Receipt',

    contactUs: 'Contact Us',
    aboutUs: 'About Us',
    termsConditions: 'Terms & Conditions',
    privacyPolicy: 'Privacy Policy',
    closePage: 'Close & Return',
  },
  am: {
    welcome: 'እንኳን ወደ ፈለገ ጊዮን አውቶቡስ በደህና መጡ',
    brand: 'ፈለገ ጊዮን',
    loginTitle: 'የተሳፋሪ መግቢያ ፖርታል',
    signupTitle: 'አካውንት ይፍጠሩ',
    phonePlaceholder: 'ስልክ ቁጥር (ምሳሌ 0911223344)',
    passwordPlaceholder: 'ሚስጥር ቁጥር (Password)',
    confirmPasswordPlaceholder: 'ሚስጥር ቁጥር ያረጋግጡ',
    firstNamePlaceholder: 'ስም',
    lastNamePlaceholder: 'የአባት ስም',
    loginBtn: 'ግባ',
    signupBtn: 'ይመዝገቡ',
    switchToSignup: 'አካውንት የለዎትም? ይመዝገቡ',
    switchToLogin: 'አካውንት አለዎት? ይግቡ',
    dashboard: 'ዋና ገጽ',
    newsTab: 'ዜና',
    myTickets: 'ቲኬቶቼ',
    profile: 'መገለጫ',
    logout: 'ውጣ',
    searchPlaceholder: 'ከተሞችን፣ ተርሚናሎችን ፈልግ...',
    allRoutes: 'ሁሉም የቅንጦት መስመሮች',
    noTrips: 'ምንም ንቁ ጉዞዎች አልተገኙም።',
    selectSeats: 'መቀመጫ ይምረጡ',
    backToTrips: '← ወደ ጉዞዎች ተመለስ',
    seatSelectionTitle: 'የአውቶቡስ መቀመጫ ይምረጡ',
    seatSubtitle: 'ቦታዎን ለመያዝ መቀመጫዎቹን ይጫኑ።',
    passengerDetailsTitle: 'የተሳፋሪ መረጃ',
    fullNameLabel: 'ሙሉ ስም',
    phoneLabel: 'ስልክ ቁጥር',
    availableSeatsLabel: 'ቀሪ መቀመጫዎች:',
    startingTime: 'የመነሻ ሰዓት:',
    brandSubtitle: 'የቅንጦት ከተማ-ለከተማ ጉዞ',
    eyebrowRoutes: 'የዛሬ ጉዞዎች',
    step1Eyebrow: 'ደረጃ 1 · መቀመጫ ይምረጡ',
    drawerFooter: '© 2026 ፈለገ ጊዮን። ደህንነቱ የተጠበቀ ቦታ ማስያዝ።',
    greeting: 'እንኳን ደህና መጡ',
    heroEyebrow: 'የመጀመሪያ ደረጃ ከተማ-ለከተማ ጉዞ',
    heroTitle: 'በተመረጠ ምቾት ይድረሱ።',
    legendAvail: 'ክፍት',
    legendSelected: 'የተመረጠ',
    legendTaken: 'ተይዟል',
    frontLabel: 'ፊት',
    newsSectionTitle: 'ዜና',
    newNewsAlertTitle: 'ማስታወቂያ',
    newNewsBannerTitle: 'አዲስ ማስታወቂያ ተለጥፏል',
    tapToOpenNews: 'ወደ ዜና ለመሄድ እና አስተያየት ለመስጠት ይጫኑ →',
    latestUpdateBadge: 'አዲስ ዜና',
    storedNewsBadge: 'የቆየ ዜና',
    commentsLabel: 'አስተያየቶች',
    commentPlaceholder: 'በዚህ ዜና ላይ አስተያየት ይጻፉ...',
    noNewsYet: 'እስካሁን ምንም ማስታወቂያ አልተለጠፈም።',

    profileTitle: 'የተሳፋሪ መገለጫ',
    accountSettings: 'የአካውንት እና ደህንነት መቆጣጠሪያ',
    saveChanges: 'ለውጦችን መዝግብ',
    successMsg: 'መረጃው በተሳካ ሁኔታ ተሻሽሏል!',
    closeSection: 'ዝጋ',

    myTicketsTitle: 'የያዟቸው ቲኬቶች',
    verifiedPayment: 'የተረጋገጠ የክፍያ ማስረጃ',
    searchTicketsPlaceholder: 'በመስመር፣ መድረሻ ወይም ታርጋ ፈልግ...',
    viewMap: 'ጉዞውን በ Google ካርታ ይመልከቱ',
    noTickets: 'በመለያዎ ታሪክ ውስጥ ምንም ቲኬቶች አልተገኙም።',
    seatNum: 'መቀመጫ ቁጥር',
    passenger: 'ተሳፋሪ',
    busPlate: 'የባስ ታርጋ',
    departureTime: 'የመነሻ ሰዓት',
    successPayment: 'ቦታዎ ተይዟል!',
    chapaReceipt: 'የተረጋገጠ ልዩ የደረሰኝ ማስረጃ',
    transactionRef: 'ማጣቀሻ:',
    paymentMethod: 'የክፍያ ዘዴ:',
    totalPaid: 'አጠቃላይ መጠን:',
    returnDashboard: 'ወደ ዳሽቦርድ ተመለስ',
    downloadPdf: 'ፒዲኤፍ ደረሰኝ አውርድ / አትም',

    contactUs: 'ያግኙን',
    aboutUs: 'ስለ እኛ',
    termsConditions: 'አጠቃቀም ደንቦች',
    privacyPolicy: 'የግላዊነት ፖሊሲ',
    closePage: 'ዝጋ እና ተመለስ',
  },
};

const LanguageContext = createContext<{
  lang: 'en' | 'am';
  setLang: (l: 'en' | 'am') => void;
  t: typeof translations.en;
}>({
  lang: 'en',
  setLang: () => {},
  t: translations.en,
});

const AuthContext = createContext<{
  currentUser: any;
  setCurrentUser: (user: any) => void;
  logout: () => Promise<void>;
}>({
  currentUser: null,
  setCurrentUser: () => {},
  logout: async () => {},
});

const NewsContext = createContext<{
  newsList: any[];
  latestUserTicket: any;
  unreadNewsCount: number;
  newNewsBanner: any | null;
  dismissNewsBanner: () => void;
  markNewsAsSeen: () => Promise<void>;
  refreshNews: () => Promise<void>;
  toggleNewsReaction: (newsId: number, reaction: 'LIKE' | 'DISLIKE') => Promise<void>;
  addNewsComment: (newsId: number, text: string) => Promise<boolean>;
}>({
  newsList: [],
  latestUserTicket: null,
  unreadNewsCount: 0,
  newNewsBanner: null,
  dismissNewsBanner: () => {},
  markNewsAsSeen: async () => {},
  refreshNews: async () => {},
  toggleNewsReaction: async () => {},
  addNewsComment: async () => false,
});

function ThemeToggle({ onImage }: { onImage?: boolean }) {
  const { C, styles, mode, toggleTheme } = useTheme();
  const Icon = mode === 'noir' ? Sun : Moon;
  return (
    <TouchableOpacity
      onPress={toggleTheme}
      style={[styles.langToggleMini, onImage && styles.pillOnImage]}
      accessibilityLabel="Toggle colour theme"
    >
      <Icon size={14} color={onImage ? '#F6F0E4' : C.goldDeep} strokeWidth={1.75} />
    </TouchableOpacity>
  );
}

function AuthField({ icon, right, ...props }: any) {
  const { C, styles } = useTheme();
  return (
    <View style={styles.fieldWrap}>
      {icon}
      <TextInput
        style={styles.fieldInput}
        placeholderTextColor={C.placeholder}
        selectionColor={C.gold}
        {...props}
      />
      {right}
    </View>
  );
}

function BrandLockup({ onImage }: { onImage?: boolean }) {
  const { t } = useContext(LanguageContext);
  const { C, styles } = useTheme();
  return (
    <View style={styles.brandRow}>
      <View style={styles.brandTile}>
        <Bus size={22} color={C.onGold} strokeWidth={1.75} />
      </View>
      <View>
        <Text style={[styles.brandText, onImage && { color: '#F6F0E4' }]}>{t.brand}</Text>
        <Text style={[styles.brandSub, onImage && { color: 'rgba(246,240,228,0.78)' }]}>
          {t.brandSubtitle}
        </Text>
      </View>
    </View>
  );
}

function NewsScreen({ navigation }: any) {
  const { lang, setLang, t } = useContext(LanguageContext);
  const { C, styles } = useTheme();
  const { currentUser } = useContext(AuthContext);
  const {
    newsList,
    latestUserTicket,
    markNewsAsSeen,
    refreshNews,
    toggleNewsReaction,
    addNewsComment,
  } = useContext(NewsContext);

  const [openCommentKeys, setOpenCommentKeys] = useState<{ [key: string]: boolean }>({});
  const [commentInputs, setCommentInputs] = useState<{ [key: string]: string }>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  useEffect(() => {
    void markNewsAsSeen();
  }, [newsList.length, markNewsAsSeen]);

  const toggleCommentsOpen = (key: string) => {
    setOpenCommentKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSendComment = async (newsItem: any, idx: number) => {
    const key = String(newsItem?.id ?? idx);
    const text = (commentInputs[key] || '').trim();
    if (!text) return;
    setSubmittingId(key);
    const ok = await addNewsComment(newsItem?.id ?? idx + 1, text);
    setSubmittingId(null);
    if (ok) {
      setCommentInputs((prev) => ({ ...prev, [key]: '' }));
      setOpenCommentKeys((prev) => ({ ...prev, [key]: true }));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Newspaper color={C.ink} size={22} />
          <Text style={styles.topBarTitle}>{t.newsSectionTitle}</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <ThemeToggle />
          <TouchableOpacity
            onPress={() => setLang(lang === 'en' ? 'am' : 'en')}
            style={styles.langToggleMini}
          >
            <Globe size={12} color={C.goldDeep} />
            <Text style={styles.langTextMini}>{lang === 'en' ? 'አማ' : 'EN'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.contentArea} keyboardShouldPersistTaps="handled">
        {newsList.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>{t.noNewsYet}</Text>
          </View>
        ) : (
          newsList.map((item, idx) => {
            const isLatest = idx === 0;
            const key = String(item?.id ?? idx);
            const comments = Array.isArray(item?.comments) ? item.comments : [];
            const isLiked = item?.user_reaction === 'LIKE';
            const isDisliked = item?.user_reaction === 'DISLIKE';
            const isCommentsOpen = Boolean(openCommentKeys[key]);
            const cleanTitle = String(item?.title || '').trim();

            return (
              <View
                key={key}
                style={[styles.newsFeedCard, isLatest && styles.newsFeedCardLatest]}
              >
                <View style={styles.newsHeaderRow}>
                  <Text style={isLatest ? styles.newsBadge : styles.newsStoredBadge}>
                    {isLatest ? `✨ ${t.latestUpdateBadge}` : t.storedNewsBadge}
                  </Text>
                  {item?.created_at ? (
                    <Text style={styles.newsTimeText}>
                      {formatDateTimeWithSeconds(item.created_at)}
                    </Text>
                  ) : null}
                </View>

                {cleanTitle ? (
                  <Text style={styles.newsFeedTitle}>{cleanTitle}</Text>
                ) : null}

                <Text style={styles.newsFeedBody}>
                  {resolveNewsPlaceholders(item?.message, currentUser, latestUserTicket)}
                </Text>

                <View style={styles.newsReactionRow}>
                  <TouchableOpacity
                    style={[
                      styles.newsReactionBtn,
                      isLiked && styles.newsReactionBtnLiked,
                    ]}
                    onPress={() => void toggleNewsReaction(item?.id ?? idx + 1, 'LIKE')}
                  >
                    <ThumbsUp
                      size={15}
                      color={isLiked ? C.onGold : C.ink}
                      strokeWidth={1.85}
                    />
                    <Text
                      style={[
                        styles.newsReactionText,
                        isLiked && { color: C.onGold },
                      ]}
                    >
                      {Number(item?.likes_count || 0)}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.newsReactionBtn,
                      isDisliked && styles.newsReactionBtnDisliked,
                    ]}
                    onPress={() => void toggleNewsReaction(item?.id ?? idx + 1, 'DISLIKE')}
                  >
                    <ThumbsDown
                      size={15}
                      color={isDisliked ? C.danger : C.ink}
                      strokeWidth={1.85}
                    />
                    <Text
                      style={[
                        styles.newsReactionText,
                        isDisliked && { color: C.danger },
                      ]}
                    >
                      {Number(item?.dislikes_count || 0)}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.newsCommentToggleBtn}
                    onPress={() => toggleCommentsOpen(key)}
                  >
                    <MessageSquare size={14} color={C.goldDeep} />
                    <Text style={styles.newsCommentCounterText}>
                      {comments.length} {t.commentsLabel}
                    </Text>
                  </TouchableOpacity>
                </View>

                {isCommentsOpen && (
                  <View style={styles.newsCommentsBox}>
                    {comments.map((c: any, cIdx: number) => (
                      <View key={c?.id ?? cIdx} style={styles.newsCommentItem}>
                        <View style={styles.newsCommentMeta}>
                          <Text style={styles.newsCommentAuthor}>
                            {c?.user_name || 'Passenger'}
                          </Text>
                          {c?.created_at ? (
                            <Text style={styles.newsCommentTime}>
                              {formatDateTimeWithSeconds(c.created_at)}
                            </Text>
                          ) : null}
                        </View>
                        <Text style={styles.newsCommentText}>{c?.comment_text || ''}</Text>
                      </View>
                    ))}

                    <View style={styles.newsCommentInputRow}>
                      <TextInput
                        style={styles.newsCommentInput}
                        placeholder={t.commentPlaceholder}
                        placeholderTextColor={C.placeholder}
                        value={commentInputs[key] || ''}
                        onChangeText={(txt) =>
                          setCommentInputs((prev) => ({ ...prev, [key]: txt }))
                        }
                      />
                      <TouchableOpacity
                        style={styles.newsCommentSendBtn}
                        disabled={submittingId === key}
                        onPress={() => void handleSendComment(item, idx)}
                      >
                        {submittingId === key ? (
                          <ActivityIndicator size="small" color={C.onGold} />
                        ) : (
                          <Send size={16} color={C.onGold} />
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Main')}>
          <Home size={20} color={C.muted} />
          <Text style={styles.navText}>{t.dashboard}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => void refreshNews()}>
          <Newspaper size={20} color={C.goldDeep} />
          <Text style={[styles.navText, { color: C.goldDeep }]}>{t.newsTab}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('MyTickets')}>
          <Ticket size={20} color={C.muted} />
          <Text style={styles.navText}>{t.myTickets}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Profile')}>
          <User size={20} color={C.muted} />
          <Text style={styles.navText}>{t.profile}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function CmsPageScreen({ route, navigation }: any) {
  const { t } = useContext(LanguageContext);
  const { C, styles } = useTheme();
  const { pageEndpoint, pageTitle } = route.params || {};
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchJsonWithFallback(`/api/v1/admin/${pageEndpoint}`)
      .then((data) => {
        if (!active) return;
        setContent(data?.content || data?.message || `No content available for ${pageTitle}.`);
      })
      .catch(() => {
        if (!active) return;
        setContent(`Unable to retrieve ${pageTitle} from backend at this moment.`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [pageEndpoint, pageTitle]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.cmsHeaderBar}>
        <TouchableOpacity style={styles.cmsCloseBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={20} color={C.ink} />
          <Text style={styles.cmsCloseText}>{t.closePage}</Text>
        </TouchableOpacity>
        <Text style={styles.cmsHeaderTitle}>{pageTitle}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.cmsContentArea}>
        {loading ? (
          <ActivityIndicator size="large" color={C.goldDeep} style={{ marginTop: 40 }} />
        ) : (
          <View style={styles.cmsCard}>
            <Text style={styles.cmsBodyText}>{content}</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function TicketScreen({ route, navigation }: any) {
  const { t } = useContext(LanguageContext);
  const { C, styles } = useTheme();
  const { receipt } = route.params || {};

  const handleDownloadPDF = () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.print();
    } else {
      Alert.alert('PDF Export', 'Receipt export triggered successfully.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.contentArea}>
        <View style={styles.ticketCard}>
          <CheckCircle2
            size={54}
            color={C.goldDeep}
            style={{ alignSelf: 'center', marginBottom: 10 }}
          />
          <Text style={styles.ticketHeader}>{t.successPayment}</Text>
          <Text style={styles.ticketSub}>{t.chapaReceipt}</Text>

          <View style={styles.divider} />

          <View style={styles.receiptRow}>
            <Text style={styles.receiptLabel}>{t.transactionRef}</Text>
            <Text style={styles.receiptValue}>{receipt?.txRef}</Text>
          </View>
          <View style={styles.receiptRow}>
            <Text style={styles.receiptLabel}>{t.paymentMethod}</Text>
            <Text style={styles.receiptValue}>{receipt?.method}</Text>
          </View>
          {receipt?.referralLink ? (
            <View style={styles.receiptRow}>
              <Text style={styles.receiptLabel}>Receipt Link:</Text>
              <Text style={[styles.receiptValue, { maxWidth: '62%' }]} numberOfLines={1}>
                {receipt.referralLink}
              </Text>
            </View>
          ) : null}
          <View style={styles.receiptRow}>
            <Text style={styles.receiptLabel}>{t.totalPaid}</Text>
            <Text style={styles.receiptValueGreen}>{receipt?.amount} ETB</Text>
          </View>

          <View style={styles.divider} />

          <Text style={[styles.sectionHeader, { marginBottom: 8 }]}>
            📋 Passenger Manifest ({receipt?.passengers?.length || 0} Seats)
          </Text>
          {(receipt?.passengers || []).map((p: any, idx: number) => (
            <View key={idx} style={styles.manifestPassengerRow}>
              <View>
                <Text style={styles.manifestSeatBadge}>Seat #{p.seatLabel}</Text>
                <Text style={styles.manifestNameText}>{p.name}</Text>
              </View>
              <Text style={styles.manifestPhoneText}>{p.phone}</Text>
            </View>
          ))}

          <View style={styles.divider} />

          <TouchableOpacity style={styles.pdfButton} onPress={handleDownloadPDF}>
            <Download size={16} color={C.ink} strokeWidth={1.75} />
            <Text style={styles.pdfButtonText}>{t.downloadPdf}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.returnDashboardBtn, { marginTop: 10 }]}
            onPress={() =>
              navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Main' }] }))
            }
          >
            <Text style={styles.returnDashboardText}>{t.returnDashboard}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function MyTicketsScreen({ navigation }: any) {
  const { lang, setLang, t } = useContext(LanguageContext);
  const { C, styles } = useTheme();
  const { currentUser } = useContext(AuthContext);
  const { unreadNewsCount, markNewsAsSeen } = useContext(NewsContext);
  const [searchQuery, setSearchQuery] = useState('');
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const activePhone: string =
    currentUser?.phone || (globalThis as any).__ACTIVE_USER__?.phone || '';

  const loadTickets = useCallback(async () => {
    const cleanPhone = String(activePhone || '').trim();
    if (!cleanPhone) {
      setTickets([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const data = await fetchJsonWithFallback(
        `/api/v1/admin/bookings/passenger?phone=${encodeURIComponent(cleanPhone)}`
      );
      setTickets(Array.isArray(data) ? data : []);
    } catch {
      setTickets([]);
    } finally {
      setLoading(false);
    }
  }, [activePhone]);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const removeTicket = (id: string) => {
    setTickets((prev) => prev.filter((item) => item.id !== id));
  };

  const filteredTickets = tickets.filter((item) => {
    const routeStr = `${item.origin_city || ''} ${item.dest_city || ''} ${
      item.route_name || ''
    }`.toLowerCase();
    const destStr = String(item.dest_city || '').toLowerCase();
    const targaStr = String(item.plate_number || '').toLowerCase();
    const nameStr = String(item.passenger_name || '').toLowerCase();
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      routeStr.includes(query) ||
      destStr.includes(query) ||
      targaStr.includes(query) ||
      nameStr.includes(query)
    );
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Ticket color={C.ink} size={22} />
          <Text style={styles.topBarTitle}>{t.myTicketsTitle}</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <ThemeToggle />
          <TouchableOpacity
            onPress={() => setLang(lang === 'en' ? 'am' : 'en')}
            style={styles.langToggleMini}
          >
            <Globe size={12} color={C.goldDeep} />
            <Text style={styles.langTextMini}>{lang === 'en' ? 'አማ' : 'EN'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.contentArea}>
        <View style={styles.searchBarContainer}>
          <Search size={18} color={C.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder={t.searchTicketsPlaceholder}
            placeholderTextColor={C.placeholder}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={C.goldDeep} style={{ marginTop: 40 }} />
        ) : filteredTickets.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>{t.noTickets}</Text>
          </View>
        ) : (
          filteredTickets.map((item) => {
            const origin = item.origin_city || 'Origin';
            const dest = item.dest_city || 'Destination';
            const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${origin} to ${dest}`
            )}`;

            return (
              <View key={item.id} style={styles.luxuryTicketCard}>
                <View style={styles.cardHeaderRow}>
                  <Text style={styles.chapaVerifiedBadge}>{t.verifiedPayment}</Text>
                  <TouchableOpacity style={styles.xDismissBtn} onPress={() => removeTicket(item.id)}>
                    <X size={14} color={C.danger} />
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
                  <Text style={styles.luxuryRouteText}>
                    {parseLocalizedRouteName(item.route_name, lang, origin, dest)}
                  </Text>
                  <Text style={styles.luxuryPriceText}>{item.base_price} ETB</Text>
                </View>

                <View style={styles.luxuryDivider} />

                <View style={styles.tripDetailGrid}>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>{t.busPlate}</Text>
                    <Text style={styles.detailVal}>{item.plate_number || item.bus_name || '-'}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>{t.seatNum}</Text>
                    <Text style={styles.detailVal}>Seat #{item.seat_number}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>{t.passenger}</Text>
                    <Text style={styles.detailVal}>{item.passenger_name}</Text>
                  </View>
                </View>

                {item.departure_time && (
                  <View style={styles.timeBox}>
                    <Clock size={14} color={C.goldDeep} />
                    <Text style={styles.timeText}>
                      {t.startingTime} {formatDateTimeWithSeconds(item.departure_time)}
                    </Text>
                  </View>
                )}

                <TouchableOpacity
                  style={styles.mapButtonLuxury}
                  onPress={() => Linking.openURL(mapUrl)}
                >
                  <Text style={styles.mapButtonText}>{t.viewMap}</Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </ScrollView>

      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Main')}>
          <Home size={20} color={C.muted} />
          <Text style={styles.navText}>{t.dashboard}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={async () => {
            await markNewsAsSeen();
            navigation.navigate('News');
          }}
        >
          <View>
            <Newspaper size={20} color={C.muted} />
            {unreadNewsCount > 0 && (
              <View style={styles.navBadge}>
                <Text style={styles.navBadgeText}>{unreadNewsCount}</Text>
              </View>
            )}
          </View>
          <Text style={styles.navText}>{t.newsTab}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => void loadTickets()}>
          <Ticket size={20} color={C.goldDeep} />
          <Text style={[styles.navText, { color: C.goldDeep }]}>{t.myTickets}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Profile')}>
          <User size={20} color={C.muted} />
          <Text style={styles.navText}>{t.profile}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function ProfileScreen({ navigation }: any) {
  const { t } = useContext(LanguageContext);
  const { C, styles, mode, toggleTheme } = useTheme();
  const { currentUser, setCurrentUser, logout } = useContext(AuthContext);
  const { unreadNewsCount, markNewsAsSeen } = useContext(NewsContext);
  const [activeSection, setActiveSection] = useState<
    'none' | 'profile' | 'password' | 'notifications'
  >('none');

  const [firstName, setFirstName] = useState(currentUser?.firstName || '');
  const [lastName, setLastName] = useState(currentUser?.lastName || '');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [globalNotif, setGlobalNotif] = useState(true);
  const [localNotif, setLocalNotif] = useState(true);
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    setFirstName(currentUser?.firstName || '');
    setLastName(currentUser?.lastName || '');
  }, [currentUser?.firstName, currentUser?.lastName]);

  useEffect(() => {
    AsyncStorage.getItem('@felege_notif_prefs')
      .then((prefs) => {
        if (prefs) {
          const parsed = JSON.parse(prefs);
          setGlobalNotif(parsed.global ?? true);
          setLocalNotif(parsed.local ?? true);
        }
      })
      .catch(() => {});
  }, []);

  const saveNotifPrefs = async (g: boolean, l: boolean) => {
    setGlobalNotif(g);
    setLocalNotif(l);
    await AsyncStorage.setItem('@felege_notif_prefs', JSON.stringify({ global: g, local: l }));
  };

  const handleUpdateProfile = async () => {
    if (!currentUser?.phone) return;
    try {
      const res = await fetchJsonWithFallback('/api/v1/admin/profile/update-name', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: currentUser.phone, firstName, lastName }),
      });

      if (res?.success) {
        const updatedUser = { ...currentUser, firstName, lastName };
        setCurrentUser(updatedUser);
        (globalThis as any).__ACTIVE_USER__ = updatedUser;
        await AsyncStorage.setItem('@felege_user', JSON.stringify(updatedUser));
        Alert.alert('Success', t.successMsg);
        setActiveSection('none');
      } else {
        Alert.alert('Error', res?.message || 'Failed to update profile.');
      }
    } catch {
      Alert.alert('Error', 'Connection failed.');
    }
  };

  const handleChangePassword = async () => {
    if (!currentUser?.phone) return;
    if (!password || !newPassword) {
      Alert.alert('Error', 'Please fill in both current and new passwords.');
      return;
    }
    try {
      const res = await fetchJsonWithFallback('/api/v1/admin/profile/update-security', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: currentUser.phone,
          currentPassword: password,
          newPassword,
        }),
      });

      if (res?.success) {
        Alert.alert('Success', 'Password successfully updated.');
        setPassword('');
        setNewPassword('');
        setActiveSection('none');
      } else {
        Alert.alert('Error', res?.message || 'Failed to update password.');
      }
    } catch {
      Alert.alert('Error', 'Connection failed.');
    }
  };

  const executeLogout = async () => {
    try {
      await fetchJsonWithFallback('/auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: currentUser?.phone }),
      }).catch(() => null);
    } finally {
      await logout();
    }
  };

  const handleDeleteAccount = () => {
    const targetPhone =
      currentUser?.phone || (globalThis as any).__ACTIVE_USER__?.phone || '';

    const confirmDelete = async () => {
      if (!targetPhone) {
        Alert.alert('Error', 'No active user phone found.');
        return;
      }
      setDeletingAccount(true);
      try {
        const res = await fetchJsonWithFallback('/api/v1/admin/profile/delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ phone: targetPhone }),
        });

        if (!res?.success) {
          Alert.alert('Deletion Failed', res?.message || 'Could not delete account from database.');
          return;
        }

        await AsyncStorage.multiRemove([
          '@felege_user',
          '@felege_token',
          '@felege_auth',
          '@felege_notif_prefs',
          SCHEDULED_ALERTS_KEY,
          LAST_SEEN_NEWS_ID_KEY,
        ]).catch(() => {});

        await logout();
      } catch (err: any) {
        Alert.alert('Connection Error', err?.message || 'Unable to delete account right now.');
      } finally {
        setDeletingAccount(false);
      }
    };

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      if (
        window.confirm(
          'Permanently delete your account, bookings, and history? You will not be able to log in again.'
        )
      ) {
        void confirmDelete();
      }
      return;
    }

    Alert.alert(
      '⚠️ Delete Account & History',
      'This permanently deletes your account, tickets, and history from the database so you cannot log in again.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: () => void confirmDelete(),
        },
      ]
    );
  };

  const handleLogout = () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      if (window.confirm('Are you sure you want to log out of your account?')) {
        void executeLogout();
      }
      return;
    }

    Alert.alert(
      'Log Out',
      'Are you sure you want to log out of your account?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Log Out', style: 'destructive', onPress: () => void executeLogout() },
      ]
    );
  };

  const displayName =
    [firstName || currentUser?.firstName, lastName || currentUser?.lastName]
      .filter(Boolean)
      .join(' ') ||
    currentUser?.name ||
    currentUser?.phone ||
    'Passenger';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.profileHeaderBanner}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatarCircle}>
            <User size={48} color={C.goldDeep} />
          </View>
        </View>
        <Text style={styles.profileNameText}>{displayName}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.contentArea}>
        <TouchableOpacity
          style={styles.menuRowItem}
          activeOpacity={0.7}
          onPress={() => setActiveSection(activeSection === 'profile' ? 'none' : 'profile')}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <User size={20} color={C.ink} />
            <Text style={styles.menuRowText}>Profile</Text>
          </View>
          <ChevronRight size={18} color={C.muted} />
        </TouchableOpacity>

        {activeSection === 'profile' && (
          <View style={styles.expandableFormBox}>
            <Text style={styles.formBoxHeading}>Edit Personal Name</Text>
            <TextInput
              style={styles.luxuryInputField}
              placeholder={t.firstNamePlaceholder}
              placeholderTextColor={C.placeholder}
              value={firstName}
              onChangeText={setFirstName}
            />
            <TextInput
              style={styles.luxuryInputField}
              placeholder={t.lastNamePlaceholder}
              placeholderTextColor={C.placeholder}
              value={lastName}
              onChangeText={setLastName}
            />
            <TouchableOpacity style={styles.glowPrimaryBtn} onPress={handleUpdateProfile}>
              <Text style={styles.glowPrimaryBtnText}>{t.saveChanges}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setActiveSection('none')}
              style={{ alignSelf: 'center', marginTop: 4 }}
            >
              <Text style={{ color: C.muted, fontSize: 12, fontWeight: 'bold' }}>
                {t.closeSection}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          style={styles.menuRowItem}
          activeOpacity={0.7}
          onPress={() => setActiveSection(activeSection === 'password' ? 'none' : 'password')}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Text style={styles.menuRowText}>Change Password</Text>
          </View>
          <ChevronRight size={18} color={C.muted} />
        </TouchableOpacity>

        {activeSection === 'password' && (
          <View style={styles.expandableFormBox}>
            <Text style={styles.formBoxHeading}>Change Password</Text>
            <TextInput
              style={styles.luxuryInputField}
              placeholder={t.passwordPlaceholder}
              placeholderTextColor={C.placeholder}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
            <TextInput
              style={styles.luxuryInputField}
              placeholder="New Password"
              placeholderTextColor={C.placeholder}
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />
            <TouchableOpacity style={styles.glowPrimaryBtn} onPress={handleChangePassword}>
              <Text style={styles.glowPrimaryBtnText}>{t.saveChanges}</Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          style={styles.menuRowItem}
          activeOpacity={0.7}
          onPress={() =>
            setActiveSection(activeSection === 'notifications' ? 'none' : 'notifications')
          }
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Text style={styles.menuRowText}>Notification Settings</Text>
          </View>
          <ChevronRight size={18} color={C.muted} />
        </TouchableOpacity>

        {activeSection === 'notifications' && (
          <View style={styles.expandableFormBox}>
            <TouchableOpacity
              style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}
              onPress={() => void saveNotifPrefs(!globalNotif, localNotif)}
            >
              <Text style={styles.menuRowText}>Global Alerts</Text>
              <Text style={{ fontWeight: 'bold', color: globalNotif ? C.goldDeep : C.muted }}>
                {globalNotif ? 'ON' : 'OFF'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}
              onPress={() => void saveNotifPrefs(globalNotif, !localNotif)}
            >
              <Text style={styles.menuRowText}>Trip Reminders</Text>
              <Text style={{ fontWeight: 'bold', color: localNotif ? C.goldDeep : C.muted }}>
                {localNotif ? 'ON' : 'OFF'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity style={styles.menuRowItem} activeOpacity={0.7} onPress={toggleTheme}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            {mode === 'noir' ? (
              <Moon size={20} color={C.ink} strokeWidth={1.75} />
            ) : (
              <Sun size={20} color={C.ink} strokeWidth={1.75} />
            )}
            <Text style={styles.menuRowText}>Appearance</Text>
          </View>
          <Text style={{ fontWeight: '800', fontSize: 12, letterSpacing: 1.2, color: C.goldDeep }}>
            {mode === 'noir' ? 'NOIR' : 'IVORY'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuRowItem}
          activeOpacity={0.7}
          disabled={deletingAccount}
          onPress={handleDeleteAccount}
        >
          <Text style={[styles.menuRowText, { color: C.danger }]}>
            {deletingAccount ? 'Deleting Account & History...' : 'Delete Account'}
          </Text>
          {deletingAccount ? (
            <ActivityIndicator size="small" color={C.danger} />
          ) : (
            <ChevronRight size={18} color={C.danger} />
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuRowItem} activeOpacity={0.7} onPress={handleLogout}>
          <Text style={styles.menuRowText}>Logout</Text>
          <ChevronRight size={18} color={C.muted} />
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Main')}>
          <Home size={20} color={C.muted} />
          <Text style={styles.navText}>{t.dashboard}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={async () => {
            await markNewsAsSeen();
            navigation.navigate('News');
          }}
        >
          <View>
            <Newspaper size={20} color={C.muted} />
            {unreadNewsCount > 0 && (
              <View style={styles.navBadge}>
                <Text style={styles.navBadgeText}>{unreadNewsCount}</Text>
              </View>
            )}
          </View>
          <Text style={styles.navText}>{t.newsTab}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('MyTickets')}>
          <Ticket size={20} color={C.muted} />
          <Text style={styles.navText}>{t.myTickets}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => {}}>
          <User size={20} color={C.goldDeep} />
          <Text style={[styles.navText, { color: C.goldDeep }]}>{t.profile}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// --- ROOT APP COMPONENT ---
export default function App() {
  const [lang, setLang] = useState<'en' | 'am'>('en');

  const [themeMode, setThemeMode] = useState<ThemeMode>('ivory');
  const C = THEMES[themeMode];
  const styles = useMemo(() => makeStyles(C), [C]);
  const toggleTheme = useCallback(() => {
    setThemeMode((prev) => {
      const next: ThemeMode = prev === 'ivory' ? 'noir' : 'ivory';
      AsyncStorage.setItem(THEME_KEY, next).catch(() => {});
      return next;
    });
  }, []);
  const themeValue = useMemo(
    () => ({ C, styles, mode: themeMode, toggleTheme }),
    [C, styles, themeMode, toggleTheme]
  );
  const navTheme = useMemo(
    () => ({
      ...DefaultTheme,
      dark: themeMode === 'noir',
      colors: {
        ...DefaultTheme.colors,
        primary: C.gold,
        background: C.cream,
        card: C.cream,
        text: C.ink,
        border: C.hairline,
        notification: C.gold,
      },
    }),
    [C, themeMode]
  );
  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY)
      .then((v) => {
        if (v === 'ivory' || v === 'noir') setThemeMode(v);
      })
      .catch(() => {});
  }, []);
  const [showPw, setShowPw] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authReady, setAuthReady] = useState(false);

  // Auth / Login state
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [phoneInput, setPhoneInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [firstNameInput, setFirstNameInput] = useState('');
  const [lastNameInput, setLastNameInput] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Dashboard / Trips / News state
  const [trips, setTrips] = useState<any[]>([]);
  const [loadingTrips, setLoadingTrips] = useState(false);
  const [newsList, setNewsList] = useState<any[]>([]);
  const [latestUserTicket, setLatestUserTicket] = useState<any>(null);
  const [lastSeenNewsId, setLastSeenNewsId] = useState<number>(0);
  const [newNewsBanner, setNewNewsBanner] = useState<any>(null);
  const [searchText, setSearchText] = useState('');
  const [selectedTripForSeats, setSelectedTripForSeats] = useState<any>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [passengerMap, setPassengerMap] = useState<{
    [seat: string]: { name: string; phone: string };
  }>({});
  const [drawerVisible, setDrawerVisible] = useState(false);

  // Time-based 10-minute departure alert dismissal state
  const [dismissedAlertKey, setDismissedAlertKey] = useState<string | null>(null);
  const [clockTick, setClockTick] = useState(0);

  // Inline Payment & Proof State
  const [paymentSettings, setPaymentSettings] = useState<any[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<'CBE_BIRR' | 'TELEBIRR'>('CBE_BIRR');
  const [referralLink, setReferralLink] = useState('');
  const [receiptImage, setReceiptImage] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [submittingBooking, setSubmittingBooking] = useState(false);

  const t = translations[lang];

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem('@felege_user').catch(() => null),
      AsyncStorage.getItem(LAST_SEEN_NEWS_ID_KEY).catch(() => null),
    ])
      .then(([stored, seenRaw]) => {
        if (stored) {
          const parsed = JSON.parse(stored);
          setCurrentUser(parsed);
          (globalThis as any).__ACTIVE_USER__ = parsed;
        }
        const seenNum = Number(seenRaw || 0);
        if (!Number.isNaN(seenNum) && seenNum > 0) {
          setLastSeenNewsId(seenNum);
        }
      })
      .catch(() => {})
      .finally(() => setAuthReady(true));
  }, []);

  const mergeLocalEngagement = useCallback(async (rawItems: any[], phone?: string) => {
    let localStore: Record<string, any> = {};
    try {
      const raw = await AsyncStorage.getItem(NEWS_ENGAGEMENT_KEY);
      if (raw) localStore = JSON.parse(raw);
    } catch {
      localStore = {};
    }

    const userKey = String(phone || 'guest').trim();

    return rawItems.map((item, idx) => {
      const itemKey = String(item?.id ?? idx);
      const entry = localStore[itemKey] || { likes: [], dislikes: [], comments: [] };
      const localLikes: string[] = Array.isArray(entry.likes) ? entry.likes : [];
      const localDislikes: string[] = Array.isArray(entry.dislikes) ? entry.dislikes : [];
      const localComments: any[] = Array.isArray(entry.comments) ? entry.comments : [];

      const serverLikes = Number(item?.likes_count || 0);
      const serverDislikes = Number(item?.dislikes_count || 0);
      const serverComments = Array.isArray(item?.comments) ? item.comments : [];

      const userReaction =
        item?.user_reaction ||
        (userKey && localLikes.includes(userKey)
          ? 'LIKE'
          : userKey && localDislikes.includes(userKey)
          ? 'DISLIKE'
          : null);

      return {
        ...item,
        id: item?.id ?? idx + 1,
        likes_count: Math.max(serverLikes, localLikes.length),
        dislikes_count: Math.max(serverDislikes, localDislikes.length),
        user_reaction: userReaction,
        comments: serverComments.length > 0 ? serverComments : localComments,
      };
    });
  }, []);

  const fetchTrips = useCallback(async () => {
    setLoadingTrips(true);
    try {
      const data = await fetchJsonWithFallback('/api/v1/admin/trips');
      const arr = Array.isArray(data) ? data : [];
      setTrips(arr);
      void scheduleTenMinuteLocalAlertsForTrips(arr, lang);
    } catch {
      setTrips([]);
    } finally {
      setLoadingTrips(false);
    }
  }, [lang]);

  const fetchPaymentSettings = useCallback(async () => {
    try {
      const res = await fetchJsonWithFallback('/api/v1/admin/payment-settings');
      const rows = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      setPaymentSettings(rows);
    } catch {
      setPaymentSettings([]);
    }
  }, []);

  const fetchGlobalNewsAndNotify = useCallback(async () => {
    try {
      const phoneParam = currentUser?.phone
        ? `?phone=${encodeURIComponent(currentUser.phone)}`
        : '';
      const [newsRes, ticketsRes] = await Promise.all([
        fetchJsonWithFallback(`/api/v1/admin/news${phoneParam}`).catch(() => []),
        currentUser?.phone
          ? fetchJsonWithFallback(
              `/api/v1/admin/bookings/passenger?phone=${encodeURIComponent(currentUser.phone)}`
            ).catch(() => [])
          : Promise.resolve([]),
      ]);

      const rawItems = Array.isArray(newsRes) ? newsRes : [];
      const items = await mergeLocalEngagement(rawItems, currentUser?.phone);
      const userTickets = Array.isArray(ticketsRes) ? ticketsRes : [];
      const activeTicket = userTickets[0] || null;

      setNewsList(items);
      setLatestUserTicket(activeTicket);

      if (items.length > 0) {
        const newest = items[0];
        const newestIdNum = Number(newest.id || 0);
        const newestIdStr = String(newest.id);
        const lastSeenRaw = await AsyncStorage.getItem(LAST_SEEN_NEWS_ID_KEY);
        const lastSeenNum = Number(lastSeenRaw || 0);

        if (newestIdNum > lastSeenNum && lastSeenRaw !== newestIdStr) {
          setNewNewsBanner(newest);
          const resolvedBody = resolveNewsPlaceholders(newest.message, currentUser, activeTicket);

          if (Platform.OS !== 'web') {
            const granted = await ensureNotificationPermissions();
            if (granted) {
              await Notifications.scheduleNotificationAsync({
                content: {
                  title: `📢 ${newest.title || t.newNewsAlertTitle}`,
                  body: resolvedBody,
                  sound: 'default',
                  ...(Platform.OS === 'android' ? { channelId: 'departure-alerts' } : {}),
                },
                trigger: null,
              });
            }
          } else if (lastSeenRaw !== null) {
            Alert.alert(`📢 ${newest.title || t.newNewsAlertTitle}`, resolvedBody);
          }
        }
      }
    } catch {
      // ignore transient network errors
    }
  }, [currentUser, mergeLocalEngagement, t.newNewsAlertTitle]);

  const markNewsAsSeen = useCallback(async () => {
    const maxId = newsList.reduce(
      (max, item) => Math.max(max, Number(item?.id || 0)),
      lastSeenNewsId
    );
    setLastSeenNewsId(maxId);
    setNewNewsBanner(null);
    await AsyncStorage.setItem(LAST_SEEN_NEWS_ID_KEY, String(maxId)).catch(() => {});
  }, [newsList, lastSeenNewsId]);

  const toggleNewsReaction = useCallback(
    async (newsId: number, reaction: 'LIKE' | 'DISLIKE') => {
      const userKey = String(currentUser?.phone || 'guest').trim();
      let rawStore: Record<string, any> = {};
      try {
        const existing = await AsyncStorage.getItem(NEWS_ENGAGEMENT_KEY);
        if (existing) rawStore = JSON.parse(existing);
      } catch {
        rawStore = {};
      }

      const itemKey = String(newsId);
      const currentEntry = rawStore[itemKey] || { likes: [], dislikes: [], comments: [] };
      const likesSet = new Set<string>(currentEntry.likes || []);
      const dislikesSet = new Set<string>(currentEntry.dislikes || []);

      if (reaction === 'LIKE') {
        dislikesSet.delete(userKey);
        if (likesSet.has(userKey)) likesSet.delete(userKey);
        else likesSet.add(userKey);
      } else {
        likesSet.delete(userKey);
        if (dislikesSet.has(userKey)) dislikesSet.delete(userKey);
        else dislikesSet.add(userKey);
      }

      rawStore[itemKey] = {
        ...currentEntry,
        likes: Array.from(likesSet),
        dislikes: Array.from(dislikesSet),
      };
      await AsyncStorage.setItem(NEWS_ENGAGEMENT_KEY, JSON.stringify(rawStore)).catch(() => {});

      try {
        await fetchJsonWithFallback(`/api/v1/admin/news/${newsId}/react`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: currentUser?.phone, reaction }),
        });
      } catch {
        // local engagement state preserved
      }

      await fetchGlobalNewsAndNotify();
    },
    [currentUser?.phone, fetchGlobalNewsAndNotify]
  );

  const addNewsComment = useCallback(
    async (newsId: number, text: string): Promise<boolean> => {
      const cleanText = text.trim();
      if (!cleanText) return false;

      const userName =
        [currentUser?.firstName, currentUser?.lastName].filter(Boolean).join(' ') ||
        currentUser?.name ||
        currentUser?.phone ||
        'Passenger';
      const userPhone = String(currentUser?.phone || 'guest').trim();

      let rawStore: Record<string, any> = {};
      try {
        const existing = await AsyncStorage.getItem(NEWS_ENGAGEMENT_KEY);
        if (existing) rawStore = JSON.parse(existing);
      } catch {
        rawStore = {};
      }

      const itemKey = String(newsId);
      const currentEntry = rawStore[itemKey] || { likes: [], dislikes: [], comments: [] };
      const nextComments = [
        ...(Array.isArray(currentEntry.comments) ? currentEntry.comments : []),
        {
          id: `${Date.now()}`,
          user_name: userName,
          user_phone: userPhone,
          comment_text: cleanText,
          created_at: new Date().toISOString(),
        },
      ];

      rawStore[itemKey] = {
        ...currentEntry,
        comments: nextComments,
      };
      await AsyncStorage.setItem(NEWS_ENGAGEMENT_KEY, JSON.stringify(rawStore)).catch(() => {});

      try {
        await fetchJsonWithFallback(`/api/v1/admin/news/${newsId}/comments`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: currentUser?.phone,
            userName,
            comment: cleanText,
          }),
        });
      } catch {
        // local comment preserved
      }

      await fetchGlobalNewsAndNotify();
      return true;
    },
    [currentUser, fetchGlobalNewsAndNotify]
  );

  const unreadNewsCount = useMemo(
    () => newsList.filter((item) => Number(item?.id || 0) > lastSeenNewsId).length,
    [newsList, lastSeenNewsId]
  );

  const newsContextValue = useMemo(
    () => ({
      newsList,
      latestUserTicket,
      unreadNewsCount,
      newNewsBanner,
      dismissNewsBanner: () => setNewNewsBanner(null),
      markNewsAsSeen,
      refreshNews: fetchGlobalNewsAndNotify,
      toggleNewsReaction,
      addNewsComment,
    }),
    [
      newsList,
      latestUserTicket,
      unreadNewsCount,
      newNewsBanner,
      markNewsAsSeen,
      fetchGlobalNewsAndNotify,
      toggleNewsReaction,
      addNewsComment,
    ]
  );

  useEffect(() => {
    if (!currentUser) return;

    void fetchTrips();
    void fetchPaymentSettings();
    void fetchGlobalNewsAndNotify();

    // Poll news every 3 seconds so broadcasts show up without manual refresh
    const newsInterval = setInterval(() => {
      void fetchGlobalNewsAndNotify();
    }, 3000);

    // Poll trips every 10 seconds
    const tripsInterval = setInterval(() => {
      setClockTick((c) => c + 1);
      void fetchTrips();
    }, 10000);

    // Sync immediately whenever the app becomes active
    const appStateSub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void fetchGlobalNewsAndNotify();
        void fetchTrips();
      }
    });

    return () => {
      clearInterval(newsInterval);
      clearInterval(tripsInterval);
      appStateSub.remove();
    };
  }, [currentUser, fetchTrips, fetchPaymentSettings, fetchGlobalNewsAndNotify]);

  const logout = useCallback(async () => {
    setCurrentUser(null);
    setNewsList([]);
    setLatestUserTicket(null);
    setNewNewsBanner(null);
    setSelectedTripForSeats(null);
    setSelectedSeats([]);
    setPassengerMap({});
    setReferralLink('');
    setReceiptImage(null);
    setPaymentError(null);
    setDrawerVisible(false);
    setDismissedAlertKey(null);
    (globalThis as any).__ACTIVE_USER__ = null;
    (globalThis as any).__CURRENT_USER__ = null;
    (globalThis as any).__AUTH_TOKEN__ = null;
    await AsyncStorage.multiRemove(['@felege_user', '@felege_token', '@felege_auth']).catch(
      () => {}
    );
  }, []);

  const handleAuthSubmit = async () => {
    const cleanPhone = phoneInput.trim();
    if (!cleanPhone || !passwordInput) {
      Alert.alert('Missing Fields', 'Please enter phone number and password.');
      return;
    }

    if (!isLoginMode) {
      if (!firstNameInput.trim()) {
        Alert.alert('Missing Fields', 'Please enter your first name.');
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        Alert.alert('Password Mismatch', 'Passwords do not match.');
        return;
      }
    }

    setAuthLoading(true);
    try {
      const endpoint = isLoginMode ? '/api/v1/admin/auth/login' : '/api/v1/admin/auth/signup';
      const payload = isLoginMode
        ? { phone: cleanPhone, password: passwordInput }
        : {
            firstName: firstNameInput.trim(),
            lastName: lastNameInput.trim(),
            phone: cleanPhone,
            password: passwordInput,
          };

      const res = await fetchJsonWithFallback(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res?.success && res?.user) {
        const sessionUser = { ...res.user, phone: res.user.phone || cleanPhone };
        setCurrentUser(sessionUser);
        (globalThis as any).__ACTIVE_USER__ = sessionUser;
        await AsyncStorage.setItem('@felege_user', JSON.stringify(sessionUser));
        setPasswordInput('');
        setConfirmPasswordInput('');
      } else {
        Alert.alert('Authentication Failed', res?.message || 'Unable to authenticate.');
      }
    } catch (err: any) {
      Alert.alert('Connection Error', err?.message || 'Unable to reach server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const getActiveTenMinuteAlert = useCallback(() => {
    void clockTick;
    const now = Date.now();
    const tenMinutesMs = 10 * 60 * 1000;

    for (const tr of trips) {
      const depDate = parseSqlTimestamp(tr?.departure_time);
      if (!depDate) continue;

      const diffMs = depDate.getTime() - now;
      if (diffMs > 0 && diffMs <= tenMinutesMs) {
        const minutesLeft = Math.max(1, Math.ceil(diffMs / 60000));
        const routeLabel = parseLocalizedRouteName(
          tr.route_name,
          lang,
          tr.origin_city,
          tr.dest_city
        );
        const busLabel = tr.plate_number || tr.bus_name || '';

        return {
          key: `trip-10m-${tr.id}-${depDate.toISOString()}`,
          minutesLeft,
          message:
            lang === 'am'
              ? `${minutesLeft} ደቂቃ ቀርቷል - ${routeLabel} (${busLabel}) ከመነሻ ጣቢያ ለመነሳት። እባክዎ አሁኑኑ ይግቡ።`
              : `${minutesLeft} minute(s) left until ${routeLabel} (${busLabel}) leaves the starting terminal. Please board immediately.`,
        };
      }
    }

    return null;
  }, [trips, lang, clockTick]);

  const toggleSeat = (seatLabel: string, isTaken: boolean) => {
    if (isTaken) return;

    if (selectedSeats.includes(seatLabel)) {
      setSelectedSeats((prev) => prev.filter((s) => s !== seatLabel));
      setPassengerMap((prev) => {
        const copy = { ...prev };
        delete copy[seatLabel];
        return copy;
      });
      return;
    }

    if (selectedSeats.length >= 6) {
      Alert.alert('Limit Reached', 'Maximum 6 seats per booking.');
      return;
    }

    const defaultName =
      [currentUser?.firstName, currentUser?.lastName].filter(Boolean).join(' ') ||
      currentUser?.name ||
      '';
    const defaultPhone = currentUser?.phone || '';

    setSelectedSeats((prev) => [...prev, seatLabel]);
    setPassengerMap((prev) => ({
      ...prev,
      [seatLabel]: {
        name: prev[seatLabel]?.name ?? defaultName,
        phone: prev[seatLabel]?.phone ?? defaultPhone,
      },
    }));
  };

  const handlePickReceiptImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Needed', 'Please allow gallery access to attach a receipt screenshot.');
        return;
      }
      const pickerRes = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.3,
        base64: true,
      });
      if (!pickerRes.canceled && pickerRes.assets?.length) {
        const asset = pickerRes.assets[0];
        const uriOrData = asset.base64
          ? `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`
          : asset.uri;
        setReceiptImage(uriOrData);
      }
    } catch {
      Alert.alert('Upload Error', 'Unable to select receipt image.');
    }
  };

  const RenderMainDashboard = ({ navigation }: any) => {
    const tenMinAlert = getActiveTenMinuteAlert();

    const filteredTrips = trips.filter((tr) => {
      if (!isTripActiveAndAvailable(tr)) return false;
      const q = searchText.toLowerCase().trim();
      if (!q) return true;
      const routeVal = parseLocalizedRouteName(tr.route_name, lang, tr.origin_city, tr.dest_city);
      const combined = `${routeVal} ${tr.origin_city || ''} ${tr.dest_city || ''} ${
        tr.plate_number || ''
      } ${tr.station_name || ''}`.toLowerCase();
      return combined.includes(q);
    });

    if (selectedTripForSeats) {
      const capacity = Number(
        selectedTripForSeats.bus_capacity || selectedTripForSeats.capacity || 18
      );
      const basePrice = Number(selectedTripForSeats.base_price || 1200);
      const takenSeats = new Set<string>(
        (Array.isArray(selectedTripForSeats.booked_seats)
          ? selectedTripForSeats.booked_seats
          : []
        ).map((s: any) => String(s).trim().toUpperCase())
      );

      const seatList = Array.from({ length: capacity }, (_, i) => {
        const row = Math.floor(i / 4) + 1;
        const col = ['A', 'B', 'C', 'D'][i % 4];
        const label = `${row}${col}`;
        return {
          label,
          price: i < 4 ? basePrice + 200 : basePrice,
          taken: takenSeats.has(label.toUpperCase()),
        };
      });

      const totalAmount = selectedSeats.reduce((sum, s) => {
        const found = seatList.find((item) => item.label === s);
        return sum + (found?.price || basePrice);
      }, 0);

      const activeAccount = paymentSettings.find(
        (item) => String(item?.provider || '').toUpperCase() === selectedProvider
      );
      const perSeatAmount =
        selectedSeats.length > 0 ? Number((totalAmount / selectedSeats.length).toFixed(2)) : basePrice;

      const handleInlineConfirmBooking = async () => {
        setPaymentError(null);
        if (selectedSeats.length === 0) {
          setPaymentError('Please select at least one seat.');
          return;
        }
        const trimmedLink = referralLink.trim();
        if (!trimmedLink.toLowerCase().startsWith('https://')) {
          setPaymentError('Please enter a valid https:// referral or receipt link.');
          return;
        }

        const fallbackName =
          [currentUser?.firstName, currentUser?.lastName].filter(Boolean).join(' ') ||
          currentUser?.name ||
          'Passenger';
        const fallbackPhone = currentUser?.phone || '0900000000';

        const passengerList = selectedSeats.map((seatNum) => {
          const pData = passengerMap[seatNum];
          return {
            seatLabel: seatNum,
            name: pData?.name?.trim() || fallbackName,
            phone: pData?.phone?.trim() || fallbackPhone,
          };
        });

        setSubmittingBooking(true);
        try {
          const refs: string[] = [];
          for (const p of passengerList) {
            const res = await fetchJsonWithFallback('/api/v1/admin/bookings/submit-proof', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
              body: JSON.stringify({
                tripId: selectedTripForSeats.id,
                seatNumber: p.seatLabel,
                passengerName: p.name,
                passengerPhone: p.phone,
                provider: selectedProvider,
                referralLink: trimmedLink,
                receiptImage,
                amount: perSeatAmount,
              }),
            });

            if (!res?.success) {
              setPaymentError(
                res?.message || `Unable to confirm booking for seat ${p.seatLabel}.`
              );
              return;
            }
            if (res?.data?.paymentRef) {
              refs.push(res.data.paymentRef);
            }
          }

          const bookedSet = new Set(selectedSeats);
          setSelectedTripForSeats(null);
          setSelectedSeats([]);
          setPassengerMap({});
          setReferralLink('');
          setReceiptImage(null);
          setPaymentError(null);
          void fetchTrips();

          navigation.navigate('Ticket', {
            receipt: {
              txRef: refs[0] || `PROOF-${Date.now().toString().slice(-6)}`,
              method:
                selectedProvider === 'CBE_BIRR'
                  ? `CBE Birr (${activeAccount?.account_number || 'Admin Configured'})`
                  : `TeleBirr (${activeAccount?.account_number || 'Admin Configured'})`,
              referralLink: trimmedLink,
              amount: totalAmount,
              date: new Date().toLocaleString(),
              passengers: passengerList,
              trip: {
                ...selectedTripForSeats,
                booked_seats: Array.from(bookedSet),
              },
            },
          });
        } catch (err: any) {
          setPaymentError(err?.message || 'Unable to submit booking right now.');
        } finally {
          setSubmittingBooking(false);
        }
      };

      return (
        <SafeAreaView style={styles.container}>
          <ScrollView contentContainerStyle={styles.contentArea} keyboardShouldPersistTaps="handled">
            <TouchableOpacity
              onPress={() => {
                setSelectedTripForSeats(null);
                setSelectedSeats([]);
                setPaymentError(null);
              }}
              style={{ marginBottom: 12 }}
            >
              <Text style={{ color: C.goldDeep, fontWeight: '700', letterSpacing: 0.3 }}>
                {t.backToTrips}
              </Text>
            </TouchableOpacity>

            <Text style={styles.eyebrow}>{t.step1Eyebrow}</Text>
            <Text style={styles.headerTitle}>{t.seatSelectionTitle}</Text>
            <Text style={styles.subTitle}>{t.seatSubtitle}</Text>

            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: C.card, borderColor: C.hairline }]} />
                <Text style={styles.legendText}>{t.legendAvail}</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: C.gold, borderColor: C.gold }]} />
                <Text style={styles.legendText}>{t.legendSelected}</Text>
              </View>
              <View style={styles.legendItem}>
                <View
                  style={[styles.legendDot, { backgroundColor: C.takenBg, borderColor: C.takenBg }]}
                />
                <Text style={styles.legendText}>{t.legendTaken}</Text>
              </View>
            </View>

            <View style={styles.busShell}>
              <View style={styles.busFront}>
                <Bus size={14} color={C.goldDeep} strokeWidth={1.75} />
                <Text style={styles.busFrontText}>{t.frontLabel}</Text>
              </View>
              {Array.from({ length: Math.ceil(seatList.length / 4) }, (_, r) =>
                seatList.slice(r * 4, r * 4 + 4)
              ).map((row, ri) => (
                <View key={ri} style={styles.seatRow}>
                  {[0, 1, 2, 3].map((ci) => {
                    const seat = row[ci];
                    return (
                      <React.Fragment key={ci}>
                        {ci === 2 ? <View style={styles.aisle} /> : null}
                        {seat ? (
                          <TouchableOpacity
                            disabled={seat.taken}
                            activeOpacity={0.8}
                            onPress={() => toggleSeat(seat.label, seat.taken)}
                            style={[
                              styles.seatTile,
                              seat.taken && styles.seatTileTaken,
                              !seat.taken &&
                                selectedSeats.includes(seat.label) &&
                                styles.seatTileSelected,
                            ]}
                          >
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                              <Text
                                style={[
                                  styles.seatTileLabel,
                                  seat.taken && { color: C.takenText },
                                  !seat.taken &&
                                    selectedSeats.includes(seat.label) && { color: C.onGold },
                                ]}
                              >
                                {seat.label}
                              </Text>
                              {seat.taken ? <Lock size={10} color={C.takenText} /> : null}
                            </View>
                            <Text
                              style={[
                                styles.seatTilePrice,
                                seat.taken && { color: C.takenText },
                                !seat.taken &&
                                  selectedSeats.includes(seat.label) && { color: C.onGold },
                              ]}
                            >
                              {seat.price}
                            </Text>
                          </TouchableOpacity>
                        ) : (
                          <View style={{ flex: 1, marginHorizontal: 4 }} />
                        )}
                      </React.Fragment>
                    );
                  })}
                </View>
              ))}
            </View>

            {selectedSeats.length > 0 && (
              <>
                <View style={styles.cardBox}>
                  <View style={styles.stepRow}>
                    <Text style={styles.stepNum}>2</Text>
                    <Text style={styles.stepTitle}>{t.passengerDetailsTitle}</Text>
                  </View>
                  {selectedSeats.map((s) => (
                    <View key={s} style={{ marginBottom: 12 }}>
                      <Text style={{ fontWeight: 'bold', color: C.goldDeep, marginBottom: 4 }}>
                        Seat #{s}
                      </Text>
                      <TextInput
                        style={styles.input}
                        placeholder={t.fullNameLabel}
                        placeholderTextColor={C.placeholder}
                        value={passengerMap[s]?.name || ''}
                        onChangeText={(v) =>
                          setPassengerMap((prev) => ({
                            ...prev,
                            [s]: { name: v, phone: prev[s]?.phone || '' },
                          }))
                        }
                      />
                      <TextInput
                        style={styles.input}
                        placeholder={t.phoneLabel}
                        placeholderTextColor={C.placeholder}
                        keyboardType="phone-pad"
                        value={passengerMap[s]?.phone || ''}
                        onChangeText={(v) =>
                          setPassengerMap((prev) => ({
                            ...prev,
                            [s]: { name: prev[s]?.name || '', phone: v },
                          }))
                        }
                      />
                    </View>
                  ))}
                </View>

                <View style={styles.cardBox}>
                  <View style={styles.stepRow}>
                    <Text style={styles.stepNum}>3</Text>
                    <Text style={styles.stepTitle}>Payment & Unique Receipt Link</Text>
                  </View>

                  <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
                    {(
                      [
                        { key: 'CBE_BIRR', title: 'CBE Birr' },
                        { key: 'TELEBIRR', title: 'TeleBirr' },
                      ] as const
                    ).map((ch) => (
                      <TouchableOpacity
                        key={ch.key}
                        style={[
                          styles.channelChip,
                          selectedProvider === ch.key && styles.channelChipActive,
                        ]}
                        onPress={() => {
                          setSelectedProvider(ch.key);
                          setPaymentError(null);
                        }}
                      >
                        <Text
                          style={[
                            styles.channelChipText,
                            selectedProvider === ch.key && styles.channelChipTextActive,
                          ]}
                        >
                          {ch.title}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <View style={styles.accountInfoBox}>
                    <Text style={styles.accountInfoLine}>
                      Account Holder:{' '}
                      <Text style={{ fontWeight: '800', color: C.ink }}>
                        {activeAccount?.account_name || 'Felege Gion Transport'}
                      </Text>
                    </Text>
                    <Text style={styles.accountInfoLine}>
                      Account / Phone:{' '}
                      <Text style={{ fontWeight: '800', color: C.goldDeep }}>
                        {activeAccount?.account_number || 'Configured in Admin Panel'}
                      </Text>
                    </Text>
                    {activeAccount?.ussd_code ? (
                      <Text style={styles.accountInfoLine}>
                        USSD:{' '}
                        <Text style={{ fontWeight: '700', color: C.goldDeep }}>
                          {activeAccount.ussd_code}
                        </Text>
                      </Text>
                    ) : null}
                  </View>

                  <Text style={styles.label}>
                    Unique Referral / Receipt Link (https:// required)
                  </Text>
                  <TextInput
                    style={styles.input}
                    placeholder="https://receipt.example.com/tx-12345"
                    placeholderTextColor={C.placeholder}
                    autoCapitalize="none"
                    keyboardType="url"
                    value={referralLink}
                    onChangeText={(val) => {
                      setReferralLink(val);
                      setPaymentError(null);
                    }}
                  />

                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 10,
                    }}
                  >
                    <TouchableOpacity
                      style={styles.attachReceiptBtn}
                      onPress={() => void handlePickReceiptImage()}
                    >
                      <Text style={styles.attachReceiptText}>
                        {receiptImage
                          ? '✓ Change Receipt Image'
                          : '📎 Attach Receipt Image (Optional)'}
                      </Text>
                    </TouchableOpacity>
                    {receiptImage ? (
                      <TouchableOpacity onPress={() => setReceiptImage(null)}>
                        <Text style={{ color: C.danger, fontSize: 12, fontWeight: '700' }}>
                          Remove
                        </Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>

                  {receiptImage ? (
                    <Image
                      source={{ uri: receiptImage }}
                      style={styles.receiptPreview}
                      resizeMode="cover"
                    />
                  ) : null}

                  <View style={styles.inlineTotalRow}>
                    <Text style={styles.inlineTotalLabel}>
                      Total ({selectedSeats.length} Seat{selectedSeats.length > 1 ? 's' : ''}):
                    </Text>
                    <Text style={styles.inlineTotalValue}>{totalAmount} ETB</Text>
                  </View>

                  {paymentError ? (
                    <View style={styles.errorBox}>
                      <Text style={styles.errorText}>⚠️ {paymentError}</Text>
                    </View>
                  ) : null}

                  <TouchableOpacity
                    style={[styles.payBtn, submittingBooking && { opacity: 0.7 }]}
                    disabled={submittingBooking}
                    onPress={() => void handleInlineConfirmBooking()}
                  >
                    {submittingBooking ? (
                      <ActivityIndicator color={C.onGold} />
                    ) : (
                      <Text style={styles.payBtnText}>
                        Verify Link & Confirm Booking ({totalAmount} ETB)
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              </>
            )}
          </ScrollView>
        </SafeAreaView>
      );
    }

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.topBar}>
          <BrandLockup />
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <ThemeToggle />
            <TouchableOpacity
              onPress={() => setLang(lang === 'en' ? 'am' : 'en')}
              style={styles.langToggleMini}
            >
              <Globe size={12} color={C.goldDeep} />
              <Text style={styles.langTextMini}>{lang === 'en' ? 'አማ' : 'EN'}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setDrawerVisible(true)} style={styles.langToggleMini}>
              <Text style={styles.langTextMini}>☰</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.contentArea} showsVerticalScrollIndicator={false}>
          <ImageBackground
            source={HERO_IMG}
            style={styles.dashHero}
            imageStyle={{ borderRadius: 26 }}
            resizeMode="cover"
          >
            <View style={styles.dashHeroShade} />
            <Text style={styles.dashHeroEyebrow}>
              {t.greeting}
              {currentUser?.firstName ? `, ${currentUser.firstName}` : ''}
            </Text>
            <Text style={styles.dashHeroTitle}>{t.heroTitle}</Text>
          </ImageBackground>

          {/* NEW ADMIN BROADCAST NOTIFICATION BANNER */}
          {newNewsBanner ? (
            <View style={styles.newBroadcastBanner}>
              <TouchableOpacity
                style={{ flex: 1, paddingRight: 8 }}
                activeOpacity={0.85}
                onPress={async () => {
                  await markNewsAsSeen();
                  navigation.navigate('News');
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <Bell size={14} color={C.goldDeep} />
                  <Text style={styles.newBroadcastTitle}>{t.newNewsBannerTitle}</Text>
                </View>
                <Text style={styles.newBroadcastBody} numberOfLines={3}>
                  {resolveNewsPlaceholders(newNewsBanner.message, currentUser, latestUserTicket)}
                </Text>
                <Text style={styles.newBroadcastCta}>{t.tapToOpenNews}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setNewNewsBanner(null)}>
                <X size={16} color={C.goldDeep} />
              </TouchableOpacity>
            </View>
          ) : null}

          {tenMinAlert && dismissedAlertKey !== tenMinAlert.key ? (
            <View style={styles.departureAlertBanner}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={styles.departureAlertTitle}>
                  {lang === 'am'
                    ? `⏰ ${tenMinAlert.minutesLeft} ደቂቃ ቀርቷል - የመነሻ ማስታወቂያ`
                    : `⏰ ${tenMinAlert.minutesLeft} MIN DEPARTURE ALERT`}
                </Text>
                <Text style={styles.departureAlertBody}>{tenMinAlert.message}</Text>
              </View>
              <TouchableOpacity onPress={() => setDismissedAlertKey(tenMinAlert.key)}>
                <X size={16} color={C.goldDeep} />
              </TouchableOpacity>
            </View>
          ) : null}

          <View style={styles.searchBarContainer}>
            <Search size={18} color={C.muted} />
            <TextInput
              style={styles.searchInput}
              placeholder={t.searchPlaceholder}
              placeholderTextColor={C.placeholder}
              value={searchText}
              onChangeText={setSearchText}
            />
          </View>

          <Text style={styles.eyebrow}>{t.eyebrowRoutes}</Text>
          <Text style={styles.h2}>{t.allRoutes}</Text>

          {loadingTrips ? (
            <ActivityIndicator size="large" color={C.goldDeep} style={{ marginTop: 32 }} />
          ) : filteredTrips.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>{t.noTrips}</Text>
            </View>
          ) : (
            filteredTrips.map((tr) => {
              const routeLabel = parseLocalizedRouteName(
                tr.route_name,
                lang,
                tr.origin_city,
                tr.dest_city
              );

              return (
                <View key={tr.id} style={styles.tripCard}>
                  <View style={styles.tripAccent} />
                  <View
                    style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}
                  >
                    <Text style={styles.tripRouteTitle}>{routeLabel}</Text>
                    <Text style={styles.tripFareText}>{tr.base_price} ETB</Text>
                  </View>
                  <View style={styles.chipRow}>
                    <View style={styles.infoChip}>
                      <Bus size={12} color={C.goldDeep} strokeWidth={1.75} />
                      <Text style={styles.infoChipText}>
                        {tr.bus_name || tr.plate_number || 'Fleet'}
                      </Text>
                    </View>
                    <View style={[styles.infoChip, styles.infoChipGold]}>
                      <Text style={[styles.infoChipText, { color: C.goldDeep }]}>
                        {t.availableSeatsLabel} {tr.available_seats ?? tr.bus_capacity ?? '-'}
                      </Text>
                    </View>
                  </View>
                  {tr.departure_time && (
                    <Text style={styles.tripMetaText}>
                      {t.startingTime} {formatDateTimeWithSeconds(tr.departure_time)}
                    </Text>
                  )}
                  <TouchableOpacity
                    style={styles.selectSeatsBtn}
                    onPress={() => {
                      setSelectedTripForSeats(tr);
                      setSelectedSeats([]);
                      setPassengerMap({});
                      setReferralLink('');
                      setReceiptImage(null);
                      setPaymentError(null);
                      void fetchPaymentSettings();
                    }}
                  >
                    <Text style={styles.selectSeatsBtnText}>{t.selectSeats}</Text>
                    <ArrowRight size={18} color={C.onGold} strokeWidth={2} />
                  </TouchableOpacity>
                </View>
              );
            })
          )}
        </ScrollView>

        <View style={styles.bottomNav}>
          <TouchableOpacity
            style={styles.navItem}
            onPress={() => {
              void fetchTrips();
              void fetchGlobalNewsAndNotify();
            }}
          >
            <Home size={20} color={C.goldDeep} />
            <Text style={[styles.navText, { color: C.goldDeep }]}>{t.dashboard}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.navItem}
            onPress={async () => {
              await markNewsAsSeen();
              navigation.navigate('News');
            }}
          >
            <View>
              <Newspaper size={20} color={C.muted} />
              {unreadNewsCount > 0 && (
                <View style={styles.navBadge}>
                  <Text style={styles.navBadgeText}>{unreadNewsCount}</Text>
                </View>
              )}
            </View>
            <Text style={styles.navText}>{t.newsTab}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('MyTickets')}>
            <Ticket size={20} color={C.muted} />
            <Text style={styles.navText}>{t.myTickets}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Profile')}>
            <User size={20} color={C.muted} />
            <Text style={styles.navText}>{t.profile}</Text>
          </TouchableOpacity>
        </View>

        <Modal
          visible={drawerVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setDrawerVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.drawerCard}>
              <Text style={styles.sectionHeader}>{t.brand}</Text>
              {[
                { label: t.aboutUs, endpoint: 'about-us', title: t.aboutUs },
                { label: t.contactUs, endpoint: 'contact-us', title: t.contactUs },
                { label: t.termsConditions, endpoint: 'terms', title: t.termsConditions },
                { label: t.privacyPolicy, endpoint: 'privacy', title: t.privacyPolicy },
              ].map((item) => (
                <TouchableOpacity
                  key={item.endpoint}
                  style={styles.drawerRow}
                  onPress={() => {
                    setDrawerVisible(false);
                    navigation.navigate('CmsPage', {
                      pageEndpoint: item.endpoint,
                      pageTitle: item.title,
                    });
                  }}
                >
                  <Text style={styles.menuRowText}>{item.label}</Text>
                  <ChevronRight size={16} color={C.muted} />
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                style={[styles.selectSeatsBtn, { marginTop: 14 }]}
                onPress={() => setDrawerVisible(false)}
              >
                <Text style={styles.selectSeatsBtnText}>{t.closePage}</Text>
              </TouchableOpacity>
              <Text style={styles.drawerFooter}>{t.drawerFooter}</Text>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  };

  if (!authReady) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={C.goldDeep} />
      </SafeAreaView>
    );
  }

  if (!currentUser) {
    const heroHeight = isLoginMode ? 330 : 250;
    return (
      <ThemeContext.Provider value={themeValue}>
        <LanguageContext.Provider value={{ lang, setLang, t }}>
          <AuthContext.Provider value={{ currentUser, setCurrentUser, logout }}>
            <NewsContext.Provider value={newsContextValue}>
              <View style={styles.authContainer}>
                <StatusBar barStyle="light-content" backgroundColor="#000000" />
                <KeyboardAvoidingView
                  style={{ flex: 1 }}
                  behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >
                  <ScrollView
                    contentContainerStyle={styles.authScroll}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                  >
                    <ImageBackground
                      source={HERO_IMG}
                      style={[styles.authHero, { height: heroHeight }]}
                      resizeMode="cover"
                    >
                      <View style={styles.authHeroShade} />
                      <View style={styles.authHeroFade} pointerEvents="none">
                        {Array.from({ length: 10 }, (_, i) => (
                          <View
                            key={i}
                            style={{
                              flex: 1,
                              backgroundColor: `rgba(8,7,5,${((i / 10) * 0.88).toFixed(2)})`,
                            }}
                          />
                        ))}
                      </View>

                      <SafeAreaView>
                        <View style={styles.authHeroTop}>
                          <BrandLockup onImage />
                          <View style={{ flexDirection: 'row', gap: 8 }}>
                            <ThemeToggle onImage />
                            <TouchableOpacity
                              onPress={() => setLang(lang === 'en' ? 'am' : 'en')}
                              style={[styles.langToggleMini, styles.pillOnImage]}
                            >
                              <Globe size={12} color="#F6F0E4" />
                              <Text style={[styles.langTextMini, { color: '#F6F0E4' }]}>
                                {lang === 'en' ? 'አማ' : 'EN'}
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </SafeAreaView>

                      <View style={styles.authHeroCopy}>
                        <Text style={styles.authHeroEyebrow}>{t.heroEyebrow}</Text>
                        <Text style={styles.authHeroTitle}>{t.heroTitle}</Text>
                      </View>
                    </ImageBackground>

                    <View style={styles.authSheet}>
                      <View style={styles.sheetGrab} />
                      <Text style={styles.eyebrow}>{t.welcome}</Text>
                      <Text style={styles.authTitle}>{isLoginMode ? t.loginTitle : t.signupTitle}</Text>

                      {!isLoginMode && (
                        <View style={{ flexDirection: 'row', gap: 10 }}>
                          <View style={{ flex: 1 }}>
                            <AuthField
                              icon={<User size={18} color={C.goldDeep} strokeWidth={1.75} />}
                              placeholder={t.firstNamePlaceholder}
                              value={firstNameInput}
                              onChangeText={setFirstNameInput}
                            />
                          </View>
                          <View style={{ flex: 1 }}>
                            <AuthField
                              icon={<User size={18} color={C.goldDeep} strokeWidth={1.75} />}
                              placeholder={t.lastNamePlaceholder}
                              value={lastNameInput}
                              onChangeText={setLastNameInput}
                            />
                          </View>
                        </View>
                      )}

                      <AuthField
                        icon={<Phone size={18} color={C.goldDeep} strokeWidth={1.75} />}
                        placeholder={t.phonePlaceholder}
                        keyboardType="phone-pad"
                        value={phoneInput}
                        onChangeText={setPhoneInput}
                      />

                      <AuthField
                        icon={<Lock size={18} color={C.goldDeep} strokeWidth={1.75} />}
                        placeholder={t.passwordPlaceholder}
                        secureTextEntry={!showPw}
                        autoCapitalize="none"
                        value={passwordInput}
                        onChangeText={setPasswordInput}
                        right={
                          <TouchableOpacity onPress={() => setShowPw((v) => !v)} hitSlop={10}>
                            {showPw ? (
                              <EyeOff size={18} color={C.muted} strokeWidth={1.75} />
                            ) : (
                              <Eye size={18} color={C.muted} strokeWidth={1.75} />
                            )}
                          </TouchableOpacity>
                        }
                      />

                      {!isLoginMode && (
                        <AuthField
                          icon={<Lock size={18} color={C.goldDeep} strokeWidth={1.75} />}
                          placeholder={t.confirmPasswordPlaceholder}
                          secureTextEntry={!showPw}
                          autoCapitalize="none"
                          value={confirmPasswordInput}
                          onChangeText={setConfirmPasswordInput}
                        />
                      )}

                      <TouchableOpacity
                        style={[styles.payBtn, { marginTop: 6 }, authLoading && { opacity: 0.7 }]}
                        onPress={handleAuthSubmit}
                        disabled={authLoading}
                        activeOpacity={0.85}
                      >
                        {authLoading ? (
                          <ActivityIndicator color={C.onGold} />
                        ) : (
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                            <Text style={styles.payBtnText}>
                              {isLoginMode ? t.loginBtn : t.signupBtn}
                            </Text>
                            <ArrowRight size={18} color={C.onGold} strokeWidth={2} />
                          </View>
                        )}
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.ghostBtn}
                        onPress={() => setIsLoginMode((prev) => !prev)}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.ghostBtnText}>
                          {isLoginMode ? t.switchToSignup : t.switchToLogin}
                        </Text>
                      </TouchableOpacity>

                      <Text style={styles.drawerFooter}>{t.drawerFooter}</Text>
                    </View>
                  </ScrollView>
                </KeyboardAvoidingView>
              </View>
            </NewsContext.Provider>
          </AuthContext.Provider>
        </LanguageContext.Provider>
      </ThemeContext.Provider>
    );
  }

  return (
    <ThemeContext.Provider value={themeValue}>
      <LanguageContext.Provider value={{ lang, setLang, t }}>
        <AuthContext.Provider value={{ currentUser, setCurrentUser, logout }}>
          <NewsContext.Provider value={newsContextValue}>
            <StatusBar
              barStyle={themeMode === 'noir' ? 'light-content' : 'dark-content'}
              backgroundColor={C.cream}
            />
            <NavigationContainer theme={navTheme}>
              <Stack.Navigator
                screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.cream } }}
              >
                <Stack.Screen name="Main" component={RenderMainDashboard} />
                <Stack.Screen name="News" component={NewsScreen} />
                <Stack.Screen name="Ticket" component={TicketScreen} />
                <Stack.Screen name="MyTickets" component={MyTicketsScreen} />
                <Stack.Screen name="Profile" component={ProfileScreen} />
                <Stack.Screen name="CmsPage" component={CmsPageScreen} />
              </Stack.Navigator>
            </NavigationContainer>
          </NewsContext.Provider>
        </AuthContext.Provider>
      </LanguageContext.Provider>
    </ThemeContext.Provider>
  );
}