import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  Clock,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Users,
  Volume2,
  VolumeX,
  Watch,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

export function AppShell({ title, children }: { title: string; children: React.ReactNode }) {
  const { user, logout, socketConnected, dashboard, voiceAlertPlaying, stopVoiceAlert } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { label: 'Emergency SOS', to: '/sos', icon: ShieldAlert },
    { label: 'Live Tracking', to: '/tracking', icon: MapPin },
    { label: 'Sakhi Wearable', to: '/wearable', icon: Watch },
    { label: 'Contacts', to: '/contacts', icon: Users },
    { label: 'Alerts', to: '/alerts', icon: Bell },
    { label: 'Health Monitor', to: '/health', icon: Activity },
    { label: 'Incident History', to: '/history', icon: Clock },
    { label: 'Settings', to: '/settings', icon: Settings },
  ];

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <div className="flex min-h-screen bg-[#121316] text-white">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#24272E] bg-[#0D0E10] lg:flex">
        <div className="flex h-16 items-center border-b border-[#24272E] px-6">
          <Link to="/" className="font-display text-lg font-extrabold tracking-tight text-white">
            SAKHI 2.0
          </Link>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex min-h-[42px] items-center gap-3 rounded-lg px-3.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#1D2026] text-white'
                    : 'text-[#A5ACB8] hover:bg-[#16181D] hover:text-white'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-[#EF4444]' : 'text-[#8C93A0]'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {user?.isAdmin && (
            <Link
              to="/admin"
              className={`mt-4 flex min-h-[42px] items-center gap-3 rounded-lg border border-[#2C3038] px-3.5 text-sm font-medium transition-colors ${
                location.pathname.startsWith('/admin')
                  ? 'bg-[#1D2026] text-white'
                  : 'text-[#C8CDD4] hover:bg-[#16181D]'
              }`}
            >
              <ShieldCheck className="h-4 w-4 text-[#EF4444]" />
              <span>Admin Console</span>
            </Link>
          )}
        </nav>

        <div className="border-t border-[#24272E] p-4">
          <div className="mb-3">
            <p className="truncate text-sm font-semibold text-white">{user?.fullName}</p>
            <p className="truncate text-xs text-[#9AA1AD]">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-[#2E323A] text-xs font-medium text-[#C8CDD4] hover:bg-[#181A1F] hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/70" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 flex w-72 flex-col border-r border-[#24272E] bg-[#0D0E10]">
            <div className="flex h-16 items-center justify-between border-b border-[#24272E] px-5">
              <span className="font-display text-lg font-extrabold text-white">SAKHI 2.0</span>
              <button type="button" onClick={() => setSidebarOpen(false)} className="text-[#C8CDD4]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex min-h-[44px] items-center gap-3 rounded-lg px-3.5 text-sm font-medium ${
                      active ? 'bg-[#1D2026] text-white' : 'text-[#A5ACB8]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              {user?.isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setSidebarOpen(false)}
                  className="mt-3 flex min-h-[44px] items-center gap-3 rounded-lg border border-[#2C3038] px-3.5 text-sm font-medium text-white"
                >
                  <ShieldCheck className="h-4 w-4 text-[#EF4444]" />
                  <span>Admin Console</span>
                </Link>
              )}
            </nav>
            <div className="border-t border-[#24272E] p-4">
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#2E323A] text-xs font-medium text-[#C8CDD4]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#24272E] bg-[#121316]/95 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#2C3038] text-white lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-display truncate text-base font-bold text-white sm:text-lg">
              {title}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <span className="hidden text-xs text-[#9AA1AD] sm:inline">
              {socketConnected ? 'Live link active' : 'Reconnecting'}
            </span>
            <Link
              to="/sos"
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#DC2626] px-3.5 text-xs font-semibold text-white hover:bg-[#B91C1C]"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>{dashboard?.activeIncident ? 'SOS Active' : 'SOS'}</span>
            </Link>
          </div>
        </header>

        {voiceAlertPlaying && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EF4444]/60 bg-[#DC2626] px-4 py-2.5 text-xs text-white sm:px-6">
            <div className="flex items-center gap-2 font-semibold">
              <Volume2 className="h-4 w-4 shrink-0" />
              <span>Emergency alert voice note is playing now</span>
            </div>
            <button
              type="button"
              onClick={stopVoiceAlert}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg bg-[#0D0E10] px-3 text-xs font-semibold text-white hover:bg-[#1E2128]"
            >
              <VolumeX className="h-3.5 w-3.5" />
              <span>Stop Voice Alert</span>
            </button>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
