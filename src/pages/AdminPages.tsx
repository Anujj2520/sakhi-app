import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ShieldAlert, Users, Watch } from 'lucide-react';
import { AppShell } from '../components/AppShell.tsx';
import { apiFetch } from '../lib/firebase.ts';

interface AdminOverview {
  summary: { totalUsers: number; totalDevices: number; activeIncidents: number };
  users: Array<{ id: number; email: string; fullName: string; role: string; isVerified: boolean; phoneVerified: boolean; accountStatus: string; createdAt: string }>;
  devices: Array<{ id: number; deviceCode: string; deviceName: string; hardwareType: string; connectionStatus: string; batteryLevel: number }>;
  incidents: Array<{ id: number; incidentCode: string; status: string; isTest: boolean; triggerSource: string; activatedAt: string }>;
  auditLogs: Array<{ id: number; action: string; resourceType: string; resourceId: string | null; createdAt: string }>;
  inquiries: Array<{ id: number; name: string; email: string; topic: string; message: string; status: string; createdAt: string }>;
}

export function AdminDashboardPage() {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [tab, setTab] = useState<'incidents' | 'users' | 'devices' | 'inquiries' | 'audit'>('incidents');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    const res = await apiFetch('/api/admin/overview');
    if (res.ok) {
      setData((await res.json()) as AdminOverview);
    } else {
      const body = await res.json().catch(() => ({}));
      setError(body.error || 'Unable to load administrator overview.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function updateIncident(id: number, status: string) {
    await apiFetch(`/api/admin/incidents/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
    await load();
  }

  async function toggleUserStatus(id: number, current: string) {
    await apiFetch(`/api/admin/users/${id}/status`, { method: 'PATCH', body: JSON.stringify({ accountStatus: current === 'active' ? 'suspended' : 'active' }) });
    await load();
  }

  return (
    <AppShell title="Administrator Response Console">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="grid flex-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
              <div className="flex items-center justify-between text-xs text-[#9AA1AD]"><span>Active SOS Incidents</span><ShieldAlert className="h-4 w-4 text-[#EF4444]" /></div>
              <p className="font-mono mt-2 text-2xl font-bold tabular-nums text-white">{data?.summary.activeIncidents ?? '—'}</p>
            </div>
            <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
              <div className="flex items-center justify-between text-xs text-[#9AA1AD]"><span>Registered Users</span><Users className="h-4 w-4 text-[#C8CDD4]" /></div>
              <p className="font-mono mt-2 text-2xl font-bold tabular-nums text-white">{data?.summary.totalUsers ?? '—'}</p>
            </div>
            <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
              <div className="flex items-center justify-between text-xs text-[#9AA1AD]"><span>Paired Devices</span><Watch className="h-4 w-4 text-[#C8CDD4]" /></div>
              <p className="font-mono mt-2 text-2xl font-bold tabular-nums text-white">{data?.summary.totalDevices ?? '—'}</p>
            </div>
          </div>
          <button type="button" onClick={() => void load()} className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#323640] px-4 text-xs font-medium text-white hover:bg-[#22252C]">
            <RefreshCw className="h-3.5 w-3.5" /><span>Refresh</span>
          </button>
        </div>

        {error && <div className="rounded-lg border border-[#DC2626]/40 bg-[#DC2626]/10 p-3 text-xs text-red-300">{error}</div>}

        <div className="flex flex-wrap gap-1 rounded-lg border border-[#272A30] bg-[#121316] p-1">
          {(['incidents', 'users', 'devices', 'inquiries', 'audit'] as const).map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} className={`rounded-md px-4 py-2 text-xs font-semibold capitalize ${tab === t ? 'bg-[#262A32] text-white' : 'text-[#9AA1AD] hover:text-white'}`}>{t}</button>
          ))}
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#272A30] bg-[#16181D]">
          {tab === 'incidents' && (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#24272E] text-[#9AA1AD]"><tr><th className="px-4 py-3">Code</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Source</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-[#202329]">
                {(data?.incidents ?? []).map((i) => (
                  <tr key={i.id}>
                    <td className="px-4 py-3 font-mono font-semibold text-white">{i.incidentCode}</td>
                    <td className="px-4 py-3 text-[#C8CDD4]">{i.isTest ? 'Test' : 'Live'}</td>
                    <td className="px-4 py-3 text-[#C8CDD4]">{i.status}</td>
                    <td className="px-4 py-3 text-[#9AA1AD]">{i.triggerSource}</td>
                    <td className="px-4 py-3 text-right space-x-2">
                      {i.status === 'active' && <button type="button" onClick={() => void updateIncident(i.id, 'acknowledged')} className="rounded border border-[#343842] px-2.5 py-1 text-white hover:bg-[#22252C]">Acknowledge</button>}
                      {['active', 'acknowledged'].includes(i.status) && <button type="button" onClick={() => void updateIncident(i.id, 'resolved')} className="rounded bg-[#DC2626] px-2.5 py-1 text-white hover:bg-[#B91C1C]">Resolve</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'users' && (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#24272E] text-[#9AA1AD]"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Verified</th><th className="px-4 py-3 text-right">Action</th></tr></thead>
              <tbody className="divide-y divide-[#202329]">
                {(data?.users ?? []).map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-medium text-white">{u.fullName}</td>
                    <td className="px-4 py-3 text-[#C8CDD4]">{u.email}</td>
                    <td className="px-4 py-3 text-[#9AA1AD]">{u.role}</td>
                    <td className="px-4 py-3 text-[#9AA1AD]">Email: {u.isVerified ? 'Yes' : 'No'} · Phone: {u.phoneVerified ? 'Yes' : 'No'}</td>
                    <td className="px-4 py-3 text-right"><button type="button" onClick={() => void toggleUserStatus(u.id, u.accountStatus)} className="rounded border border-[#343842] px-2.5 py-1 text-white hover:bg-[#22252C]">{u.accountStatus === 'active' ? 'Suspend' : 'Reactivate'}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'devices' && (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#24272E] text-[#9AA1AD]"><tr><th className="px-4 py-3">Code</th><th className="px-4 py-3">Name</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Battery</th></tr></thead>
              <tbody className="divide-y divide-[#202329]">
                {(data?.devices ?? []).map((d) => (
                  <tr key={d.id}><td className="px-4 py-3 font-mono text-white">{d.deviceCode}</td><td className="px-4 py-3 text-[#C8CDD4]">{d.deviceName}</td><td className="px-4 py-3 text-[#9AA1AD]">{d.hardwareType}</td><td className="px-4 py-3 text-[#C8CDD4]">{d.connectionStatus}</td><td className="px-4 py-3 text-right font-mono tabular-nums text-white">{d.batteryLevel}%</td></tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'inquiries' && (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#24272E] text-[#9AA1AD]"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Topic</th><th className="px-4 py-3">Message</th></tr></thead>
              <tbody className="divide-y divide-[#202329]">
                {(data?.inquiries ?? []).map((q) => (
                  <tr key={q.id}><td className="px-4 py-3 text-white">{q.name}</td><td className="px-4 py-3 text-[#C8CDD4]">{q.email}</td><td className="px-4 py-3 text-[#9AA1AD]">{q.topic}</td><td className="px-4 py-3 text-[#C8CDD4]">{q.message}</td></tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'audit' && (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#24272E] text-[#9AA1AD]"><tr><th className="px-4 py-3">Action</th><th className="px-4 py-3">Resource</th><th className="px-4 py-3 text-right">Time</th></tr></thead>
              <tbody className="divide-y divide-[#202329]">
                {(data?.auditLogs ?? []).map((log) => (
                  <tr key={log.id}><td className="px-4 py-3 font-mono text-white">{log.action}</td><td className="px-4 py-3 text-[#9AA1AD]">{log.resourceType} {log.resourceId || ''}</td><td className="px-4 py-3 text-right font-mono tabular-nums text-[#9AA1AD]">{new Date(log.createdAt).toLocaleString()}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AppShell>
  );
}
