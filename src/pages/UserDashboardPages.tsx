import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Battery,
  BatteryWarning,
  Bell,
  Copy,
  KeyRound,
  MapPin,
  Plus,
  Radio,
  RefreshCw,
  ShieldCheck,
  Users,
  Watch,
  WifiOff,
} from 'lucide-react';
import { AppShell } from '../components/AppShell.tsx';
import { SakhiMap } from '../components/SakhiMap.tsx';
import { SosHoldButton } from '../components/SosHoldButton.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { apiFetch } from '../lib/firebase.ts';

function formatConnectionLabel(status?: string) {
  switch (status) {
    case 'connected':
      return { label: 'Connected', tone: 'text-emerald-400' };
    case 'low_battery':
      return { label: 'Low Battery', tone: 'text-amber-400' };
    case 'emergency_active':
      return { label: 'Emergency Active', tone: 'text-[#EF4444]' };
    default:
      return { label: 'Disconnected', tone: 'text-[#9AA1AD]' };
  }
}

export function DashboardPage() {
  const { user, dashboard, refreshDashboard } = useAuth();
  const device = dashboard?.primaryDevice;
  const conn = formatConnectionLabel(device?.connectionStatus);
  const unreadCount = dashboard?.recentAlerts.filter((a) => a.status === 'unread').length ?? 0;
  const activeIncident = dashboard?.activeIncident;

  return (
    <AppShell title="Safety Dashboard">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#272A30] bg-[#16181D] p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <p className="text-xs text-[#9AA1AD]">
              {user?.isVerified ? 'Email Verified' : 'Email Verification Pending'} ·{' '}
              {user?.phoneVerified ? 'Mobile Verified' : 'Mobile Verification Pending'} ·{' '}
              {dashboard?.profile?.homeCity || 'India'}
            </p>
            <h2 className="font-display mt-1 text-2xl font-bold text-white">
              Welcome back, {user?.fullName}
            </h2>
            <p className="mt-1 text-sm text-[#A5ACB8]">
              Safety Status:{' '}
              <span className={activeIncident ? 'font-semibold text-[#EF4444]' : 'font-semibold text-emerald-400'}>
                {activeIncident
                  ? activeIncident.isTest
                    ? 'Test SOS Active'
                    : 'Emergency Active'
                  : 'Nominal Protection Ready'}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void refreshDashboard()}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#323640] px-3.5 text-xs font-medium text-[#C8CDD4] hover:bg-[#22252C] hover:text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Sync Now</span>
            </button>
            <Link
              to="/contacts"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#323640] px-3.5 text-xs font-medium text-[#C8CDD4] hover:bg-[#22252C] hover:text-white"
            >
              <Users className="h-3.5 w-3.5" />
              <span>Manage Contacts</span>
            </Link>
          </div>
        </div>

        {/* Status Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
            <div className="flex items-center justify-between text-xs text-[#9AA1AD]">
              <span>Wearable Status</span>
              <Watch className="h-4 w-4 text-[#C8CDD4]" />
            </div>
            <p className={`mt-2 text-lg font-bold ${conn.tone}`}>{conn.label}</p>
            <p className="mt-1 truncate text-xs text-[#9AA1AD]">
              {device ? `${device.deviceName} (${device.hardwareType})` : 'No device paired'}
            </p>
          </div>

          <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
            <div className="flex items-center justify-between text-xs text-[#9AA1AD]">
              <span>Battery & Sync</span>
              {device && device.batteryLevel <= 20 ? (
                <BatteryWarning className="h-4 w-4 text-amber-400" />
              ) : (
                <Battery className="h-4 w-4 text-[#C8CDD4]" />
              )}
            </div>
            <p className="mt-2 font-mono text-lg font-bold text-white tabular-nums">
              {device ? `${device.batteryLevel}%` : '--'}
            </p>
            <p className="mt-1 text-xs text-[#9AA1AD]">
              {device?.lastSyncedAt
                ? `Synced ${new Date(device.lastSyncedAt).toLocaleTimeString()}`
                : 'Not yet synced'}
            </p>
          </div>

          <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
            <div className="flex items-center justify-between text-xs text-[#9AA1AD]">
              <span>GPS & Location</span>
              <MapPin className="h-4 w-4 text-[#C8CDD4]" />
            </div>
            <p className="mt-2 text-lg font-bold text-white">
              {dashboard?.latestLocation ? 'Coordinates Available' : 'Location Unavailable'}
            </p>
            <p className="mt-1 font-mono text-xs text-[#9AA1AD] tabular-nums">
              {dashboard?.latestLocation
                ? `${dashboard.latestLocation.latitude.toFixed(4)}, ${dashboard.latestLocation.longitude.toFixed(4)}`
                : 'Enable GPS on Live Location'}
            </p>
          </div>

          <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
            <div className="flex items-center justify-between text-xs text-[#9AA1AD]">
              <span>Trusted Contacts</span>
              <ShieldCheck className="h-4 w-4 text-[#C8CDD4]" />
            </div>
            <p className="mt-2 font-mono text-lg font-bold text-white tabular-nums">
              {dashboard?.contacts.length ?? 0} Configured
            </p>
            <p className="mt-1 text-xs text-[#9AA1AD]">
              {dashboard?.contacts.find((c) => c.isPrimary)?.name || 'Add a primary contact'}
            </p>
          </div>
        </div>

        {/* Main Split: SOS Control + Recent Alerts */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SosHoldButton holdSeconds={dashboard?.profile?.sosHoldSeconds ?? 3} />
          </div>

          <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5 sm:p-6 lg:col-span-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-[#C8CDD4]" />
                <h3 className="font-display text-base font-bold text-white">Recent Alerts</h3>
              </div>
              <Link to="/alerts" className="text-xs font-semibold text-[#C8CDD4] hover:text-white">
                View all ({unreadCount} unread)
              </Link>
            </div>

            <div className="mt-4 divide-y divide-[#24272E]">
              {dashboard?.recentAlerts && dashboard.recentAlerts.length > 0 ? (
                dashboard.recentAlerts.slice(0, 5).map((alert) => (
                  <div key={alert.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-white">{alert.title}</p>
                      <span
                        className={`text-[11px] font-semibold ${
                          alert.severity === 'critical'
                            ? 'text-[#EF4444]'
                            : alert.severity === 'warning'
                              ? 'text-amber-400'
                              : 'text-[#9AA1AD]'
                        }`}
                      >
                        {alert.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#9AA1AD] line-clamp-2">{alert.description}</p>
                    <p className="mt-1 font-mono text-[11px] text-[#7E8591]">
                      {alert.alertCode} · {new Date(alert.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))
              ) : (
                <p className="py-8 text-center text-sm text-[#9AA1AD]">No alerts recorded yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Modules */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/location"
            className="rounded-xl border border-[#272A30] bg-[#16181D] p-5 transition-colors hover:border-[#424754]"
          >
            <MapPin className="h-5 w-5 text-[#EF4444]" />
            <p className="mt-3 font-display text-sm font-semibold text-white">Live Location Map</p>
            <p className="mt-1 text-xs text-[#9AA1AD]">Track coordinates & nearby stations</p>
          </Link>
          <Link
            to="/device-manager"
            className="rounded-xl border border-[#272A30] bg-[#16181D] p-5 transition-colors hover:border-[#424754]"
          >
            <Watch className="h-5 w-5 text-[#C8CDD4]" />
            <p className="mt-3 font-display text-sm font-semibold text-white">Wearable Simulator</p>
            <p className="mt-1 text-xs text-[#9AA1AD]">Test SOS hardware & battery events</p>
          </Link>
          <Link
            to="/health"
            className="rounded-xl border border-[#272A30] bg-[#16181D] p-5 transition-colors hover:border-[#424754]"
          >
            <Activity className="h-5 w-5 text-[#C8CDD4]" />
            <p className="mt-3 font-display text-sm font-semibold text-white">Health Readings</p>
            <p className="mt-1 font-mono text-xs text-[#9AA1AD] tabular-nums">
              {dashboard?.latestHealthReading
                ? `Latest: ${dashboard.latestHealthReading.heartRateBpm} BPM`
                : 'No sensor readings yet'}
            </p>
          </Link>
          <Link
            to="/history"
            className="rounded-xl border border-[#272A30] bg-[#16181D] p-5 transition-colors hover:border-[#424754]"
          >
            <AlertTriangle className="h-5 w-5 text-[#C8CDD4]" />
            <p className="mt-3 font-display text-sm font-semibold text-white">Emergency History</p>
            <p className="mt-1 font-mono text-xs text-[#9AA1AD] tabular-nums">
              {dashboard?.recentIncidents.length ?? 0} logged incident(s)
            </p>
          </Link>
        </div>
      </div>
    </AppShell>
  );
}

export function EmergencySosPage() {
  const { dashboard, refreshDashboard } = useAuth();
  const activeIncident = dashboard?.activeIncident;
  const [liveStreaming, setLiveStreaming] = useState(true);
  const [currentCoords, setCurrentCoords] = useState<{ lat: number; lng: number }>({
    lat: activeIncident?.latitude ?? dashboard?.latestLocation?.latitude ?? 12.9716,
    lng: activeIncident?.longitude ?? dashboard?.latestLocation?.longitude ?? 77.5946,
  });

  useEffect(() => {
    if (!activeIncident || !liveStreaming || !navigator.geolocation) return;

    const pushUpdate = () => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setCurrentCoords({ lat, lng });
          await apiFetch(`/api/sos/${activeIncident.id}/location`, {
            method: 'POST',
            body: JSON.stringify({
              latitude: lat,
              longitude: lng,
              accuracyMeters: pos.coords.accuracy,
            }),
          });
          await refreshDashboard();
        },
        () => {},
        { enableHighAccuracy: true, timeout: 4500 },
      );
    };

    pushUpdate();
    const interval = window.setInterval(pushUpdate, 12000);
    return () => window.clearInterval(interval);
  }, [activeIncident?.id, liveStreaming, refreshDashboard]);

  return (
    <AppShell title="Emergency SOS">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5 text-xs text-[#A5ACB8]">
          Sakhi immediately records your incident, captures GPS coordinates, and dispatches
          notifications to your registered emergency contacts. In an urgent physical threat, also
          call <a href="tel:112" className="font-mono font-bold text-white underline">112</a> directly.
        </div>

        <SosHoldButton holdSeconds={dashboard?.profile?.sosHoldSeconds ?? 3} />

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-white">
                {activeIncident ? 'Live Incident Location Stream' : 'Current Location Preview'}
              </h3>
              {activeIncident && (
                <button
                  type="button"
                  onClick={() => setLiveStreaming((v) => !v)}
                  className="rounded-lg border border-[#343842] px-3 py-1.5 text-xs font-medium text-[#C8CDD4]"
                >
                  {liveStreaming ? 'Live GPS Stream: ON' : 'Live GPS Stream: PAUSED'}
                </button>
              )}
            </div>
            <SakhiMap center={currentCoords} userLabel="SOS Coordinate Position" heightClassName="h-[360px]" />
          </div>

          <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5 lg:col-span-5">
            <h3 className="font-display text-base font-bold text-white">
              Registered Emergency Contacts ({dashboard?.contacts.length ?? 0})
            </h3>
            <p className="mt-1 text-xs text-[#9AA1AD]">
              Contacts notified automatically when SOS activates.
            </p>
            <div className="mt-4 space-y-3">
              {dashboard?.contacts.length ? (
                dashboard.contacts.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-lg border border-[#24272E] bg-[#121316] p-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {c.name} {c.isPrimary ? '· Primary' : ''}
                      </p>
                      <p className="font-mono text-xs text-[#9AA1AD]">{c.phoneNumber}</p>
                    </div>
                    <span className="text-xs text-[#C8CDD4]">
                      {c.notifyViaSms ? 'SMS + Real-time' : 'Real-time'}
                    </span>
                  </div>
                ))
              ) : (
                <div className="rounded-lg border border-[#DC2626]/40 bg-[#DC2626]/10 p-4 text-xs text-red-200">
                  No emergency contacts configured yet.{' '}
                  <Link to="/contacts" className="font-semibold underline">
                    Add trusted contacts now
                  </Link>
                  .
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export function LiveLocationPage() {
  const { dashboard, refreshDashboard } = useAuth();
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: dashboard?.latestLocation?.latitude ?? 12.9716,
    lng: dashboard?.latestLocation?.longitude ?? 77.5946,
  });
  const [accuracy, setAccuracy] = useState<number | null>(
    dashboard?.latestLocation?.accuracyMeters ?? null,
  );
  const [tracking, setTracking] = useState(false);
  const [nearbyType, setNearbyType] = useState<'none' | 'police' | 'hospital'>('none');
  const [copied, setCopied] = useState(false);
  const [locError, setLocError] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const saveLocation = useCallback(
    async (lat: number, lng: number, acc?: number) => {
      await apiFetch('/api/location', {
        method: 'POST',
        body: JSON.stringify({
          latitude: lat,
          longitude: lng,
          accuracyMeters: acc,
          source: 'browser_gps',
          isEmergencyTrack: Boolean(dashboard?.activeIncident),
        }),
      });
      await refreshDashboard();
    },
    [dashboard?.activeIncident, refreshDashboard],
  );

  const captureOnce = () => {
    setLocError(null);
    if (!navigator.geolocation) {
      setLocError('Geolocation is not supported in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setAccuracy(pos.coords.accuracy);
        void saveLocation(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
      },
      (err) => {
        setLocError(`Location permission error: ${err.message}`);
      },
      { enableHighAccuracy: true, timeout: 6000 },
    );
  };

  useEffect(() => {
    if (!tracking) {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      return;
    }
    if (!navigator.geolocation) {
      setLocError('Geolocation is not supported.');
      setTracking(false);
      return;
    }
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setAccuracy(pos.coords.accuracy);
        void saveLocation(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
      },
      (err) => setLocError(`Tracking paused: ${err.message}`),
      { enableHighAccuracy: true, maximumAge: 5000 },
    );
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [tracking, saveLocation]);

  const mapsLink = `https://www.google.com/maps?q=${coords.lat},${coords.lng}`;

  const copyShareLink = () => {
    void navigator.clipboard.writeText(mapsLink);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AppShell title="Live Location Tracking">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#272A30] bg-[#16181D] p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs text-[#9AA1AD]">
              Private Tracking · Your coordinates are never published publicly
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-white tabular-nums">
              {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}{' '}
              {accuracy != null ? `· ±${Math.round(accuracy)}m accuracy` : ''}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={captureOnce}
              className="min-h-[40px] rounded-lg border border-[#343842] px-3.5 text-xs font-semibold text-white hover:bg-[#22252C]"
            >
              Update GPS Now
            </button>
            <button
              type="button"
              onClick={() => setTracking((t) => !t)}
              className={`min-h-[40px] rounded-lg px-3.5 text-xs font-semibold text-white ${
                tracking ? 'bg-[#DC2626]' : 'border border-[#343842] hover:bg-[#22252C]'
              }`}
            >
              {tracking ? 'Live Tracking: ACTIVE' : 'Start Live Tracking'}
            </button>
            <button
              type="button"
              onClick={copyShareLink}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#343842] px-3.5 text-xs font-medium text-[#C8CDD4] hover:text-white"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{copied ? 'Link Copied' : 'Copy Maps Link'}</span>
            </button>
          </div>
        </div>

        {locError && (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-300">
            {locError}
          </div>
        )}

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#9AA1AD]">Overlay nearby services:</span>
          {(['none', 'police', 'hospital'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setNearbyType(t)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize ${
                nearbyType === t
                  ? 'bg-[#262A32] text-white'
                  : 'border border-[#272A30] text-[#9AA1AD] hover:text-white'
              }`}
            >
              {t === 'none' ? 'Self Only' : t}
            </button>
          ))}
        </div>

        <SakhiMap center={coords} nearbyType={nearbyType} heightClassName="h-[440px]" />

        <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
          <h3 className="font-display text-base font-bold text-white">Recent Location History</h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#272A30] text-[#9AA1AD]">
                <tr>
                  <th className="py-2 pr-4">Timestamp</th>
                  <th className="py-2 pr-4">Coordinates</th>
                  <th className="py-2 pr-4">Accuracy</th>
                  <th className="py-2 pr-4">Source</th>
                  <th className="py-2">Map</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#22252C]">
                {dashboard?.recentLocations.length ? (
                  dashboard.recentLocations.map((loc) => (
                    <tr key={loc.id}>
                      <td className="py-2.5 pr-4 font-mono text-[#C8CDD4]">
                        {new Date(loc.recordedAt).toLocaleString()}
                      </td>
                      <td className="py-2.5 pr-4 font-mono text-white tabular-nums">
                        {loc.latitude.toFixed(5)}, {loc.longitude.toFixed(5)}
                      </td>
                      <td className="py-2.5 pr-4 font-mono text-[#9AA1AD] tabular-nums">
                        {loc.accuracyMeters != null ? `±${Math.round(loc.accuracyMeters)}m` : '--'}
                      </td>
                      <td className="py-2.5 pr-4 text-[#C8CDD4]">{loc.source}</td>
                      <td className="py-2.5">
                        <a
                          href={`https://www.google.com/maps?q=${loc.latitude},${loc.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-white underline"
                        >
                          Open
                        </a>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-[#9AA1AD]">
                      No location points saved yet. Click "Update GPS Now" above.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export function MyDevicePage() {
  const { dashboard, refreshDashboard } = useAuth();
  const [newDeviceName, setNewDeviceName] = useState('');
  const [newDeviceType, setNewDeviceType] = useState<'simulator' | 'wearable'>('simulator');
  const [issuedApiKey, setIssuedApiKey] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const primary = dashboard?.primaryDevice;

  async function pairDevice(e: React.FormEvent) {
    e.preventDefault();
    if (!newDeviceName.trim()) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await apiFetch('/api/devices/pair', {
        method: 'POST',
        body: JSON.stringify({
          deviceName: newDeviceName,
          hardwareType: newDeviceType,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Pairing failed');
      setIssuedApiKey(data.hardwareApiKeyOnce || null);
      setNewDeviceName('');
      await refreshDashboard();
      setMsg(`Paired ${data.device.deviceCode} successfully.`);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Unable to pair device.');
    } finally {
      setBusy(false);
    }
  }

  async function toggleConnection(deviceId: number, currentStatus: string) {
    setBusy(true);
    try {
      const action = currentStatus === 'disconnected' ? 'connect' : 'disconnect';
      await apiFetch(`/api/devices/${deviceId}/${action}`, { method: 'POST' });
      await refreshDashboard();
    } finally {
      setBusy(false);
    }
  }

  async function runSimulatorEvent(
    deviceId: number,
    eventType: 'sync_telemetry' | 'low_battery' | 'heart_rate_spike' | 'gps_fix' | 'physical_sos',
  ) {
    setBusy(true);
    setMsg(null);
    try {
      const res = await apiFetch(`/api/devices/${deviceId}/simulate-event`, {
        method: 'POST',
        body: JSON.stringify({
          eventType,
          latitude: 12.9716,
          longitude: 77.5946,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Simulation failed');
      await refreshDashboard();
      setMsg(
        eventType === 'physical_sos'
          ? `Simulator triggered Test SOS incident ${data.sosResult?.incident?.incidentCode}.`
          : `Simulator event (${eventType}) synced to PostgreSQL.`,
      );
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Simulation failed.');
    } finally {
      setBusy(false);
    }
  }

  async function updateSettings(deviceId: number, patch: Record<string, unknown>) {
    await apiFetch(`/api/devices/${deviceId}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    await refreshDashboard();
  }

  return (
    <AppShell title="My Device & Wearable Simulator">
      <div className="mx-auto max-w-7xl space-y-6">
        {msg && (
          <div className="rounded-lg border border-[#343842] bg-[#1C1F26] px-4 py-3 text-xs text-white">
            {msg}
          </div>
        )}

        {issuedApiKey && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200">
            <p className="font-semibold">Hardware Device API Key (Shown Once)</p>
            <p className="mt-1 font-mono select-all text-white">{issuedApiKey}</p>
            <p className="mt-1 text-amber-300/90">
              Send telemetry from physical hardware via POST /api/hardware/v1/telemetry with headers
              X-Device-Code and X-Device-Key.
            </p>
          </div>
        )}

        {/* Active Devices List */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {dashboard?.devices.map((d) => {
              const status = formatConnectionLabel(d.connectionStatus);
              return (
                <div key={d.id} className="rounded-xl border border-[#272A30] bg-[#16181D] p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-[#C8CDD4]">
                        {d.hardwareType === 'simulator'
                          ? 'WEARABLE SIMULATOR (TESTING MODE)'
                          : 'PHYSICAL SAKHI WEARABLE'}
                      </p>
                      <h2 className="font-display mt-1 text-xl font-bold text-white">
                        {d.deviceName}
                      </h2>
                      <p className="mt-0.5 font-mono text-xs text-[#9AA1AD]">
                        ID: {d.deviceCode} · Firmware {d.firmwareVersion}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void toggleConnection(d.id, d.connectionStatus)}
                      className={`min-h-[40px] rounded-lg px-4 text-xs font-semibold ${
                        d.connectionStatus === 'disconnected'
                          ? 'bg-[#DC2626] text-white hover:bg-[#B91C1C]'
                          : 'border border-[#343842] text-[#C8CDD4] hover:text-white'
                      }`}
                    >
                      {d.connectionStatus === 'disconnected' ? 'Connect Device' : 'Disconnect'}
                    </button>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[#24272E] pt-4 sm:grid-cols-4">
                    <div>
                      <p className="text-xs text-[#9AA1AD]">Connection</p>
                      <p className={`mt-1 text-sm font-semibold ${status.tone}`}>{status.label}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#9AA1AD]">Battery</p>
                      <p className="mt-1 font-mono text-sm font-semibold text-white tabular-nums">
                        {d.batteryLevel}%
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#9AA1AD]">Heart Rate</p>
                      <p className="mt-1 font-mono text-sm font-semibold text-white tabular-nums">
                        {d.heartRateBpm ? `${d.heartRateBpm} BPM` : '--'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#9AA1AD]">GSM / GPS</p>
                      <p className="mt-1 font-mono text-sm font-semibold text-white tabular-nums">
                        {d.gsmSignal}/5 · {d.gpsStatus}
                      </p>
                    </div>
                  </div>

                  {/* Device Settings */}
                  <div className="mt-5 grid gap-4 border-t border-[#24272E] pt-4 sm:grid-cols-3 text-xs">
                    <label className="flex items-center justify-between gap-2 rounded-lg border border-[#24272E] bg-[#121316] p-3">
                      <span className="text-[#C8CDD4]">Vibration Alerts</span>
                      <input
                        type="checkbox"
                        checked={d.vibrationAlerts}
                        onChange={(e) =>
                          void updateSettings(d.id, { vibrationAlerts: e.target.checked })
                        }
                        className="h-4 w-4 accent-[#DC2626]"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2 rounded-lg border border-[#24272E] bg-[#121316] p-3">
                      <span className="text-[#C8CDD4]">LED Indicator</span>
                      <input
                        type="checkbox"
                        checked={d.ledIndicatorEnabled}
                        onChange={(e) =>
                          void updateSettings(d.id, { ledIndicatorEnabled: e.target.checked })
                        }
                        className="h-4 w-4 accent-[#DC2626]"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2 rounded-lg border border-[#24272E] bg-[#121316] p-3">
                      <span className="text-[#C8CDD4]">Low Batt %</span>
                      <input
                        type="number"
                        min={5}
                        max={50}
                        value={d.lowBatteryThreshold}
                        onChange={(e) =>
                          void updateSettings(d.id, {
                            lowBatteryThreshold: Number(e.target.value) || 20,
                          })
                        }
                        className="w-14 rounded border border-[#2E323A] bg-[#16181D] px-2 py-1 font-mono text-white"
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Wearable Simulator & Pair New Device */}
          <div className="space-y-6 lg:col-span-5">
            {primary && (
              <div className="rounded-xl border border-[#343842] bg-[#181A1F] p-6">
                <div className="flex items-center gap-2">
                  <Radio className="h-4 w-4 text-[#EF4444]" />
                  <h3 className="font-display text-base font-bold text-white">
                    Wearable Hardware Simulator
                  </h3>
                </div>
                <p className="mt-1.5 text-xs text-[#9AA1AD]">
                  Generate realistic test telemetry through the backend API without physical
                  hardware. Simulated events are clearly labelled as test data.
                </p>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void runSimulatorEvent(primary.id, 'sync_telemetry')}
                    className="min-h-[42px] rounded-lg border border-[#323640] bg-[#121316] px-3 text-xs font-semibold text-white hover:bg-[#22252C]"
                  >
                    Sync Telemetry
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void runSimulatorEvent(primary.id, 'gps_fix')}
                    className="min-h-[42px] rounded-lg border border-[#323640] bg-[#121316] px-3 text-xs font-semibold text-white hover:bg-[#22252C]"
                  >
                    Simulate GPS Fix
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void runSimulatorEvent(primary.id, 'low_battery')}
                    className="min-h-[42px] rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
                  >
                    Simulate Low Battery
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void runSimulatorEvent(primary.id, 'heart_rate_spike')}
                    className="min-h-[42px] rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
                  >
                    Simulate HR Spike
                  </button>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void runSimulatorEvent(primary.id, 'physical_sos')}
                  className="mt-3 min-h-[44px] w-full rounded-lg bg-[#DC2626] px-4 text-xs font-semibold text-white hover:bg-[#B91C1C]"
                >
                  Simulate Physical Band SOS Button (Test Incident)
                </button>
              </div>
            )}

            <form
              onSubmit={pairDevice}
              className="rounded-xl border border-[#272A30] bg-[#16181D] p-6 space-y-4"
            >
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-[#C8CDD4]" />
                <h3 className="font-display text-base font-bold text-white">Pair New Device</h3>
              </div>
              <label className="block text-xs font-medium text-[#C8CDD4]">
                Device Label
                <input
                  required
                  value={newDeviceName}
                  onChange={(e) => setNewDeviceName(e.target.value)}
                  placeholder="Sakhi Wristband Pro"
                  className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white"
                />
              </label>
              <label className="block text-xs font-medium text-[#C8CDD4]">
                Mode
                <select
                  value={newDeviceType}
                  onChange={(e) =>
                    setNewDeviceType(e.target.value === 'wearable' ? 'wearable' : 'simulator')
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white"
                >
                  <option value="simulator">Wearable Simulator (Development/Testing)</option>
                  <option value="wearable">Physical Sakhi Wearable (Issues API Key)</option>
                </select>
              </label>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[42px] w-full rounded-lg border border-[#343842] bg-[#22252C] text-xs font-semibold text-white hover:bg-[#2C3039]"
              >
                Pair Device
              </button>
            </form>

            <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5 text-xs text-[#9AA1AD]">
              <div className="flex items-center gap-2 text-white font-semibold">
                <KeyRound className="h-4 w-4 text-[#C8CDD4]" />
                <span>Troubleshooting & Hardware Endpoint</span>
              </div>
              <ul className="mt-2.5 space-y-1.5">
                <li>1. Ensure battery level is above 15% and GSM signal shows at least 2 bars.</li>
                <li>2. Physical hardware sends JSON payloads to <span className="font-mono text-white">POST /api/hardware/v1/telemetry</span>.</li>
                <li>3. If disconnected unexpectedly, check the Alerts feed for disconnect timestamps.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
