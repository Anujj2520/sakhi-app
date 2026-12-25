import crypto from 'node:crypto';
import http from 'node:http';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { Server as SocketIOServer } from 'socket.io';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { checkDatabaseHealth, db } from './src/db/index.ts';
import {
  adminUsers,
  alerts,
  contactInquiries,
  devicePairings,
  deviceTelemetry,
  devices,
  emergencyContacts,
  emergencyIncidents,
  emergencyNotifications,
  healthReadings,
  locationHistory,
  userProfiles,
  userSessions,
  users,
} from './src/db/schema.ts';
import {
  ensureUserWorkspaceInitialized,
  getAdminOverviewData,
  getUserDashboardData,
  triggerSosIncident,
  writeAuditLog,
} from './src/db/queries.ts';
import {
  type AuthRequest,
  SESSION_COOKIE_NAME,
  hashSessionToken,
  parseCookie,
  requireAdmin,
  requireAuth,
  resolveAuthFromCredentials,
} from './src/middleware/auth.ts';
import { adminAuth } from './src/lib/firebase-admin.ts';
import {
  checkEmailOtpCooldown,
  createEmailOtpChallenge,
  createOpaqueDummyChallenge,
  isEmailOtpProviderConfigured,
  sendVerificationEmailOtp,
  verifyEmailOtpChallenge,
} from './src/lib/email-otp.ts';
import {
  dispatchQueuedNotifications,
  getNotificationGatewayStatus,
} from './src/lib/emergency-notifier.ts';

dotenv.config();

const PORT = 3000;
const isProd = process.env['NODE_ENV'] === 'production';

const app = express();
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  }),
);
app.use(express.json({ limit: '1mb' }));

// Allow requests from Capacitor Android APK WebView, local/LAN dev servers & configured APP_URL
const allowedOrigins = new Set(
  [
    'https://localhost',
    'http://localhost',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'capacitor://localhost',
    process.env['APP_URL']?.replace(/\/+$/, ''),
  ].filter((v): v is string => Boolean(v)),
);
const privateLanOriginPattern = /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+)(:\d+)?$/i;

app.use('/api', (req, res, next) => {
  const origin = req.headers.origin;
  if (typeof origin === 'string' && (allowedOrigins.has(origin) || privateLanOriginPattern.test(origin))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, x-device-api-key');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  }
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, max: 600, standardHeaders: true, legacyHeaders: false }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 80, standardHeaders: true, legacyHeaders: false }));

const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: { origin: true, credentials: true },
});

io.use(async (socket, next) => {
  try {
    const authToken = typeof socket.handshake.auth?.token === 'string' ? socket.handshake.auth.token : null;
    const cookieToken = parseCookie(socket.handshake.headers.cookie, SESSION_COOKIE_NAME);
    const user = await resolveAuthFromCredentials(authToken, cookieToken);
    if (!user) return next(new Error('Unauthorized'));
    socket.data.authUser = user;
    next();
  } catch {
    next(new Error('Unauthorized'));
  }
});

io.on('connection', (socket) => {
  const user = socket.data.authUser;
  if (user) {
    socket.join(`user:${user.id}`);
    if (user.isAdmin) socket.join('admins');
  }
});

function getPgErrorCode(error: unknown): string {
  const errObj = error as { code?: string; cause?: { code?: string } };
  return errObj?.code || errObj?.cause?.code || 'DB_ERROR';
}

function isLocalHostRequest(req: express.Request): boolean {
  const rawHost = ((req.headers['x-forwarded-host'] as string) || req.headers.host || '').split(':')[0].toLowerCase();
  return (
    rawHost === 'localhost' ||
    rawHost === '127.0.0.1' ||
    rawHost === '::1' ||
    /^192\.168\.\d+\.\d+$/.test(rawHost) ||
    /^10\.\d+\.\d+\.\d+$/.test(rawHost) ||
    /^172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+$/.test(rawHost)
  );
}

function isSecureRequest(req: express.Request): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (req.secure || proto === 'https') return true;
  if (isLocalHostRequest(req)) return false;
  return isProd;
}

function setSessionCookie(req: express.Request, res: express.Response, rawToken: string) {
  const attrs = isSecureRequest(req)
    ? 'Path=/; HttpOnly; Secure; SameSite=None; Partitioned'
    : 'Path=/; HttpOnly; SameSite=Lax';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}; ${attrs}; Max-Age=${7 * 24 * 60 * 60}`,
  );
}

function clearSessionCookie(req: express.Request, res: express.Response) {
  const attrs = isSecureRequest(req)
    ? 'Path=/; HttpOnly; Secure; SameSite=None; Partitioned'
    : 'Path=/; HttpOnly; SameSite=Lax';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; ${attrs}; Max-Age=0`,
  );
}

// Health check (includes live PostgreSQL connectivity probe & gateway configuration flags without leaking secrets)
app.get('/api/healthz', async (_req, res) => {
  const dbStatus = await checkDatabaseHealth();
  res.json({
    ok: true,
    service: 'sakhi-api',
    database: dbStatus.connected ? 'connected' : 'unavailable',
    ...(dbStatus.connected ? {} : { databaseErrorCode: dbStatus.errorCode }),
    notificationGateways: getNotificationGatewayStatus(),
  });
});

// Public Contact Inquiry
app.post('/api/contact', async (req, res) => {
  const parsed = z
    .object({
      name: z.string().trim().min(2).max(120),
      email: z.string().trim().email().max(180),
      organization: z.string().trim().max(160).optional().default(''),
      topic: z.string().trim().min(2).max(120),
      message: z.string().trim().min(10).max(2000),
    })
    .safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete all required inquiry fields.' });
    return;
  }
  try {
    const [created] = await db
      .insert(contactInquiries)
      .values({
        name: parsed.data.name,
        email: parsed.data.email,
        organization: parsed.data.organization || null,
        topic: parsed.data.topic,
        message: parsed.data.message,
      })
      .returning();
    res.status(201).json({ inquiry: created });
  } catch (error) {
    console.error('Contact inquiry error:', error);
    res.status(500).json({ error: 'Unable to submit inquiry right now.' });
  }
});

// ---------------- AUTH ROUTES ----------------

