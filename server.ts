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
import { db } from './src/db/index.ts';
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

dotenv.config();

const PORT = 3000;
const isProd = process.env['NODE_ENV'] === 'production';

const app = express();
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  }),
);
app.use(express.json({ limit: '1mb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api', apiLimiter);
app.use('/api/auth', authLimiter);

const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: true,
    credentials: true,
  },
});

io.use(async (socket, next) => {
  try {
    const authToken =
      typeof socket.handshake.auth?.token === 'string' ? socket.handshake.auth.token : null;
    const cookieToken = parseCookie(socket.handshake.headers.cookie, SESSION_COOKIE_NAME);
    const user = await resolveAuthFromCredentials(authToken, cookieToken);
    if (!user) {
      return next(new Error('Unauthorized'));
    }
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
    if (user.isAdmin) {
      socket.join('admins');
    }
  }
});

function setSessionCookie(res: express.Response, rawToken: string) {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${7 * 24 * 60 * 60}`,
  );
}

function clearSessionCookie(res: express.Response) {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0`,
  );
}

// Health check (no eager DB query)
app.get('/api/healthz', (_req, res) => {
  res.json({ ok: true, service: 'sakhi-api' });
});

// Public Contact Inquiry
const contactInquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  organization: z.string().trim().max(160).optional().default(''),
  topic: z.string().trim().min(2).max(120),
  message: z.string().trim().min(10).max(2000),
});

app.post('/api/contact', async (req, res) => {
  const parsed = contactInquirySchema.safeParse(req.body);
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

const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  mobileNumber: z.string().trim().min(8).max(20),
  email: z.string().trim().email().max(180),
  password: z.string().min(8).max(128),
  dateOfBirth: z.string().trim().min(4).max(32),
  emergencyContactNumber: z.string().trim().min(8).max(20),
  emergencyContactName: z.string().trim().min(2).max(120).optional().default('Primary Emergency Contact'),
  termsAccepted: z.literal(true),
  phoneVerifiedViaFirebase: z.boolean().optional().default(false),
  firebaseUid: z.string().trim().optional(),
});

