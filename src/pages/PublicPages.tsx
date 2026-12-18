import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BatteryCharging,
  CheckCircle2,
  Cpu,
  HeartPulse,
  Hospital,
  Lock,
  MapPin,
  PhoneCall,
  Radio,
  Shield,
  Smartphone,
  Vibrate,
  Watch,
} from 'lucide-react';
import { Navbar } from '../components/Navbar.tsx';
import { SakhiMap, type NearbyServicePlace } from '../components/SakhiMap.tsx';
import { useAuth } from '../context/AuthContext.tsx';

function PublicFooter() {
  return (
    <footer className="border-t border-[#272A30] bg-[#0D0E10] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <p className="font-display text-lg font-bold text-white">SAKHI 2.0</p>
            <p className="mt-2 text-sm text-[#9AA1AD]">Your Safety, Your Strength.</p>
            <p className="mt-4 text-xs leading-relaxed text-[#7E8591]">
              Personal safety technology designed to shorten the gap between distress detection and
              trusted response.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-[#C8CDD4]">Platform</p>
            <ul className="mt-3 space-y-2 text-sm text-[#9AA1AD]">
              <li><Link to="/about" className="hover:text-white">About Sakhi</Link></li>
              <li><Link to="/how-it-works" className="hover:text-white">How It Works</Link></li>
              <li><Link to="/technology" className="hover:text-white">Technology</Link></li>
              <li><Link to="/device" className="hover:text-white">Wearable Device</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold text-[#C8CDD4]">Resources</p>
            <ul className="mt-3 space-y-2 text-sm text-[#9AA1AD]">
              <li><Link to="/safety-resources" className="hover:text-white">Safety Resources</Link></li>
              <li><Link to="/safety-resources" className="hover:text-white">India Helplines</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact Support</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold text-[#C8CDD4]">Account</p>
            <ul className="mt-3 space-y-2 text-sm text-[#9AA1AD]">
              <li><Link to="/login" className="hover:text-white">Sign In</Link></li>
              <li><Link to="/signup" className="hover:text-white">Create Account</Link></li>
              <li><Link to="/dashboard" className="hover:text-white">Safety Dashboard</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#22252C] pt-6 text-xs text-[#7E8591] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} SAKHI 2.0 Safety Systems. All rights reserved.</p>
          <p>Emergency India Helplines: 112 (National) · 181 (Women) · 1091 (Women Police)</p>
        </div>
      </div>
    </footer>
  );
}

export function HomePage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#121316] text-white">
      <Navbar />

      {/* Hero Section */}
      <section className="border-b border-[#272A30] py-12 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-stretch gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-semibold tracking-wide text-[#C8CDD4]">
              Personal Safety Ecosystem · Wearable & Web Response
            </p>
            <h1 className="font-display mt-4 max-w-xl text-4xl font-bold tracking-tight text-white sm:text-5xl [text-wrap:balance]">
              Your Safety, Your Strength.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#B2B8C2]">
              SAKHI 2.0 pairs a dedicated safety wearable and mobile-ready console with live GPS
              coordinate sharing, instant SOS contact alerts, and real-time incident tracking.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to={user ? '/dashboard' : '/signup'}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#DC2626] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B91C1C]"
              >
                <span>{user ? 'Open Safety Console' : 'Activate Your Protection'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/device"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[#343842] px-5 py-3 text-sm font-medium text-[#E1E4E8] transition-colors hover:bg-[#1E2128]"
              >
                <span>Explore Wearable Specs</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] overflow-hidden rounded-xl border border-[#2A2D34] bg-[#181A1F]">
              <img
                src="/src/assets/images/sakhi_wearable_hero_1797569848649.jpg"
                alt="Sakhi 2.0 matte charcoal wearable safety band with signal red SOS button"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* 4-Column Architectural Strip */}
        <div className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[#272A30] bg-[#272A30] lg:grid-cols-4">
            <div className="bg-[#16181D] p-5">
              <p className="font-mono text-2xl font-bold text-white tabular-nums">&lt; 2s</p>
              <p className="mt-1 text-xs text-[#9AA1AD]">Real-time WebSocket incident dispatch</p>
            </div>
            <div className="bg-[#16181D] p-5">
              <p className="font-mono text-2xl font-bold text-white tabular-nums">GPS + 4G</p>
              <p className="mt-1 text-xs text-[#9AA1AD]">Dual-channel wearable & browser location</p>
            </div>
            <div className="bg-[#16181D] p-5">
              <p className="font-mono text-2xl font-bold text-white tabular-nums">112 / 181</p>
              <p className="mt-1 text-xs text-[#9AA1AD]">Verified India emergency helplines</p>
            </div>
            <div className="bg-[#16181D] p-5">
              <p className="font-mono text-2xl font-bold text-white tabular-nums">Private</p>
              <p className="mt-1 text-xs text-[#9AA1AD]">Coordinates shared only with your consent</p>
            </div>
          </div>
        </div>
      </section>

      {/* How Sakhi Works */}
      <section className="border-b border-[#272A30] py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-[#2A2D34] bg-[#181A1F]">
              <img
                src="/src/assets/images/sakhi_commute_safety_1797569847890.jpg"
                alt="Woman walking along a well-lit urban corridor wearing Sakhi safety band"
                referrerPolicy="no-referrer"
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Four steps from distress trigger to live coordination
            </h2>
            <div className="mt-8 space-y-6">
              <div>
                <h3 className="font-display text-base font-semibold text-white">
                  01. Intentional SOS Activation
                </h3>
                <p className="mt-1 text-sm text-[#A5ACB8]">
                  Hold the physical wearable side button or the app SOS trigger to prevent false
                  alarms while initiating an active incident record.
                </p>
              </div>
              <div className="border-t border-[#24272E] pt-5">
                <h3 className="font-display text-base font-semibold text-white">
                  02. Instant Coordinate Capture
                </h3>
                <p className="mt-1 text-sm text-[#A5ACB8]">
                  High-accuracy browser or wearable GPS coordinates are saved with battery level and
                  a direct Google Maps location link.
                </p>
              </div>
              <div className="border-t border-[#24272E] pt-5">
                <h3 className="font-display text-base font-semibold text-white">
                  03. Trusted Contact Notification
                </h3>
                <p className="mt-1 text-sm text-[#A5ACB8]">
                  Registered emergency contacts receive your incident ID, timestamp, battery status,
                  and live tracking coordinates.
                </p>
              </div>
              <div className="border-t border-[#24272E] pt-5">
                <h3 className="font-display text-base font-semibold text-white">
                  04. Continuous Tracking Until Resolved
                </h3>
                <p className="mt-1 text-sm text-[#A5ACB8]">
                  Location updates stream in real time until you confirm cancellation or an
                  authorized responder closes the incident.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hardware & Simulator Transparency */}
      <section className="border-b border-[#272A30] py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Built for physical wearables, testable today via simulator
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#B2B8C2]">
              Sakhi 2.0 exposes a dedicated HTTPS device telemetry ingestion API alongside a
              clearly labelled in-app Wearable Simulator. Test SOS triggers, battery alerts, GPS
              fixes, and heart-rate thresholds immediately while remaining hardware-ready.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-lg border border-[#272A30] bg-[#16181D] p-4">
                <p className="font-semibold text-white">Physical Hardware API</p>
                <p className="mt-1 text-xs text-[#9AA1AD]">
                  Device-key authenticated telemetry & SOS endpoint
                </p>
              </div>
              <div className="rounded-lg border border-[#272A30] bg-[#16181D] p-4">
                <p className="font-semibold text-white">Labelled Simulator</p>
                <p className="mt-1 text-xs text-[#9AA1AD]">
                  Interactive test events marked separately from real alerts
                </p>
              </div>
            </div>
            <Link
              to="/technology"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#C8CDD4] hover:text-white"
            >
              <span>Inspect Technical Architecture</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-[#2A2D34] bg-[#181A1F]">
              <img
                src="/src/assets/images/sakhi_device_closeup_1797569847536.jpg"
                alt="Close-up of Sakhi wearable optical heart-rate sensor and brushed silver bezel"
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Emergency Helplines Banner */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 rounded-xl border border-[#2A2D34] bg-[#181A1F] p-6 sm:p-8 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                Verified India Emergency Helplines
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#A5ACB8]">
                Sakhi notifies your trusted contacts and helps locate nearby police stations and
                hospitals. In life-threatening situations, always dial official emergency services
                directly.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href="tel:112"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#DC2626] px-4 py-2 text-sm font-semibold text-white hover:bg-[#B91C1C]"
              >
                <PhoneCall className="h-4 w-4" />
                <span className="font-mono">112 · ERSS</span>
              </a>
              <a
                href="tel:181"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#343842] px-4 py-2 text-sm font-semibold text-white hover:bg-[#22252C]"
              >
                <span className="font-mono">181 · Women</span>
              </a>
              <Link
                to="/safety-resources"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#343842] px-4 py-2 text-sm font-medium text-[#C8CDD4] hover:text-white"
              >
                <span>Find Nearby Stations</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}

export function AboutPage() {
  const principles = [
    {
      title: '01. Safety First',
      desc: 'Large, intentional press-and-hold SOS controls reduce accidental triggers while keeping emergency actions reachable under stress.',
    },
    {
      title: '02. Accessibility',
      desc: 'Responsive across mobile and desktop screens with clear typography, high contrast, and straightforward registration.',
    },
    {
      title: '03. Reliability',
      desc: 'Backed by relational PostgreSQL persistence and real-time WebSocket dispatch so incident state stays synchronized.',
    },
    {
      title: '04. Privacy by Design',
      desc: 'Live coordinates are never exposed publicly and are accessible only to you, your active incident workflow, and authorized administrators.',
    },
    {
      title: '05. Real-Time Communication',
      desc: 'Instant status propagation across the user dashboard, wearable simulator, and operations console via Socket.IO.',
    },
    {
      title: '06. Scalable Technology',
      desc: 'Structured hardware telemetry APIs prepare Sakhi 2.0 for seamless transition from simulator testing to physical smart bands.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#121316] text-white">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold text-[#C8CDD4]">About SAKHI 2.0</p>
          <h1 className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl">
            Bridging the gap between emergency detection and response
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[#B2B8C2]">
            SAKHI 2.0 is a practical personal safety ecosystem combining a wearable safety band,
            location-aware web application, trusted contact alerts, and real-time incident
            tracking. Technology cannot guarantee absolute physical safety on its own, but fast,
            reliable communication gives women and their trusted circles critical minutes when
            situations escalate.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {principles.map((p) => (
            <div key={p.title} className="rounded-xl border border-[#272A30] bg-[#16181D] p-6">
              <h2 className="font-display text-base font-semibold text-white">{p.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#9AA1AD]">{p.desc}</p>
            </div>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

export function HowItWorksPage() {
  const stages = [
    {
      step: '01. Trigger',
      title: 'Press & Hold SOS',
      detail:
        'Hold the Sakhi wearable button or the Signal Red SOS button in the web app for your configured hold window (default 3 seconds).',
    },
    {
      step: '02. Capture',
      title: 'Lock GPS & Device State',
      detail:
        'The client captures current GPS latitude, longitude, accuracy radius, and wearable battery level and writes an immutable incident record to PostgreSQL.',
    },
    {
      step: '03. Dispatch',
      title: 'Notify Trusted Contacts',
      detail:
        'Your registered emergency contacts receive an alert payload containing your name, incident ID, timestamp, and a direct Google Maps link.',
    },
    {
      step: '04. Track & Resolve',
      title: 'Live Stream & Safe Closure',
      detail:
        'While active, updated coordinates stream over Socket.IO. Once safe, confirm cancellation with a status note to close the incident cleanly.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#121316] text-white">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold text-[#C8CDD4]">Operational Workflow</p>
          <h1 className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl">
            How SAKHI 2.0 operates during an emergency
          </h1>
          <p className="mt-4 text-base text-[#B2B8C2]">
            Every step is engineered to minimize user taps under pressure and keep test alerts
            strictly separated from real emergency dispatches.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {stages.map((s) => (
            <div key={s.step} className="rounded-xl border border-[#272A30] bg-[#16181D] p-6">
              <p className="font-mono text-xs font-semibold text-[#EF4444]">{s.step}</p>
              <h2 className="font-display mt-2 text-xl font-bold text-white">{s.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#A5ACB8]">{s.detail}</p>
            </div>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

export function TechnologyPage() {
  const stack = [
    {
      icon: Smartphone,
      title: 'React + TypeScript + Tailwind',
      desc: 'Mobile-first responsive interface with strict contrast discipline and touch-friendly emergency controls.',
    },
    {
      icon: Radio,
      title: 'Express + Socket.IO Real-Time Layer',
      desc: 'Authenticated WebSocket rooms broadcast SOS activations, live GPS coordinates, and device state updates in sub-second latency.',
    },
    {
      icon: Shield,
      title: 'PostgreSQL + Drizzle Relational Store',
      desc: '14 relational tables covering users, contacts, wearables, telemetry, location history, incidents, alerts, health logs, and audit trails.',
    },
    {
      icon: Lock,
      title: 'Firebase Auth + Bcrypt Sessions',
      desc: 'Supports Google Sign-In, Firebase Phone OTP verification, and bcrypt-hashed email/password credentials with RBAC.',
    },
    {
      icon: MapPin,
      title: 'Google Maps Platform',
      desc: 'Live coordinate plotting with AdvancedMarkerElement and Places API (New) lookup for nearby police stations and hospitals.',
    },
    {
      icon: Cpu,
      title: 'Hardware-Ready HTTPS Telemetry API',
      desc: 'Physical Sakhi wearables authenticate via X-Device-Code and X-Device-Key headers at POST /api/hardware/v1/telemetry.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#121316] text-white">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold text-[#C8CDD4]">System Architecture</p>
          <h1 className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl">
            Production engineering from sensor to database
          </h1>
          <p className="mt-4 text-base text-[#B2B8C2]">
            Designed with strict separation between authenticated personal records, administrative
            response operations, and hardware simulator testing.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {stack.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-xl border border-[#272A30] bg-[#16181D] p-6">
                <Icon className="h-5 w-5 text-[#C8CDD4]" />
                <h2 className="font-display mt-4 text-base font-bold text-white">{item.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#9AA1AD]">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

export function DevicePublicPage() {
  const modules = [
    { name: 'Recessed Physical SOS Button', spec: 'Configurable 1s–10s hold threshold to prevent false triggers', icon: Watch },
    { name: 'GNSS / GPS Module', spec: 'Multi-constellation coordinate acquisition with accuracy metadata', icon: MapPin },
    { name: 'GSM / 4G LTE-M Modem', spec: 'Standalone cellular uplink when paired phone is out of range', icon: Radio },
    { name: 'Optical Heart-Rate Sensor', spec: 'Periodic BPM sampling with configurable threshold notifications', icon: HeartPulse },
    { name: 'Battery & Magnetic Charging', spec: 'Automated low-battery alerts routed to user and contacts', icon: BatteryCharging },
    { name: 'Haptic Motor & LED Indicator', spec: 'Silent confirmation vibration for discreet SOS acknowledgment', icon: Vibrate },
  ];

  return (
    <div className="min-h-screen bg-[#121316] text-white">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold text-[#C8CDD4]">Sakhi Wearable Hardware</p>
            <h1 className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl">
              Built for instant reach when a phone is out of hand
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#B2B8C2]">
              The Sakhi smart band combines a tactile signal-red SOS switch, cellular telemetry, GPS
              tracking, and biometric monitoring in a minimal matte charcoal chassis. Until physical
              units are paired, every account includes a clearly labelled Wearable Simulator inside
              My Device.
            </p>
            <div className="mt-7 flex gap-4">
              <Link
                to="/device-manager"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#DC2626] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B91C1C]"
              >
                <span>Open Device Simulator</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-[#2A2D34] bg-[#181A1F]">
              <img
                src="/src/assets/images/sakhi_device_closeup_1797569847536.jpg"
                alt="Sakhi wearable hardware sensor architecture"
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {modules.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.name} className="rounded-xl border border-[#272A30] bg-[#16181D] p-6">
                <Icon className="h-5 w-5 text-[#EF4444]" />
                <h2 className="font-display mt-3 text-base font-bold text-white">{m.name}</h2>
                <p className="mt-1.5 text-sm text-[#9AA1AD]">{m.spec}</p>
              </div>
            );
          })}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

export function SafetyResourcesPage() {
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: 28.6139,
    lng: 77.209,
  });
  const [locLabel, setLocLabel] = useState('New Delhi Center (Default — click Use My Location)');
  const [nearbyType, setNearbyType] = useState<'police' | 'hospital'>('police');
  const [places, setPlaces] = useState<NearbyServicePlace[]>([]);

  const helplines = [
    { number: '112', name: 'Emergency Response Support System (ERSS)', scope: 'All-in-one Police, Fire & Medical (India)' },
    { number: '181', name: 'Women Helpline (24x7)', scope: 'Ministry of Women & Child Development' },
    { number: '1091', name: 'Women Police Helpline', scope: 'State Police Women Distress Desk' },
    { number: '100', name: 'Police Control Room', scope: 'Direct Police Emergency' },
    { number: '108 / 102', name: 'Ambulance & Medical Emergency', scope: 'National & State Emergency Medical Services' },
    { number: '1930', name: 'National Cyber Crime Helpline', scope: 'Online harassment & financial cyber fraud' },
  ];

  const locateMe = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocLabel(`Live Browser GPS (±${Math.round(pos.coords.accuracy)}m)`);
      },
      () => {
        setLocLabel('Location permission denied — showing default coordinates');
      },
      { enableHighAccuracy: true, timeout: 6000 },
    );
  };

  const handleNearbyLoaded = useCallback((loaded: NearbyServicePlace[]) => {
    setPlaces(loaded);
  }, []);

  return (
    <div className="min-h-screen bg-[#121316] text-white">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold text-[#C8CDD4]">Verified Public Safety Directory</p>
          <h1 className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl">
            Emergency Helplines & Nearby Assistance
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#B2B8C2]">
            Official India emergency numbers listed below are maintained by government emergency
            services. Sakhi does not claim direct integration with public dispatch authorities—in an
            active threat, contact 112 or 100 directly alongside alerting your Sakhi contacts.
          </p>
        </div>

        {/* Helplines Grid */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {helplines.map((h) => (
            <div key={h.number} className="rounded-xl border border-[#272A30] bg-[#16181D] p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-2xl font-bold text-[#EF4444] tabular-nums">
                  {h.number}
                </span>
                <a
                  href={`tel:${h.number.split('/')[0].trim()}`}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#323640] px-3 text-xs font-semibold text-white hover:bg-[#22252C]"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  <span>Call</span>
                </a>
              </div>
              <h2 className="mt-3 text-sm font-semibold text-white">{h.name}</h2>
              <p className="mt-1 text-xs text-[#9AA1AD]">{h.scope}</p>
            </div>
          ))}
        </div>

        {/* Nearby Map Finder */}
        <section className="mt-14 rounded-xl border border-[#272A30] bg-[#16181D] p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Nearby Police Stations & Hospitals
              </h2>
              <p className="mt-1 text-xs text-[#9AA1AD]">{locLabel}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={locateMe}
                className="min-h-[40px] rounded-lg border border-[#343842] px-3.5 text-xs font-semibold text-white hover:bg-[#22252C]"
              >
                Use My Location
              </button>
              <div className="flex rounded-lg border border-[#2E323A] bg-[#121316] p-1">
                <button
                  type="button"
                  onClick={() => setNearbyType('police')}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    nearbyType === 'police' ? 'bg-[#262A32] text-white' : 'text-[#9AA1AD] hover:text-white'
                  }`}
                >
                  <Shield className="h-3.5 w-3.5" />
                  <span>Police Stations</span>
                </button>
                <button
                  type="button"
                  onClick={() => setNearbyType('hospital')}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    nearbyType === 'hospital' ? 'bg-[#DC2626] text-white' : 'text-[#9AA1AD] hover:text-white'
                  }`}
                >
                  <Hospital className="h-3.5 w-3.5" />
                  <span>Hospitals</span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <SakhiMap
                center={coords}
                nearbyType={nearbyType}
                onNearbyLoaded={handleNearbyLoaded}
                heightClassName="h-[400px]"
              />
            </div>
            <div className="space-y-3 lg:col-span-4 max-h-[400px] overflow-y-auto">
              {places.length === 0 ? (
                <div className="rounded-lg border border-[#272A30] bg-[#121316] p-4 text-xs text-[#9AA1AD]">
                  Click "Use My Location" or pan the area to list verified nearby{' '}
                  {nearbyType === 'police' ? 'police stations' : 'hospitals'} from Google Maps.
                </div>
              ) : (
                places.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-lg border border-[#272A30] bg-[#121316] p-3.5"
                  >
                    <p className="text-sm font-semibold text-white">{p.name}</p>
                    <p className="mt-1 text-xs text-[#9AA1AD]">{p.address}</p>
                    {p.googleMapsUri && (
                      <a
                        href={p.googleMapsUri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-block text-xs font-semibold text-[#C8CDD4] underline hover:text-white"
                      >
                        Directions on Google Maps
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Preparedness */}
        <section className="mt-14 grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-6">
            <h2 className="font-display text-lg font-bold text-white">Personal Safety Checklist</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#A5ACB8]">
              <li>Keep at least two verified trusted contacts configured with SMS enabled.</li>
              <li>Test your SOS notification route monthly using Test SOS mode.</li>
              <li>Enable browser location permissions before late-evening commutes.</li>
              <li>Keep wearable battery above 20% and verify LED/vibration feedback.</li>
            </ul>
          </div>
          <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-6">
            <h2 className="font-display text-lg font-bold text-white">Emergency Preparedness</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#A5ACB8]">
              <li>Move toward well-lit, populated public spaces such as metro stations or shops.</li>
              <li>Dial 112 (ERSS) directly on your mobile phone for police or ambulance dispatch.</li>
              <li>Share your Google Maps coordinate link from the Live Location page with family.</li>
              <li>Use Silent SOS mode in Settings if audible device alerts could escalate risk.</li>
            </ul>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [topic, setTopic] = useState('Campus & Enterprise Deployment');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, organization, topic, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      setDone(true);
      setName('');
      setEmail('');
      setOrganization('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#121316] text-white">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold text-[#C8CDD4]">Contact SAKHI 2.0</p>
        <h1 className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl">
          Hardware partnerships, campus safety & support
        </h1>
        <p className="mt-3 text-sm text-[#A5ACB8]">
          Send an inquiry directly to our operations team. Submissions are recorded in our
          administrator review queue.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-5 rounded-xl border border-[#272A30] bg-[#16181D] p-6 sm:p-8"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-xs font-medium text-[#C8CDD4]">
              Full Name
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ananya Sharma"
                className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white focus:border-[#C8CDD4] focus:outline-none"
              />
            </label>
            <label className="block text-xs font-medium text-[#C8CDD4]">
              Email Address
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ananya@example.com"
                className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white focus:border-[#C8CDD4] focus:outline-none"
              />
            </label>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-xs font-medium text-[#C8CDD4]">
              Organization (Optional)
              <input
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="University / Employer"
                className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white focus:border-[#C8CDD4] focus:outline-none"
              />
            </label>
            <label className="block text-xs font-medium text-[#C8CDD4]">
              Inquiry Topic
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white focus:border-[#C8CDD4] focus:outline-none"
              >
                <option>Campus & Enterprise Deployment</option>
                <option>Wearable Hardware Integration</option>
                <option>Account & Technical Support</option>
                <option>Security & Privacy Inquiry</option>
              </select>
            </label>
          </div>

          <label className="block text-xs font-medium text-[#C8CDD4]">
            Message
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us how we can help..."
              className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white focus:border-[#C8CDD4] focus:outline-none"
            />
          </label>

          {done && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Your inquiry has been logged for review.</span>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-[#DC2626]/40 bg-[#DC2626]/10 p-3 text-xs text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[44px] rounded-lg bg-[#DC2626] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Inquiry'}
          </button>
        </form>
      </main>
      <PublicFooter />
    </div>
  );
}
