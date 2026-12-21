import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Users,
  Watch,
} from 'lucide-react';
import { Navbar } from '../components/Navbar.tsx';
import { apiUrl } from '../lib/firebase.ts';

const HERO_IMG = '/src/assets/images/sakhi_wearable_hero_1797676107761.jpg';
const DEVICE_IMG = '/src/assets/images/sakhi_device_closeup_1797676106196.jpg';
const COMMUTE_IMG = '/src/assets/images/sakhi_commute_safety_1797676106362.jpg';
const RESPONSE_IMG = '/src/assets/images/sakhi_response_center_1797676109730.jpg';

function Footer() {
  return (
    <footer className="border-t border-[#24272E] bg-[#0D0E10]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="font-display text-lg font-extrabold text-white">SAKHI 2.0</p>
            <p className="mt-2 max-w-md text-sm text-[#9AA1AD]">
              Your Safety, Your Strength. Personal emergency response combining wearable hardware readiness, live location tracking, and trusted contact dispatch.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-white">Platform</p>
            <ul className="mt-3 space-y-2 text-sm text-[#9AA1AD]">
              <li><Link to="/how-it-works" className="hover:text-white">How It Works</Link></li>
              <li><Link to="/features" className="hover:text-white">Features</Link></li>
              <li><Link to="/device" className="hover:text-white">Wearable Hardware</Link></li>
              <li><Link to="/resources" className="hover:text-white">Safety Resources</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold text-white">Account</p>
            <ul className="mt-3 space-y-2 text-sm text-[#9AA1AD]">
              <li><Link to="/login" className="hover:text-white">Sign In</Link></li>
              <li><Link to="/signup" className="hover:text-white">Create Account</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact Support</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-[#202329] pt-6 text-xs text-[#7E8591]">
          SAKHI 2.0 Women&apos;s Safety Ecosystem · Emergency Helplines in India: 112 (National), 1091 (Women Helpline), 181 (Support)
        </div>
      </div>
    </footer>
  );
}

export function HomePage() {
  return (
    <div className="min-h-screen bg-[#121316] text-white">
      <Navbar />

      {/* Hero Split */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-stretch gap-10 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-semibold tracking-wide text-[#C8CDD4]">
              Personal Safety Ecosystem · India
            </p>
            <h1 className="font-display mt-4 max-w-2xl text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.08] font-extrabold tracking-tight text-white [text-wrap:balance]">
              Your Safety, Your Strength.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#A5ACB8]">
              SAKHI 2.0 pairs a tactile emergency wearable and built-in device simulator with instant SOS dispatch, live location tracking, trusted contact notifications, and a coordinated response console.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/signup"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#DC2626] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#B91C1C]"
              >
                <span>Create Safety Account</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/how-it-works"
                className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-[#343842] px-6 text-sm font-semibold text-[#E1E4E8] transition-colors hover:bg-[#1C1F26] hover:text-white"
              >
                Explore How It Works
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] overflow-hidden rounded-xl border border-[#272A30] bg-[#16181D]">
              <img
                src={HERO_IMG}
                alt="SAKHI 2.0 matte charcoal and brushed silver wearable safety band with signal red SOS button"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-width specification strip */}
        <div className="mt-10 grid gap-6 border-t border-b border-[#24272E] py-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-mono text-2xl font-bold tabular-nums text-white">3 sec</p>
            <p className="mt-1 text-xs text-[#9AA1AD]">Press-and-hold SOS trigger guard</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold tabular-nums text-white">112 / 1091</p>
            <p className="mt-1 text-xs text-[#9AA1AD]">Direct national emergency helpline access</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold tabular-nums text-white">Live GPS</p>
            <p className="mt-1 text-xs text-[#9AA1AD]">Real-time incident coordinate updates</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold tabular-nums text-white">API Ready</p>
            <p className="mt-1 text-xs text-[#9AA1AD]">Hardware telemetry ingestion & simulator</p>
          </div>
        </div>
      </section>

      {/* Capabilities Asymmetric Grid */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <h2 className="font-display text-3xl font-bold tracking-tight text-white">
            Built for Fast, Calm Action
          </h2>
          <p className="mt-2 text-sm text-[#A5ACB8]">
            Every screen separates everyday preparedness from urgent dispatch so help is always within reach.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#272A30] bg-[#16181D] lg:col-span-7">
            <div className="p-6 sm:p-8">
              <p className="text-xs font-semibold text-[#C8CDD4]">01. Emergency SOS Dispatch</p>
              <h3 className="font-display mt-2 text-2xl font-bold text-white">
                Instant Alerting With Zero Clutter
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A5ACB8]">
                Trigger a real emergency or practice safely with Test SOS. The platform captures GPS coordinates, records battery telemetry, queues trusted contact notifications, and opens a live incident channel.
              </p>
            </div>
            <div className="h-64 overflow-hidden border-t border-[#24272E]">
              <img
                src={RESPONSE_IMG}
                alt="SAKHI emergency response operations center"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#272A30] bg-[#16181D] lg:col-span-5">
            <div className="p-6 sm:p-8">
              <p className="text-xs font-semibold text-[#C8CDD4]">02. Wearable & Simulator</p>
              <h3 className="font-display mt-2 text-2xl font-bold text-white">
                Physical Band Ready Today
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A5ACB8]">
                Pair a future physical Sakhi band using a per-device API key or test battery drops, pulse spikes, disconnects, and SOS triggers inside the labeled simulator.
              </p>
            </div>
            <div className="h-64 overflow-hidden border-t border-[#24272E]">
              <img
                src={DEVICE_IMG}
                alt="Close-up of Sakhi safety wearable SOS button"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-6 grid items-stretch gap-6 lg:grid-cols-12">
          <div className="overflow-hidden rounded-xl border border-[#272A30] bg-[#16181D] lg:col-span-5">
            <img
              src={COMMUTE_IMG}
              alt="Woman commuting safely at dusk wearing a subtle safety wristband"
              referrerPolicy="no-referrer"
              className="h-full min-h-[260px] w-full object-cover"
            />
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
            {[
              { icon: Users, title: 'Trusted Contact Network', desc: 'Maintain primary and secondary emergency contacts with SMS, email, and push preference flags.' },
              { icon: MapPin, title: 'Live Coordinate Tracking', desc: 'Track live location pings during active SOS sessions with direct map directions links.' },
              { icon: Activity, title: 'Heart Rate Monitoring', desc: 'Log wearable or manual pulse readings and flag elevated thresholds for immediate awareness.' },
              { icon: ShieldCheck, title: 'Protected Account Access', desc: 'Secure sessions backed by Google Sign-In, Email/Password, Email OTP, and Mobile OTP readiness.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-xl border border-[#272A30] bg-[#16181D] p-6">
                  <Icon className="h-5 w-5 text-[#EF4444]" />
                  <h3 className="font-display mt-4 text-base font-bold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-[#9AA1AD]">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export function HowItWorksPage() {
  const steps = [
    { num: '01', title: 'Register & Verify Account', desc: 'Create your safety profile with Google Sign-In or email registration, and verify your email or phone using a 6-digit OTP when mail/SMS gateways are configured.' },
    { num: '02', title: 'Add Trusted Emergency Contacts', desc: 'Designate family members or friends to receive instant SOS coordinates, phone alerts, and test verification notifications.' },
    { num: '03', title: 'Pair Wearable or Launch Simulator', desc: 'Connect a physical Sakhi band with its generated API key or use the built-in device simulator to rehearse emergency flows safely.' },
    { num: '04', title: 'Hold SOS to Dispatch Live Response', desc: 'Hold the tactile red SOS button for 3 seconds to capture location, alert contacts, update responders in real time, and log every event in incident history.' },
  ];

  return (
    <div className="min-h-screen bg-[#121316] text-white">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <h1 className="font-display text-4xl font-extrabold text-white">How SAKHI 2.0 Works</h1>
        <p className="mt-3 max-w-2xl text-base text-[#A5ACB8]">
          A four-stage protection pipeline engineered to move from calm standby to coordinated dispatch in seconds.
        </p>
        <div className="mt-12 space-y-6">
          {steps.map((s) => (
            <div key={s.num} className="flex flex-col gap-4 rounded-xl border border-[#272A30] bg-[#16181D] p-6 sm:flex-row sm:items-start">
              <span className="font-mono text-xl font-bold text-[#EF4444]">{s.num}</span>
              <div>
                <h2 className="font-display text-xl font-bold text-white">{s.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#A5ACB8]">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-10">
          <Link to="/signup" className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#DC2626] px-6 text-sm font-semibold text-white hover:bg-[#B91C1C]">
            <span>Get Started Now</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function FeaturesPage() {
  const groups = [
    { icon: ShieldAlert, title: 'Emergency SOS Activation', desc: 'Hold-to-trigger protection prevents false alarms while dispatching instant alerts with location snapshots and battery state.' },
    { icon: MapPin, title: 'Real-Time Location Console', desc: 'Tracks browser GPS and wearable coordinate updates with historical trails and one-click external map directions.' },
    { icon: Watch, title: 'Hardware Telemetry API', desc: 'REST ingestion endpoint secured by per-device hashed API keys alongside an interactive testing simulator.' },
    { icon: Users, title: 'Emergency Contact Directory', desc: 'Add, update, prioritize, and send test notifications to trusted contacts directly from your workspace.' },
    { icon: Activity, title: 'Health & Pulse Log', desc: 'Monitor heart rate readings, log manual checks, and flag elevated or unusually low measurements.' },
    { icon: ShieldCheck, title: 'Responder Admin Dashboard', desc: 'Role-protected console for managing active incidents, user statuses, paired devices, inquiries, and audit logs.' },
  ];

  return (
    <div className="min-h-screen bg-[#121316] text-white">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl font-extrabold text-white">Safety Capabilities</h1>
        <p className="mt-3 max-w-2xl text-base text-[#A5ACB8]">
          End-to-end software modules built on PostgreSQL, real-time WebSockets, and role-based access control.
        </p>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => {
            const Icon = g.icon;
            return (
              <div key={g.title} className="rounded-xl border border-[#272A30] bg-[#16181D] p-6">
                <Icon className="h-5 w-5 text-[#EF4444]" />
                <h2 className="font-display mt-4 text-lg font-bold text-white">{g.title}</h2>
                <p className="mt-2 text-sm text-[#9AA1AD]">{g.desc}</p>
              </div>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function DevicePage() {
  return (
    <div className="min-h-screen bg-[#121316] text-white">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold text-[#C8CDD4]">Hardware Integration Architecture</p>
            <h1 className="font-display mt-3 text-4xl font-extrabold text-white">
              The Sakhi Safety Band
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#A5ACB8]">
              Designed for discreet everyday wear with a recessed physical SOS trigger. Until your physical wearable is paired, use the labeled Sakhi Band Simulator inside the dashboard to test alerts, low battery events, disconnects, and heart-rate spikes.
            </p>
            <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-[#24272E] pt-6 text-sm">
              <div><dt className="text-xs text-[#9AA1AD]">Trigger Guard</dt><dd className="mt-1 font-mono text-white">3000 ms hold</dd></div>
              <div><dt className="text-xs text-[#9AA1AD]">Ingest Route</dt><dd className="mt-1 font-mono text-xs text-white">/api/hardware/v1/telemetry</dd></div>
              <div><dt className="text-xs text-[#9AA1AD]">Auth Scheme</dt><dd className="mt-1 font-mono text-white">x-device-api-key</dd></div>
              <div><dt className="text-xs text-[#9AA1AD]">Fallback Mode</dt><dd className="mt-1 font-mono text-white">Built-in Simulator</dd></div>
            </dl>
          </div>
          <div className="overflow-hidden rounded-xl border border-[#272A30] bg-[#16181D]">
            <img src={DEVICE_IMG} alt="Sakhi safety band hardware design" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function ResourcesPage() {
  const helplines = [
    { name: 'National Emergency Response', number: '112', desc: 'Single pan-India emergency number for police, ambulance, and fire services.' },
    { name: 'Women Helpline (All India)', number: '1091', desc: '24x7 police assistance line dedicated to women in distress.' },
    { name: 'Women Helpline (Domestic Abuse)', number: '181', desc: 'Confidential support, counseling, and emergency referral network.' },
    { name: 'Cyber Crime Helpline', number: '1930', desc: 'Report online harassment, threats, and digital safety incidents.' },
  ];

  return (
    <div className="min-h-screen bg-[#121316] text-white">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <h1 className="font-display text-4xl font-extrabold text-white">Emergency Helplines & Resources</h1>
        <p className="mt-3 text-base text-[#A5ACB8]">Verified national emergency assistance numbers available around the clock.</p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {helplines.map((h) => (
            <div key={h.number} className="rounded-xl border border-[#272A30] bg-[#16181D] p-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-lg font-bold text-white">{h.name}</h2>
                <a href={`tel:${h.number}`} className="inline-flex items-center gap-1.5 rounded-lg bg-[#DC2626] px-3 py-1.5 font-mono text-sm font-bold text-white hover:bg-[#B91C1C]">
                  <Phone className="h-3.5 w-3.5" />
                  <span>{h.number}</span>
                </a>
              </div>
              <p className="mt-2 text-sm text-[#9AA1AD]">{h.desc}</p>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [topic, setTopic] = useState('Hardware Partnership');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(apiUrl('/api/contact'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, organization, topic, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed.');
      setSent(true);
      setName('');
      setEmail('');
      setOrganization('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#121316] text-white">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold text-white">Contact SAKHI 2.0</h1>
        <p className="mt-2 text-sm text-[#A5ACB8]">Reach our team for campus deployments, wearable hardware inquiries, or technical support.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4 rounded-xl border border-[#272A30] bg-[#16181D] p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-medium text-[#C8CDD4]">
              Full Name
              <input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white" />
            </label>
            <label className="block text-xs font-medium text-[#C8CDD4]">
              Email Address
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white" />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-medium text-[#C8CDD4]">
              Organization (Optional)
              <input value={organization} onChange={(e) => setOrganization(e.target.value)} className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white" />
            </label>
            <label className="block text-xs font-medium text-[#C8CDD4]">
              Topic
              <select value={topic} onChange={(e) => setTopic(e.target.value)} className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white">
                <option>Hardware Partnership</option>
                <option>Campus Safety Rollout</option>
                <option>Account Support</option>
                <option>General Inquiry</option>
              </select>
            </label>
          </div>
          <label className="block text-xs font-medium text-[#C8CDD4]">
            Message
            <textarea required minLength={10} rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white" />
          </label>
          {sent && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              <span>Your inquiry has been saved. Our team will respond shortly.</span>
            </div>
          )}
          {error && <div className="rounded-lg border border-[#DC2626]/40 bg-[#DC2626]/10 p-3 text-xs text-red-300">{error}</div>}
          <button type="submit" disabled={busy} className="min-h-[44px] w-full rounded-lg bg-[#DC2626] px-5 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-50">
            {busy ? 'Sending...' : 'Submit Inquiry'}
          </button>
        </form>
      </main>
      <Footer />
    </div>
  );
}