app.post('/api/auth/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Please check your registration details. Password must be at least 8 characters and terms must be accepted.',
    });
    return;
  }

  try {
    const normalizedEmail = parsed.data.email.toLowerCase();
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (existing.length > 0) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const initialAdminEmail = (
      process.env['INITIAL_ADMIN_EMAIL'] || 'anujjaiswal2520@gmail.com'
    ).toLowerCase();
    const isInitialAdmin = normalizedEmail === initialAdminEmail;
    const uid = parsed.data.firebaseUid || `local_${crypto.randomBytes(12).toString('hex')}`;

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

    setSessionCookie(res, rawToken);
    await writeAuditLog({
      actorUserId: createdUser.id,
      action: 'USER_REGISTERED',
      resourceType: 'user',
      resourceId: String(createdUser.id),
      ipAddress: req.ip || null,
    });

    res.status(201).json({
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
    console.error('Register error:', error);
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

app.post('/api/auth/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Valid email and password are required.' });
    return;
  }

  try {
    const normalizedEmail = parsed.data.email.toLowerCase();
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (!user || !user.passwordHash) {
      res.status(401).json({ error: 'Invalid email or password.' });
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

    const adminRows = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.userId, user.id))
      .limit(1);

    setSessionCookie(res, rawToken);
    await writeAuditLog({
      actorUserId: user.id,
      action: 'USER_LOGIN_EMAIL',
      resourceType: 'user',
      resourceId: String(user.id),
      ipAddress: req.ip || null,
    });

    res.json({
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
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

app.post('/api/auth/firebase-sync', requireAuth, async (req: AuthRequest, res) => {
  try {
    const authUser = req.authUser!;
    const onboarding = z
      .object({
        fullName: z.string().trim().min(2).max(120).optional(),
        mobileNumber: z.string().trim().min(8).max(20).optional(),
        dateOfBirth: z.string().trim().max(32).optional(),
        emergencyContactNumber: z.string().trim().min(8).max(20).optional(),
      })
      .safeParse(req.body || {});

    if (onboarding.success && Object.keys(onboarding.data).length > 0) {
      await db
        .update(users)
        .set({
          fullName: onboarding.data.fullName ?? authUser.fullName,
          mobileNumber: onboarding.data.mobileNumber ?? authUser.mobileNumber,
          dateOfBirth: onboarding.data.dateOfBirth ?? undefined,
          updatedAt: new Date(),
        })
        .where(eq(users.id, authUser.id));

      if (onboarding.data.emergencyContactNumber) {
        const existingContacts = await db
          .select()
          .from(emergencyContacts)
          .where(eq(emergencyContacts.userId, authUser.id))
          .limit(1);
        if (existingContacts.length === 0) {
          await db.insert(emergencyContacts).values({
            userId: authUser.id,
            name: 'Primary Emergency Contact',
            relationship: 'Trusted Contact',
            phoneNumber: onboarding.data.emergencyContactNumber,
            isPrimary: true,
          });
        }
      }
    }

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
    setSessionCookie(res, rawToken);

    res.json({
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
    console.error('Firebase sync error:', error);
    res.status(500).json({ error: 'Unable to sync account.' });
  }
});

app.post('/api/auth/phone-verify-sync', requireAuth, async (req: AuthRequest, res) => {
  const parsed = z
    .object({
      phoneIdToken: z.string().trim().min(20),
    })
    .safeParse(req.body);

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
      .set({
        mobileNumber: decoded.phone_number,
        phoneVerified: true,
        updatedAt: new Date(),
      })
      .where(eq(users.id, req.authUser!.id))
      .returning();

    await writeAuditLog({
      actorUserId: req.authUser!.id,
      action: 'USER_PHONE_VERIFIED',
      resourceType: 'user',
      resourceId: String(req.authUser!.id),
      ipAddress: req.ip || null,
    });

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
  } catch (error) {
    console.error('Phone verify sync error:', error);
    res.status(401).json({ error: 'Invalid or expired phone verification token.' });
  }
});

app.post('/api/auth/email-otp/send', async (req, res) => {
  const parsed = z
    .object({
      email: z.string().trim().email().max(180),
      purpose: z.enum(['verify', 'login']).default('verify'),
    })
    .safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }

  if (!isEmailOtpProviderConfigured()) {
    res.status(503).json({
      providerConfigured: false,
      error:
        'Email OTP delivery is not configured on the server yet. Add RESEND_API_KEY or SMTP credentials (SMTP_HOST, SMTP_USER, SMTP_PASS) in Settings -> Secrets to send real verification emails.',
    });
    return;
  }

  const normalizedEmail = parsed.data.email.toLowerCase();
  const purpose = parsed.data.purpose;

  try {
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.slice('Bearer '.length).trim()
        : null;
    const cookieToken = parseCookie(req.headers.cookie, SESSION_COOKIE_NAME);
    const currentUser = await resolveAuthFromCredentials(bearerToken, cookieToken);

    if (purpose === 'verify' && currentUser && currentUser.email.toLowerCase() !== normalizedEmail) {
      res.status(403).json({
        error: 'Email address must match your signed-in account email.',
      });
      return;
    }

    const cooldownLeft = checkEmailOtpCooldown(normalizedEmail, purpose);
    if (cooldownLeft > 0) {
      res.status(429).json({
        error: `Please wait ${cooldownLeft}s before requesting another verification code.`,
        cooldownSeconds: cooldownLeft,
      });
      return;
    }

    const [targetUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (!targetUser || targetUser.accountStatus !== 'active') {
      // Enumeration-safe response for login / unknown verify requests
      res.json({
        ok: true,
        challengeToken: createOpaqueDummyChallenge(normalizedEmail, purpose),
        expiresInSeconds: 600,
        cooldownSeconds: 60,
        message: `If an active account exists for ${normalizedEmail}, a 6-digit verification code has been dispatched.`,
      });
      return;
    }

    const { otp, challengeToken, expiresInSeconds } = createEmailOtpChallenge(
      normalizedEmail,
      purpose,
    );

    const delivery = await sendVerificationEmailOtp({
      toEmail: normalizedEmail,
      recipientName: targetUser.fullName,
      otp,
      purpose,
    });

    await writeAuditLog({
      actorUserId: targetUser.id,
      action: purpose === 'login' ? 'EMAIL_LOGIN_OTP_SENT' : 'EMAIL_VERIFY_OTP_SENT',
      resourceType: 'user',
      resourceId: String(targetUser.id),
      details: { provider: delivery.provider },
      ipAddress: req.ip || null,
    });

    res.json({
      ok: true,
      challengeToken,
      expiresInSeconds,
      cooldownSeconds: 60,
      message: `A 6-digit verification code has been sent to ${normalizedEmail}.`,
    });
  } catch (error) {
    console.error('Email OTP send error:', error);
    const msg = error instanceof Error ? error.message : 'Unable to send email OTP.';
    if (msg === 'EMAIL_PROVIDER_UNCONFIGURED') {
      res.status(503).json({
        providerConfigured: false,
        error:
          'Email OTP delivery is not configured on the server yet. Add RESEND_API_KEY or SMTP credentials in Settings -> Secrets.',
      });
      return;
    }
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
  const verification = verifyEmailOtpChallenge({
    challengeToken: parsed.data.challengeToken,
    email: normalizedEmail,
    otp: parsed.data.otp,
    purpose: parsed.data.purpose,
  });

  if (!verification.valid) {
    res.status(400).json({ error: verification.reason });
    return;
  }

  try {
    const [targetUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (!targetUser || targetUser.accountStatus !== 'active') {
      res.status(401).json({ error: 'Account unavailable or inactive.' });
      return;
    }

    const [updatedUser] = await db
      .update(users)
      .set({
        isVerified: true,
        updatedAt: new Date(),
      })
      .where(eq(users.id, targetUser.id))
      .returning();

    await ensureUserWorkspaceInitialized(updatedUser.id, updatedUser.fullName);

    const adminRows = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.userId, updatedUser.id))
      .limit(1);
    const isAdmin = updatedUser.role === 'admin' || adminRows.length > 0;

    const existingCookie = parseCookie(req.headers.cookie, SESSION_COOKIE_NAME);
    if (parsed.data.purpose === 'login' || !existingCookie) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      await db.insert(userSessions).values({
        userId: updatedUser.id,
        sessionTokenHash: hashSessionToken(rawToken),
        authProvider: parsed.data.purpose === 'login' ? 'email_otp' : 'email_password',
        ipAddress: req.ip || null,
        userAgent: req.headers['user-agent'] || null,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      });
      setSessionCookie(res, rawToken);
    }

    await writeAuditLog({
      actorUserId: updatedUser.id,
      action:
        parsed.data.purpose === 'login' ? 'USER_LOGIN_EMAIL_OTP' : 'USER_EMAIL_VERIFIED',
      resourceType: 'user',
      resourceId: String(updatedUser.id),
      ipAddress: req.ip || null,
    });

    res.json({
      ok: true,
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
    console.error('Email OTP verify error:', error);
    res.status(500).json({ error: 'Unable to verify email code right now.' });
  }
});

app.post('/api/auth/forgot-password', async (req, res) => {
  const parsed = z.object({ email: z.string().trim().email() }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  // Never disclose whether an account exists
  await writeAuditLog({
    action: 'PASSWORD_RESET_REQUESTED',
    resourceType: 'auth',
    details: { emailDomain: parsed.data.email.split('@')[1] || 'unknown' },
    ipAddress: req.ip || null,
  });
  res.json({
    message:
      'If an account matches that email address, password reset instructions have been processed. Google Sign-In accounts manage passwords via Google Account recovery.',
  });
});

app.post('/api/auth/logout', async (req, res) => {
  try {
    const cookieToken = parseCookie(req.headers.cookie, SESSION_COOKIE_NAME);
    if (cookieToken) {
      await db
        .update(userSessions)
        .set({ revokedAt: new Date() })
        .where(eq(userSessions.sessionTokenHash, hashSessionToken(cookieToken)));
    }
    clearSessionCookie(res);
    res.json({ ok: true });
  } catch {
    clearSessionCookie(res);
    res.json({ ok: true });
  }
});

app.get('/api/auth/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.slice('Bearer '.length).trim()
        : null;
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

// ---------------- USER DASHBOARD & PROFILE ----------------

app.get('/api/dashboard', requireAuth, async (req: AuthRequest, res) => {
  try {
    await ensureUserWorkspaceInitialized(req.authUser!.id, req.authUser!.fullName);
    const data = await getUserDashboardData(req.authUser!.id);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load dashboard' });
  }
});

const profileUpdateSchema = z.object({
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
});

app.patch('/api/profile', requireAuth, async (req: AuthRequest, res) => {
  const parsed = profileUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid profile fields.' });
    return;
  }

  try {
    const userId = req.authUser!.id;
    if (parsed.data.fullName || parsed.data.mobileNumber !== undefined || parsed.data.dateOfBirth !== undefined) {
      await db
        .update(users)
        .set({
          fullName: parsed.data.fullName ?? undefined,
          mobileNumber: parsed.data.mobileNumber ?? undefined,
          dateOfBirth: parsed.data.dateOfBirth ?? undefined,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));
    }

    await db
      .insert(userProfiles)
      .values({
        userId,
        bloodGroup: parsed.data.bloodGroup ?? null,
        medicalNotes: parsed.data.medicalNotes ?? null,
        homeCity: parsed.data.homeCity ?? null,
        homeState: parsed.data.homeState ?? null,
        sosHoldSeconds: parsed.data.sosHoldSeconds ?? 3,
        silentSosMode: parsed.data.silentSosMode ?? false,
        shareLocationDuringSos: parsed.data.shareLocationDuringSos ?? true,
        notifyContactsOnLowBattery: parsed.data.notifyContactsOnLowBattery ?? true,
      })
      .onConflictDoUpdate({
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

    await writeAuditLog({
      actorUserId: userId,
      action: 'PROFILE_UPDATED',
      resourceType: 'user_profile',
      resourceId: String(userId),
    });

    const data = await getUserDashboardData(userId);
    res.json(data);
  } catch (error) {
    console.error('Profile update failed:', error);
    res.status(500).json({ error: 'Unable to update profile.' });
  }
});

app.get('/api/account/export', requireAuth, async (req: AuthRequest, res) => {
  try {
    const data = await getUserDashboardData(req.authUser!.id);
    await writeAuditLog({
      actorUserId: req.authUser!.id,
      action: 'USER_DATA_EXPORTED',
      resourceType: 'user',
      resourceId: String(req.authUser!.id),
    });
    res.setHeader('Content-Disposition', 'attachment; filename="sakhi-safety-export.json"');
    res.json({
      exportedAt: new Date().toISOString(),
      ...data,
    });
  } catch {
    res.status(500).json({ error: 'Unable to export user data.' });
  }
});

app.delete('/api/account', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.authUser!.id;
    await db
      .update(userSessions)
      .set({ revokedAt: new Date() })
      .where(eq(userSessions.userId, userId));
    await db.delete(users).where(eq(users.id, userId));
    clearSessionCookie(res);
    res.json({ ok: true });
  } catch (error) {
    console.error('Account deletion error:', error);
    res.status(500).json({ error: 'Failed to delete account.' });
  }
});

// ---------------- EMERGENCY CONTACTS ----------------

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  relationship: z.string().trim().min(2).max(60),
  phoneNumber: z.string().trim().min(8).max(20),
  email: z.string().trim().email().max(180).optional().or(z.literal('')),
  isPrimary: z.boolean().optional().default(false),
  notifyViaSms: z.boolean().optional().default(true),
  notifyViaEmail: z.boolean().optional().default(true),
  notifyViaPush: z.boolean().optional().default(true),
});

app.get('/api/contacts', requireAuth, async (req: AuthRequest, res) => {
  try {
    const contacts = await db
      .select()
      .from(emergencyContacts)
      .where(eq(emergencyContacts.userId, req.authUser!.id))
      .orderBy(desc(emergencyContacts.isPrimary), emergencyContacts.createdAt);
    res.json({ contacts });
  } catch {
    res.status(500).json({ error: 'Failed to fetch contacts.' });
  }
});

app.post('/api/contacts', requireAuth, async (req: AuthRequest, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide valid contact name, relationship, and phone number.' });
    return;
  }

  try {
    const userId = req.authUser!.id;
    if (parsed.data.isPrimary) {
      await db
        .update(emergencyContacts)
        .set({ isPrimary: false, updatedAt: new Date() })
        .where(eq(emergencyContacts.userId, userId));
    }

    const [created] = await db
      .insert(emergencyContacts)
      .values({
        userId,
        name: parsed.data.name,
        relationship: parsed.data.relationship,
        phoneNumber: parsed.data.phoneNumber,
        email: parsed.data.email || null,
        isPrimary: parsed.data.isPrimary,
        notifyViaSms: parsed.data.notifyViaSms,
        notifyViaEmail: parsed.data.notifyViaEmail,
        notifyViaPush: parsed.data.notifyViaPush,
      })
      .returning();

    res.status(201).json({ contact: created });
  } catch {
    res.status(500).json({ error: 'Failed to save emergency contact.' });
  }
});

app.patch('/api/contacts/:id', requireAuth, async (req: AuthRequest, res) => {
  const contactId = Number(req.params.id);
  const parsed = contactSchema.partial().safeParse(req.body);
  if (!Number.isFinite(contactId) || !parsed.success) {
    res.status(400).json({ error: 'Invalid contact update.' });
    return;
  }

  try {
    const userId = req.authUser!.id;
    if (parsed.data.isPrimary) {
      await db
        .update(emergencyContacts)
        .set({ isPrimary: false, updatedAt: new Date() })
        .where(eq(emergencyContacts.userId, userId));
    }

    const [updated] = await db
      .update(emergencyContacts)
      .set({
        ...parsed.data,
        email: parsed.data.email === '' ? null : parsed.data.email,
        updatedAt: new Date(),
      })
      .where(and(eq(emergencyContacts.id, contactId), eq(emergencyContacts.userId, userId)))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Contact not found.' });
      return;
    }

    res.json({ contact: updated });
  } catch {
    res.status(500).json({ error: 'Failed to update contact.' });
  }
});

app.delete('/api/contacts/:id', requireAuth, async (req: AuthRequest, res) => {
  const contactId = Number(req.params.id);
  if (!Number.isFinite(contactId)) {
    res.status(400).json({ error: 'Invalid contact ID.' });
    return;
  }
  try {
    const deleted = await db
      .delete(emergencyContacts)
      .where(and(eq(emergencyContacts.id, contactId), eq(emergencyContacts.userId, req.authUser!.id)))
      .returning();
    if (deleted.length === 0) {
      res.status(404).json({ error: 'Contact not found.' });
      return;
    }
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to delete contact.' });
  }
});

app.post('/api/contacts/:id/test', requireAuth, async (req: AuthRequest, res) => {
  const contactId = Number(req.params.id);
  if (!Number.isFinite(contactId)) {
    res.status(400).json({ error: 'Invalid contact ID.' });
    return;
  }
  try {
    const [contact] = await db
      .select()
      .from(emergencyContacts)
      .where(and(eq(emergencyContacts.id, contactId), eq(emergencyContacts.userId, req.authUser!.id)))
      .limit(1);

    if (!contact) {
      res.status(404).json({ error: 'Contact not found.' });
      return;
    }

    const now = new Date();
    await db
      .update(emergencyContacts)
      .set({ lastTestNotifiedAt: now, isVerified: true, updatedAt: now })
      .where(eq(emergencyContacts.id, contact.id));

    const [notif] = await db
      .insert(emergencyNotifications)
      .values({
        userId: req.authUser!.id,
        contactId: contact.id,
        channel: contact.notifyViaSms ? 'sms_gateway' : 'realtime_ws',
        recipientName: contact.name,
        recipientTarget: contact.phoneNumber,
        deliveryStatus: 'test_dispatched',
        payloadSummary: `[TEST CHECK-IN] ${req.authUser!.fullName} verified emergency contact routing via Sakhi 2.0.`,
        isTest: true,
      })
      .returning();

    res.json({ notification: notif, testedAt: now.toISOString() });
  } catch {
    res.status(500).json({ error: 'Failed to send test notification.' });
  }
});

// ---------------- EMERGENCY SOS ----------------

const sosTriggerSchema = z.object({
  isTest: z.boolean().optional().default(false),
  triggerSource: z
    .enum(['web_sos_button', 'wearable_button', 'simulator'])
    .optional()
    .default('web_sos_button'),
  deviceId: z.number().int().optional(),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  accuracyMeters: z.number().min(0).nullable().optional(),
  notes: z.string().trim().max(500).optional(),
});

app.post('/api/sos/trigger', requireAuth, async (req: AuthRequest, res) => {
  const parsed = sosTriggerSchema.safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid SOS payload.' });
    return;
  }

  try {
    const result = await triggerSosIncident({
      userId: req.authUser!.id,
      deviceId: parsed.data.deviceId ?? null,
      isTest: parsed.data.isTest,
      triggerSource: parsed.data.triggerSource,
      latitude: parsed.data.latitude ?? null,
      longitude: parsed.data.longitude ?? null,
      accuracyMeters: parsed.data.accuracyMeters ?? null,
      notes: parsed.data.notes ?? null,
    });

    io.to(`user:${req.authUser!.id}`).emit('sos:activated', result);
    io.to('admins').emit('admin:sos_activated', result);

    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to activate SOS.' });
  }
});

app.post('/api/sos/:id/location', requireAuth, async (req: AuthRequest, res) => {
  const incidentId = Number(req.params.id);
  const parsed = z
    .object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
      accuracyMeters: z.number().min(0).optional(),
    })
    .safeParse(req.body);

  if (!Number.isFinite(incidentId) || !parsed.success) {
    res.status(400).json({ error: 'Valid coordinates are required.' });
    return;
  }

  try {
    const [incident] = await db
      .select()
      .from(emergencyIncidents)
      .where(
        and(
          eq(emergencyIncidents.id, incidentId),
          eq(emergencyIncidents.userId, req.authUser!.id),
        ),
      )
      .limit(1);

    if (!incident) {
      res.status(404).json({ error: 'Incident not found.' });
      return;
    }

    await db
      .update(emergencyIncidents)
      .set({
        latitude: parsed.data.latitude,
        longitude: parsed.data.longitude,
        accuracyMeters: parsed.data.accuracyMeters ?? null,
        updatedAt: new Date(),
      })
      .where(eq(emergencyIncidents.id, incidentId));

    const [loc] = await db
      .insert(locationHistory)
      .values({
        userId: req.authUser!.id,
        deviceId: incident.deviceId,
        incidentId,
        latitude: parsed.data.latitude,
        longitude: parsed.data.longitude,
        accuracyMeters: parsed.data.accuracyMeters ?? null,
        source: 'browser_gps',
        isEmergencyTrack: !incident.isTest,
      })
      .returning();

    io.to(`user:${req.authUser!.id}`).emit('sos:location_updated', { incidentId, location: loc });
    io.to('admins').emit('admin:sos_location_updated', { incidentId, location: loc });

    res.json({ location: loc });
  } catch {
    res.status(500).json({ error: 'Failed to update SOS location.' });
  }
});

