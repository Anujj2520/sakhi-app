import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import type { ConfirmationResult, RecaptchaVerifier } from 'firebase/auth';
import { ArrowRight, CheckCircle2, Lock, Mail, Phone, ShieldCheck } from 'lucide-react';
import { Navbar } from '../components/Navbar.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { createPhoneRecaptcha, logOutFirebase, sendPhoneOtp } from '../lib/firebase.ts';

function normalizePhoneE164(raw: string): string {
  const cleaned = raw.replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+')) return cleaned;
  if (cleaned.length === 10) return `+91${cleaned}`;
  return `+${cleaned}`;
}

export function SignupPage() {
  const navigate = useNavigate();
  const { refreshSession, loginWithGoogle } = useAuth();

  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactNumber, setEmergencyContactNumber] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!termsAccepted) {
      setError('You must accept the terms and safety privacy policy.');
      return;
    }

    setSubmitting(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'include',
        body: JSON.stringify({
          fullName,
          mobileNumber: normalizePhoneE164(mobileNumber),
          email: normalizedEmail,
          password,
          dateOfBirth,
          emergencyContactName: emergencyContactName || 'Primary Contact',
          emergencyContactNumber: normalizePhoneE164(emergencyContactNumber),
          termsAccepted: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed.');
      }

      await refreshSession();
      navigate('/verify-otp', {
        state: {
          email: normalizedEmail,
          phone: normalizePhoneE164(mobileNumber),
          justRegistered: true,
          method: 'email' as const,
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignup() {
    setError(null);
    setSubmitting(true);
    try {
      await loginWithGoogle();
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#121316] text-white">
      <Navbar />
      <main className="mx-auto max-w-xl px-4 py-12 sm:px-6">
        <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold text-white">Create Your Sakhi Account</h1>
          <p className="mt-1.5 text-sm text-[#9AA1AD]">
            Set up your personal safety profile, primary emergency contact, and wearable workspace.
          </p>

          <button
            type="button"
            onClick={() => void handleGoogleSignup()}
            disabled={submitting}
            className="mt-6 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#363A44] bg-[#1D2026] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#262A32]"
          >
            <span>Continue with Google</span>
          </button>

          <div className="my-6 flex items-center gap-3 text-xs text-[#7E8591]">
            <div className="h-px flex-1 bg-[#272A30]" />
            <span>Or register with email and mobile</span>
            <div className="h-px flex-1 bg-[#272A30]" />
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-[#C8CDD4]">
                Full Name
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Priya Nair"
                  className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white focus:border-[#C8CDD4] focus:outline-none"
                />
              </label>
              <label className="block text-xs font-medium text-[#C8CDD4]">
                Date of Birth
                <input
                  required
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white focus:border-[#C8CDD4] focus:outline-none"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-[#C8CDD4]">
                Mobile Number
                <input
                  required
                  type="tel"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="+91 9876543210"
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
                  placeholder="priya@example.com"
                  className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white focus:border-[#C8CDD4] focus:outline-none"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-[#C8CDD4]">
                Password
                <input
                  required
                  type="password"
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white focus:border-[#C8CDD4] focus:outline-none"
                />
              </label>
              <label className="block text-xs font-medium text-[#C8CDD4]">
                Confirm Password
                <input
                  required
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white focus:border-[#C8CDD4] focus:outline-none"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-[#C8CDD4]">
                Emergency Contact Name
                <input
                  required
                  value={emergencyContactName}
                  onChange={(e) => setEmergencyContactName(e.target.value)}
                  placeholder="Mother / Trusted Friend"
                  className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white focus:border-[#C8CDD4] focus:outline-none"
                />
              </label>
              <label className="block text-xs font-medium text-[#C8CDD4]">
                Emergency Contact Number
                <input
                  required
                  type="tel"
                  value={emergencyContactNumber}
                  onChange={(e) => setEmergencyContactNumber(e.target.value)}
                  placeholder="+91 9811122233"
                  className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white focus:border-[#C8CDD4] focus:outline-none"
                />
              </label>
            </div>

            <label className="flex items-start gap-3 pt-1 text-xs text-[#A5ACB8]">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#DC2626]"
              />
              <span>
                I accept the SAKHI 2.0 Terms of Service and consent to private location capture
                during active SOS incidents.
              </span>
            </label>

            {error && (
              <div className="rounded-lg border border-[#DC2626]/40 bg-[#DC2626]/10 p-3 text-xs text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-5 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-50"
            >
              <span>{submitting ? 'Creating Account...' : 'Create Account & Continue'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#9AA1AD]">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-white underline underline-offset-4">
              Sign in here
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

export function OtpVerificationPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, refreshSession } = useAuth();
  const state =
    (location.state as {
      email?: string;
      phone?: string;
      justRegistered?: boolean;
      method?: 'email' | 'phone';
    } | null) || null;

  const [method, setMethod] = useState<'email' | 'phone'>(state?.method || 'email');

  // Email OTP state
  const [email, setEmail] = useState(state?.email || user?.email || '');
  const [emailOtpCode, setEmailOtpCode] = useState('');
  const [emailChallengeToken, setEmailChallengeToken] = useState<string | null>(null);
  const [emailCountdown, setEmailCountdown] = useState(0);

  // Mobile OTP state
  const [phone, setPhone] = useState(state?.phone || user?.mobileNumber || '');
  const [otpCode, setOtpCode] = useState('');
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [phoneCountdown, setPhoneCountdown] = useState(0);
  const verifierRef = useRef<RecaptchaVerifier | null>(null);

  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (user?.email && !email) {
      setEmail(user.email);
    }
    if (user?.mobileNumber && !phone) {
      setPhone(user.mobileNumber);
    }
  }, [user?.email, user?.mobileNumber, email, phone]);

  useEffect(() => {
    if (emailCountdown <= 0) return;
    const t = window.setTimeout(() => setEmailCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [emailCountdown]);

  useEffect(() => {
    if (phoneCountdown <= 0) return;
    const t = window.setTimeout(() => setPhoneCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [phoneCountdown]);

  async function handleSendEmailOtp(e?: React.FormEvent) {
    e?.preventDefault();
    setError(null);
    setSuccess(null);
    const targetEmail = email.trim().toLowerCase();
    if (!targetEmail) {
      setError('Enter your registered email address.');
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/auth/email-otp/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'include',
        body: JSON.stringify({
          email: targetEmail,
          purpose: 'verify',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (typeof data.cooldownSeconds === 'number') {
          setEmailCountdown(data.cooldownSeconds);
        }
        throw new Error(data.error || 'Unable to send verification email.');
      }

      setEmailChallengeToken(data.challengeToken);
      setEmailCountdown(data.cooldownSeconds || 60);
      setSuccess(data.message || `A 6-digit verification code has been sent to ${targetEmail}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send email OTP.');
    } finally {
      setSending(false);
    }
  }

  async function handleVerifyEmailOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!emailChallengeToken) return;
    setVerifying(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/email-otp/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'include',
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp: emailOtpCode.trim(),
          challengeToken: emailChallengeToken,
          purpose: 'verify',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Invalid or expired email OTP.');
      }

      await refreshSession();
      setSuccess('Email address verified successfully.');
      navigate(data.user?.isAdmin ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid or expired OTP code.');
    } finally {
      setVerifying(false);
    }
  }

  async function handleSendPhoneOtp(e?: React.FormEvent) {
    e?.preventDefault();
    setError(null);
    setSuccess(null);
    if (!phone.trim()) {
      setError('Enter your mobile number in international format (e.g. +919876543210).');
      return;
    }

    setSending(true);
    try {
      if (!verifierRef.current) {
        verifierRef.current = createPhoneRecaptcha('sakhi-recaptcha-container');
      }
      const formatted = normalizePhoneE164(phone);
      const res = await sendPhoneOtp(formatted, verifierRef.current);
      setConfirmation(res);
      setPhoneCountdown(60);
      setSuccess(`Verification code dispatched via Firebase Authentication to ${formatted}.`);
    } catch (err) {
      try {
        verifierRef.current?.clear();
      } catch {
        // ignore clear error
      }
      verifierRef.current = null;
      const msg = err instanceof Error ? err.message : 'Unable to send OTP.';
      setError(
        msg.includes('operation-not-allowed') || msg.includes('auth/configuration-not-found')
          ? 'Firebase Phone Authentication is not enabled in the Firebase Console for this project yet. Use Email OTP verification above, or enable Phone Sign-In in Firebase Authentication to send SMS OTPs.'
          : msg,
      );
    } finally {
      setSending(false);
    }
  }

  async function handleVerifyPhoneOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!confirmation) return;
    setVerifying(true);
    setError(null);
    try {
      const cred = await confirmation.confirm(otpCode.trim());
      const phoneIdToken = await cred.user.getIdToken();
      // Sign out the temporary Firebase phone credential when an email/cookie session already exists
      // so future API calls do not shadow the primary user session.
      if (user) {
        await logOutFirebase().catch(() => undefined);
      }

      const res = await fetch('/api/auth/phone-verify-sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'include',
        body: JSON.stringify({ phoneIdToken }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to save verified phone status.');
      await refreshSession();
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid or expired OTP code.');
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#121316] text-white">
      <Navbar />
      <main className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#C8CDD4]">
            <ShieldCheck className="h-4 w-4 text-[#EF4444]" />
            <span>Account OTP Verification</span>
          </div>
          <h1 className="font-display mt-2 text-2xl font-bold text-white">Verify Your Account</h1>
          <p className="mt-1.5 text-sm text-[#9AA1AD]">
            {state?.justRegistered
              ? 'Your account has been created. Verify your email address or mobile number with a one-time 6-digit code.'
              : 'Verify your email address or mobile number using a one-time 6-digit verification code.'}
          </p>

          <div className="mt-5 flex rounded-lg border border-[#272A30] bg-[#121316] p-1">
            <button
              type="button"
              onClick={() => {
                setMethod('email');
                setError(null);
                setSuccess(null);
              }}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition-colors ${
                method === 'email' ? 'bg-[#262A32] text-white' : 'text-[#9AA1AD] hover:text-white'
              }`}
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Email OTP</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMethod('phone');
                setError(null);
                setSuccess(null);
              }}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition-colors ${
                method === 'phone' ? 'bg-[#262A32] text-white' : 'text-[#9AA1AD] hover:text-white'
              }`}
            >
              <Phone className="h-3.5 w-3.5" />
              <span>Mobile OTP</span>
            </button>
          </div>

          <div id="sakhi-recaptcha-container" />

          {method === 'email' ? (
            !emailChallengeToken ? (
              <form onSubmit={handleSendEmailOtp} className="mt-6 space-y-4">
                <label className="block text-xs font-medium text-[#C8CDD4]">
                  Email Address
                  <input
                    required
                    type="email"
                    value={email}
                    readOnly={Boolean(user?.email)}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="priya@example.com"
                    className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white focus:border-[#C8CDD4] focus:outline-none read-only:opacity-80"
                  />
                </label>
                <button
                  type="submit"
                  disabled={sending}
                  className="min-h-[44px] w-full rounded-lg bg-[#DC2626] px-4 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-50"
                >
                  {sending ? 'Sending Email Code...' : 'Send Email Verification Code'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyEmailOtp} className="mt-6 space-y-4">
                <label className="block text-xs font-medium text-[#C8CDD4]">
                  Enter 6-Digit Email OTP
                  <input
                    required
                    inputMode="numeric"
                    maxLength={6}
                    value={emailOtpCode}
                    onChange={(e) => setEmailOtpCode(e.target.value)}
                    placeholder="000000"
                    className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 font-mono text-lg tracking-widest text-white focus:border-[#C8CDD4] focus:outline-none"
                  />
                </label>
                <button
                  type="submit"
                  disabled={verifying}
                  className="min-h-[44px] w-full rounded-lg bg-[#DC2626] px-4 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-50"
                >
                  {verifying ? 'Verifying...' : 'Confirm Email OTP & Continue'}
                </button>
                <button
                  type="button"
                  disabled={emailCountdown > 0 || sending}
                  onClick={() => void handleSendEmailOtp()}
                  className="min-h-[40px] w-full rounded-lg border border-[#2E323A] text-xs font-medium text-[#C8CDD4] disabled:opacity-50"
                >
                  {emailCountdown > 0
                    ? `Resend Email OTP in ${emailCountdown}s`
                    : 'Resend Verification Code'}
                </button>
              </form>
            )
          ) : !confirmation ? (
            <form onSubmit={handleSendPhoneOtp} className="mt-6 space-y-4">
              <label className="block text-xs font-medium text-[#C8CDD4]">
                Mobile Number (E.164 format)
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+919876543210"
                  className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 font-mono text-sm text-white focus:border-[#C8CDD4] focus:outline-none"
                />
              </label>
              <button
                type="submit"
                disabled={sending}
                className="min-h-[44px] w-full rounded-lg bg-[#DC2626] px-4 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-50"
              >
                {sending ? 'Sending SMS OTP...' : 'Send SMS Verification Code'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyPhoneOtp} className="mt-6 space-y-4">
              <label className="block text-xs font-medium text-[#C8CDD4]">
                Enter 6-Digit SMS OTP
                <input
                  required
                  inputMode="numeric"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="000000"
                  className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 font-mono text-lg tracking-widest text-white focus:border-[#C8CDD4] focus:outline-none"
                />
              </label>
              <button
                type="submit"
                disabled={verifying}
                className="min-h-[44px] w-full rounded-lg bg-[#DC2626] px-4 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-50"
              >
                {verifying ? 'Verifying...' : 'Confirm Mobile OTP & Continue'}
              </button>
              <button
                type="button"
                disabled={phoneCountdown > 0 || sending}
                onClick={() => void handleSendPhoneOtp()}
                className="min-h-[40px] w-full rounded-lg border border-[#2E323A] text-xs font-medium text-[#C8CDD4] disabled:opacity-50"
              >
                {phoneCountdown > 0
                  ? `Resend SMS OTP in ${phoneCountdown}s`
                  : 'Resend Verification Code'}
              </button>
            </form>
          )}

          {success && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-lg border border-[#DC2626]/40 bg-[#DC2626]/10 p-3 text-xs text-red-300">
              {error}
            </div>
          )}

          {user && (
            <div className="mt-6 border-t border-[#24272E] pt-4 text-center">
              <Link
                to="/dashboard"
                className="text-xs font-medium text-[#C8CDD4] underline underline-offset-4 hover:text-white"
              >
                Continue to Dashboard & verify later
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const { refreshSession, loginWithGoogle } = useAuth();
  const [mode, setMode] = useState<'email' | 'email_otp' | 'phone'>('email');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMessage, setForgotMessage] = useState<string | null>(null);

  // Email OTP login state
  const [otpEmail, setOtpEmail] = useState('');
  const [emailOtp, setEmailOtp] = useState('');
  const [emailChallengeToken, setEmailChallengeToken] = useState<string | null>(null);
  const [emailOtpCountdown, setEmailOtpCountdown] = useState(0);
  const [emailOtpNotice, setEmailOtpNotice] = useState<string | null>(null);

  // Phone OTP login state
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const verifierRef = useRef<RecaptchaVerifier | null>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (emailOtpCountdown <= 0) return;
    const t = window.setTimeout(() => setEmailOtpCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [emailOtpCountdown]);

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Sign in failed.');
      await refreshSession();
      navigate(data.user?.isAdmin ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogleLogin() {
    setBusy(true);
    setError(null);
    try {
      const loggedUser = await loginWithGoogle();
      navigate(loggedUser.isAdmin ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleEmailOtpSend(e?: React.FormEvent) {
    e?.preventDefault();
    setBusy(true);
    setError(null);
    setEmailOtpNotice(null);
    try {
      const res = await fetch('/api/auth/email-otp/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'include',
        body: JSON.stringify({
          email: otpEmail.trim().toLowerCase(),
          purpose: 'login',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (typeof data.cooldownSeconds === 'number') {
          setEmailOtpCountdown(data.cooldownSeconds);
        }
        throw new Error(data.error || 'Unable to send login OTP.');
      }
      setEmailChallengeToken(data.challengeToken);
      setEmailOtpCountdown(data.cooldownSeconds || 60);
      setEmailOtpNotice(
        data.message || `A 6-digit verification code has been sent to ${otpEmail.trim()}.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send email OTP.');
    } finally {
      setBusy(false);
    }
  }

  async function handleEmailOtpVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!emailChallengeToken) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/email-otp/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'include',
        body: JSON.stringify({
          email: otpEmail.trim().toLowerCase(),
          otp: emailOtp.trim(),
          challengeToken: emailChallengeToken,
          purpose: 'login',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid or expired OTP code.');
      await refreshSession();
      navigate(data.user?.isAdmin ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify email OTP.');
    } finally {
      setBusy(false);
    }
  }

  async function handlePhoneOtpSend(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (!verifierRef.current) {
        verifierRef.current = createPhoneRecaptcha('sakhi-login-recaptcha');
      }
      const res = await sendPhoneOtp(normalizePhoneE164(phone), verifierRef.current);
      setConfirmation(res);
    } catch (err) {
      try {
        verifierRef.current?.clear();
      } catch {
        // ignore clear error
      }
      verifierRef.current = null;
      const msg = err instanceof Error ? err.message : 'Unable to send OTP.';
      setError(
        msg.includes('operation-not-allowed') || msg.includes('auth/configuration-not-found')
          ? 'Firebase Phone Sign-In is not enabled in the Firebase Console yet. Use Google Sign-In, Email OTP, or Email & Password, or enable Phone Authentication in Firebase.'
          : msg,
      );
    } finally {
      setBusy(false);
    }
  }

  async function handlePhoneOtpVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!confirmation) return;
    setBusy(true);
    setError(null);
    try {
      await confirmation.confirm(otp.trim());
      await refreshSession();
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP code.');
    } finally {
      setBusy(false);
    }
  }

  async function handleForgotSubmit(e: React.FormEvent) {
    e.preventDefault();
    setForgotMessage(null);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await res.json();
      setForgotMessage(data.message || 'Request submitted.');
    } catch {
      setForgotMessage('Unable to process reset right now.');
    }
  }

  return (
    <div className="min-h-screen bg-[#121316] text-white">
      <Navbar />
      <main className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <div className="rounded-xl border border-[#272A30] bg-[#16181D] p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold text-white">Sign In to SAKHI 2.0</h1>
          <p className="mt-1.5 text-sm text-[#9AA1AD]">
            Access your safety console, emergency contacts, and live wearable status.
          </p>

          <button
            type="button"
            onClick={() => void handleGoogleLogin()}
            disabled={busy}
            className="mt-6 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#363A44] bg-[#1D2026] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#262A32]"
          >
            <span>Sign In with Google</span>
          </button>

          <div className="my-5 grid grid-cols-3 rounded-lg border border-[#272A30] bg-[#121316] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('email');
                setError(null);
                setEmailOtpNotice(null);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition-colors ${
                mode === 'email' ? 'bg-[#262A32] text-white' : 'text-[#9AA1AD] hover:text-white'
              }`}
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Password</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('email_otp');
                setError(null);
                setEmailOtpNotice(null);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition-colors ${
                mode === 'email_otp'
                  ? 'bg-[#262A32] text-white'
                  : 'text-[#9AA1AD] hover:text-white'
              }`}
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Email OTP</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('phone');
                setError(null);
                setEmailOtpNotice(null);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition-colors ${
                mode === 'phone' ? 'bg-[#262A32] text-white' : 'text-[#9AA1AD] hover:text-white'
              }`}
            >
              <Phone className="h-3.5 w-3.5" />
              <span>Phone OTP</span>
            </button>
          </div>

          <div id="sakhi-login-recaptcha" />

          {mode === 'email' ? (
            <form onSubmit={handleEmailLogin} className="space-y-4">
              <label className="block text-xs font-medium text-[#C8CDD4]">
                Email Address
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white focus:border-[#C8CDD4] focus:outline-none"
                />
              </label>
              <label className="block text-xs font-medium text-[#C8CDD4]">
                Password
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white focus:border-[#C8CDD4] focus:outline-none"
                />
              </label>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setForgotOpen((v) => !v)}
                  className="text-xs font-medium text-[#C8CDD4] hover:text-white"
                >
                  Forgot password?
                </button>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-4 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-50"
              >
                <Lock className="h-4 w-4" />
                <span>{busy ? 'Signing In...' : 'Sign In'}</span>
              </button>
            </form>
          ) : mode === 'email_otp' ? (
            !emailChallengeToken ? (
              <form onSubmit={handleEmailOtpSend} className="space-y-4">
                <label className="block text-xs font-medium text-[#C8CDD4]">
                  Registered Email Address
                  <input
                    required
                    type="email"
                    value={otpEmail}
                    onChange={(e) => setOtpEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 text-sm text-white focus:border-[#C8CDD4] focus:outline-none"
                  />
                </label>
                <button
                  type="submit"
                  disabled={busy}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-4 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-50"
                >
                  <Mail className="h-4 w-4" />
                  <span>{busy ? 'Sending Code...' : 'Send Email Login OTP'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleEmailOtpVerify} className="space-y-4">
                {emailOtpNotice && (
                  <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{emailOtpNotice}</span>
                  </div>
                )}
                <label className="block text-xs font-medium text-[#C8CDD4]">
                  6-Digit Email Code
                  <input
                    required
                    inputMode="numeric"
                    maxLength={6}
                    value={emailOtp}
                    onChange={(e) => setEmailOtp(e.target.value)}
                    placeholder="000000"
                    className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 font-mono text-lg tracking-widest text-white focus:border-[#C8CDD4] focus:outline-none"
                  />
                </label>
                <button
                  type="submit"
                  disabled={busy}
                  className="min-h-[44px] w-full rounded-lg bg-[#DC2626] px-4 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-50"
                >
                  {busy ? 'Verifying...' : 'Verify & Sign In'}
                </button>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEmailChallengeToken(null);
                      setEmailOtp('');
                      setEmailOtpNotice(null);
                      setError(null);
                    }}
                    className="text-xs font-medium text-[#9AA1AD] hover:text-white"
                  >
                    Change email
                  </button>
                  <button
                    type="button"
                    disabled={emailOtpCountdown > 0 || busy}
                    onClick={() => void handleEmailOtpSend()}
                    className="text-xs font-medium text-[#C8CDD4] hover:text-white disabled:opacity-50"
                  >
                    {emailOtpCountdown > 0 ? `Resend in ${emailOtpCountdown}s` : 'Resend Code'}
                  </button>
                </div>
              </form>
            )
          ) : !confirmation ? (
            <form onSubmit={handlePhoneOtpSend} className="space-y-4">
              <label className="block text-xs font-medium text-[#C8CDD4]">
                Mobile Number
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 font-mono text-sm text-white focus:border-[#C8CDD4] focus:outline-none"
                />
              </label>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[44px] w-full rounded-lg bg-[#DC2626] px-4 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-50"
              >
                {busy ? 'Sending Code...' : 'Send Login OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handlePhoneOtpVerify} className="space-y-4">
              <label className="block text-xs font-medium text-[#C8CDD4]">
                6-Digit Verification Code
                <input
                  required
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="000000"
                  className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3.5 py-2.5 font-mono text-lg tracking-widest text-white focus:border-[#C8CDD4] focus:outline-none"
                />
              </label>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[44px] w-full rounded-lg bg-[#DC2626] px-4 text-sm font-semibold text-white hover:bg-[#B91C1C]"
              >
                {busy ? 'Verifying...' : 'Verify & Sign In'}
              </button>
            </form>
          )}

          {forgotOpen && mode === 'email' && (
            <form
              onSubmit={handleForgotSubmit}
              className="mt-5 rounded-lg border border-[#2E323A] bg-[#121316] p-4 space-y-3"
            >
              <p className="text-xs font-semibold text-white">Reset Password</p>
              <input
                required
                type="email"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="Account email address"
                className="w-full rounded-lg border border-[#2E323A] bg-[#16181D] px-3 py-2 text-xs text-white"
              />
              <button
                type="submit"
                className="min-h-[38px] rounded-lg border border-[#343842] px-3 text-xs font-semibold text-white hover:bg-[#22252C]"
              >
                Request Password Reset
              </button>
              {forgotMessage && <p className="text-xs text-[#C8CDD4]">{forgotMessage}</p>}
            </form>
          )}

          {error && (
            <div className="mt-4 rounded-lg border border-[#DC2626]/40 bg-[#DC2626]/10 p-3 text-xs text-red-300">
              {error}
            </div>
          )}

          <p className="mt-6 text-center text-xs text-[#9AA1AD]">
            New to Sakhi 2.0?{' '}
            <Link to="/signup" className="font-semibold text-white underline underline-offset-4">
              Create an account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
