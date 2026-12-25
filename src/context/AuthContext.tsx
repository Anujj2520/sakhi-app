import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { io, type Socket } from 'socket.io-client';
import {
  API_BASE_URL,
  apiFetch,
  apiUrl,
  auth,
  clearStoredSessionToken,
  getStoredSessionToken,
  logOutFirebase,
  setStoredSessionToken,
  signInWithGoogle,
} from '../lib/firebase.ts';
import {
  playSosVoiceAlert,
  stopSosVoiceAlert,
  subscribeSosAudioState,
} from '../lib/sos-audio.ts';

export interface AuthUser {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  mobileNumber: string | null;
  role: string;
  isAdmin: boolean;
  adminLevel?: string | null;
  phoneVerified: boolean;
  isVerified: boolean;
}

export interface DashboardDevice {
  id: number;
  deviceCode: string;
  deviceName: string;
  hardwareType: string;
  firmwareVersion: string;
  connectionStatus: string;
  batteryLevel: number;
  gpsStatus: string;
  gsmSignal: number;
  heartRateBpm: number | null;
  lastSyncedAt: string | null;
  sosButtonHoldMs: number;
  lowBatteryThreshold: number;
  vibrationAlerts: boolean;
  ledIndicatorEnabled: boolean;
}

export interface EmergencyContact {
  id: number;
  name: string;
  relationship: string;
  phoneNumber: string;
  email: string | null;
  isPrimary: boolean;
  isVerified: boolean;
  notifyViaSms: boolean;
  notifyViaEmail: boolean;
  notifyViaPush: boolean;
  lastTestNotifiedAt: string | null;
}

export interface EmergencyIncident {
  id: number;
  incidentCode: string;
  status: string;
  isTest: boolean;
  triggerSource: string;
  latitude: number | null;
  longitude: number | null;
  accuracyMeters: number | null;
  batteryAtTrigger: number | null;
  notes: string | null;
  resolutionNotes: string | null;
  activatedAt: string;
  resolvedAt: string | null;
}

export interface AlertItem {
  id: number;
  alertCode: string;
  category: string;
  severity: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
}

export interface LocationItem {
  id: number;
  latitude: number;
  longitude: number;
  accuracyMeters: number | null;
  source: string;
  addressLabel: string | null;
  isEmergencyTrack: boolean;
  recordedAt: string;
}

export interface HealthReadingItem {
  id: number;
  heartRateBpm: number;
  isAbnormal: boolean;
  abnormalityReason: string | null;
  source: string;
  recordedAt: string;
}

export interface EmergencyNotificationItem {
  id: number;
  incidentId: number | null;
  contactId: number | null;
  channel: string;
  recipientName: string;
  recipientTarget: string;
  deliveryStatus: string;
  payloadSummary: string | null;
  isTest: boolean;
  sentAt: string;
}