app.post('/api/sos/:id/cancel', requireAuth, async (req: AuthRequest, res) => {
  const incidentId = Number(req.params.id);
  const notes = typeof req.body?.resolutionNotes === 'string' ? req.body.resolutionNotes : 'Cancelled by user';
  if (!Number.isFinite(incidentId)) {
    res.status(400).json({ error: 'Invalid incident ID.' });
    return;
  }

  try {
    const [updated] = await db
      .update(emergencyIncidents)
      .set({
        status: 'cancelled',
        resolutionNotes: notes,
        resolvedByUserId: req.authUser!.id,
        resolvedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(emergencyIncidents.id, incidentId),
          eq(emergencyIncidents.userId, req.authUser!.id),
        ),
      )
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Incident not found.' });
      return;
    }

    if (updated.deviceId) {
      await db
        .update(devices)
        .set({ connectionStatus: 'connected', updatedAt: new Date() })
        .where(eq(devices.id, updated.deviceId));
    }

    await writeAuditLog({
      actorUserId: req.authUser!.id,
      action: 'SOS_CANCELLED_BY_USER',
      resourceType: 'emergency_incident',
      resourceId: String(updated.id),
    });

    io.to(`user:${req.authUser!.id}`).emit('sos:resolved', updated);
    io.to('admins').emit('admin:sos_resolved', updated);

    res.json({ incident: updated });
  } catch {
    res.status(500).json({ error: 'Failed to cancel SOS.' });
  }
});

