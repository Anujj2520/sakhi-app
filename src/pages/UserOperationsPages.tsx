import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  CheckCircle2,
  Download,
  HeartPulse,
  Mail,
  Phone,
  Plus,
  Send,
  Star,
  Trash2,
} from 'lucide-react';
import { AppShell } from '../components/AppShell.tsx';
import { type EmergencyContact, useAuth } from '../context/AuthContext.tsx';
import { apiFetch } from '../lib/firebase.ts';

export function EmergencyContactsPage() {
  const { dashboard, refreshDashboard } = useAuth();
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('Mother');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const contacts = dashboard?.contacts ?? [];

  function startEdit(c: EmergencyContact) {
    setEditingId(c.id);
    setName(c.name);
    setRelationship(c.relationship);
    setPhoneNumber(c.phoneNumber);
    setEmail(c.email || '');
    setIsPrimary(c.isPrimary);
  }

  function resetForm() {
    setEditingId(null);
    setName('');
    setRelationship('Mother');
    setPhoneNumber('');
    setEmail('');
    setIsPrimary(false);
  }

  async function saveContact(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const url = editingId ? `/api/contacts/${editingId}` : '/api/contacts';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await apiFetch(url, {
        method,
        body: JSON.stringify({
          name,
          relationship,
          phoneNumber,
          email,
          isPrimary,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save contact');
      resetForm();
      await refreshDashboard();
      setFeedback('Emergency contact saved.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to save contact.');
    } finally {
      setBusy(false);
    }
  }

  async function deleteContact(id: number) {
    await apiFetch(`/api/contacts/${id}`, { method: 'DELETE' });
    await refreshDashboard();
  }

  async function makePrimary(id: number) {
    await apiFetch(`/api/contacts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isPrimary: true }),
    });
    await refreshDashboard();
  }

  async function togglePref(c: EmergencyContact, key: 'notifyViaSms' | 'notifyViaEmail') {
    await apiFetch(`/api/contacts/${c.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ [key]: !c[key] }),
    });
    await refreshDashboard();
  }

  async function testNotify(id: number) {
    setFeedback(null);
    const res = await apiFetch(`/api/contacts/${id}/test`, { method: 'POST' });
    const data = await res.json();
    if (res.ok) {
      await refreshDashboard();
      setFeedback(`Test notification dispatched to ${data.notification.recipientName}.`);
    }
  }

  return (
    <AppShell title="Emergency Contacts">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {feedback && (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
              {feedback}
            </div>
          )}

          {contacts.length === 0 ? (
            <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-8 text-center">
              <p className="text-sm font-semibold text-white">No Emergency Contacts Added</p>
              <p className="mt-1 text-xs text-[#9AA1AD]">
                Add trusted family members or friends so SOS alerts reach them immediately.
              </p>
            </div>
          ) : (
            contacts.map((c) => (
              <div key={c.id} className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-base font-bold text-white">{c.name}</h3>
                      {c.isPrimary && (
                        <span className="text-xs font-semibold text-[#EF4444]">· Primary</span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-[#9AA1AD]">
                      {c.relationship} · <span className="font-mono text-white">{c.phoneNumber}</span>
                      {c.email ? ` · ${c.email}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void testNotify(c.id)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#343842] px-3 text-xs font-medium text-white hover:bg-[#22252C]"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Test Alert</span>
                    </button>
                    {!c.isPrimary && (
                      <button
                        type="button"
                        onClick={() => void makePrimary(c.id)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#343842] px-3 text-xs font-medium text-[#C8CDD4] hover:text-white"
                      >
                        <Star className="h-3.5 w-3.5" />
                        <span>Set Primary</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => startEdit(c)}
                      className="min-h-[36px] rounded-lg border border-[#343842] px-3 text-xs text-[#C8CDD4] hover:text-white"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteContact(c.id)}
                      aria-label={`Delete ${c.name}`}
                      className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-[#343842] px-2.5 text-[#EF4444] hover:bg-[#DC2626]/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#24272E] pt-3 text-xs text-[#9AA1AD]">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={c.notifyViaSms}
                      onChange={() => void togglePref(c, 'notifyViaSms')}
                      className="accent-[#DC2626]"
                    />
                    <span>SMS Alerts</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={c.notifyViaEmail}
                      onChange={() => void togglePref(c, 'notifyViaEmail')}
                      className="accent-[#DC2626]"
                    />
                    <span>Email Alerts</span>
                  </label>
                  <span>
                    {c.lastTestNotifiedAt
                      ? `Last verified ${new Date(c.lastTestNotifiedAt).toLocaleDateString()}`
                      : 'Unverified — send Test Alert'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={saveContact}
          className="h-fit rounded-xl border border-[#272A30] bg-[#16181D] p-6 space-y-4 lg:col-span-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white">
              {editingId ? 'Edit Trusted Contact' : 'Add Trusted Contact'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-[#9AA1AD] hover:text-white"
              >
                Cancel
              </button>
            )}
          </div>
          <label className="block text-xs font-medium text-[#C8CDD4]">
            Contact Name
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Sunita Nair"
              className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white"
            />
          </label>
          <label className="block text-xs font-medium text-[#C8CDD4]">
            Relationship
            <input
              required
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              placeholder="Mother / Sister / Roommate"
              className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white"
            />
          </label>
          <label className="block text-xs font-medium text-[#C8CDD4]">
            Phone Number
            <input
              required
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+91 9876543210"
              className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 font-mono text-sm text-white"
            />
          </label>
          <label className="block text-xs font-medium text-[#C8CDD4]">
            Email (Optional)
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contact@example.com"
              className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white"
            />
          </label>
          <label className="flex items-center gap-2 text-xs text-[#C8CDD4]">
            <input
              type="checkbox"
              checked={isPrimary}
              onChange={(e) => setIsPrimary(e.target.checked)}
              className="h-4 w-4 accent-[#DC2626]"
            />
            <span>Set as Primary Emergency Contact</span>
          </label>
          <button
            type="submit"
            disabled={busy}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-4 text-sm font-semibold text-white hover:bg-[#B91C1C]"
          >
            <Plus className="h-4 w-4" />
            <span>{editingId ? 'Update Contact' : 'Save Emergency Contact'}</span>
          </button>
        </form>
      </div>
    </AppShell>
  );
}

export function AlertsPage() {
  const { refreshDashboard } = useAuth();
  const [alertsList, setAlertsList] = useState<
    Array<{
      id: number;
      alertCode: string;
      category: string;
      severity: string;
      title: string;
      description: string;
      status: string;
      createdAt: string;
    }>
  >([]);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');

  async function loadAlerts() {
    const res = await apiFetch('/api/alerts');
    if (res.ok) {
      const data = await res.json();
      setAlertsList(data.alerts || []);
    }
  }

  useEffect(() => {
    void loadAlerts();
  }, []);

  async function updateAlert(id: number, status: 'read' | 'acknowledged' | 'resolved') {
    await apiFetch(`/api/alerts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await loadAlerts();
    await refreshDashboard();
  }

  async function markAllRead() {
    await apiFetch('/api/alerts/mark-all-read', { method: 'POST' });
    await loadAlerts();
    await refreshDashboard();
  }

  const categories = [
    { id: 'all', label: 'All' },
    { id: 'sos_emergency', label: 'SOS Emergency' },
    { id: 'low_battery', label: 'Low Battery' },
    { id: 'device_disconnected', label: 'Disconnected' },
    { id: 'health_sensor_alert', label: 'Health Sensor' },
    { id: 'system_notification', label: 'System' },
  ];

  const filtered = alertsList.filter((a) => {
    const matchCat = categoryFilter === 'all' || a.category === categoryFilter;
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      a.title.toLowerCase().includes(q) ||
      a.description.toLowerCase().includes(q) ||
      a.alertCode.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  return (
    <AppShell title="Alert Center">
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search alerts by ID, title, or detail..."
            className="w-full max-w-sm rounded-lg border border-[#2E323A] bg-[#16181D] px-3.5 py-2 text-sm text-white focus:border-[#C8CDD4] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => void markAllRead()}
            className="min-h-[40px] rounded-lg border border-[#343842] px-4 text-xs font-semibold text-white hover:bg-[#22252C]"
          >
            Mark All as Read
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                categoryFilter === cat.id
                  ? 'bg-[#262A32] text-white'
                  : 'border border-[#272A30] text-[#9AA1AD] hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="divide-y divide-[#24272E] rounded-xl border border-[#272A30] bg-[#16181D]">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#9AA1AD]">
              <Bell className="mx-auto h-6 w-6 text-[#7E8591]" />
              <p className="mt-2">No alerts match your current filter.</p>
            </div>
          ) : (
            filtered.map((a) => (
              <div
                key={a.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono text-[#9AA1AD]">{a.alertCode}</span>
                    <span>·</span>
                    <span
                      className={
                        a.severity === 'critical'
                          ? 'font-semibold text-[#EF4444]'
                          : a.severity === 'warning'
                            ? 'font-semibold text-amber-400'
                            : 'text-[#C8CDD4]'
                      }
                    >
                      {a.category.replace(/_/g, ' ')}
                    </span>
                    <span>·</span>
                    <span className="font-mono text-[#7E8591]">
                      {new Date(a.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-white">{a.title}</p>
                  <p className="mt-1 text-xs text-[#A5ACB8]">{a.description}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-medium text-[#C8CDD4] capitalize">{a.status}</span>
                  {a.status === 'unread' && (
                    <button
                      type="button"
                      onClick={() => void updateAlert(a.id, 'read')}
                      className="rounded-lg border border-[#343842] px-3 py-1.5 text-xs text-white hover:bg-[#22252C]"
                    >
                      Mark Read
                    </button>
                  )}
                  {a.status !== 'resolved' && (
                    <button
                      type="button"
                      onClick={() => void updateAlert(a.id, 'resolved')}
                      className="rounded-lg border border-[#343842] px-3 py-1.5 text-xs text-[#C8CDD4] hover:text-white"
                    >
                      Resolve
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}

export function HealthMonitoringPage() {
  const { dashboard, refreshDashboard } = useAuth();
  const [readings, setReadings] = useState<
    Array<{
      id: number;
      heartRateBpm: number;
      isAbnormal: boolean;
      abnormalityReason: string | null;
      source: string;
      recordedAt: string;
    }>
  >([]);
  const [testBpm, setTestBpm] = useState(74);

  async function loadHealth() {
    const res = await apiFetch('/api/health');
    if (res.ok) {
      const data = await res.json();
      setReadings(data.readings || []);
    }
  }

  useEffect(() => {
    void loadHealth();
  }, []);

  async function recordSample(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch('/api/health/reading', {
      method: 'POST',
      body: JSON.stringify({
        heartRateBpm: testBpm,
        source: 'simulator',
        deviceId: dashboard?.primaryDevice?.id,
      }),
    });
    if (res.ok) {
      await loadHealth();
      await refreshDashboard();
    }
  }

  const latest = readings[0];
  const chartPoints = [...readings].slice(0, 16).reverse();

  return (
    <AppShell title="Health & Sensor Monitoring">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-4 text-xs text-[#A5ACB8]">
          Informational wearable sensor view only. Sakhi does not provide medical diagnoses.
          Readings generated via the simulator are clearly tagged as test data.
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-6 lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#9AA1AD]">Latest Heart Rate</span>
              <HeartPulse className="h-5 w-5 text-[#EF4444]" />
            </div>
            <p className="mt-3 font-mono text-4xl font-bold text-white tabular-nums">
              {latest ? `${latest.heartRateBpm} BPM` : '--'}
            </p>
            <p className="mt-1 text-xs text-[#9AA1AD]">
              {latest
                ? `${latest.source} · ${new Date(latest.recordedAt).toLocaleString()}`
                : 'No sensor readings recorded yet'}
            </p>

            <form onSubmit={recordSample} className="mt-6 space-y-3 border-t border-[#24272E] pt-4">
              <label className="block text-xs font-medium text-[#C8CDD4]">
                Log Simulator Heart Rate (BPM)
                <input
                  type="number"
                  min={40}
                  max={210}
                  value={testBpm}
                  onChange={(e) => setTestBpm(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2 font-mono text-sm text-white"
                />
              </label>
              <button
                type="submit"
                className="min-h-[40px] w-full rounded-lg border border-[#343842] bg-[#22252C] text-xs font-semibold text-white hover:bg-[#2B2F38]"
              >
                Record Simulator Reading
              </button>
            </form>
          </div>

          <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-white">Heart Rate Trend</h2>
              <Activity className="h-4 w-4 text-[#C8CDD4]" />
            </div>
            {chartPoints.length > 1 ? (
              <svg viewBox="0 0 600 180" className="mt-4 h-44 w-full">
                <line x1="0" y1="30" x2="600" y2="30" stroke="#2A2D34" strokeDasharray="4 4" />
                <line x1="0" y1="90" x2="600" y2="90" stroke="#2A2D34" strokeDasharray="4 4" />
                <line x1="0" y1="150" x2="600" y2="150" stroke="#2A2D34" strokeDasharray="4 4" />
                <polyline
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="2.5"
                  points={chartPoints
                    .map((pt, idx) => {
                      const x = (idx / (chartPoints.length - 1)) * 580 + 10;
                      const y = 160 - Math.min(140, Math.max(10, ((pt.heartRateBpm - 40) / 140) * 140));
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />
              </svg>
            ) : (
              <div className="flex h-44 items-center justify-center text-xs text-[#9AA1AD]">
                Record at least two readings to display the BPM waveform.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
          <h3 className="font-display text-base font-bold text-white">Historical Readings</h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#272A30] text-[#9AA1AD]">
                <tr>
                  <th className="py-2 pr-4">Recorded At</th>
                  <th className="py-2 pr-4">BPM</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Source</th>
                  <th className="py-2">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#22252C]">
                {readings.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-4 font-mono text-[#C8CDD4]">
                      {new Date(r.recordedAt).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-4 font-mono font-bold text-white tabular-nums">
                      {r.heartRateBpm}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span className={r.isAbnormal ? 'font-semibold text-amber-400' : 'text-emerald-400'}>
                        {r.isAbnormal ? 'Abnormal' : 'Normal'}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-[#C8CDD4]">{r.source}</td>
                    <td className="py-2.5 text-[#9AA1AD]">{r.abnormalityReason || 'Within range'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export function EmergencyHistoryPage() {
  const [incidents, setIncidents] = useState<
    Array<{
      id: number;
      incidentCode: string;
      status: string;
      isTest: boolean;
      triggerSource: string;
      latitude: number | null;
      longitude: number | null;
      batteryAtTrigger: number | null;
      notes: string | null;
      resolutionNotes: string | null;
      activatedAt: string;
      resolvedAt: string | null;
    }>
  >([]);

  useEffect(() => {
    void apiFetch('/api/incidents').then(async (res) => {
      if (res.ok) {
        const data = await res.json();
        setIncidents(data.incidents || []);
      }
    });
  }, []);

  return (
    <AppShell title="Emergency History">
      <div className="mx-auto max-w-6xl">
        <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
          <h2 className="font-display text-base font-bold text-white">
            Recorded SOS & Test Incidents
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#272A30] text-[#9AA1AD]">
                <tr>
                  <th className="py-2 pr-4">Incident ID</th>
                  <th className="py-2 pr-4">Type</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Activated</th>
                  <th className="py-2 pr-4">Coordinates</th>
                  <th className="py-2">Resolution</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#22252C]">
                {incidents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#9AA1AD]">
                      No emergency incidents recorded.
                    </td>
                  </tr>
                ) : (
                  incidents.map((inc) => (
                    <tr key={inc.id}>
                      <td className="py-3 pr-4 font-mono font-semibold text-white">
                        {inc.incidentCode}
                      </td>
                      <td className="py-3 pr-4">
                        <span className={inc.isTest ? 'text-[#C8CDD4]' : 'font-semibold text-[#EF4444]'}>
                          {inc.isTest ? 'Test Alert' : 'Real Emergency'}
                        </span>
                      </td>
                      <td className="py-3 pr-4 capitalize text-white">{inc.status}</td>
                      <td className="py-3 pr-4 font-mono text-[#9AA1AD]">
                        {new Date(inc.activatedAt).toLocaleString()}
                      </td>
                      <td className="py-3 pr-4 font-mono">
                        {inc.latitude != null && inc.longitude != null ? (
                          <a
                            href={`https://www.google.com/maps?q=${inc.latitude},${inc.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-white underline"
                          >
                            {inc.latitude.toFixed(4)}, {inc.longitude.toFixed(4)}
                          </a>
                        ) : (
                          'Unavailable'
                        )}
                      </td>
                      <td className="py-3 text-[#9AA1AD]">{inc.resolutionNotes || inc.notes || '--'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export function ProfileSettingsPage() {
  const { user, dashboard, refreshDashboard, logout } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [mobileNumber, setMobileNumber] = useState(user?.mobileNumber || '');
  const [bloodGroup, setBloodGroup] = useState(dashboard?.profile?.bloodGroup || '');
  const [medicalNotes, setMedicalNotes] = useState(dashboard?.profile?.medicalNotes || '');
  const [homeCity, setHomeCity] = useState(dashboard?.profile?.homeCity || '');
  const [homeState, setHomeState] = useState(dashboard?.profile?.homeState || '');
  const [sosHoldSeconds, setSosHoldSeconds] = useState(
    dashboard?.profile?.sosHoldSeconds ?? 3,
  );
  const [silentSosMode, setSilentSosMode] = useState(
    dashboard?.profile?.silentSosMode ?? false,
  );
  const [shareLocationDuringSos, setShareLocationDuringSos] = useState(
    dashboard?.profile?.shareLocationDuringSos ?? true,
  );
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (dashboard?.user) {
      setFullName(dashboard.user.fullName);
      setMobileNumber(dashboard.user.mobileNumber || '');
    }
    if (dashboard?.profile) {
      setBloodGroup(dashboard.profile.bloodGroup || '');
      setMedicalNotes(dashboard.profile.medicalNotes || '');
      setHomeCity(dashboard.profile.homeCity || '');
      setHomeState(dashboard.profile.homeState || '');
      setSosHoldSeconds(dashboard.profile.sosHoldSeconds);
      setSilentSosMode(dashboard.profile.silentSosMode);
      setShareLocationDuringSos(dashboard.profile.shareLocationDuringSos);
    }
  }, [dashboard]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavedMsg(null);
    const res = await apiFetch('/api/profile', {
      method: 'PATCH',
      body: JSON.stringify({
        fullName,
        mobileNumber,
        bloodGroup,
        medicalNotes,
        homeCity,
        homeState,
        sosHoldSeconds,
        silentSosMode,
        shareLocationDuringSos,
      }),
    });
    if (res.ok) {
      await refreshDashboard();
      setSavedMsg('Profile and safety settings saved.');
    }
  }

  async function exportData() {
    const res = await apiFetch('/api/account/export');
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'sakhi-safety-export.json';
      a.click();
      URL.revokeObjectURL(url);
    }
  }

  async function deleteAccount() {
    const res = await apiFetch('/api/account', { method: 'DELETE' });
    if (res.ok) {
      await logout();
      navigate('/');
    }
  }

  return (
    <AppShell title="Profile & Privacy Settings">
      <div className="mx-auto max-w-4xl space-y-6">
        <form
          onSubmit={saveProfile}
          className="space-y-5 rounded-xl border border-[#272A30] bg-[#16181D] p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-lg font-bold text-white">Personal Profile</h2>
            <div className="flex flex-wrap items-center gap-2">
              {!user?.isVerified && (
                <Link
                  to="/verify-otp"
                  state={{ email: user?.email, method: 'email' }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#343842] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#22252C]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#EF4444]" />
                  <span>Verify Email via OTP</span>
                </Link>
              )}
              {!user?.phoneVerified && (
                <Link
                  to="/verify-otp"
                  state={{ phone: user?.mobileNumber || '', method: 'phone' }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#343842] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#22252C]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#EF4444]" />
                  <span>Verify Mobile via OTP</span>
                </Link>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-medium text-[#C8CDD4]">
              Full Name
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white"
              />
            </label>
            <label className="block text-xs font-medium text-[#C8CDD4]">
              Mobile Number
              <input
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 font-mono text-sm text-white"
              />
            </label>
            <label className="block text-xs font-medium text-[#C8CDD4]">
              City
              <input
                value={homeCity}
                onChange={(e) => setHomeCity(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white"
              />
            </label>
            <label className="block text-xs font-medium text-[#C8CDD4]">
              Blood Group
              <input
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                placeholder="O+"
                className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white"
              />
            </label>
          </div>

          <label className="block text-xs font-medium text-[#C8CDD4]">
            Emergency Medical Notes (Allergies / Critical Info)
            <textarea
              rows={2}
              value={medicalNotes}
              onChange={(e) => setMedicalNotes(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2 text-sm text-white"
            />
          </label>

          <div className="grid gap-4 border-t border-[#24272E] pt-4 sm:grid-cols-3">
            <label className="block text-xs font-medium text-[#C8CDD4]">
              SOS Hold Duration (Seconds)
              <input
                type="number"
                min={1}
                max={10}
                value={sosHoldSeconds}
                onChange={(e) => setSosHoldSeconds(Number(e.target.value) || 3)}
                className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2 font-mono text-sm text-white"
              />
            </label>
            <label className="flex items-center gap-2.5 pt-5 text-xs text-[#C8CDD4]">
              <input
                type="checkbox"
                checked={silentSosMode}
                onChange={(e) => setSilentSosMode(e.target.checked)}
                className="h-4 w-4 accent-[#DC2626]"
              />
              <span>Silent SOS Mode</span>
            </label>
            <label className="flex items-center gap-2.5 pt-5 text-xs text-[#C8CDD4]">
              <input
                type="checkbox"
                checked={shareLocationDuringSos}
                onChange={(e) => setShareLocationDuringSos(e.target.checked)}
                className="h-4 w-4 accent-[#DC2626]"
              />
              <span>Share GPS During SOS</span>
            </label>
          </div>

          {savedMsg && (
            <div className="flex items-center gap-2 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              <span>{savedMsg}</span>
            </div>
          )}

          <button
            type="submit"
            className="min-h-[44px] rounded-lg bg-[#DC2626] px-5 text-sm font-semibold text-white hover:bg-[#B91C1C]"
          >
            Save Profile & Preferences
          </button>
        </form>

        {/* Data Export & Account Deletion */}
        <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-6">
          <h2 className="font-display text-base font-bold text-white">Privacy & Account Controls</h2>
          <p className="mt-1 text-xs text-[#9AA1AD]">
            Download a JSON archive of your safety records or permanently delete your account.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void exportData()}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#343842] px-4 text-xs font-semibold text-white hover:bg-[#22252C]"
            >
              <Download className="h-4 w-4" />
              <span>Export My Safety Data</span>
            </button>

            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="min-h-[42px] rounded-lg border border-[#DC2626]/50 px-4 text-xs font-semibold text-[#EF4444] hover:bg-[#DC2626]/10"
              >
                Delete Account
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void deleteAccount()}
                  className="min-h-[42px] rounded-lg bg-[#DC2626] px-4 text-xs font-semibold text-white"
                >
                  Confirm Permanent Deletion
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="min-h-[42px] rounded-lg border border-[#343842] px-3 text-xs text-[#C8CDD4]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