export interface DashboardData {
  user: (AuthUser & { dateOfBirth?: string | null; createdAt?: string }) | null;
  profile: {
    bloodGroup: string | null;
    medicalNotes: string | null;
    homeCity: string | null;
    homeState: string | null;
    sosHoldSeconds: number;
    silentSosMode: boolean;
    shareLocationDuringSos: boolean;
    notifyContactsOnLowBattery: boolean;
  } | null;
  devices: DashboardDevice[];
  primaryDevice: DashboardDevice | null;
  contacts: EmergencyContact[];
  activeIncident: EmergencyIncident | null;
  recentIncidents: EmergencyIncident[];
  recentAlerts: AlertItem[];
  recentNotifications: EmergencyNotificationItem[];
  latestLocation: LocationItem | null;
  recentLocations: LocationItem[];
  latestHealthReading: HealthReadingItem | null;
  recentHealth: HealthReadingItem[];
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  dashboard: DashboardData | null;
  socketConnected: boolean;
  voiceAlertPlaying: boolean;
  stopVoiceAlert: () => void;
  refreshSession: () => Promise<void>;
  refreshDashboard: () => Promise<void>;
  loginWithGoogle: () => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [voiceAlertPlaying, setVoiceAlertPlaying] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => subscribeSosAudioState(setVoiceAlertPlaying), []);

  const stopVoiceAlert = useCallback(() => {
    stopSosVoiceAlert();
  }, []);

  const refreshDashboard = useCallback(async () => {
    try {
      const res = await apiFetch('/api/dashboard');
      if (res.ok) {
        setDashboard((await res.json()) as DashboardData);
      }
    } catch (error) {
      console.error('Failed to refresh dashboard:', error);
    }
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const res = await apiFetch('/api/auth/me');
      if (res.ok) {
        const data = (await res.json()) as { user: AuthUser | null };
        setUser(data.user);
        if (data.user) {
          await refreshDashboard();
        } else {
          clearStoredSessionToken();
          setDashboard(null);
        }
      } else {
        setUser(null);
        setDashboard(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [refreshDashboard]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, () => {
      void refreshSession();
    });
    return () => unsub();
  }, [refreshSession]);

  useEffect(() => {
    if (!user) {
      socketRef.current?.disconnect();
      socketRef.current = null;
      setSocketConnected(false);
      return;
    }

    let cancelled = false;
    async function connectSocket() {
      let token: string | undefined = getStoredSessionToken() ?? undefined;
      if (!token && auth.currentUser) {
        token = await auth.currentUser.getIdToken();
      }
      if (cancelled) return;
      const s = API_BASE_URL
        ? io(API_BASE_URL, { auth: token ? { token } : undefined, withCredentials: true, transports: ['websocket', 'polling'] })
        : io({ auth: token ? { token } : undefined, withCredentials: true });
      s.on('connect', () => setSocketConnected(true));
      s.on('disconnect', () => setSocketConnected(false));
      s.on('sos:activated', (incident?: { isTest?: boolean; incidentCode?: string }) => {
        void playSosVoiceAlert({
          isTest: Boolean(incident?.isTest),
          incidentCode: incident?.incidentCode,
          skipIfRecentlyStarted: true,
        });
        void refreshDashboard();
      });
      s.on('admin:sos_activated', (incident?: { isTest?: boolean; incidentCode?: string }) => {
        void playSosVoiceAlert({
          isTest: Boolean(incident?.isTest),
          incidentCode: incident?.incidentCode,
          skipIfRecentlyStarted: true,
        });
        void refreshDashboard();
      });
      s.on('sos:resolved', () => {
        stopSosVoiceAlert();
        void refreshDashboard();
      });
      for (const evt of ['sos:status_updated', 'sos:location_updated', 'device:updated', 'location:updated']) {
        s.on(evt, () => void refreshDashboard());
      }
      socketRef.current = s;
    }
    void connectSocket();
    return () => {
      cancelled = true;
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, [user?.id, refreshDashboard]);

  const loginWithGoogle = useCallback(async () => {
    const cred = await signInWithGoogle();
    const token = await cred.user.getIdToken(true);
    const res = await fetch(apiUrl('/api/auth/firebase-sync'), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      credentials: 'include',
      body: JSON.stringify({}),
    });
    const text = await res.text();
    let payload: { user?: AuthUser; sessionToken?: string; error?: string } = {};
    try {
      payload = text ? (JSON.parse(text) as { user?: AuthUser; sessionToken?: string; error?: string }) : {};
    } catch {
      // Non-JSON response
    }
    if (!res.ok || !payload.user) {
      throw new Error(payload.error || `Unable to synchronize Google account (HTTP ${res.status}).`);
    }
    if (payload.sessionToken) {
      setStoredSessionToken(payload.sessionToken);
    }
    setUser(payload.user);
    await refreshDashboard();
    return payload.user;
  }, [refreshDashboard]);

  const logout = useCallback(async () => {
    const storedToken = getStoredSessionToken();
    try {
      const headers: Record<string, string> = { 'X-Requested-With': 'XMLHttpRequest' };
      if (storedToken) headers.Authorization = `Bearer ${storedToken}`;
      await fetch(apiUrl('/api/auth/logout'), { method: 'POST', headers, credentials: 'include' });
      if (auth.currentUser) await logOutFirebase();
    } finally {
      clearStoredSessionToken();
      setUser(null);
      setDashboard(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, dashboard, socketConnected, voiceAlertPlaying, stopVoiceAlert, refreshSession, refreshDashboard, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