app.get('/api/incidents', requireAuth, async (req: AuthRequest, res) => {
  try {
    const incidents = await db
      .select()
      .from(emergencyIncidents)
      .where(eq(emergencyIncidents.userId, req.authUser!.id))
      .orderBy(desc(emergencyIncidents.activatedAt));

    const notifications = await db
      .select()
      .from(emergencyNotifications)
      .where(eq(emergencyNotifications.userId, req.authUser!.id))
      .orderBy(desc(emergencyNotifications.sentAt));

    res.json({ incidents, notifications });
  } catch {
    res.status(500).json({ error: 'Failed to load incident history.' });
  }
});

// ---------------- WEARABLE DEVICE & SIMULATOR ----------------

app.get('/api/devices', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userDevices = await db
      .select()
      .from(devices)
      .where(eq(devices.userId, req.authUser!.id))
      .orderBy(desc(devices.updatedAt));
    const telemetry = await db
      .select()
      .from(deviceTelemetry)
      .where(eq(deviceTelemetry.userId, req.authUser!.id))
      .orderBy(desc(deviceTelemetry.recordedAt))
      .limit(20);
    const pairings = await db
      .select()
      .from(devicePairings)
      .where(eq(devicePairings.userId, req.authUser!.id))
      .orderBy(desc(devicePairings.pairedAt));
    res.json({ devices: userDevices, telemetry, pairings });
  } catch {
    res.status(500).json({ error: 'Failed to load devices.' });
  }
});

