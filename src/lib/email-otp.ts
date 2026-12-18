import crypto from 'node:crypto';
import nodemailer from 'nodemailer';

export type EmailOtpPurpose = 'verify' | 'login';

interface ChallengePayload {
  nonce: string;
  purpose: EmailOtpPurpose;
  email: string;
  exp: number;
  otpHash: string;
}

interface ChallengeRuntimeState {
  exp: number;
  attempts: number;
  used: boolean;
}

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_VERIFY_ATTEMPTS = 5;

// In-memory HMAC signing secret fallback if OTP_SIGNING_SECRET / SESSION_SECRET is unset
const EPHEMERAL_SIGNING_KEY = crypto.randomBytes(32);

function getSigningSecret(): Buffer | string {
  const configured = process.env['OTP_SIGNING_SECRET'] || process.env['SESSION_SECRET'];
  return configured && configured.length >= 16 ? configured : EPHEMERAL_SIGNING_KEY;
}

// Track active challenge nonces and resend cooldowns in memory (never store OTPs in DB)
const challengeStates = new Map<string, ChallengeRuntimeState>();
const sendCooldowns = new Map<string, number>();

function pruneExpiredState() {
  const now = Date.now();
  for (const [nonce, state] of challengeStates.entries()) {
    if (state.exp <= now || state.used) {
      if (state.exp <= now) {
        challengeStates.delete(nonce);
      }
    }
  }
  for (const [key, until] of sendCooldowns.entries()) {
    if (until <= now) {
      sendCooldowns.delete(key);
    }
  }
}

export function isEmailOtpProviderConfigured(): boolean {
  const hasResend = Boolean(process.env['RESEND_API_KEY']?.trim());
  const hasSmtp = Boolean(
    process.env['SMTP_HOST']?.trim() &&
      process.env['SMTP_USER']?.trim() &&
      process.env['SMTP_PASS']?.trim(),
  );
  return hasResend || hasSmtp;
}

export function checkEmailOtpCooldown(email: string, purpose: EmailOtpPurpose): number {
  pruneExpiredState();
  const key = `${purpose}:${email.toLowerCase()}`;
  const until = sendCooldowns.get(key) ?? 0;
  const remainingMs = until - Date.now();
  return remainingMs > 0 ? Math.ceil(remainingMs / 1000) : 0;
}

function computeOtpDigest(nonce: string, purpose: EmailOtpPurpose, email: string, otp: string): string {
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(`${nonce}:${purpose}:${email}:${otp}`)
    .digest('hex');
}

function signPayload(encodedPayload: string): string {
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(encodedPayload)
    .digest('base64url');
}

export function createEmailOtpChallenge(email: string, purpose: EmailOtpPurpose): {
  otp: string;
  challengeToken: string;
  expiresInSeconds: number;
} {
  pruneExpiredState();
  const normalizedEmail = email.trim().toLowerCase();
  const otp = String(crypto.randomInt(100000, 1000000));
  const nonce = crypto.randomBytes(16).toString('hex');
  const exp = Date.now() + OTP_TTL_MS;

  const payload: ChallengePayload = {
    nonce,
    purpose,
    email: normalizedEmail,
    exp,
    otpHash: computeOtpDigest(nonce, purpose, normalizedEmail, otp),
  };

  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(encoded);
  const challengeToken = `${encoded}.${sig}`;

  challengeStates.set(nonce, { exp, attempts: 0, used: false });
  sendCooldowns.set(`${purpose}:${normalizedEmail}`, Date.now() + RESEND_COOLDOWN_MS);

  return {
    otp,
    challengeToken,
    expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
  };
}

