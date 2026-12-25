import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Battery,
  BatteryWarning,
  Bell,
  Copy,
  KeyRound,
  MapPin,
  Plus,
  Radio,
  RefreshCw,
  ShieldAlert,
  Users,
  Watch,
  WifiOff,
} from 'lucide-react';
import { AppShell } from '../components/AppShell.tsx';
import { SakhiMap } from '../components/SakhiMap.tsx';
import { SosHoldButton } from '../components/SosHoldButton.tsx';
import { SosVoiceConfigCard } from '../components/SosVoiceConfigCard.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { apiFetch } from '../lib/firebase.ts';
import { getVerifiedFirebaseUid, logCloudSosCheckin } from '../lib/firestore-sync.ts';
import { playSosVoiceAlert, stopSosVoiceAlert, unlockSosAudio } from '../lib/sos-audio.ts';

export function DashboardPage() {
  const { user, dashboard, refreshDashboard } = useAuth();
  const [sosError, setSosError] = useState<string | null>(null);
  const device = dashboard?.primaryDevice;
  const activeIncident = dashboard?.activeIncident;
  const unreadCount = dashboard?.recentAlerts.filter((a) => a.status === 'unread').length ?? 0;

  return (
    <AppShell title="Safety Dashboard">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#272A30] bg-[#16181D] p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <p className="text-xs text-[#9AA1AD]">
              {user?.isVerified ? 'Email Verified' : 'Email Verification Pending'} ·{' '}
              {user?.phoneVerified ? 'Mobile Verified' : 'Mobile Verification Pending'} ·{' '}
              {dashboard?.profile?.homeCity || 'India'}
            </p>
            <h2 className="font-display mt-1 text-2xl font-bold text-white">Welcome back, {user?.fullName}</h2>
            <p className="mt-1 text-sm text-[#A5ACB8]">
              Protection Status:{' '}
              <span className={activeIncident ? 'font-semibold text-[#EF4444]' : 'font-semibold text-emerald-400'}>
                {activeIncident ? (activeIncident.isTest ? 'Test SOS Active' : 'Emergency Active') : 'Ready'}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => void refreshDashboard()} className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#323640] px-3.5 text-xs font-medium text-[#C8CDD4] hover:bg-[#22252C] hover:text-white">
              <RefreshCw className="h-3.5 w-3.5" /><span>Sync Now</span>
            </button>
            <Link to="/contacts" className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#323640] px-3.5 text-xs font-medium text-[#C8CDD4] hover:bg-[#22252C] hover:text-white">
              <Users className="h-3.5 w-3.5" /><span>Manage Contacts</span>
            </Link>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
            <div className="flex items-center justify-between text-xs text-[#9AA1AD]"><span>Wearable Battery</span><Battery className="h-4 w-4 text-[#C8CDD4]" /></div>
            <p className="font-mono mt-2 text-2xl font-bold tabular-nums text-white">{device ? `${device.batteryLevel}%` : '—'}</p>
            <p className="mt-1 text-xs text-[#9AA1AD]">{device?.connectionStatus?.replace('_', ' ') || 'No device paired'}</p>
          </div>
          <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
            <div className="flex items-center justify-between text-xs text-[#9AA1AD]"><span>Heart Rate</span><Activity className="h-4 w-4 text-[#EF4444]" /></div>
            <p className="font-mono mt-2 text-2xl font-bold tabular-nums text-white">{dashboard?.latestHealthReading ? `${dashboard.latestHealthReading.heartRateBpm} BPM` : '—'}</p>
            <p className="mt-1 text-xs text-[#9AA1AD]">{dashboard?.latestHealthReading?.isAbnormal ? 'Elevated reading' : 'Within normal range'}</p>
          </div>
          <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
            <div className="flex items-center justify-between text-xs text-[#9AA1AD]"><span>Trusted Contacts</span><Users className="h-4 w-4 text-[#C8CDD4]" /></div>
            <p className="font-mono mt-2 text-2xl font-bold tabular-nums text-white">{dashboard?.contacts.length ?? 0}</p>
            <p className="mt-1 text-xs text-[#9AA1AD]">Configured for SOS dispatch</p>
          </div>
          <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
            <div className="flex items-center justify-between text-xs text-[#9AA1AD]"><span>Unread Alerts</span><Bell className="h-4 w-4 text-[#C8CDD4]" /></div>
            <p className="font-mono mt-2 text-2xl font-bold tabular-nums text-white">{unreadCount}</p>
            <p className="mt-1 text-xs text-[#9AA1AD]"><Link to="/alerts" className="underline underline-offset-4 hover:text-white">Review alert log</Link></p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <SakhiMap
              center={{
                lat: dashboard?.latestLocation?.latitude ?? 12.9716,
                lng: dashboard?.latestLocation?.longitude ?? 77.5946,
                label: dashboard?.latestLocation?.addressLabel ?? 'Latest Position',
              }}
              trail={(dashboard?.recentLocations ?? []).slice(0, 8).reverse().map((l) => ({ lat: l.latitude, lng: l.longitude }))}
              heightClass="h-80"
              isEmergency={Boolean(activeIncident)}
            />
          </div>
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#272A30] bg-[#16181D] p-6 lg:col-span-4">
            <SosHoldButton
              compact
              holdSeconds={dashboard?.profile?.sosHoldSeconds ?? 3}
              label="Hold to trigger SOS"
              onTrigger={async () => {
                setSosError(null);
                unlockSosAudio();
                void playSosVoiceAlert({ isTest: false });
                try {
                  const res = await apiFetch('/api/sos/trigger', { method: 'POST', body: JSON.stringify({ isTest: false, triggerSource: 'dashboard' }) });
                  const data = (await res.json().catch(() => ({}))) as { error?: string };
                  if (!res.ok) throw new Error(data.error || `SOS request failed (HTTP ${res.status}).`);
                  await refreshDashboard();
                } catch (err) {
                  setSosError(err instanceof Error ? err.message : 'Unable to send SOS to backend. Call 112 if this is a real emergency.');
                }
              }}
            />
            {sosError && <p className="mt-3 text-center text-xs text-red-300">{sosError}</p>}
            <Link to="/sos" className="mt-5 text-xs font-medium text-[#C8CDD4] underline underline-offset-4 hover:text-white">Open full SOS console</Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export function SosPage() {
  const { dashboard, refreshDashboard } = useAuth();
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const active = dashboard?.activeIncident;

  async function trigger(isTest: boolean) {
    setBusy(true);
    setFeedback(null);
    unlockSosAudio();
    void playSosVoiceAlert({ isTest });
    let coords: { latitude?: number; longitude?: number; accuracyMeters?: number } = {};
    if (navigator.geolocation) {
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 4000 }),
        );
        coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude, accuracyMeters: pos.coords.accuracy };
      } catch { /* fall back to last known */ }
    }
    try {
      const res = await apiFetch('/api/sos/trigger', {
        method: 'POST',
        body: JSON.stringify({ isTest, triggerSource: 'web_app', ...coords }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        incident?: { incidentCode: string; latitude: number | null; longitude: number | null };
        notificationSummary?: { total: number; sent: number; failed: number; unconfigured: number; simulated: number };
      };
      if (!res.ok || !data.incident) throw new Error(data.error || `SOS failed (HTTP ${res.status}).`);

      if (getVerifiedFirebaseUid()) {
        void logCloudSosCheckin({
          id: data.incident.incidentCode,
          isTest,
          note: `${isTest ? 'Test' : 'Live'} SOS via web app`,
        }).catch(() => undefined);
      }

      const ns = data.notificationSummary;
      const gpsNote =
        typeof data.incident.latitude === 'number' && typeof data.incident.longitude === 'number'
          ? 'GPS attached.'
          : 'GPS unavailable.';
      const deliveryNote = ns
        ? ns.total === 0
          ? 'No emergency contacts configured.'
          : `Delivery — confirmed: ${ns.sent}, simulated: ${ns.simulated}, unconfigured: ${ns.unconfigured}, failed: ${ns.failed}.`
        : '';

      setFeedback(
        `${isTest ? 'Test SOS' : 'Emergency SOS'} (${data.incident.incidentCode}) recorded. ${gpsNote} ${deliveryNote}`,
      );
      await refreshDashboard();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to trigger SOS. Check network or call 112.');
    } finally {
      setBusy(false);
    }
  }

  async function cancelActive() {
    if (!active) return;
    setBusy(true);
    stopSosVoiceAlert();
    try {
      await apiFetch(`/api/sos/${active.id}/cancel`, { method: 'POST', body: JSON.stringify({ resolutionNotes: 'User marked safe' }) });
      setFeedback('Incident cancelled, alert stopped, and marked safe.');
      await refreshDashboard();
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell title="Emergency SOS Dispatch">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-col items-center rounded-xl border border-[#272A30] bg-[#16181D] p-8 text-center">
          <SosHoldButton holdSeconds={dashboard?.profile?.sosHoldSeconds ?? 3} disabled={busy} label="Hold 3 seconds for real Emergency SOS" onTrigger={() => trigger(false)} />
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button type="button" disabled={busy} onClick={() => void trigger(true)} className="min-h-[42px] rounded-lg border border-[#343842] px-4 text-xs font-semibold text-white hover:bg-[#22252C]">Run Test SOS</button>
            <a href="tel:112" className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#262A32] px-4 text-xs font-semibold text-white hover:bg-[#323640]"><ShieldAlert className="h-3.5 w-3.5 text-[#EF4444]" /><span>Call 112</span></a>
          </div>
          {active && (
            <div className="mt-6 w-full max-w-lg rounded-lg border border-[#DC2626]/50 bg-[#DC2626]/10 p-4 text-left">
              <p className="font-mono text-xs font-semibold text-[#EF4444]">{active.isTest ? 'TEST INCIDENT ACTIVE' : 'LIVE EMERGENCY ACTIVE'} · {active.incidentCode}</p>
              <p className="mt-1 text-xs text-[#E1E4E8]">
                Triggered via {active.triggerSource.replace(/_/g, ' ')}.{' '}
                {typeof active.latitude === 'number' && typeof active.longitude === 'number'
                  ? `Location recorded at ${active.latitude.toFixed(4)}, ${active.longitude.toFixed(4)}.`
                  : 'GPS coordinates unavailable for this alert.'}
              </p>
              <button type="button" onClick={() => void cancelActive()} disabled={busy} className="mt-3 min-h-[38px] rounded-lg bg-[#121316] px-4 text-xs font-semibold text-white hover:bg-[#1E2128]">Cancel / Mark Safe</button>
            </div>
          )}
          {feedback && <p className="mt-4 text-xs text-[#C8CDD4]">{feedback}</p>}
        </div>

        {(dashboard?.recentNotifications?.length ?? 0) > 0 && (
          <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
            <h3 className="font-display text-sm font-bold text-white">Recent Contact Notification Log</h3>
            <p className="mt-1 text-xs text-[#9AA1AD]">Only gateway-confirmed deliveries are shown as <span className="font-mono text-emerald-400">sent</span>.</p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#24272E] text-[#9AA1AD]">
                  <tr><th className="py-2 pr-3">Recipient</th><th className="py-2 pr-3">Channel</th><th className="py-2 pr-3">Status</th><th className="py-2">Details</th></tr>
                </thead>
                <tbody className="divide-y divide-[#202329]">
                  {(dashboard?.recentNotifications ?? []).slice(0, 8).map((n) => (
                    <tr key={n.id}>
                      <td className="py-2 pr-3 text-white">{n.recipientName}</td>
                      <td className="py-2 pr-3 font-mono uppercase text-[#C8CDD4]">{n.channel}</td>
                      <td className={`py-2 pr-3 font-mono font-semibold ${n.deliveryStatus === 'sent' ? 'text-emerald-400' : n.deliveryStatus === 'failed' ? 'text-[#EF4444]' : 'text-[#C8CDD4]'}`}>{n.deliveryStatus}</td>
                      <td className="py-2 text-[#9AA1AD]">{n.payloadSummary || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <SosVoiceConfigCard />
      </div>
    </AppShell>
  );
}

export function TrackingPage() {
  const { dashboard, refreshDashboard } = useAuth();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function shareLiveLocation() {
    setBusy(true);
    setMsg(null);
    if (!navigator.geolocation) {
      setMsg('Geolocation is not supported in this browser.');
      setBusy(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const res = await apiFetch('/api/locations', {
          method: 'POST',
          body: JSON.stringify({ latitude: pos.coords.latitude, longitude: pos.coords.longitude, accuracyMeters: pos.coords.accuracy, addressLabel: 'Live Browser GPS Pin' }),
        });
        if (res.ok) {
          setMsg('Live GPS coordinate saved.');
          await refreshDashboard();
        }
        setBusy(false);
      },
      () => {
        setMsg('Location permission denied. Enable GPS access to share live coordinates.');
        setBusy(false);
      },
    );
  }

  return (
    <AppShell title="Live Location Tracking">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-[#A5ACB8]">Recent coordinate fixes synced from your browser GPS and wearable device.</p>
          <button type="button" disabled={busy} onClick={shareLiveLocation} className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#DC2626] px-4 text-xs font-semibold text-white hover:bg-[#B91C1C]">
            <MapPin className="h-3.5 w-3.5" /><span>{busy ? 'Capturing...' : 'Capture Browser GPS'}</span>
          </button>
        </div>
        {msg && <p className="text-xs text-[#C8CDD4]">{msg}</p>}
        <SakhiMap
          center={{
            lat: dashboard?.latestLocation?.latitude ?? 12.9716,
            lng: dashboard?.latestLocation?.longitude ?? 77.5946,
            label: dashboard?.latestLocation?.addressLabel ?? 'Latest Position',
          }}
          trail={(dashboard?.recentLocations ?? []).slice(0, 12).reverse().map((l) => ({ lat: l.latitude, lng: l.longitude }))}
          heightClass="h-96"
          isEmergency={Boolean(dashboard?.activeIncident)}
        />
        <div className="overflow-x-auto rounded-xl border border-[#272A30] bg-[#16181D]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#24272E] text-[#9AA1AD]">
              <tr><th className="px-4 py-3">Coordinates</th><th className="px-4 py-3">Label</th><th className="px-4 py-3">Source</th><th className="px-4 py-3 text-right">Time</th></tr>
            </thead>
            <tbody className="divide-y divide-[#202329]">
              {(dashboard?.recentLocations ?? []).map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-3 font-mono tabular-nums text-white">{l.latitude.toFixed(5)}, {l.longitude.toFixed(5)}</td>
                  <td className="px-4 py-3 text-[#C8CDD4]">{l.addressLabel || '—'}</td>
                  <td className="px-4 py-3 text-[#9AA1AD]">{l.source}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-[#9AA1AD]">{new Date(l.recordedAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}

export function WearablePage() {
  const { dashboard, refreshDashboard } = useAuth();
  const [newName, setNewName] = useState('');
  const [hardwareType, setHardwareType] = useState<'simulator' | 'wearable'>('simulator');
  const [issuedKey, setIssuedKey] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const primary = dashboard?.primaryDevice;

  async function pairDevice(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res = await apiFetch('/api/devices/pair', { method: 'POST', body: JSON.stringify({ deviceName: newName, hardwareType }) });
    const data = await res.json();
    if (res.ok) {
      setNewName('');
      setIssuedKey(data.hardwareApiKeyOnce);
      setMsg(`Paired ${data.device.deviceName} (${data.device.deviceCode}).`);
      await refreshDashboard();
    } else {
      setMsg(data.error || 'Pairing failed.');
    }
    setBusy(false);
  }

  async function simulate(action: string) {
    if (!primary) return;
    setBusy(true);
    setMsg(null);
    if (action === 'sos') {
      unlockSosAudio();
      void playSosVoiceAlert({ isTest: true });
    }
    const res = await apiFetch(`/api/devices/${primary.id}/simulate`, { method: 'POST', body: JSON.stringify({ action }) });
    if (res.ok) {
      setMsg(
        action === 'sos'
          ? 'Device SOS simulated — alert voice note triggered immediately.'
          : `Simulator event "${action.replace('_', ' ')}" sent.`,
      );
      await refreshDashboard();
    }
    setBusy(false);
  }

  return (
    <AppShell title="Sakhi Wearable & Simulator">
      <div className="mx-auto max-w-6xl space-y-6">
        {primary && (
          <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#9AA1AD]">{primary.hardwareType === 'simulator' ? 'Simulated Device' : 'Hardware Wearable'} · {primary.deviceCode}</p>
                <h2 className="font-display mt-1 text-xl font-bold text-white">{primary.deviceName}</h2>
              </div>
              <div className="flex gap-6 font-mono text-sm tabular-nums text-white">
                <span>Battery: {primary.batteryLevel}%</span>
                <span>Signal: {primary.gsmSignal}/5</span>
                <span>HR: {primary.heartRateBpm ?? '—'} BPM</span>
              </div>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <button type="button" disabled={busy} onClick={() => void simulate('sos')} className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-[#DC2626] px-3 text-xs font-semibold text-white hover:bg-[#B91C1C]"><Radio className="h-3.5 w-3.5" /><span>Simulate SOS</span></button>
              <button type="button" disabled={busy} onClick={() => void simulate('low_battery')} className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[#343842] px-3 text-xs font-medium text-white hover:bg-[#22252C]"><BatteryWarning className="h-3.5 w-3.5" /><span>Low Battery</span></button>
              <button type="button" disabled={busy} onClick={() => void simulate('abnormal_hr')} className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[#343842] px-3 text-xs font-medium text-white hover:bg-[#22252C]"><Activity className="h-3.5 w-3.5" /><span>Pulse Spike</span></button>
              <button type="button" disabled={busy} onClick={() => void simulate('disconnect')} className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[#343842] px-3 text-xs font-medium text-white hover:bg-[#22252C]"><WifiOff className="h-3.5 w-3.5" /><span>Disconnect</span></button>
              <button type="button" disabled={busy} onClick={() => void simulate('reconnect')} className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[#343842] px-3 text-xs font-medium text-white hover:bg-[#22252C]"><Watch className="h-3.5 w-3.5" /><span>Reconnect</span></button>
            </div>
            {msg && <p className="mt-4 text-xs text-[#C8CDD4]">{msg}</p>}
          </div>
        )}

        <form onSubmit={pairDevice} className="space-y-4 rounded-xl border border-[#272A30] bg-[#16181D] p-6">
          <h3 className="font-display text-lg font-bold text-white">Pair New Wearable or Simulator</h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <input required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Device label (e.g. Commute Band)" className="rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white sm:col-span-2" />
            <select value={hardwareType} onChange={(e) => setHardwareType(e.target.value as 'simulator' | 'wearable')} className="rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white">
              <option value="simulator">Device Simulator</option>
              <option value="wearable">Physical Wearable</option>
            </select>
          </div>
          <button type="submit" disabled={busy} className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#DC2626] px-4 text-xs font-semibold text-white hover:bg-[#B91C1C]">
            <Plus className="h-3.5 w-3.5" /><span>Pair Device & Issue API Key</span>
          </button>
          {issuedKey && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#343842] bg-[#121316] p-3 text-xs">
              <div className="flex items-center gap-2 text-[#C8CDD4]">
                <KeyRound className="h-4 w-4 text-[#EF4444]" />
                <span className="font-mono text-white">{issuedKey}</span>
              </div>
              <button type="button" onClick={() => void navigator.clipboard.writeText(issuedKey)} className="inline-flex items-center gap-1 text-[#C8CDD4] hover:text-white"><Copy className="h-3.5 w-3.5" /><span>Copy Key</span></button>
            </div>
          )}
        </form>

        <SosVoiceConfigCard />

        <div className="space-y-4 rounded-xl border border-[#272A30] bg-[#16181D] p-6">
          <div>
            <h3 className="font-display text-lg font-bold text-white">Sakhi Hardware Integration Spec</h3>
            <p className="mt-1 text-xs text-[#9AA1AD]">
              Send live sensor packets from your ESP32 wearable to <span className="font-mono text-[#E1E4E8]">POST /api/hardware/v1/telemetry</span> with header <span className="font-mono text-[#E1E4E8]">x-device-api-key</span>.
            </p>
          </div>
          <div className="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
            {[
              { name: 'ESP32 DevKit V1', detail: 'Main MCU · Wi-Fi HTTPS POST to Backend API · Independent from Android MainActivity' },
              { name: 'Physical SOS Button', detail: 'GPIO 4 → GND (internal pull-up) · Built-in BOOT (GPIO 0) supported' },
              { name: 'NEO-6M GPS Module', detail: 'UART1 (GPIO 26/27) · Feeds live coordinates & satellite count to ESP32' },
              { name: 'SIM800L 2G SIM Module', detail: 'UART2 (GPIO 16/17) · Signal check + Offline direct emergency SMS fallback' },
              { name: 'MPU6050 Motion', detail: 'I2C (GPIO 21/22) · Sudden fall/impact alert (>3.2g threshold)' },
              { name: 'MAX30100 + Power', detail: 'I2C (GPIO 21/22) HR/SpO2 · Li-Po/TP4056/Boost + GPIO 35 battery ADC' },
            ].map((mod) => (
              <div key={mod.name} className="rounded-lg border border-[#24272E] bg-[#121316] p-3.5">
                <p className="font-semibold text-white">{mod.name}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#9AA1AD]">{mod.detail}</p>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[#9AA1AD]">
            Firmware uses Wi-Fi HTTPS POST as primary backend link and SIM800L direct SMS when Wi-Fi is offline (2G GPRS backend streaming is planned/optional). See <span className="font-mono text-[#E1E4E8]">SAKHI_APP_GUIDE.md</span> and <span className="font-mono text-[#E1E4E8]">hardware/sakhi_esp32_firmware/sakhi_esp32_firmware.ino</span>.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