app.post('/api/devices/pair', requireAuth, async (req: AuthRequest, res) => {
  const parsed = z
    .object({
      deviceName: z.string().trim().min(2).max(80),
      deviceCode: z.string().trim().min(4).max(40).optional(),
      hardwareType: z.enum(['wearable', 'simulator']).default('simulator'),
    })
    .safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide a valid device name.' });
    return;
  }

  try {
    const code =
      parsed.data.deviceCode?.toUpperCase() ||
      `SKH-${parsed.data.hardwareType === 'wearable' ? 'HW' : 'SIM'}-${crypto
        .randomBytes(2)
        .toString('hex')
        .toUpperCase()}`;

    const rawApiKey = `skh_dev_${crypto.randomBytes(16).toString('hex')}`;
    const apiKeyHash = hashSessionToken(rawApiKey);

    const [created] = await db
      .insert(devices)
      .values({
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
        deviceApiKeyHash: apiKeyHash,
        lastSyncedAt: new Date(),
      })
      .returning();

    await db.insert(devicePairings).values({
      deviceId: created.id,
      userId: req.authUser!.id,
      pairingCode: code,
      status: 'paired',
    });

    await writeAuditLog({
      actorUserId: req.authUser!.id,
      action: 'DEVICE_PAIRED',
      resourceType: 'device',
      resourceId: String(created.id),
      details: { deviceCode: code, hardwareType: parsed.data.hardwareType },
    });

    res.status(201).json({ device: created, hardwareApiKeyOnce: rawApiKey });
  } catch (error) {
    console.error('Pair device error:', error);
    res.status(409).json({ error: 'Device code already paired or invalid.' });
  }
});

app.patch('/api/devices/:id', requireAuth, async (req: AuthRequest, res) => {
  const deviceId = Number(req.params.id);
  const parsed = z
    .object({
      deviceName: z.string().trim().min(2).max(80).optional(),
      sosButtonHoldMs: z.number().int().min(1000).max(10000).optional(),
      lowBatteryThreshold: z.number().int().min(5).max(50).optional(),
      vibrationAlerts: z.boolean().optional(),
      ledIndicatorEnabled: z.boolean().optional(),
    })
    .safeParse(req.body);

  if (!Number.isFinite(deviceId) || !parsed.success) {
    res.status(400).json({ error: 'Invalid device settings.' });
    return;
  }

  try {
    const [updated] = await db
      .update(devices)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(and(eq(devices.id, deviceId), eq(devices.userId, req.authUser!.id)))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Device not found.' });
      return;
    }
    res.json({ device: updated });
  } catch {
    res.status(500).json({ error: 'Failed to update device settings.' });
  }
});

app.post('/api/devices/:id/connect', requireAuth, async (req: AuthRequest, res) => {
  const deviceId = Number(req.params.id);
  if (!Number.isFinite(deviceId)) {
    res.status(400).json({ error: 'Invalid device ID.' });
    return;
  }
  try {
    const [existing] = await db
      .select()
      .from(devices)
      .where(and(eq(devices.id, deviceId), eq(devices.userId, req.authUser!.id)))
      .limit(1);
    if (!existing) {
      res.status(404).json({ error: 'Device not found.' });
      return;
    }

    const nextStatus = existing.batteryLevel <= existing.lowBatteryThreshold ? 'low_battery' : 'connected';
    const [updated] = await db
      .update(devices)
      .set({ connectionStatus: nextStatus, lastSyncedAt: new Date(), updatedAt: new Date() })
      .where(eq(devices.id, deviceId))
      .returning();

    io.to(`user:${req.authUser!.id}`).emit('device:updated', updated);
    res.json({ device: updated });
  } catch {
    res.status(500).json({ error: 'Failed to connect device.' });
  }
});

