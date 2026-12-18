import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Activity,
  AlertOctagon,
  ArrowLeft,
  Bell,
  Database,
  RefreshCw,
  ShieldAlert,
  Users,
  Watch,
} from 'lucide-react';
import { apiFetch } from '../lib/firebase.ts';
import { useAuth } from '../context/AuthContext.tsx';

interface AdminOverview {
  metrics: {
    totalUsers: number;
    activeDevices: number;
    disconnectedDevices: number;
    totalIncidents: number;
    activeEmergencies: number;
    resolvedEmergencies: number;
  };
  users: Array<{
    id: number;
    email: string;
    fullName: string;
    mobileNumber: string | null;
    role: string;
    phoneVerified: boolean;
    accountStatus: string;
    createdAt: string;
  }>;
  devices: Array<{
    id: number;
    deviceCode: string;
    deviceName: string;
    hardwareType: string;
    firmwareVersion: string;
    connectionStatus: string;
    batteryLevel: number;
    lastSyncedAt: string | null;
    ownerName: string | null;
    ownerEmail: string | null;
  }>;
  incidents: Array<{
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
    userName: string;
    userEmail: string;
    userMobile: string | null;
  }>;
  alerts: Array<{
    id: number;
    alertCode: string;
    category: string;
    severity: string;
    title: string;
    description: string;
    status: string;
    createdAt: string;
    userName: string;
  }>;
  auditLogs: Array<{
    id: number;
    action: string;
    resourceType: string;
    resourceId: string | null;
    actorName: string | null;
    createdAt: string;
  }>;
  inquiries: Array<{
    id: number;
    name: string;
    email: string;
    topic: string;
    message: string;
    createdAt: string;
  }>;
}

