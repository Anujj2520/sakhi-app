import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

export function Navbar() {
  const { user } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const links = [
    { label: 'How It Works', to: '/how-it-works' },
    { label: 'Features', to: '/features' },
    { label: 'Device', to: '/device' },
    { label: 'Resources', to: '/resources' },
    { label: 'Contact', to: '/contact' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#24272E] bg-[#121316]/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="font-display shrink-0 whitespace-nowrap text-lg font-extrabold tracking-tight text-white"
        >
          SAKHI 2.0
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {links.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`shrink-0 whitespace-nowrap text-sm font-medium transition-colors ${
                  active
                    ? 'text-white underline decoration-[#DC2626] underline-offset-8'
                    : 'text-[#C8CDD4] hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-3 md:flex">
          <Link
            to={user ? (user.isAdmin ? '/admin' : '/dashboard') : '/login'}
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-[#DC2626] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#B91C1C]"
          >
            {user ? 'Open Console' : 'Sign In'}
          </Link>
        </div>

        <button
          type="button"
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#2C3038] text-white md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[#24272E] bg-[#16181D] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#C8CDD4] hover:bg-[#22252C] hover:text-white"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to={user ? (user.isAdmin ? '/admin' : '/dashboard') : '/login'}
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#DC2626] px-4 text-sm font-semibold text-white"
            >
              {user ? 'Open Console' : 'Sign In'}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