app.post('/api/devices/:id/disconnect', requireAuth, async (req: AuthRequest, res) => {
  const deviceId = Number(req.params.id);
  if (!Number.isFinite(deviceId)) {
    res.status(400).json({ error: 'Invalid device ID.' });
    return;
  }
  try {
    const [updated] = await db
      .update(devices)
      .set({ connectionStatus: 'disconnected', updatedAt: new Date() })
      .where(and(eq(devices.id, deviceId), eq(devices.userId, req.authUser!.id)))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Device not found.' });
      return;
    }

    await db.insert(alerts).values({
      alertCode: `ALT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      userId: req.authUser!.id,
      deviceId: updated.id,
      category: 'device_disconnected',
      severity: 'warning',
      title: `Device Disconnected (${updated.deviceName})`,
      description: `Wearable ${updated.deviceCode} went offline at ${new Date().toLocaleTimeString()}.`,
      status: 'unread',
    });

    io.to(`user:${req.authUser!.id}`).emit('device:updated', updated);
    res.json({ device: updated });
  } catch {
    res.status(500).json({ error: 'Failed to disconnect device.' });
  }
});

app.post('/api/devices/:id/simulate-event', requireAuth, async (req: AuthRequest, res) => {
  const deviceId = Number(req.params.id);
  const parsed = z
    .object({
      eventType: z.enum(['sync_telemetry', 'low_battery', 'heart_rate_spike', 'gps_fix', 'physical_sos']),
      latitude: z.number().min(-90).max(90).optional(),
      longitude: z.number().min(-180).max(180).optional(),
      heartRateBpm: z.number().int().min(35).max(220).optional(),
      batteryLevel: z.number().int().min(1).max(100).optional(),
    })
    .safeParse(req.body);

  if (!Number.isFinite(deviceId) || !parsed.success) {
    res.status(400).json({ error: 'Invalid simulator event.' });
    return;
  }

  try {
    const [device] = await db
      .select()
      .from(devices)
      .where(and(eq(devices.id, deviceId), eq(devices.userId, req.authUser!.id)))
      .limit(1);

    if (!device) {
      res.status(404).json({ error: 'Device not found.' });
      return;
    }

    const now = new Date();
    let battery = parsed.data.batteryLevel ?? device.batteryLevel;
    let bpm = parsed.data.heartRateBpm ?? device.heartRateBpm ?? 74;
    let status = device.connectionStatus === 'disconnected' ? 'connected' : device.connectionStatus;
    let gpsStatus = device.gpsStatus;

    if (parsed.data.eventType === 'low_battery') {
      battery = 14;
      status = 'low_battery';
      await db.insert(alerts).values({
        alertCode: `ALT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        userId: req.authUser!.id,
        deviceId: device.id,
        category: 'low_battery',
        severity: 'warning',
        title: `Simulator Low Battery (${battery}%)`,
        description: `Simulated battery drop to ${battery}% on ${device.deviceCode}.`,
        status: 'unread',
      });
    } else if (parsed.data.eventType === 'heart_rate_spike') {
      bpm = parsed.data.heartRateBpm ?? 142;
      await db.insert(healthReadings).values({
        userId: req.authUser!.id,
        deviceId: device.id,
        heartRateBpm: bpm,
        isAbnormal: true,
        abnormalityReason: 'Elevated heart rate detected (>125 BPM, Simulator test data)',
        source: 'simulator',
      });
      await db.insert(alerts).values({
        alertCode: `ALT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        userId: req.authUser!.id,
        deviceId: device.id,
        category: 'health_sensor_alert',
        severity: 'warning',
        title: `Elevated Heart Rate Reading (${bpm} BPM)`,
        description: `Simulator optical sensor reported ${bpm} BPM. Not a medical diagnosis.`,
        status: 'unread',
      });
    } else if (parsed.data.eventType === 'sync_telemetry') {
      bpm = parsed.data.heartRateBpm ?? Math.floor(68 + Math.random() * 18);
      battery = Math.max(15, battery - 1);
      status = battery <= device.lowBatteryThreshold ? 'low_battery' : 'connected';
      await db.insert(healthReadings).values({
        userId: req.authUser!.id,
        deviceId: device.id,
        heartRateBpm: bpm,
        isAbnormal: false,
        source: 'simulator',
      });
    } else if (parsed.data.eventType === 'gps_fix') {
      gpsStatus = 'locked';
      if (parsed.data.latitude != null && parsed.data.longitude != null) {
        await db.insert(locationHistory).values({
          userId: req.authUser!.id,
          deviceId: device.id,
          latitude: parsed.data.latitude,
          longitude: parsed.data.longitude,
          accuracyMeters: 6.5,
          source: 'simulator',
          isEmergencyTrack: false,
        });
      }
    }

    const [updatedDevice] = await db
      .update(devices)
      .set({
        batteryLevel: battery,
        heartRateBpm: bpm,
        connectionStatus: status,
        gpsStatus,
        lastSyncedAt: now,
        updatedAt: now,
      })
      .where(eq(devices.id, device.id))
      .returning();

    await db.insert(deviceTelemetry).values({
      deviceId: device.id,
      userId: req.authUser!.id,
      batteryLevel: battery,
      gsmSignal: device.gsmSignal,
      gpsAccuracyMeters: 6.5,
      heartRateBpm: bpm,
      temperatureC: 36.6,
      sourceMode: 'simulator',
    });

    let sosResult = null;
    if (parsed.data.eventType === 'physical_sos') {
      sosResult = await triggerSosIncident({
        userId: req.authUser!.id,
        deviceId: device.id,
        isTest: true,
        triggerSource: 'simulator',
        latitude: parsed.data.latitude ?? null,
        longitude: parsed.data.longitude ?? null,
        accuracyMeters: 6.5,
        notes: 'Triggered via Wearable Hardware Simulator physical SOS button test.',
      });
      io.to(`user:${req.authUser!.id}`).emit('sos:activated', sosResult);
      io.to('admins').emit('admin:sos_activated', sosResult);
    }

    io.to(`user:${req.authUser!.id}`).emit('device:updated', updatedDevice);
    res.json({ device: updatedDevice, sosResult });
  } catch (error) {
    console.error('Simulator event error:', error);
    res.status(500).json({ error: 'Simulator event failed.' });
  }
});

// Hardware-ready HTTPS ingestion endpoint for physical Sakhi devices / MQTT bridge
app.post('/api/hardware/v1/telemetry', async (req, res) => {
  const deviceCode = req.headers['x-device-code'];
  const deviceKey = req.headers['x-device-key'];
  if (typeof deviceCode !== 'string' || typeof deviceKey !== 'string') {
    res.status(401).json({ error: 'Missing hardware authentication headers.' });
    return;
  }

  try {
    const [device] = await db
      .select()
      .from(devices)
      .where(eq(devices.deviceCode, deviceCode))
      .limit(1);

    if (!device || !device.deviceApiKeyHash || device.deviceApiKeyHash !== hashSessionToken(deviceKey)) {
      res.status(401).json({ error: 'Invalid hardware credentials.' });
      return;
    }

    const body = z
      .object({
        batteryLevel: z.number().int().min(0).max(100),
        gsmSignal: z.number().int().min(0).max(5).default(4),
        heartRateBpm: z.number().int().min(30).max(240).optional(),
        latitude: z.number().min(-90).max(90).optional(),
        longitude: z.number().min(-180).max(180).optional(),
        accuracyMeters: z.number().min(0).optional(),
        sosPressed: z.boolean().optional(),
      })
      .safeParse(req.body);

    if (!body.success || !device.userId) {
      res.status(400).json({ error: 'Invalid hardware telemetry payload.' });
      return;
    }

    const nextStatus = body.data.sosPressed
      ? 'emergency_active'
      : body.data.batteryLevel <= device.lowBatteryThreshold
        ? 'low_battery'
        : 'connected';

    const [updated] = await db
      .update(devices)
      .set({
        batteryLevel: body.data.batteryLevel,
        gsmSignal: body.data.gsmSignal,
        heartRateBpm: body.data.heartRateBpm ?? device.heartRateBpm,
        connectionStatus: nextStatus,
        lastSyncedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(devices.id, device.id))
      .returning();

    await db.insert(deviceTelemetry).values({
      deviceId: device.id,
      userId: device.userId,
      batteryLevel: body.data.batteryLevel,
      gsmSignal: body.data.gsmSignal,
      gpsAccuracyMeters: body.data.accuracyMeters ?? null,
      heartRateBpm: body.data.heartRateBpm ?? null,
      sourceMode: 'hardware_api',
    });

    if (body.data.latitude != null && body.data.longitude != null) {
      await db.insert(locationHistory).values({
        userId: device.userId,
        deviceId: device.id,
        latitude: body.data.latitude,
        longitude: body.data.longitude,
        accuracyMeters: body.data.accuracyMeters ?? null,
        source: 'wearable_gps',
        isEmergencyTrack: Boolean(body.data.sosPressed),
      });
    }

    if (body.data.sosPressed) {
      const sos = await triggerSosIncident({
        userId: device.userId,
        deviceId: device.id,
        isTest: false,
        triggerSource: 'wearable_button',
        latitude: body.data.latitude ?? null,
        longitude: body.data.longitude ?? null,
        accuracyMeters: body.data.accuracyMeters ?? null,
      });
      io.to(`user:${device.userId}`).emit('sos:activated', sos);
      io.to('admins').emit('admin:sos_activated', sos);
    }

    io.to(`user:${device.userId}`).emit('device:updated', updated);
    res.json({ ok: true, status: updated.connectionStatus });
  } catch (error) {
    console.error('Hardware telemetry error:', error);
    res.status(500).json({ error: 'Hardware telemetry ingestion failed.' });
  }
});

// ---------------- LOCATION, ALERTS & HEALTH ----------------

app.post('/api/location', requireAuth, async (req: AuthRequest, res) => {
  const parsed = z
    .object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
      accuracyMeters: z.number().min(0).optional(),
      addressLabel: z.string().trim().max(200).optional(),
      source: z.enum(['browser_gps', 'wearable_gps', 'simulator']).optional().default('browser_gps'),
      isEmergencyTrack: z.boolean().optional().default(false),
    })
    .safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid coordinates.' });
    return;
  }

  try {
    const [loc] = await db
      .insert(locationHistory)
      .values({
        userId: req.authUser!.id,
        latitude: parsed.data.latitude,
        longitude: parsed.data.longitude,
        accuracyMeters: parsed.data.accuracyMeters ?? null,
        addressLabel: parsed.data.addressLabel ?? null,
        source: parsed.data.source,
        isEmergencyTrack: parsed.data.isEmergencyTrack,
      })
      .returning();

    io.to(`user:${req.authUser!.id}`).emit('location:updated', loc);
    res.status(201).json({ location: loc });
  } catch {
    res.status(500).json({ error: 'Failed to store location.' });
  }
});

app.get('/api/location/history', requireAuth, async (req: AuthRequest, res) => {
  try {
    const locations = await db
      .select()
      .from(locationHistory)
      .where(eq(locationHistory.userId, req.authUser!.id))
      .orderBy(desc(locationHistory.recordedAt))
      .limit(50);
    res.json({ locations });
  } catch {
    res.status(500).json({ error: 'Failed to load location history.' });
  }
});

app.get('/api/alerts', requireAuth, async (req: AuthRequest, res) => {
  try {
    const rows = await db
      .select()
      .from(alerts)
      .where(eq(alerts.userId, req.authUser!.id))
      .orderBy(desc(alerts.createdAt))
      .limit(100);
    res.json({ alerts: rows });
  } catch {
    res.status(500).json({ error: 'Failed to load alerts.' });
  }
});

app.patch('/api/alerts/:id', requireAuth, async (req: AuthRequest, res) => {
  const alertId = Number(req.params.id);
  const parsed = z.object({ status: z.enum(['unread', 'read', 'acknowledged', 'resolved']) }).safeParse(req.body);
  if (!Number.isFinite(alertId) || !parsed.success) {
    res.status(400).json({ error: 'Invalid alert update.' });
    return;
  }

  try {
    const [updated] = await db
      .update(alerts)
      .set({ status: parsed.data.status, updatedAt: new Date() })
      .where(and(eq(alerts.id, alertId), eq(alerts.userId, req.authUser!.id)))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Alert not found.' });
      return;
    }
    res.json({ alert: updated });
  } catch {
    res.status(500).json({ error: 'Failed to update alert.' });
  }
});

app.post('/api/alerts/mark-all-read', requireAuth, async (req: AuthRequest, res) => {
  try {
    await db
      .update(alerts)
      .set({ status: 'read', updatedAt: new Date() })
      .where(and(eq(alerts.userId, req.authUser!.id), eq(alerts.status, 'unread')));
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to update alerts.' });
  }
});

app.get('/api/health', requireAuth, async (req: AuthRequest, res) => {
  try {
    const readings = await db
      .select()
      .from(healthReadings)
      .where(eq(healthReadings.userId, req.authUser!.id))
      .orderBy(desc(healthReadings.recordedAt))
      .limit(50);
    res.json({ readings });
  } catch {
    res.status(500).json({ error: 'Failed to load health readings.' });
  }
});

app.post('/api/health/reading', requireAuth, async (req: AuthRequest, res) => {
  const parsed = z
    .object({
      heartRateBpm: z.number().int().min(35).max(220),
      source: z.enum(['simulator', 'wearable_sensor']).default('simulator'),
      deviceId: z.number().int().optional(),
    })
    .safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid heart-rate reading.' });
    return;
  }

  try {
    const isAbnormal = parsed.data.heartRateBpm > 125 || parsed.data.heartRateBpm < 50;
    const reason =
      parsed.data.heartRateBpm > 125
        ? 'Heart rate above 125 BPM threshold'
        : parsed.data.heartRateBpm < 50
          ? 'Heart rate below 50 BPM threshold'
          : null;

    const [reading] = await db
      .insert(healthReadings)
      .values({
        userId: req.authUser!.id,
        deviceId: parsed.data.deviceId ?? null,
        heartRateBpm: parsed.data.heartRateBpm,
        isAbnormal,
        abnormalityReason: reason,
        source: parsed.data.source,
      })
      .returning();

    if (isAbnormal) {
      await db.insert(alerts).values({
        alertCode: `ALT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        userId: req.authUser!.id,
        deviceId: parsed.data.deviceId ?? null,
        category: 'health_sensor_alert',
        severity: 'warning',
        title: `Abnormal Heart-Rate Alert (${parsed.data.heartRateBpm} BPM)`,
        description: `${reason} (${parsed.data.source}). Informational monitoring only.`,
        status: 'unread',
      });
    }

    res.status(201).json({ reading });
  } catch {
    res.status(500).json({ error: 'Failed to store reading.' });
  }
});