app.post('/api/auth/register', async (req, res) => {
  const parsed = z
    .object({
      fullName: z.string().trim().min(2).max(120),
      mobileNumber: z.string().trim().min(8).max(20),
      email: z.string().trim().email().max(180),
      password: z.string().min(8).max(128),
      dateOfBirth: z.string().trim().min(4).max(32),
      emergencyContactNumber: z.string().trim().min(8).max(20),
      emergencyContactName: z.string().trim().min(2).max(120).optional().default('Primary Emergency Contact'),
      termsAccepted: z.literal(true),
    })
    .safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: 'Please check your registration details. Password must be at least 8 characters and terms must be accepted.' });
    return;
  }

  try {
    const normalizedEmail = parsed.data.email.toLowerCase();
    const existing = await db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1);
    if (existing.length > 0) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const initialAdminEmail = (process.env['INITIAL_ADMIN_EMAIL'] || 'anujjaiswal2520@gmail.com').toLowerCase();
    const isInitialAdmin = normalizedEmail === initialAdminEmail;
    const uid = `local_${crypto.randomBytes(12).toString('hex')}`;

    const [createdUser] = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        fullName: parsed.data.fullName,
        mobileNumber: parsed.data.mobileNumber,
        passwordHash,
        dateOfBirth: parsed.data.dateOfBirth,
        role: isInitialAdmin ? 'admin' : 'user',
        isVerified: false,
        phoneVerified: false,
        termsAcceptedAt: new Date(),
      })
      .returning();

    if (isInitialAdmin) {
      await db
        .insert(adminUsers)
        .values({
          userId: createdUser.id,
          adminLevel: 'super_admin',
          canManageUsers: true,
          canManageDevices: true,
          canUpdateIncidents: true,
        })
        .onConflictDoNothing();
    }

    await db.insert(emergencyContacts).values({
      userId: createdUser.id,
      name: parsed.data.emergencyContactName,
      relationship: 'Trusted Contact',
      phoneNumber: parsed.data.emergencyContactNumber,
      isPrimary: true,
      isVerified: false,
      notifyViaSms: true,
      notifyViaEmail: true,
      notifyViaPush: true,
    });

    await ensureUserWorkspaceInitialized(createdUser.id, createdUser.fullName);

    const rawToken = crypto.randomBytes(32).toString('hex');
    await db.insert(userSessions).values({
      userId: createdUser.id,
      sessionTokenHash: hashSessionToken(rawToken),
      authProvider: 'email_password',
      ipAddress: req.ip || null,
      userAgent: req.headers['user-agent'] || null,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    setSessionCookie(req, res, rawToken);
    await writeAuditLog({
      actorUserId: createdUser.id,
      action: 'USER_REGISTERED',
      resourceType: 'user',
      resourceId: String(createdUser.id),
      ipAddress: req.ip || null,
    });

    res.status(201).json({
      sessionToken: rawToken,
      user: {
        id: createdUser.id,
        uid: createdUser.uid,
        email: createdUser.email,
        fullName: createdUser.fullName,
        mobileNumber: createdUser.mobileNumber,
        role: createdUser.role,
        isAdmin: createdUser.role === 'admin',
        phoneVerified: createdUser.phoneVerified,
        isVerified: createdUser.isVerified,
      },
    });
  } catch (error) {
    const code = getPgErrorCode(error);
    console.error('Register error:', code, error);
    res.status(500).json({ error: `Registration failed (${code}). Check PostgreSQL connection.` });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const parsed = z.object({ email: z.string().trim().email(), password: z.string().min(1) }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Valid email and password are required.' });
    return;
  }
  try {
    const [user] = await db.select().from(users).where(eq(users.email, parsed.data.email.toLowerCase())).limit(1);
    if (!user) {
      res.status(401).json({ error: 'No account found with that email. Please create an account first.' });
      return;
    }
    if (!user.passwordHash) {
      res.status(401).json({ error: 'This account was created with Google Sign-In. Please click "Sign In with Google" above.' });
      return;
    }
    if (user.accountStatus !== 'active') {
      res.status(403).json({ error: 'Account is suspended or deactivated.' });
      return;
    }
    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    await ensureUserWorkspaceInitialized(user.id, user.fullName);

    const rawToken = crypto.randomBytes(32).toString('hex');
    await db.insert(userSessions).values({
      userId: user.id,
      sessionTokenHash: hashSessionToken(rawToken),
      authProvider: 'email_password',
      ipAddress: req.ip || null,
      userAgent: req.headers['user-agent'] || null,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    const adminRows = await db.select().from(adminUsers).where(eq(adminUsers.userId, user.id)).limit(1);
    setSessionCookie(req, res, rawToken);
    await writeAuditLog({ actorUserId: user.id, action: 'USER_LOGIN_EMAIL', resourceType: 'user', resourceId: String(user.id), ipAddress: req.ip || null });

    res.json({
      sessionToken: rawToken,
      user: {
        id: user.id,
        uid: user.uid,
        email: user.email,
        fullName: user.fullName,
        mobileNumber: user.mobileNumber,
        role: user.role,
        isAdmin: user.role === 'admin' || adminRows.length > 0,
        phoneVerified: user.phoneVerified,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    const code = getPgErrorCode(error);
    console.error('Login error:', code, error);
    res.status(500).json({ error: `Login failed (${code}). Check PostgreSQL connection.` });
  }
});

app.post('/api/auth/firebase-sync', requireAuth, async (req: AuthRequest, res) => {
  try {
    const authUser = req.authUser!;
    await ensureUserWorkspaceInitialized(authUser.id, authUser.fullName);
    const [freshUser] = await db.select().from(users).where(eq(users.id, authUser.id)).limit(1);

    const rawToken = crypto.randomBytes(32).toString('hex');
    await db.insert(userSessions).values({
      userId: freshUser.id,
      sessionTokenHash: hashSessionToken(rawToken),
      authProvider: 'firebase_google',
      ipAddress: req.ip || null,
      userAgent: req.headers['user-agent'] || null,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    setSessionCookie(req, res, rawToken);

    res.json({
      sessionToken: rawToken,
      user: {
        id: freshUser.id,
        uid: freshUser.uid,
        email: freshUser.email,
        fullName: freshUser.fullName,
        mobileNumber: freshUser.mobileNumber,
        role: freshUser.role,
        isAdmin: authUser.isAdmin,
        phoneVerified: freshUser.phoneVerified,
        isVerified: freshUser.isVerified,
      },
    });
  } catch (error) {
    const code = getPgErrorCode(error);
    console.error('Firebase sync error:', code, error);
    res.status(500).json({ error: `Unable to sync account (${code}). Check PostgreSQL connection.` });
  }
});

app.post('/api/auth/phone-verify-sync', requireAuth, async (req: AuthRequest, res) => {
  const parsed = z.object({ phoneIdToken: z.string().trim().min(20) }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Verified Firebase Phone credential is required.' });
    return;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(parsed.data.phoneIdToken);
    if (!decoded.phone_number) {
      res.status(400).json({ error: 'Token does not contain a verified phone number.' });
      return;
    }
    const [updatedUser] = await db
      .update(users)
      .set({ mobileNumber: decoded.phone_number, phoneVerified: true, updatedAt: new Date() })
      .where(eq(users.id, req.authUser!.id))
      .returning();

    await writeAuditLog({ actorUserId: req.authUser!.id, action: 'USER_PHONE_VERIFIED', resourceType: 'user', resourceId: String(req.authUser!.id), ipAddress: req.ip || null });
    res.json({
      ok: true,
      user: {
        id: updatedUser.id,
        uid: updatedUser.uid,
        email: updatedUser.email,
        fullName: updatedUser.fullName,
        mobileNumber: updatedUser.mobileNumber,
        role: updatedUser.role,
        isAdmin: req.authUser!.isAdmin,
        phoneVerified: updatedUser.phoneVerified,
        isVerified: updatedUser.isVerified,
      },
    });
  } catch {
    res.status(401).json({ error: 'Invalid or expired phone verification token.' });
  }
});

app.post('/api/auth/email-otp/send', async (req, res) => {
  const parsed = z.object({ email: z.string().trim().email().max(180), purpose: z.enum(['verify', 'login']).default('verify') }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (!isEmailOtpProviderConfigured()) {
    res.status(503).json({
      providerConfigured: false,
      error: 'Email OTP delivery is not configured yet. Add RESEND_API_KEY or SMTP credentials (SMTP_HOST, SMTP_USER, SMTP_PASS) in Settings -> Secrets to send real verification emails.',
    });
    return;
  }

  const normalizedEmail = parsed.data.email.toLowerCase();
  const purpose = parsed.data.purpose;
  try {
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    const cookieToken = parseCookie(req.headers.cookie, SESSION_COOKIE_NAME);
    const currentUser = await resolveAuthFromCredentials(bearerToken, cookieToken);
    if (purpose === 'verify' && currentUser && currentUser.email.toLowerCase() !== normalizedEmail) {
      res.status(403).json({ error: 'Email address must match your signed-in account email.' });
      return;
    }

    const cooldownLeft = checkEmailOtpCooldown(normalizedEmail, purpose);
    if (cooldownLeft > 0) {
      res.status(429).json({ error: `Please wait ${cooldownLeft}s before requesting another code.`, cooldownSeconds: cooldownLeft });
      return;
    }

    const [targetUser] = await db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1);
    if (!targetUser || targetUser.accountStatus !== 'active') {
      res.json({
        ok: true,
        challengeToken: createOpaqueDummyChallenge(normalizedEmail, purpose),
        expiresInSeconds: 600,
        cooldownSeconds: 60,
        message: `If an active account exists for ${normalizedEmail}, a 6-digit verification code has been dispatched.`,
      });
      return;
    }

    const { otp, challengeToken, expiresInSeconds } = createEmailOtpChallenge(normalizedEmail, purpose);
    const delivery = await sendVerificationEmailOtp({ toEmail: normalizedEmail, recipientName: targetUser.fullName, otp, purpose });
    await writeAuditLog({ actorUserId: targetUser.id, action: purpose === 'login' ? 'EMAIL_LOGIN_OTP_SENT' : 'EMAIL_VERIFY_OTP_SENT', resourceType: 'user', resourceId: String(targetUser.id), details: { provider: delivery.provider }, ipAddress: req.ip || null });

    res.json({
      ok: true,
      challengeToken,
      expiresInSeconds,
      cooldownSeconds: 60,
      message: `A 6-digit verification code has been sent to ${normalizedEmail}.`,
    });
  } catch (error) {
    console.error('Email OTP send error:', error);
    res.status(500).json({ error: 'Unable to send verification email right now. Check server mail settings.' });
  }
});

app.post('/api/auth/email-otp/verify', async (req, res) => {
  const parsed = z
    .object({
      email: z.string().trim().email().max(180),
      otp: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit verification code.'),
      challengeToken: z.string().trim().min(20),
      purpose: z.enum(['verify', 'login']).default('verify'),
    })
    .safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide a valid email address and 6-digit OTP.' });
    return;
  }

  const normalizedEmail = parsed.data.email.toLowerCase();
  const verification = verifyEmailOtpChallenge({ challengeToken: parsed.data.challengeToken, email: normalizedEmail, otp: parsed.data.otp, purpose: parsed.data.purpose });
  if (!verification.valid) {
    res.status(400).json({ error: verification.reason });
    return;
  }

  try {
    const [targetUser] = await db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1);
    if (!targetUser || targetUser.accountStatus !== 'active') {
      res.status(401).json({ error: 'Account unavailable or inactive.' });
      return;
    }

    const [updatedUser] = await db.update(users).set({ isVerified: true, updatedAt: new Date() }).where(eq(users.id, targetUser.id)).returning();
    await ensureUserWorkspaceInitialized(updatedUser.id, updatedUser.fullName);

    const adminRows = await db.select().from(adminUsers).where(eq(adminUsers.userId, updatedUser.id)).limit(1);
    const isAdmin = updatedUser.role === 'admin' || adminRows.length > 0;
    const existingCookie = parseCookie(req.headers.cookie, SESSION_COOKIE_NAME);
    let issuedToken: string | undefined;
    if (parsed.data.purpose === 'login' || !existingCookie) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      issuedToken = rawToken;
      await db.insert(userSessions).values({
        userId: updatedUser.id,
        sessionTokenHash: hashSessionToken(rawToken),
        authProvider: parsed.data.purpose === 'login' ? 'email_otp' : 'email_password',
        ipAddress: req.ip || null,
        userAgent: req.headers['user-agent'] || null,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      });
      setSessionCookie(req, res, rawToken);
    }

    await writeAuditLog({ actorUserId: updatedUser.id, action: parsed.data.purpose === 'login' ? 'USER_LOGIN_EMAIL_OTP' : 'USER_EMAIL_VERIFIED', resourceType: 'user', resourceId: String(updatedUser.id), ipAddress: req.ip || null });
    res.json({
      ok: true,
      ...(issuedToken ? { sessionToken: issuedToken } : {}),
      user: {
        id: updatedUser.id,
        uid: updatedUser.uid,
        email: updatedUser.email,
        fullName: updatedUser.fullName,
        mobileNumber: updatedUser.mobileNumber,
        role: updatedUser.role,
        isAdmin,
        phoneVerified: updatedUser.phoneVerified,
        isVerified: updatedUser.isVerified,
      },
    });
  } catch (error) {
    const code = getPgErrorCode(error);
    console.error('Email OTP verify error:', code, error);
    res.status(500).json({ error: `Unable to verify email code right now (${code}).` });
  }
});

app.post('/api/auth/forgot-password', async (req, res) => {
  const parsed = z.object({ email: z.string().trim().email() }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  await writeAuditLog({ action: 'PASSWORD_RESET_REQUESTED', resourceType: 'auth', details: { emailDomain: parsed.data.email.split('@')[1] || 'unknown' }, ipAddress: req.ip || null });
  res.json({ message: 'If an account matches that email address, password reset instructions have been processed.' });
});

app.post('/api/auth/logout', async (req, res) => {
  try {
    const cookieToken = parseCookie(req.headers.cookie, SESSION_COOKIE_NAME);
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    if (cookieToken) {
      await db.update(userSessions).set({ revokedAt: new Date() }).where(eq(userSessions.sessionTokenHash, hashSessionToken(cookieToken)));
    }
    if (bearerToken && /^[a-f0-9]{64}$/i.test(bearerToken)) {
      await db.update(userSessions).set({ revokedAt: new Date() }).where(eq(userSessions.sessionTokenHash, hashSessionToken(bearerToken)));
    }
    clearSessionCookie(req, res);
    res.json({ ok: true });
  } catch {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  }
});

app.get('/api/auth/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    const cookieToken = parseCookie(req.headers.cookie, SESSION_COOKIE_NAME);
    const user = await resolveAuthFromCredentials(bearerToken, cookieToken);
    if (!user) {
      res.json({ user: null });
      return;
    }
    await ensureUserWorkspaceInitialized(user.id, user.fullName);
    res.json({ user });
  } catch {
    res.json({ user: null });
  }
});

// ---------------- DASHBOARD & PROFILE ----------------

app.get('/api/dashboard', requireAuth, async (req: AuthRequest, res) => {
  try {
    await ensureUserWorkspaceInitialized(req.authUser!.id, req.authUser!.fullName);
    res.json(await getUserDashboardData(req.authUser!.id));
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load dashboard' });
  }
});

app.patch('/api/profile', requireAuth, async (req: AuthRequest, res) => {
  const parsed = z
    .object({
      fullName: z.string().trim().min(2).max(120).optional(),
      mobileNumber: z.string().trim().max(20).optional(),
      dateOfBirth: z.string().trim().max(32).optional(),
      bloodGroup: z.string().trim().max(12).optional(),
      medicalNotes: z.string().trim().max(500).optional(),
      homeCity: z.string().trim().max(80).optional(),
      homeState: z.string().trim().max(80).optional(),
      sosHoldSeconds: z.number().int().min(1).max(10).optional(),
      silentSosMode: z.boolean().optional(),
      shareLocationDuringSos: z.boolean().optional(),
      notifyContactsOnLowBattery: z.boolean().optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid profile fields.' });
    return;
  }
  try {
    const userId = req.authUser!.id;
    if (parsed.data.fullName || parsed.data.mobileNumber !== undefined || parsed.data.dateOfBirth !== undefined) {
      await db.update(users).set({
        fullName: parsed.data.fullName ?? undefined,
        mobileNumber: parsed.data.mobileNumber ?? undefined,
        dateOfBirth: parsed.data.dateOfBirth ?? undefined,
        updatedAt: new Date(),
      }).where(eq(users.id, userId));
    }
    await db.insert(userProfiles).values({
      userId,
      bloodGroup: parsed.data.bloodGroup ?? null,
      medicalNotes: parsed.data.medicalNotes ?? null,
      homeCity: parsed.data.homeCity ?? null,
      homeState: parsed.data.homeState ?? null,
      sosHoldSeconds: parsed.data.sosHoldSeconds ?? 3,
      silentSosMode: parsed.data.silentSosMode ?? false,
      shareLocationDuringSos: parsed.data.shareLocationDuringSos ?? true,
      notifyContactsOnLowBattery: parsed.data.notifyContactsOnLowBattery ?? true,
    }).onConflictDoUpdate({
      target: userProfiles.userId,
      set: {
        bloodGroup: parsed.data.bloodGroup ?? undefined,
        medicalNotes: parsed.data.medicalNotes ?? undefined,
        homeCity: parsed.data.homeCity ?? undefined,
        homeState: parsed.data.homeState ?? undefined,
        sosHoldSeconds: parsed.data.sosHoldSeconds ?? undefined,
        silentSosMode: parsed.data.silentSosMode ?? undefined,
        shareLocationDuringSos: parsed.data.shareLocationDuringSos ?? undefined,
        notifyContactsOnLowBattery: parsed.data.notifyContactsOnLowBattery ?? undefined,
        updatedAt: new Date(),
      },
    });
    res.json(await getUserDashboardData(userId));
  } catch {
    res.status(500).json({ error: 'Unable to save profile.' });
  }
});

app.get('/api/account/export', requireAuth, async (req: AuthRequest, res) => {
  try {
    res.json(await getUserDashboardData(req.authUser!.id));
  } catch {
    res.status(500).json({ error: 'Unable to export data.' });
  }
});

app.delete('/api/account', requireAuth, async (req: AuthRequest, res) => {
  try {
    await db.update(users).set({ accountStatus: 'deleted', updatedAt: new Date() }).where(eq(users.id, req.authUser!.id));
    await db.update(userSessions).set({ revokedAt: new Date() }).where(eq(userSessions.userId, req.authUser!.id));
    clearSessionCookie(req, res);
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Unable to delete account.' });
  }
});

// ---------------- EMERGENCY CONTACTS ----------------

app.get('/api/contacts', requireAuth, async (req: AuthRequest, res) => {
  const rows = await db.select().from(emergencyContacts).where(eq(emergencyContacts.userId, req.authUser!.id)).orderBy(desc(emergencyContacts.isPrimary), desc(emergencyContacts.createdAt));
  res.json({ contacts: rows });
});

app.post('/api/contacts', requireAuth, async (req: AuthRequest, res) => {
  const parsed = z.object({
    name: z.string().trim().min(2).max(120),
    relationship: z.string().trim().min(2).max(60),
    phoneNumber: z.string().trim().min(8).max(20),
    email: z.string().trim().email().optional().or(z.literal('')),
    isPrimary: z.boolean().optional().default(false),
    notifyViaSms: z.boolean().optional().default(true),
    notifyViaEmail: z.boolean().optional().default(true),
    notifyViaPush: z.boolean().optional().default(true),
  }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid contact details.' });
    return;
  }
  try {
    if (parsed.data.isPrimary) {
      await db.update(emergencyContacts).set({ isPrimary: false }).where(eq(emergencyContacts.userId, req.authUser!.id));
    }
    const [created] = await db.insert(emergencyContacts).values({
      userId: req.authUser!.id,
      name: parsed.data.name,
      relationship: parsed.data.relationship,
      phoneNumber: parsed.data.phoneNumber,
      email: parsed.data.email || null,
      isPrimary: parsed.data.isPrimary,
      notifyViaSms: parsed.data.notifyViaSms,
      notifyViaEmail: parsed.data.notifyViaEmail,
      notifyViaPush: parsed.data.notifyViaPush,
    }).returning();
    res.status(201).json({ contact: created });
  } catch {
    res.status(500).json({ error: 'Failed to add contact.' });
  }
});

app.patch('/api/contacts/:id', requireAuth, async (req: AuthRequest, res) => {
  const contactId = Number(req.params.id);
  if (!Number.isFinite(contactId)) {
    res.status(400).json({ error: 'Invalid contact ID.' });
    return;
  }
  const parsed = z.object({
    name: z.string().trim().min(2).max(120).optional(),
    relationship: z.string().trim().min(2).max(60).optional(),
    phoneNumber: z.string().trim().min(8).max(20).optional(),
    email: z.string().trim().email().optional().or(z.literal('')),
    isPrimary: z.boolean().optional(),
  }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid contact update.' });
    return;
  }
  if (parsed.data.isPrimary) {
    await db.update(emergencyContacts).set({ isPrimary: false }).where(eq(emergencyContacts.userId, req.authUser!.id));
  }
  const [updated] = await db.update(emergencyContacts).set({
    name: parsed.data.name ?? undefined,
    relationship: parsed.data.relationship ?? undefined,
    phoneNumber: parsed.data.phoneNumber ?? undefined,
    email: parsed.data.email !== undefined ? parsed.data.email || null : undefined,
    isPrimary: parsed.data.isPrimary ?? undefined,
    updatedAt: new Date(),
  }).where(and(eq(emergencyContacts.id, contactId), eq(emergencyContacts.userId, req.authUser!.id))).returning();
  if (!updated) {
    res.status(404).json({ error: 'Contact not found.' });
    return;
  }
  res.json({ contact: updated });
});

app.delete('/api/contacts/:id', requireAuth, async (req: AuthRequest, res) => {
  const contactId = Number(req.params.id);
  if (!Number.isFinite(contactId)) {
    res.status(400).json({ error: 'Invalid contact ID.' });
    return;
  }
  const deleted = await db.delete(emergencyContacts).where(and(eq(emergencyContacts.id, contactId), eq(emergencyContacts.userId, req.authUser!.id))).returning();
  if (deleted.length === 0) {
    res.status(404).json({ error: 'Contact not found.' });
    return;
  }
  res.json({ ok: true });
});

app.post('/api/contacts/:id/test', requireAuth, async (req: AuthRequest, res) => {
  const contactId = Number(req.params.id);
  if (!Number.isFinite(contactId)) {
    res.status(400).json({ error: 'Invalid contact ID.' });
    return;
  }
  try {
    const [contact] = await db.select().from(emergencyContacts).where(and(eq(emergencyContacts.id, contactId), eq(emergencyContacts.userId, req.authUser!.id))).limit(1);
    if (!contact) {
      res.status(404).json({ error: 'Contact not found.' });
      return;
    }

    const createdRows: Array<{
      id: number;
      channel: string;
      recipientName: string;
      recipientTarget: string;
      isTest: boolean;
    }> = [];

    if (contact.notifyViaSms) {
      const [smsRow] = await db.insert(emergencyNotifications).values({
        userId: req.authUser!.id,
        contactId: contact.id,
        channel: 'sms',
        recipientName: contact.name,
        recipientTarget: contact.phoneNumber,
        deliveryStatus: 'queued',
        payloadSummary: `Queued test SMS for ${contact.name}`,
        isTest: true,
      }).returning();
      createdRows.push({
        id: smsRow.id,
        channel: smsRow.channel,
        recipientName: smsRow.recipientName,
        recipientTarget: smsRow.recipientTarget,
        isTest: true,
      });
    }

    if (contact.notifyViaEmail && contact.email) {
      const [emailRow] = await db.insert(emergencyNotifications).values({
        userId: req.authUser!.id,
        contactId: contact.id,
        channel: 'email',
        recipientName: contact.name,
        recipientTarget: contact.email,
        deliveryStatus: 'queued',
        payloadSummary: `Queued test email for ${contact.name}`,
        isTest: true,
      }).returning();
      createdRows.push({
        id: emailRow.id,
        channel: emailRow.channel,
        recipientName: emailRow.recipientName,
        recipientTarget: emailRow.recipientTarget,
        isTest: true,
      });
    }

    const summary = await dispatchQueuedNotifications({
      notifications: createdRows,
      alert: {
        incidentCode: `TEST-${Date.now().toString(36).toUpperCase()}`,
        userName: req.authUser!.fullName,
        triggerSource: 'contact_test',
        latitude: null,
        longitude: null,
        isTest: true,
        activatedAt: new Date(),
      },
    });

    const now = new Date();
    // Only mark contact as verified when an external provider actually confirmed delivery
    const confirmedDelivery = summary.sent > 0;
    await db.update(emergencyContacts).set({
      lastTestNotifiedAt: now,
      ...(confirmedDelivery ? { isVerified: true } : {}),
      updatedAt: now,
    }).where(eq(emergencyContacts.id, contact.id));

    const message = confirmedDelivery
      ? `Confirmed test alert delivered to ${contact.name} (sent: ${summary.sent}, failed: ${summary.failed}, simulated: ${summary.simulated}).`
      : summary.failed > 0
        ? `Test alert delivery failed for ${contact.name} (failed: ${summary.failed}). Check gateway credentials or recipient details.`
        : `Test alert simulated for ${contact.name} (no live SMS/Email gateway configured yet — not actually delivered).`;

    res.json({ ok: true, confirmedDelivery, notificationSummary: summary, message });
  } catch (error) {
    const code = getPgErrorCode(error);
    console.error('Test contact alert error:', code, error);
    res.status(500).json({ error: `Unable to send test alert (${code}).` });
  }
});

// ---------------- SOS & INCIDENTS ----------------

app.post('/api/sos/trigger', requireAuth, async (req: AuthRequest, res) => {
  const parsed = z.object({
    isTest: z.boolean().optional().default(false),
    triggerSource: z.string().trim().max(40).optional().default('web_app'),
    latitude: z.number().finite().optional().nullable(),
    longitude: z.number().finite().optional().nullable(),
    accuracyMeters: z.number().finite().optional().nullable(),
    deviceId: z.number().int().optional().nullable(),
    notes: z.string().trim().max(500).optional().nullable(),
  }).safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid SOS request.' });
    return;
  }
  try {
    const result = await triggerSosIncident({
      userId: req.authUser!.id,
      deviceId: parsed.data.deviceId ?? null,
      triggerSource: parsed.data.triggerSource,
      isTest: parsed.data.isTest,
      latitude: parsed.data.latitude ?? null,
      longitude: parsed.data.longitude ?? null,
      accuracyMeters: parsed.data.accuracyMeters ?? null,
      notes: parsed.data.notes ?? null,
    });
    await writeAuditLog({ actorUserId: req.authUser!.id, action: parsed.data.isTest ? 'SOS_TEST_TRIGGERED' : 'SOS_TRIGGERED', resourceType: 'emergency_incident', resourceId: String(result.incident.id), ipAddress: req.ip || null });
    io.to(`user:${req.authUser!.id}`).emit('sos:activated', result.incident);
    io.to('admins').emit('admin:sos_activated', result.incident);
    res.status(201).json(result);
  } catch (error) {
    console.error('SOS trigger error:', error);
    res.status(500).json({ error: 'Failed to activate SOS.' });
  }
});

app.post('/api/sos/:id/location', requireAuth, async (req: AuthRequest, res) => {
  const incidentId = Number(req.params.id);
  const parsed = z.object({ latitude: z.number().finite(), longitude: z.number().finite(), accuracyMeters: z.number().finite().optional().nullable() }).safeParse(req.body);
  if (!Number.isFinite(incidentId) || !parsed.success) {
    res.status(400).json({ error: 'Invalid coordinates or incident ID.' });
    return;
  }
  const [incident] = await db.select().from(emergencyIncidents).where(and(eq(emergencyIncidents.id, incidentId), eq(emergencyIncidents.userId, req.authUser!.id))).limit(1);
  if (!incident) {
    res.status(404).json({ error: 'Incident not found.' });
    return;
  }
  await db.update(emergencyIncidents).set({ latitude: parsed.data.latitude, longitude: parsed.data.longitude, accuracyMeters: parsed.data.accuracyMeters ?? null, updatedAt: new Date() }).where(eq(emergencyIncidents.id, incidentId));
  const [loc] = await db.insert(locationHistory).values({ userId: req.authUser!.id, deviceId: incident.deviceId, incidentId, latitude: parsed.data.latitude, longitude: parsed.data.longitude, accuracyMeters: parsed.data.accuracyMeters ?? null, source: 'browser_gps', isEmergencyTrack: !incident.isTest }).returning();
  io.to(`user:${req.authUser!.id}`).emit('sos:location_updated', { incidentId, location: loc });
  io.to('admins').emit('admin:sos_location_updated', { incidentId, location: loc });
  res.json({ location: loc });
});

app.post('/api/sos/:id/cancel', requireAuth, async (req: AuthRequest, res) => {
  const incidentId = Number(req.params.id);
  const notes = typeof req.body?.resolutionNotes === 'string' ? req.body.resolutionNotes : 'Cancelled by user';
  const [updated] = await db.update(emergencyIncidents).set({ status: 'cancelled', resolutionNotes: notes, resolvedByUserId: req.authUser!.id, resolvedAt: new Date(), updatedAt: new Date() }).where(and(eq(emergencyIncidents.id, incidentId), eq(emergencyIncidents.userId, req.authUser!.id))).returning();
  if (!updated) {
    res.status(404).json({ error: 'Incident not found.' });
    return;
  }
  if (updated.deviceId) {
    await db.update(devices).set({ connectionStatus: 'connected', updatedAt: new Date() }).where(eq(devices.id, updated.deviceId));
  }
  io.to(`user:${req.authUser!.id}`).emit('sos:resolved', updated);
  io.to('admins').emit('admin:sos_resolved', updated);
  res.json({ incident: updated });
});

app.get('/api/incidents', requireAuth, async (req: AuthRequest, res) => {
  const incidents = await db.select().from(emergencyIncidents).where(eq(emergencyIncidents.userId, req.authUser!.id)).orderBy(desc(emergencyIncidents.activatedAt));
  const notifications = await db.select().from(emergencyNotifications).where(eq(emergencyNotifications.userId, req.authUser!.id)).orderBy(desc(emergencyNotifications.sentAt));
  res.json({ incidents, notifications });
});

// ---------------- WEARABLE DEVICES & SIMULATOR ----------------

app.get('/api/devices', requireAuth, async (req: AuthRequest, res) => {
  const userDevices = await db.select().from(devices).where(eq(devices.userId, req.authUser!.id)).orderBy(desc(devices.updatedAt));
  const telemetry = await db.select().from(deviceTelemetry).where(eq(deviceTelemetry.userId, req.authUser!.id)).orderBy(desc(deviceTelemetry.recordedAt)).limit(20);
  const pairings = await db.select().from(devicePairings).where(eq(devicePairings.userId, req.authUser!.id)).orderBy(desc(devicePairings.pairedAt));
  res.json({ devices: userDevices, telemetry, pairings });
});

app.post('/api/devices/pair', requireAuth, async (req: AuthRequest, res) => {
  const parsed = z.object({ deviceName: z.string().trim().min(2).max(80), deviceCode: z.string().trim().min(4).max(40).optional(), hardwareType: z.enum(['wearable', 'simulator']).default('simulator') }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide a valid device name.' });
    return;
  }
  try {
    const code = parsed.data.deviceCode?.toUpperCase() || `SKH-${parsed.data.hardwareType === 'wearable' ? 'HW' : 'SIM'}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const rawApiKey = `skh_dev_${crypto.randomBytes(16).toString('hex')}`;
    const [created] = await db.insert(devices).values({
      userId: req.authUser!.id,
      deviceCode: code,
      deviceName: parsed.data.deviceName,
      hardwareType: parsed.data.hardwareType,
      firmwareVersion: parsed.data.hardwareType === 'wearable' ? '2.4.1' : '2.4.1-sim',
      connectionStatus: 'connected',
      batteryLevel: 96,
      gpsStatus: 'locked',
      gsmSignal: 4,
      heartRateBpm: 74,
      deviceApiKeyHash: hashSessionToken(rawApiKey),
      lastSyncedAt: new Date(),
    }).returning();
    await db.insert(devicePairings).values({ deviceId: created.id, userId: req.authUser!.id, pairingCode: code, status: 'paired' });
    res.status(201).json({ device: created, hardwareApiKeyOnce: rawApiKey });
  } catch {
    res.status(409).json({ error: 'Device code already paired or invalid.' });
  }
});

app.post('/api/devices/:id/simulate', requireAuth, async (req: AuthRequest, res) => {
  const deviceId = Number(req.params.id);
  const parsed = z.object({
    action: z.enum(['telemetry', 'low_battery', 'sos', 'disconnect', 'reconnect', 'abnormal_hr']),
    batteryLevel: z.number().int().min(0).max(100).optional(),
    gsmSignal: z.number().int().min(0).max(5).optional(),
    heartRateBpm: z.number().int().min(30).max(220).optional(),
    latitude: z.number().finite().optional(),
    longitude: z.number().finite().optional(),
  }).safeParse(req.body);
  if (!Number.isFinite(deviceId) || !parsed.success) {
    res.status(400).json({ error: 'Invalid simulation command.' });
    return;
  }

  const [dev] = await db.select().from(devices).where(and(eq(devices.id, deviceId), eq(devices.userId, req.authUser!.id))).limit(1);
  if (!dev) {
    res.status(404).json({ error: 'Device not found.' });
    return;
  }

  let nextBattery = parsed.data.batteryLevel ?? dev.batteryLevel;
  let nextSignal = parsed.data.gsmSignal ?? dev.gsmSignal;
  let nextHr = parsed.data.heartRateBpm ?? dev.heartRateBpm ?? 74;
  let nextStatus = dev.connectionStatus;

  if (parsed.data.action === 'low_battery') { nextBattery = 12; nextStatus = 'low_battery'; }
  if (parsed.data.action === 'disconnect') { nextStatus = 'disconnected'; nextSignal = 0; }
  if (parsed.data.action === 'reconnect') { nextStatus = 'connected'; nextSignal = 4; if (nextBattery < 20) nextBattery = 88; }
  if (parsed.data.action === 'abnormal_hr') { nextHr = 138; }

  const [updated] = await db.update(devices).set({ batteryLevel: nextBattery, gsmSignal: nextSignal, heartRateBpm: nextHr, connectionStatus: nextStatus, lastSyncedAt: new Date(), updatedAt: new Date() }).where(eq(devices.id, dev.id)).returning();

  await db.insert(deviceTelemetry).values({ deviceId: dev.id, userId: req.authUser!.id, batteryLevel: nextBattery, gsmSignal: nextSignal, gpsAccuracyMeters: 7.5, heartRateBpm: nextHr, sourceMode: 'simulator' });
  await db.insert(healthReadings).values({ userId: req.authUser!.id, deviceId: dev.id, heartRateBpm: nextHr, isAbnormal: nextHr > 110 || nextHr < 50, abnormalityReason: nextHr > 110 ? 'Elevated pulse detected (simulated)' : nextHr < 50 ? 'Low pulse detected (simulated)' : null, source: 'simulator' });

  if (parsed.data.latitude !== undefined && parsed.data.longitude !== undefined) {
    await db.insert(locationHistory).values({ userId: req.authUser!.id, deviceId: dev.id, latitude: parsed.data.latitude, longitude: parsed.data.longitude, accuracyMeters: 7.5, source: 'simulator', addressLabel: `${parsed.data.latitude.toFixed(4)}, ${parsed.data.longitude.toFixed(4)} (Simulator)` });
  }

  if (parsed.data.action === 'low_battery') {
    await db.insert(alerts).values({ alertCode: `ALT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`, userId: req.authUser!.id, deviceId: dev.id, category: 'low_battery', severity: 'warning', title: 'Wearable Battery Low', description: `${dev.deviceName} battery dropped to ${nextBattery}%.`, status: 'unread' });
  }
  if (parsed.data.action === 'abnormal_hr') {
    await db.insert(alerts).values({ alertCode: `ALT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`, userId: req.authUser!.id, deviceId: dev.id, category: 'health', severity: 'critical', title: 'Elevated Heart Rate Alert', description: `Simulated reading recorded ${nextHr} BPM on ${dev.deviceName}.`, status: 'unread' });
  }

  let sosResult = null;
  if (parsed.data.action === 'sos') {
    sosResult = await triggerSosIncident({ userId: req.authUser!.id, deviceId: dev.id, triggerSource: 'wearable_sim', isTest: true, latitude: parsed.data.latitude ?? null, longitude: parsed.data.longitude ?? null, notes: 'Triggered from Sakhi Band Simulator' });
    io.to(`user:${req.authUser!.id}`).emit('sos:activated', sosResult.incident);
    io.to('admins').emit('admin:sos_activated', sosResult.incident);
  }

  io.to(`user:${req.authUser!.id}`).emit('device:updated', updated);
  res.json({ device: updated, sosResult });
});

// Hardware-ready API for physical Sakhi wearables
app.post('/api/hardware/v1/telemetry', async (req, res) => {
  const apiKey = req.headers['x-device-api-key'];
  if (typeof apiKey !== 'string' || apiKey.length < 16) {
    res.status(401).json({ error: 'Device API key required.' });
    return;
  }
  const parsed = z.object({
    batteryLevel: z.number().int().min(0).max(100),
    gsmSignal: z.number().int().min(0).max(5),
    heartRateBpm: z.number().int().min(30).max(220).optional(),
    spo2Percent: z.number().int().min(50).max(100).optional(),
    latitude: z.number().finite().min(-90).max(90).optional(),
    longitude: z.number().finite().min(-180).max(180).optional(),
    satellites: z.number().int().min(0).max(50).optional(),
    motionDetected: z.boolean().optional(),
    fallDetected: z.boolean().optional(),
    impactG: z.number().finite().min(0).max(32).optional(),
    sosPressed: z.boolean().optional(),
  }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid telemetry payload.' });
    return;
  }

  try {
    const keyHash = hashSessionToken(apiKey);
    const [dev] = await db.select().from(devices).where(eq(devices.deviceApiKeyHash, keyHash)).limit(1);
    if (!dev || !dev.userId) {
      res.status(401).json({ error: 'Unrecognized device key.' });
      return;
    }

    const data = parsed.data;
    const triggerSos = Boolean(data.sosPressed || data.fallDetected);
    let alertCreated = false;
    let notificationSummary = null;

    await db.update(devices).set({
      batteryLevel: data.batteryLevel,
      gsmSignal: data.gsmSignal,
      heartRateBpm: data.heartRateBpm ?? dev.heartRateBpm,
      gpsStatus: data.latitude !== undefined && data.longitude !== undefined ? 'locked' : dev.gpsStatus,
      connectionStatus: triggerSos ? 'emergency_active' : data.batteryLevel < 20 ? 'low_battery' : 'connected',
      lastSyncedAt: new Date(),
      updatedAt: new Date(),
    }).where(eq(devices.id, dev.id));

    await db.insert(deviceTelemetry).values({
      deviceId: dev.id,
      userId: dev.userId,
      batteryLevel: data.batteryLevel,
      gsmSignal: data.gsmSignal,
      heartRateBpm: data.heartRateBpm ?? null,
      sourceMode: 'hardware',
    });

    if (data.latitude !== undefined && data.longitude !== undefined) {
      await db.insert(locationHistory).values({
        userId: dev.userId,
        deviceId: dev.id,
        latitude: data.latitude,
        longitude: data.longitude,
        addressLabel: data.satellites ? `NEO-6M GPS (${data.satellites} sats)` : 'NEO-6M Hardware GPS',
        source: 'hardware_gps',
        isEmergencyTrack: triggerSos,
      });
    }

    if (data.heartRateBpm !== undefined) {
      const abnormalHr = data.heartRateBpm > 110 || data.heartRateBpm < 50;
      const lowSpo2 = data.spo2Percent !== undefined && data.spo2Percent < 94;
      const isAbnormal = abnormalHr || lowSpo2;
      const reasonParts: string[] = [];
      if (data.heartRateBpm > 110) reasonParts.push(`Elevated HR (${data.heartRateBpm} BPM)`);
      if (data.heartRateBpm < 50) reasonParts.push(`Low HR (${data.heartRateBpm} BPM)`);
      if (lowSpo2) reasonParts.push(`Low SpO2 (${data.spo2Percent}%)`);

      await db.insert(healthReadings).values({
        userId: dev.userId,
        deviceId: dev.id,
        heartRateBpm: data.heartRateBpm,
        isAbnormal,
        abnormalityReason: reasonParts.length > 0 ? reasonParts.join(' · ') : null,
        source: 'max30100',
      });

      if (isAbnormal) {
        await db.insert(alerts).values({
          alertCode: `HLT-${Date.now().toString(36).toUpperCase()}`,
          userId: dev.userId,
          deviceId: dev.id,
          category: 'health',
          severity: 'high',
          title: 'Abnormal Vitals from MAX30100',
          description: reasonParts.join(' · '),
          status: 'unread',
        });
        alertCreated = true;
      }
    }

    if (data.fallDetected) {
      await db.insert(alerts).values({
        alertCode: `FALL-${Date.now().toString(36).toUpperCase()}`,
        userId: dev.userId,
        deviceId: dev.id,
        category: 'sos',
        severity: 'critical',
        title: 'MPU6050 Fall / Impact Detected',
        description: data.impactG !== undefined
          ? `Sudden impact of ${data.impactG.toFixed(2)}g detected by Sakhi motion sensor.`
          : 'Sudden fall/impact detected by Sakhi motion sensor.',
        status: 'unread',
      });
      alertCreated = true;
    }

    if (triggerSos) {
      const sosResult = await triggerSosIncident({
        userId: dev.userId,
        deviceId: dev.id,
        triggerSource: data.fallDetected ? 'wearable_fall_sensor' : 'wearable_hardware',
        isTest: false,
        latitude: data.latitude ?? null,
        longitude: data.longitude ?? null,
      });
      notificationSummary = sosResult.notificationSummary;
      io.to(`user:${dev.userId}`).emit('sos:activated', sosResult.incident);
      io.to('admins').emit('admin:sos_activated', sosResult.incident);
    }

    io.to(`user:${dev.userId}`).emit('device:updated', { id: dev.id });
    res.json({
      ok: true,
      sosTriggered: triggerSos,
      alertCreated,
      notificationSummary,
      serverTime: new Date().toISOString(),
    });
  } catch (error) {
    const code = getPgErrorCode(error);
    console.error('Hardware telemetry error:', code, error);
    res.status(500).json({ error: `Telemetry processing failed (${code}).` });
  }
});

// ---------------- LOCATION, ALERTS & HEALTH ----------------

app.get('/api/locations', requireAuth, async (req: AuthRequest, res) => {
  const rows = await db.select().from(locationHistory).where(eq(locationHistory.userId, req.authUser!.id)).orderBy(desc(locationHistory.recordedAt)).limit(50);
  res.json({ locations: rows });
});

app.post('/api/locations', requireAuth, async (req: AuthRequest, res) => {
  const parsed = z.object({ latitude: z.number().finite(), longitude: z.number().finite(), accuracyMeters: z.number().finite().optional().nullable(), addressLabel: z.string().trim().max(200).optional(), source: z.string().trim().max(32).optional().default('browser_gps') }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Valid coordinates required.' });
    return;
  }
  const [created] = await db.insert(locationHistory).values({ userId: req.authUser!.id, latitude: parsed.data.latitude, longitude: parsed.data.longitude, accuracyMeters: parsed.data.accuracyMeters ?? null, addressLabel: parsed.data.addressLabel || `${parsed.data.latitude.toFixed(4)}, ${parsed.data.longitude.toFixed(4)}`, source: parsed.data.source }).returning();
  io.to(`user:${req.authUser!.id}`).emit('location:updated', created);
  res.status(201).json({ location: created });
});

app.get('/api/alerts', requireAuth, async (req: AuthRequest, res) => {
  const rows = await db.select().from(alerts).where(eq(alerts.userId, req.authUser!.id)).orderBy(desc(alerts.createdAt)).limit(50);
  res.json({ alerts: rows });
});

app.patch('/api/alerts/:id', requireAuth, async (req: AuthRequest, res) => {
  const alertId = Number(req.params.id);
  const parsed = z.object({ status: z.enum(['read', 'acknowledged', 'unread']) }).safeParse(req.body);
  if (!Number.isFinite(alertId) || !parsed.success) {
    res.status(400).json({ error: 'Invalid alert update.' });
    return;
  }
  const [updated] = await db.update(alerts).set({ status: parsed.data.status, updatedAt: new Date() }).where(and(eq(alerts.id, alertId), eq(alerts.userId, req.authUser!.id))).returning();
  if (!updated) {
    res.status(404).json({ error: 'Alert not found.' });
    return;
  }
  res.json({ alert: updated });
});

app.get('/api/health', requireAuth, async (req: AuthRequest, res) => {
  const rows = await db.select().from(healthReadings).where(eq(healthReadings.userId, req.authUser!.id)).orderBy(desc(healthReadings.recordedAt)).limit(40);
  res.json({ readings: rows });
});

app.post('/api/health', requireAuth, async (req: AuthRequest, res) => {
  const parsed = z.object({ heartRateBpm: z.number().int().min(35).max(220), source: z.string().trim().max(32).optional().default('manual') }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Heart rate must be between 35 and 220 BPM.' });
    return;
  }
  const isAbnormal = parsed.data.heartRateBpm > 110 || parsed.data.heartRateBpm < 50;
  const [created] = await db.insert(healthReadings).values({ userId: req.authUser!.id, heartRateBpm: parsed.data.heartRateBpm, isAbnormal, abnormalityReason: parsed.data.heartRateBpm > 110 ? 'Elevated heart rate' : parsed.data.heartRateBpm < 50 ? 'Low heart rate' : null, source: parsed.data.source }).returning();
  res.status(201).json({ reading: created });
});

// ---------------- ADMIN ROUTES ----------------

app.get('/api/admin/overview', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
  try {
    res.json(await getAdminOverviewData());
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load admin overview.' });
  }
});

app.patch('/api/admin/incidents/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const incidentId = Number(req.params.id);
  const parsed = z.object({ status: z.enum(['active', 'acknowledged', 'resolved', 'cancelled']), resolutionNotes: z.string().trim().max(500).optional() }).safeParse(req.body);
  if (!Number.isFinite(incidentId) || !parsed.success) {
    res.status(400).json({ error: 'Invalid incident update.' });
    return;
  }
  const [updated] = await db.update(emergencyIncidents).set({
    status: parsed.data.status,
    resolutionNotes: parsed.data.resolutionNotes ?? undefined,
    acknowledgedAt: parsed.data.status === 'acknowledged' ? new Date() : undefined,
    resolvedAt: ['resolved', 'cancelled'].includes(parsed.data.status) ? new Date() : undefined,
    resolvedByUserId: ['resolved', 'cancelled'].includes(parsed.data.status) ? req.authUser!.id : undefined,
    updatedAt: new Date(),
  }).where(eq(emergencyIncidents.id, incidentId)).returning();
  if (!updated) {
    res.status(404).json({ error: 'Incident not found.' });
    return;
  }
  await writeAuditLog({ actorUserId: req.authUser!.id, action: `ADMIN_INCIDENT_${parsed.data.status.toUpperCase()}`, resourceType: 'emergency_incident', resourceId: String(updated.id), ipAddress: req.ip || null });
  io.to(`user:${updated.userId}`).emit('sos:status_updated', updated);
  io.to('admins').emit('admin:sos_updated', updated);
  res.json({ incident: updated });
});

app.patch('/api/admin/users/:id/status', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const targetId = Number(req.params.id);
  const parsed = z.object({ accountStatus: z.enum(['active', 'suspended']) }).safeParse(req.body);
  if (!Number.isFinite(targetId) || !parsed.success) {
    res.status(400).json({ error: 'Invalid user status update.' });
    return;
  }
  const [updated] = await db.update(users).set({ accountStatus: parsed.data.accountStatus, updatedAt: new Date() }).where(eq(users.id, targetId)).returning({ id: users.id, email: users.email, accountStatus: users.accountStatus });
  if (!updated) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  await writeAuditLog({ actorUserId: req.authUser!.id, action: 'ADMIN_USER_STATUS_CHANGED', resourceType: 'user', resourceId: String(targetId), details: { accountStatus: parsed.data.accountStatus } });
  res.json({ user: updated });
});

app.patch('/api/admin/inquiries/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const id = Number(req.params.id);
  const parsed = z.object({ status: z.enum(['new', 'reviewed', 'closed']) }).safeParse(req.body);
  if (!Number.isFinite(id) || !parsed.success) {
    res.status(400).json({ error: 'Invalid inquiry update.' });
    return;
  }
  const [updated] = await db.update(contactInquiries).set({ status: parsed.data.status }).where(eq(contactInquiries.id, id)).returning();
  if (!updated) {
    res.status(404).json({ error: 'Inquiry not found.' });
    return;
  }
  res.json({ inquiry: updated });
});

// Explicit JSON 404 for unknown /api/* routes (prevents HTML/empty responses)
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Return structured JSON for any unhandled /api/* errors (prevents empty/HTML responses)
app.use('/api', (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled API error:', err);
  if (res.headersSent) return;
  res.status(500).json({ error: 'Internal server error. Please try again.' });
});

// ---------------- VITE / STATIC SERVING ----------------

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`SAKHI 2.0 server listening on http://localhost:${PORT}`);
    void checkDatabaseHealth().then((status) => {
      if (status.connected) {
        console.log('[DB] PostgreSQL connected.');
      } else {
        console.warn(`[DB] PostgreSQL unavailable (${status.errorCode}). Check .env database settings.`);
      }
    });
  });
}

void startServer();