function AdminShell({
  title,
  onRefresh,
  children,
}: {
  title: string;
  onRefresh: () => void;
  children: React.ReactNode;
}) {
  const location = useLocation();
  const { user } = useAuth();

  const links = [
    { to: '/admin', label: 'Admin Dashboard', icon: ShieldAlert },
    { to: '/admin/incidents', label: 'Emergency Incidents', icon: AlertOctagon },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/devices', label: 'Devices', icon: Watch },
    { to: '/admin/alerts', label: 'Alerts', icon: Bell },
    { to: '/admin/system', label: 'System Monitoring', icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-[#121316] text-white lg:flex">
      <aside className="lg:w-64 lg:shrink-0 border-b lg:border-b-0 lg:border-r border-[#272A30] bg-[#16181D]">
        <div className="flex h-16 items-center justify-between border-b border-[#272A30] px-5">
          <span className="font-display text-base font-bold text-white">SAKHI Operations</span>
        </div>
        <nav className="flex flex-wrap gap-1 p-3 lg:flex-col">
          {links.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex min-h-[40px] items-center gap-3 rounded-lg px-3 text-xs font-medium transition-colors ${
                  active ? 'bg-[#DC2626] text-white' : 'text-[#A5ACB8] hover:bg-[#1E2128] hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="hidden lg:block border-t border-[#272A30] p-4">
          <p className="truncate text-xs font-semibold text-white">{user?.fullName}</p>
          <p className="truncate text-[11px] text-[#9AA1AD]">Admin ({user?.adminLevel || 'admin'})</p>
          <Link
            to="/dashboard"
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#C8CDD4] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to User Console</span>
          </Link>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="flex h-14 items-center justify-between border-b border-[#272A30] bg-[#121316] px-6">
          <h1 className="font-display text-lg font-bold text-white">{title}</h1>
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="text-xs text-[#C8CDD4] lg:hidden">
              User App
            </Link>
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#323640] px-3 text-xs font-medium text-[#C8CDD4] hover:text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        </header>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}

export function AdminRouterView({ section }: { section: 'overview' | 'users' | 'devices' | 'incidents' | 'alerts' | 'system' }) {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState<Record<number, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch('/api/admin/overview');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load admin overview');
      setData(json as AdminOverview);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function updateIncidentStatus(
    id: number,
    status: 'acknowledged' | 'responding' | 'resolved',
  ) {
    await apiFetch(`/api/admin/incidents/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        status,
        resolutionNotes: noteInput[id] || `Updated to ${status} by operations admin`,
      }),
    });
    await load();
  }

  async function toggleUserStatus(u: AdminOverview['users'][number]) {
    const nextStatus = u.accountStatus === 'active' ? 'suspended' : 'active';
    await apiFetch(`/api/admin/users/${u.id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ accountStatus: nextStatus }),
    });
    await load();
  }

  async function updateAlert(id: number, status: 'acknowledged' | 'resolved') {
    await apiFetch(`/api/admin/alerts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await load();
  }

  async function seedDevSample() {
    await apiFetch('/api/admin/seed-demo', { method: 'POST' });
    await load();
  }

  const titles: Record<typeof section, string> = {
    overview: 'Administrator Overview',
    users: 'User Management',
    devices: 'Device Fleet Monitoring',
    incidents: 'Emergency Incident Response',
    alerts: 'System Alert Management',
    system: 'System Monitoring & Audit Logs',
  };

  return (
    <AdminShell title={titles[section]} onRefresh={() => void load()}>
      {error && (
        <div className="mb-6 rounded-lg border border-[#DC2626]/40 bg-[#DC2626]/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading && !data ? (
        <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-10 text-center text-sm text-[#9AA1AD]">
          Loading operational records...
        </div>
      ) : data ? (
        <div className="mx-auto max-w-7xl space-y-6">
          {section === 'overview' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-4">
                  <p className="text-xs text-[#9AA1AD]">Registered Users</p>
                  <p className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
                    {data.metrics.totalUsers}
                  </p>
                </div>
                <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-4">
                  <p className="text-xs text-[#9AA1AD]">Active Devices</p>
                  <p className="mt-2 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
                    {data.metrics.activeDevices}
                  </p>
                </div>
                <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-4">
                  <p className="text-xs text-[#9AA1AD]">Disconnected</p>
                  <p className="mt-2 font-mono text-2xl font-bold text-[#C8CDD4] tabular-nums">
                    {data.metrics.disconnectedDevices}
                  </p>
                </div>
                <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-4">
                  <p className="text-xs text-[#9AA1AD]">Total Incidents</p>
                  <p className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
                    {data.metrics.totalIncidents}
                  </p>
                </div>
                <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-4">
                  <p className="text-xs text-[#9AA1AD]">Active Emergencies</p>
                  <p className="mt-2 font-mono text-2xl font-bold text-[#EF4444] tabular-nums">
                    {data.metrics.activeEmergencies}
                  </p>
                </div>
                <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-4">
                  <p className="text-xs text-[#9AA1AD]">Resolved</p>
                  <p className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
                    {data.metrics.resolvedEmergencies}
                  </p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5 lg:col-span-7">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-white">
                      Latest Emergency Incidents
                    </h2>
                    <Link to="/admin/incidents" className="text-xs text-[#C8CDD4] hover:text-white">
                      Manage all
                    </Link>
                  </div>
                  <div className="mt-4 divide-y divide-[#24272E]">
                    {data.incidents.slice(0, 6).map((inc) => (
                      <div key={inc.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {inc.incidentCode} · {inc.userName}{' '}
                            <span className={inc.isTest ? 'text-xs text-[#9AA1AD]' : 'text-xs text-[#EF4444]'}>
                              ({inc.isTest ? 'Test' : 'Real SOS'})
                            </span>
                          </p>
                          <p className="text-xs text-[#9AA1AD]">
                            {inc.status} · {new Date(inc.activatedAt).toLocaleString()}
                          </p>
                        </div>
                        {['active', 'acknowledged', 'responding'].includes(inc.status) && (
                          <button
                            type="button"
                            onClick={() => void updateIncidentStatus(inc.id, 'resolved')}
                            className="rounded-lg bg-[#DC2626] px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            Mark Resolved
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4 lg:col-span-5">
                  <div className="overflow-hidden rounded-xl border border-[#272A30] bg-[#16181D]">
                    <img
                      src="/src/assets/images/sakhi_response_center_1797569848934.jpg"
                      alt="Sakhi response operations workstation"
                      referrerPolicy="no-referrer"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                  <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-white">Development Test Seeder</p>
                        <p className="text-xs text-[#9AA1AD]">
                          Insert sample telemetry, location, and Test SOS records.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void seedDevSample()}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#343842] px-3 text-xs font-semibold text-white hover:bg-[#22252C]"
                      >
                        <Database className="h-3.5 w-3.5" />
                        <span>Seed Sample</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {section === 'incidents' && (
            <div className="space-y-4">
              {data.incidents.map((inc) => (
                <div key={inc.id} className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-xs font-semibold text-[#EF4444]">
                        {inc.incidentCode} · {inc.isTest ? 'TEST ALERT' : 'REAL SOS'} · {inc.status.toUpperCase()}
                      </p>
                      <h3 className="mt-1 text-base font-bold text-white">
                        {inc.userName} ({inc.userEmail})
                      </h3>
                      <p className="mt-1 text-xs text-[#9AA1AD]">
                        Mobile: {inc.userMobile || 'N/A'} · Source: {inc.triggerSource} · Battery:{' '}
                        {inc.batteryAtTrigger != null ? `${inc.batteryAtTrigger}%` : '--'}
                      </p>
                      {inc.latitude != null && inc.longitude != null && (
                        <a
                          href={`https://www.google.com/maps?q=${inc.latitude},${inc.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1.5 inline-block font-mono text-xs text-white underline"
                        >
                          View Coordinates: {inc.latitude.toFixed(5)}, {inc.longitude.toFixed(5)}
                        </a>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        placeholder="Response note..."
                        value={noteInput[inc.id] ?? ''}
                        onChange={(e) =>
                          setNoteInput((prev) => ({ ...prev, [inc.id]: e.target.value }))
                        }
                        className="rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-1.5 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() => void updateIncidentStatus(inc.id, 'acknowledged')}
                        className="rounded-lg border border-[#343842] px-3 py-1.5 text-xs font-medium text-white"
                      >
                        Acknowledge
                      </button>
                      <button
                        type="button"
                        onClick={() => void updateIncidentStatus(inc.id, 'responding')}
                        className="rounded-lg border border-amber-500/40 px-3 py-1.5 text-xs font-medium text-amber-300"
                      >
                        Responding
                      </button>
                      <button
                        type="button"
                        onClick={() => void updateIncidentStatus(inc.id, 'resolved')}
                        className="rounded-lg bg-[#DC2626] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Resolve
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {section === 'users' && (
            <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#272A30] text-[#9AA1AD]">
                  <tr>
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">Mobile</th>
                    <th className="py-2 pr-4">Role</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#22252C]">
                  {data.users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 pr-4 font-semibold text-white">{u.fullName}</td>
                      <td className="py-3 pr-4 text-[#C8CDD4]">{u.email}</td>
                      <td className="py-3 pr-4 font-mono text-[#9AA1AD]">{u.mobileNumber || '--'}</td>
                      <td className="py-3 pr-4 capitalize text-white">{u.role}</td>
                      <td className="py-3 pr-4 capitalize">{u.accountStatus}</td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => void toggleUserStatus(u)}
                          className="rounded border border-[#343842] px-2.5 py-1 text-xs text-[#C8CDD4] hover:text-white"
                        >
                          {u.accountStatus === 'active' ? 'Suspend' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {section === 'devices' && (
            <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#272A30] text-[#9AA1AD]">
                  <tr>
                    <th className="py-2 pr-4">Device Code</th>
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Mode</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 pr-4">Battery</th>
                    <th className="py-2">Owner</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#22252C]">
                  {data.devices.map((d) => (
                    <tr key={d.id}>
                      <td className="py-3 pr-4 font-mono text-white">{d.deviceCode}</td>
                      <td className="py-3 pr-4 text-[#C8CDD4]">{d.deviceName}</td>
                      <td className="py-3 pr-4 uppercase text-[#9AA1AD]">{d.hardwareType}</td>
                      <td className="py-3 pr-4 capitalize text-white">{d.connectionStatus}</td>
                      <td className="py-3 pr-4 font-mono tabular-nums">{d.batteryLevel}%</td>
                      <td className="py-3 text-[#C8CDD4]">{d.ownerName || 'Unassigned'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {section === 'alerts' && (
            <div className="divide-y divide-[#24272E] rounded-xl border border-[#272A30] bg-[#16181D]">
              {data.alerts.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                  <div>
                    <p className="font-mono text-xs text-[#9AA1AD]">
                      {a.alertCode} · {a.userName} · {a.category}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-white">{a.title}</p>
                    <p className="mt-0.5 text-xs text-[#9AA1AD]">{a.description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs capitalize text-[#C8CDD4]">{a.status}</span>
                    {a.status !== 'resolved' && (
                      <button
                        type="button"
                        onClick={() => void updateAlert(a.id, 'resolved')}
                        className="rounded border border-[#343842] px-3 py-1 text-xs text-white"
                      >
                        Resolve
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {section === 'system' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
                <h2 className="font-display text-base font-bold text-white">Security Audit Logs</h2>
                <div className="mt-4 space-y-2.5 max-h-96 overflow-y-auto text-xs">
                  {data.auditLogs.map((log) => (
                    <div key={log.id} className="border-b border-[#24272E] pb-2">
                      <p className="font-mono font-semibold text-white">{log.action}</p>
                      <p className="text-[#9AA1AD]">
                        {log.actorName || 'System'} · {log.resourceType} #{log.resourceId || '--'} ·{' '}
                        {new Date(log.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
                <h2 className="font-display text-base font-bold text-white">
                  Public Contact Inquiries
                </h2>
                <div className="mt-4 space-y-3 max-h-96 overflow-y-auto text-xs">
                  {data.inquiries.length === 0 ? (
                    <p className="text-[#9AA1AD]">No contact inquiries received yet.</p>
                  ) : (
                    data.inquiries.map((inq) => (
                      <div key={inq.id} className="rounded-lg border border-[#24272E] bg-[#121316] p-3">
                        <p className="font-semibold text-white">
                          {inq.name} ({inq.email})
                        </p>
                        <p className="text-[#C8CDD4]">{inq.topic}</p>
                        <p className="mt-1 text-[#9AA1AD]">{inq.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </AdminShell>
  );
}