// ---------------- ADMIN ROUTES ----------------

app.get('/api/admin/overview', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const overview = await getAdminOverviewData();
    res.json(overview);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Admin load failed.' });
  }
});

app.patch('/api/admin/incidents/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const incidentId = Number(req.params.id);
  const parsed = z
    .object({
      status: z.enum(['active', 'acknowledged', 'responding', 'resolved', 'cancelled']),
      resolutionNotes: z.string().trim().max(500).optional(),
    })
    .safeParse(req.body);

  if (!Number.isFinite(incidentId) || !parsed.success) {
    res.status(400).json({ error: 'Invalid incident status update.' });
    return;
  }

  try {
    const now = new Date();
    const [updated] = await db
      .update(emergencyIncidents)
      .set({
        status: parsed.data.status,
        resolutionNotes: parsed.data.resolutionNotes ?? undefined,
        acknowledgedAt: parsed.data.status === 'acknowledged' ? now : undefined,
        resolvedAt: ['resolved', 'cancelled'].includes(parsed.data.status) ? now : undefined,
        resolvedByUserId: ['resolved', 'cancelled'].includes(parsed.data.status)
          ? req.authUser!.id
          : undefined,
        updatedAt: now,
      })
      .where(eq(emergencyIncidents.id, incidentId))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Incident not found.' });
      return;
    }

    if (['resolved', 'cancelled'].includes(parsed.data.status) && updated.deviceId) {
      await db
        .update(devices)
        .set({ connectionStatus: 'connected', updatedAt: now })
        .where(eq(devices.id, updated.deviceId));
    }

    await writeAuditLog({
      actorUserId: req.authUser!.id,
      action: `ADMIN_INCIDENT_${parsed.data.status.toUpperCase()}`,
      resourceType: 'emergency_incident',
      resourceId: String(updated.id),
      details: { resolutionNotes: parsed.data.resolutionNotes },
    });

    io.to(`user:${updated.userId}`).emit('sos:status_updated', updated);
    io.to('admins').emit('admin:sos_updated', updated);

    res.json({ incident: updated });
  } catch {
    res.status(500).json({ error: 'Failed to update incident.' });
  }
});