export function createOpaqueDummyChallenge(email: string, purpose: EmailOtpPurpose): string {
  const normalizedEmail = email.trim().toLowerCase();
  const nonce = crypto.randomBytes(16).toString('hex');
  const exp = Date.now() + OTP_TTL_MS;
  const payload: ChallengePayload = {
    nonce,
    purpose,
    email: normalizedEmail,
    exp,
    otpHash: crypto.randomBytes(32).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  return `${encoded}.${signPayload(encoded)}`;
}

export function verifyEmailOtpChallenge(params: {
  challengeToken: string;
  email: string;
  otp: string;
  purpose: EmailOtpPurpose;
}): { valid: true } | { valid: false; reason: string } {
  pruneExpiredState();
  const normalizedEmail = params.email.trim().toLowerCase();
  const trimmedOtp = params.otp.trim();

  if (!/^\d{6}$/.test(trimmedOtp)) {
    return { valid: false, reason: 'Please enter a valid 6-digit verification code.' };
  }

  const parts = params.challengeToken.split('.');
  if (parts.length !== 2) {
    return { valid: false, reason: 'Invalid verification session. Request a new code.' };
  }

  const [encoded, providedSig] = parts;
  const expectedSig = signPayload(encoded);
  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');

  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return { valid: false, reason: 'Invalid verification session. Request a new code.' };
  }

  let payload: ChallengePayload;
  try {
    payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as ChallengePayload;
  } catch {
    return { valid: false, reason: 'Invalid verification session. Request a new code.' };
  }

  if (
    payload.purpose !== params.purpose ||
    payload.email !== normalizedEmail ||
    typeof payload.exp !== 'number' ||
    payload.exp <= Date.now()
  ) {
    return { valid: false, reason: 'Verification code expired. Please request a new code.' };
  }

  const state = challengeStates.get(payload.nonce);
  if (!state) {
    return { valid: false, reason: 'Verification code expired or unknown. Request a new code.' };
  }
  if (state.used) {
    return { valid: false, reason: 'This verification code has already been used.' };
  }
  if (state.attempts >= MAX_VERIFY_ATTEMPTS) {
    return {
      valid: false,
      reason: 'Too many incorrect attempts. Please request a new verification code.',
    };
  }

  const candidateHash = computeOtpDigest(payload.nonce, params.purpose, normalizedEmail, trimmedOtp);
  const candidateBuf = Buffer.from(candidateHash, 'hex');
  const storedBuf = Buffer.from(payload.otpHash, 'hex');

  if (
    candidateBuf.length !== storedBuf.length ||
    !crypto.timingSafeEqual(candidateBuf, storedBuf)
  ) {
    state.attempts += 1;
    const remaining = Math.max(0, MAX_VERIFY_ATTEMPTS - state.attempts);
    return {
      valid: false,
      reason:
        remaining > 0
          ? `Incorrect verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
          : 'Too many incorrect attempts. Please request a new verification code.',
    };
  }

  state.used = true;
  return { valid: true };
}

export async function sendVerificationEmailOtp(params: {
  toEmail: string;
  recipientName: string;
  otp: string;
  purpose: EmailOtpPurpose;
}): Promise<{ provider: 'resend' | 'smtp' }> {
  const safeName = params.recipientName.replace(/[<>&"]/g, '').trim() || 'Member';
  const subject =
    params.purpose === 'login'
      ? `Your SAKHI 2.0 Sign-In Code: ${params.otp}`
      : `Verify Your SAKHI 2.0 Email: ${params.otp}`;

  const headline =
    params.purpose === 'login'
      ? 'Sign-In Verification Code'
      : 'Email Address Verification';
  const subtitle =
    params.purpose === 'login'
      ? 'Use the 6-digit code below to sign in to your SAKHI 2.0 safety account.'
      : 'Use the 6-digit code below to verify your email address for SAKHI 2.0.';

  const textBody = [
    `Hello ${safeName},`,
    '',
    subtitle,
    '',
    `Verification Code: ${params.otp}`,
    'This code expires in 10 minutes and can only be used once.',
    '',
    'If you did not request this code, you can safely ignore this message.',
    '',
    'SAKHI 2.0 — Your Safety, Your Strength',
  ].join('\n');

  const htmlBody = `
    <div style="background:#121316;color:#ffffff;font-family:Arial,Helvetica,sans-serif;padding:32px 20px;">
      <div style="max-width:480px;margin:0 auto;background:#16181D;border:1px solid #272A30;border-radius:12px;padding:28px;">
        <div style="font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#EF4444;">
          SAKHI 2.0
        </div>
        <h1 style="margin:10px 0 8px;font-size:20px;color:#FFFFFF;">${headline}</h1>
        <p style="margin:0 0 20px;font-size:14px;line-height:1.5;color:#C8CDD4;">
          Hello ${safeName},<br/><br/>${subtitle}
        </p>
        <div style="background:#121316;border:1px solid #323640;border-radius:8px;padding:16px;text-align:center;margin-bottom:20px;">
          <div style="font-size:28px;font-weight:700;letter-spacing:0.25em;font-family:monospace;color:#FFFFFF;">
            ${params.otp}
          </div>
        </div>
        <p style="margin:0;font-size:12px;line-height:1.5;color:#9AA1AD;">
          This code expires in 10 minutes and can only be used once. If you did not request it, ignore this email.
        </p>
      </div>
    </div>
  `;

  const resendKey = process.env['RESEND_API_KEY']?.trim();
  if (resendKey) {
    const fromAddress = process.env['RESEND_FROM']?.trim() || 'SAKHI 2.0 <onboarding@resend.dev>';
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [params.toEmail],
        subject,
        text: textBody,
        html: htmlBody,
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Email delivery via Resend failed (${res.status}): ${errText || 'Unknown error'}`);
    }
    return { provider: 'resend' };
  }

  const smtpHost = process.env['SMTP_HOST']?.trim();
  const smtpUser = process.env['SMTP_USER']?.trim();
  const smtpPass = process.env['SMTP_PASS']?.trim();
  const smtpPort = Number(process.env['SMTP_PORT'] || '587');
  const smtpFrom = process.env['SMTP_FROM']?.trim() || `SAKHI 2.0 <${smtpUser}>`;

  if (!smtpHost || !smtpUser || !smtpPass) {
    throw new Error('EMAIL_PROVIDER_UNCONFIGURED');
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: Number.isFinite(smtpPort) ? smtpPort : 587,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  await transporter.sendMail({
    from: smtpFrom,
    to: params.toEmail,
    subject,
    text: textBody,
    html: htmlBody,
  });

  return { provider: 'smtp' };
}
