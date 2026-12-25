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
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const contacts: EmergencyContact[] = dashboard?.contacts ?? [];

  async function addContact(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await apiFetch('/api/contacts', { method: 'POST', body: JSON.stringify({ name, relationship, phoneNumber, email, isPrimary }) });
    if (res.ok) {
      setName('');
      setPhoneNumber('');
      setEmail('');
      setIsPrimary(false);
      setFeedback('Emergency contact saved.');
      await refreshDashboard();
    }
    setBusy(false);
  }

  async function removeContact(id: number) {
    await apiFetch(`/api/contacts/${id}`, { method: 'DELETE' });
    await refreshDashboard();
  }

  async function testContact(id: number) {
    setFeedback(null);
    try {
      const res = await apiFetch(`/api/contacts/${id}/test`, { method: 'POST' });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error || `Test alert failed (HTTP ${res.status}).`);
      setFeedback(data.message || 'Test alert processed.');
      await refreshDashboard();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to send test alert.');
    }
  }

  return (
    <AppShell title="Emergency Contacts">
      <div className="mx-auto max-w-5xl space-y-6">
        <form onSubmit={addContact} className="space-y-4 rounded-xl border border-[#272A30] bg-[#16181D] p-6">
          <h2 className="font-display text-lg font-bold text-white">Add Trusted Contact</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white" />
            <input required value={relationship} onChange={(e) => setRelationship(e.target.value)} placeholder="Relationship" className="rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white" />
            <input required value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="+91 9876543210" className="rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white" />
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email (optional)" className="rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="flex items-center gap-2 text-xs text-[#C8CDD4]">
              <input type="checkbox" checked={isPrimary} onChange={(e) => setIsPrimary(e.target.checked)} className="accent-[#DC2626]" />
              <span>Set as primary contact</span>
            </label>
            <button type="submit" disabled={busy} className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#DC2626] px-4 text-xs font-semibold text-white hover:bg-[#B91C1C]">
              <Plus className="h-3.5 w-3.5" /><span>Add Contact</span>
            </button>
          </div>
          {feedback && <p className="text-xs text-emerald-300">{feedback}</p>}
        </form>

        <div className="grid gap-4 sm:grid-cols-2">
          {contacts.map((c) => (
            <div key={c.id} className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-bold text-white">{c.name} {c.isPrimary && <Star className="h-3.5 w-3.5 text-[#EF4444]" />}</p>
                  <p className="text-xs text-[#9AA1AD]">{c.relationship} · {c.phoneNumber}</p>
                  {c.email && <p className="text-xs text-[#9AA1AD]">{c.email}</p>}
                </div>
                <button type="button" onClick={() => void removeContact(c.id)} className="text-[#9AA1AD] hover:text-[#EF4444]" aria-label={`Delete ${c.name}`}><Trash2 className="h-4 w-4" /></button>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#24272E] pt-3">
                <span className="text-xs text-[#9AA1AD]">{c.isVerified ? 'Test verified' : 'Not tested yet'}</span>
                <button type="button" onClick={() => void testContact(c.id)} className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-[#EF4444]"><Send className="h-3 w-3" /><span>Send Test Alert</span></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

export function AlertsPage() {
  const { dashboard, refreshDashboard } = useAuth();
  const alerts = dashboard?.recentAlerts ?? [];

  async function markRead(id: number) {
    await apiFetch(`/api/alerts/${id}`, { method: 'PATCH', body: JSON.stringify({ status: 'acknowledged' }) });
    await refreshDashboard();
  }

  return (
    <AppShell title="Alerts & Notifications">
      <div className="mx-auto max-w-5xl space-y-4">
        {alerts.length === 0 ? (
          <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-10 text-center text-sm text-[#9AA1AD]">No safety alerts recorded yet.</div>
        ) : (
          alerts.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#272A30] bg-[#16181D] p-5">
              <div className="flex items-start gap-3">
                <Bell className={`mt-0.5 h-4 w-4 ${a.severity === 'critical' ? 'text-[#EF4444]' : 'text-[#C8CDD4]'}`} />
                <div>
                  <p className="text-sm font-bold text-white">{a.title}</p>
                  <p className="text-xs text-[#A5ACB8]">{a.description}</p>
                  <p className="mt-1 font-mono text-xs text-[#7E8591]">{a.alertCode} · {new Date(a.createdAt).toLocaleString()} · {a.status}</p>
                </div>
              </div>
              {a.status === 'unread' && (
                <button type="button" onClick={() => void markRead(a.id)} className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#343842] px-3 text-xs font-medium text-white hover:bg-[#22252C]">
                  <CheckCircle2 className="h-3.5 w-3.5" /><span>Acknowledge</span>
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </AppShell>
  );
}

export function HealthPage() {
  const { dashboard, refreshDashboard } = useAuth();
  const [bpm, setBpm] = useState('74');
  const [busy, setBusy] = useState(false);

  async function logReading(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    await apiFetch('/api/health', { method: 'POST', body: JSON.stringify({ heartRateBpm: Number(bpm), source: 'manual' }) });
    await refreshDashboard();
    setBusy(false);
  }

  return (
    <AppShell title="Health & Pulse Monitoring">
      <div className="mx-auto max-w-5xl space-y-6">
        <form onSubmit={logReading} className="flex flex-wrap items-end gap-4 rounded-xl border border-[#272A30] bg-[#16181D] p-6">
          <label className="block flex-1 text-xs font-medium text-[#C8CDD4]">
            Log Heart Rate (BPM)
            <input required type="number" min={35} max={220} value={bpm} onChange={(e) => setBpm(e.target.value)} className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 font-mono text-sm text-white" />
          </label>
          <button type="submit" disabled={busy} className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#DC2626] px-5 text-xs font-semibold text-white hover:bg-[#B91C1C]">
            <HeartPulse className="h-4 w-4" /><span>Save Reading</span>
          </button>
        </form>
        <div className="overflow-x-auto rounded-xl border border-[#272A30] bg-[#16181D]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#24272E] text-[#9AA1AD]">
              <tr><th className="px-4 py-3">Heart Rate</th><th className="px-4 py-3">Assessment</th><th className="px-4 py-3">Source</th><th className="px-4 py-3 text-right">Recorded</th></tr>
            </thead>
            <tbody className="divide-y divide-[#202329]">
              {(dashboard?.recentHealth ?? []).map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-mono font-semibold tabular-nums text-white">{r.heartRateBpm} BPM</td>
                  <td className={`px-4 py-3 ${r.isAbnormal ? 'text-[#EF4444]' : 'text-emerald-400'}`}>{r.abnormalityReason || 'Normal'}</td>
                  <td className="px-4 py-3 text-[#9AA1AD]">{r.source}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-[#9AA1AD]">{new Date(r.recordedAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}

export function HistoryPage() {
  const { dashboard } = useAuth();
  const incidents = dashboard?.recentIncidents ?? [];

  return (
    <AppShell title="Incident History">
      <div className="mx-auto max-w-6xl overflow-x-auto rounded-xl border border-[#272A30] bg-[#16181D]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#24272E] text-[#9AA1AD]">
            <tr><th className="px-4 py-3">Incident</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Source</th><th className="px-4 py-3 text-right">Activated</th></tr>
          </thead>
          <tbody className="divide-y divide-[#202329]">
            {incidents.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-10 text-center text-[#9AA1AD]">No incidents recorded.</td></tr>
            ) : (
              incidents.map((i) => (
                <tr key={i.id}>
                  <td className="px-4 py-3 font-mono font-semibold text-white">{i.incidentCode}</td>
                  <td className="px-4 py-3 text-[#C8CDD4]">{i.isTest ? 'Test Drill' : 'Live SOS'}</td>
                  <td className={`px-4 py-3 font-medium ${i.status === 'active' ? 'text-[#EF4444]' : 'text-[#C8CDD4]'}`}>{i.status}</td>
                  <td className="px-4 py-3 text-[#9AA1AD]">{i.triggerSource}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-[#9AA1AD]">{new Date(i.activatedAt).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}

export function SettingsPage() {
  const { user, dashboard, refreshSession, logout } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [mobileNumber, setMobileNumber] = useState(user?.mobileNumber || '');
  const [homeCity, setHomeCity] = useState(dashboard?.profile?.homeCity || '');
  const [bloodGroup, setBloodGroup] = useState(dashboard?.profile?.bloodGroup || '');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setFullName(user?.fullName || '');
    setMobileNumber(user?.mobileNumber || '');
    setHomeCity(dashboard?.profile?.homeCity || '');
    setBloodGroup(dashboard?.profile?.bloodGroup || '');
  }, [user?.fullName, user?.mobileNumber, dashboard?.profile?.homeCity, dashboard?.profile?.bloodGroup]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaved(false);
    const res = await apiFetch('/api/profile', { method: 'PATCH', body: JSON.stringify({ fullName, mobileNumber, homeCity, bloodGroup }) });
    if (res.ok) {
      await refreshSession();
      setSaved(true);
    }
  }

  async function exportData() {
    const res = await apiFetch('/api/account/export');
    if (res.ok) {
      const blob = new Blob([JSON.stringify(await res.json(), null, 2)], { type: 'application/json' });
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
        <form onSubmit={saveProfile} className="space-y-5 rounded-xl border border-[#272A30] bg-[#16181D] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-lg font-bold text-white">Personal Profile</h2>
            <div className="flex flex-wrap items-center gap-2">
              {!user?.isVerified && (
                <Link to="/verify-otp" state={{ email: user?.email, method: 'email' }} className="inline-flex items-center gap-1.5 rounded-lg border border-[#343842] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#22252C]">
                  <Mail className="h-3.5 w-3.5 text-[#EF4444]" /><span>Verify Email via OTP</span>
                </Link>
              )}
              {!user?.phoneVerified && (
                <Link to="/verify-otp" state={{ phone: user?.mobileNumber || '', method: 'phone' }} className="inline-flex items-center gap-1.5 rounded-lg border border-[#343842] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#22252C]">
                  <Phone className="h-3.5 w-3.5 text-[#EF4444]" /><span>Verify Mobile via OTP</span>
                </Link>
              )}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-medium text-[#C8CDD4]">Full Name<input value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white" /></label>
            <label className="block text-xs font-medium text-[#C8CDD4]">Mobile Number<input value={mobileNumber} onChange={(e) => setMobileNumber(e.target.value)} className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 font-mono text-sm text-white" /></label>
            <label className="block text-xs font-medium text-[#C8CDD4]">City<input value={homeCity} onChange={(e) => setHomeCity(e.target.value)} className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white" /></label>
            <label className="block text-xs font-medium text-[#C8CDD4]">Blood Group<input value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} placeholder="O+" className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white" /></label>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button type="submit" className="min-h-[42px] rounded-lg bg-[#DC2626] px-5 text-xs font-semibold text-white hover:bg-[#B91C1C]">Save Changes</button>
            {saved && <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400"><Activity className="h-3.5 w-3.5" /> Profile updated</span>}
          </div>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#272A30] bg-[#16181D] p-6">
          <div>
            <h3 className="text-sm font-bold text-white">Privacy & Account Data</h3>
            <p className="text-xs text-[#9AA1AD]">Export your safety history or deactivate your account.</p>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => void exportData()} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#343842] px-4 text-xs font-medium text-white hover:bg-[#22252C]"><Download className="h-3.5 w-3.5" /><span>Export JSON</span></button>
            <button type="button" onClick={() => void deleteAccount()} className="inline-flex min-h-[40px] items-center rounded-lg border border-[#DC2626]/50 px-4 text-xs font-semibold text-[#EF4444] hover:bg-[#DC2626]/10">Delete Account</button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