app.patch('/api/admin/users/:id/status', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const targetUserId = Number(req.params.id);
  const parsed = z
    .object({
      accountStatus: z.enum(['active', 'suspended']).optional(),
      role: z.enum(['user', 'responder', 'admin']).optional(),
    })
    .safeParse(req.body);

  if (!Number.isFinite(targetUserId) || !parsed.success) {
    res.status(400).json({ error: 'Invalid user update.' });
    return;
  }

  try {
    const [updated] = await db
      .update(users)
      .set({
        accountStatus: parsed.data.accountStatus ?? undefined,
        role: parsed.data.role ?? undefined,
        updatedAt: new Date(),
      })
      .where(eq(users.id, targetUserId))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    if (parsed.data.role === 'admin') {
      await db
        .insert(adminUsers)
        .values({ userId: updated.id, adminLevel: 'operations_admin' })
        .onConflictDoNothing();
    }

    await writeAuditLog({
      actorUserId: req.authUser!.id,
      action: 'ADMIN_USER_UPDATED',
      resourceType: 'user',
      resourceId: String(updated.id),
      details: parsed.data,
    });

    res.json({ user: updated });
  } catch {
    res.status(500).json({ error: 'Failed to update user.' });
  }
});

app.patch('/api/admin/alerts/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const alertId = Number(req.params.id);
  const parsed = z.object({ status: z.enum(['unread', 'read', 'acknowledged', 'resolved']) }).safeParse(req.body);
  if (!Number.isFinite(alertId) || !parsed.success) {
    res.status(400).json({ error: 'Invalid alert update.' });
    return;
  }
  try {
    const [updated] = await db
      .update(alerts)
      .set({ status: parsed.data.status, updatedAt: new Date() })
      .where(eq(alerts.id, alertId))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Alert not found.' });
      return;
    }
    res.json({ alert: updated });
  } catch {
    res.status(500).json({ error: 'Failed to update alert.' });
  }
});

// Development-only sample data seeder (Admin-triggered, non-PII sample operational rows)
app.post('/api/admin/seed-demo', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const userId = req.authUser!.id;
    const userDevices = await db.select().from(devices).where(eq(devices.userId, userId)).limit(1);
    const deviceId = userDevices[0]?.id ?? null;

    await db.insert(healthReadings).values([
      { userId, deviceId, heartRateBpm: 71, isAbnormal: false, source: 'simulator' },
      { userId, deviceId, heartRateBpm: 76, isAbnormal: false, source: 'simulator' },
      { userId, deviceId, heartRateBpm: 132, isAbnormal: true, abnormalityReason: 'Elevated BPM during stress test (Simulator)', source: 'simulator' },
    ]);

    await db.insert(locationHistory).values({
      userId,
      deviceId,
      latitude: 12.9716,
      longitude: 77.5946,
      accuracyMeters: 8.2,
      source: 'simulator',
      addressLabel: 'MG Road Transit Corridor, Bengaluru',
      isEmergencyTrack: false,
    });

    await triggerSosIncident({
      userId,
      deviceId,
      isTest: true,
      triggerSource: 'simulator',
      latitude: 12.9716,
      longitude: 77.5946,
      accuracyMeters: 8.2,
      notes: 'Development seed test incident',
    });

    res.json({ ok: true });
  } catch (error) {
    console.error('Seed demo error:', error);
    res.status(500).json({ error: 'Failed to seed sample data.' });
  }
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
    console.log(`SAKHI 2.0 server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
