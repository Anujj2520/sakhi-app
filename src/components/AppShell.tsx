import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertOctagon,
  Bell,
  Clock,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Settings,
  ShieldAlert,
  UserCheck,
  Users,
  Watch,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

export function AppShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const { user, dashboard, logout, socketConnected } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const unreadAlerts =
    dashboard?.recentAlerts.filter((a) => a.status === 'unread').length ?? 0;
  const activeIncident = dashboard?.activeIncident;

  const userNav = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/sos', label: 'Emergency SOS', icon: AlertOctagon },
    { to: '/location', label: 'Live Location', icon: MapPin },
    { to: '/device-manager', label: 'My Device', icon: Watch },
    { to: '/contacts', label: 'Emergency Contacts', icon: Users },
    { to: '/alerts', label: 'Alerts', icon: Bell, badge: unreadAlerts },
    { to: '/health', label: 'Health Monitoring', icon: Activity },
    { to: '/history', label: 'Emergency History', icon: Clock },
    { to: '/profile', label: 'My Profile', icon: UserCheck },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const mobileTabs = [
    { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
    { to: '/sos', label: 'SOS', icon: AlertOctagon },
    { to: '/location', label: 'Location', icon: MapPin },
    { to: '/device-manager', label: 'Device', icon: Watch },
    { to: '/alerts', label: 'Alerts', icon: Bell },
  ];

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-[#121316] text-white lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-[#272A30] bg-[#16181D]">
        <div className="flex h-16 items-center justify-between border-b border-[#272A30] px-5">
          <Link to="/" className="font-display text-lg font-bold tracking-tight text-white">
            SAKHI 2.0
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {userNav.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex min-h-[42px] items-center justify-between rounded-lg px-3 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#262A32] text-white'
                    : 'text-[#A5ACB8] hover:bg-[#1E2128] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 truncate">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      item.to === '/sos' ? 'text-[#EF4444]' : 'text-[#C8CDD4]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && item.badge > 0 ? (
                  <span className="font-mono text-xs font-semibold text-[#EF4444] tabular-nums">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}

          {user?.isAdmin && (
            <div className="mt-6 border-t border-[#272A30] pt-4">
              <Link
                to="/admin"
                className={`flex min-h-[42px] items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
                  location.pathname.startsWith('/admin')
                    ? 'bg-[#DC2626] text-white'
                    : 'text-[#C8CDD4] hover:bg-[#1E2128] hover:text-white'
                }`}
              >
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>Admin Panel</span>
              </Link>
            </div>
          )}
        </nav>

        <div className="border-t border-[#272A30] p-4">
          <div className="mb-3">
            <p className="truncate text-sm font-semibold text-white">{user?.fullName}</p>
            <p className="truncate text-xs text-[#9AA1AD]">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-[#2E323A] px-3 text-xs font-medium text-[#C8CDD4] transition-colors hover:bg-[#22252C] hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col border-r border-[#272A30] bg-[#16181D]">
            <div className="flex h-14 items-center justify-between border-b border-[#272A30] px-4">
              <span className="font-display text-base font-bold text-white">SAKHI 2.0</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close navigation"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#C8CDD4] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
              {userNav.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 text-sm font-medium ${
                      active ? 'bg-[#262A32] text-white' : 'text-[#A5ACB8] hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </span>
                  </Link>
                );
              })}
              {user?.isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setSidebarOpen(false)}
                  className="mt-4 flex min-h-[44px] items-center gap-3 rounded-lg bg-[#262A32] px-3 text-sm font-medium text-white"
                >
                  <ShieldAlert className="h-4 w-4 text-[#EF4444]" />
                  <span>Admin Panel</span>
                </Link>
              )}
            </nav>
            <div className="border-t border-[#272A30] p-4">
              <button
                type="button"
                onClick={handleLogout}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#2E323A] text-sm font-medium text-[#C8CDD4]"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0 pb-20 lg:pb-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-[#272A30] bg-[#121316]/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#2A2D34] text-[#C8CDD4] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-display truncate text-base font-semibold text-white sm:text-lg">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-2 text-xs text-[#9AA1AD]">
              {socketConnected ? 'Real-time link active' : 'Reconnecting'}
            </span>
            <Link
              to="/sos"
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                activeIncident && !activeIncident.isTest
                  ? 'bg-[#DC2626] text-white'
                  : 'bg-[#DC2626] text-white hover:bg-[#B91C1C]'
              }`}
            >
              <AlertOctagon className="h-4 w-4" />
              <span>{activeIncident ? 'SOS Active' : 'Emergency SOS'}</span>
            </Link>
          </div>
        </header>

        {activeIncident && (
          <div className="border-b border-[#DC2626]/40 bg-[#DC2626]/15 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="font-medium text-white">
                {activeIncident.isTest ? 'Test SOS Active' : 'Emergency SOS Active'} ·{' '}
                <span className="font-mono">{activeIncident.incidentCode}</span> · Status:{' '}
                {activeIncident.status}
              </span>
              <Link
                to="/sos"
                className="font-semibold text-white underline underline-offset-4 hover:text-[#E1E4E8]"
              >
                Open Active Incident
              </Link>
            </div>
          </div>
        )}

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>

      {/* Mobile Bottom Tab Bar (under 15% mobile height) */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid h-16 grid-cols-5 border-t border-[#272A30] bg-[#16181D]/95 backdrop-blur-md lg:hidden"
      >
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          const active = location.pathname === tab.to;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
                tab.to === '/sos'
                  ? 'text-[#EF4444]'
                  : active
                    ? 'text-white'
                    : 'text-[#8A919C]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
