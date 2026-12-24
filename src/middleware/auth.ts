import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { adminUsers, userSessions, users } from '../db/schema.ts';
import { adminAuth } from '../lib/firebase-admin.ts';

export const SESSION_COOKIE_NAME = 'sakhi_session';

const INITIAL_ADMIN_EMAIL = (
  process.env['INITIAL_ADMIN_EMAIL'] || 'anujjaiswal2520@gmail.com'
).toLowerCase();

export interface AuthenticatedUser {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  mobileNumber: string | null;
  role: string;
  isAdmin: boolean;
  adminLevel: string | null;
  phoneVerified: boolean;
  isVerified: boolean;
}

export interface AuthRequest extends Request {
  authUser?: AuthenticatedUser;
}

export function hashSessionToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function parseCookie(cookieHeader: string | undefined, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === name) {
      return decodeURIComponent(rest.join('='));
    }
  }
  return null;
}

export async function syncFirebaseUserToDb(params: {
  uid: string;
  email: string;
  fullName?: string;
  mobileNumber?: string | null;
  phoneVerified?: boolean;
}) {
  const normalizedEmail = (params.email || `${params.uid}@phone.sakhi.local`).toLowerCase();
  const isInitialAdmin = normalizedEmail === INITIAL_ADMIN_EMAIL;

  const existingByUid = await db.select().from(users).where(eq(users.uid, params.uid)).limit(1);
  if (existingByUid.length > 0) {
    const existing = existingByUid[0];
    const shouldPromote = isInitialAdmin && existing.role !== 'admin';
    const [updated] = await db
      .update(users)
      .set({
        email: params.email ? normalizedEmail : existing.email,
        fullName: params.fullName || existing.fullName,
        mobileNumber: params.mobileNumber ?? existing.mobileNumber,
        phoneVerified: params.phoneVerified ?? existing.phoneVerified,
        isVerified: true,
        role: shouldPromote ? 'admin' : existing.role,
        updatedAt: new Date(),
      })
      .where(eq(users.id, existing.id))
      .returning();

    if (shouldPromote) {
      await db
        .insert(adminUsers)
        .values({
          userId: existing.id,
          adminLevel: 'super_admin',
          canManageUsers: true,
          canManageDevices: true,
          canUpdateIncidents: true,
        })
        .onConflictDoNothing();
    }
    return updated;
  }

  if (params.email) {
    const existingByEmail = await db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);
    if (existingByEmail.length > 0) {
      const existing = existingByEmail[0];
      const [updated] = await db
        .update(users)
        .set({
          uid: params.uid,
          fullName: params.fullName || existing.fullName,
          mobileNumber: params.mobileNumber ?? existing.mobileNumber,
          phoneVerified: params.phoneVerified ?? existing.phoneVerified,
          isVerified: true,
          role: isInitialAdmin ? 'admin' : existing.role,
          updatedAt: new Date(),
        })
        .where(eq(users.id, existing.id))
        .returning();
      if (isInitialAdmin) {
        await db
          .insert(adminUsers)
          .values({
            userId: existing.id,
            adminLevel: 'super_admin',
            canManageUsers: true,
            canManageDevices: true,
            canUpdateIncidents: true,
          })
          .onConflictDoNothing();
      }
      return updated;
    }
  }

  const [created] = await db
    .insert(users)
    .values({
      uid: params.uid,
      email: normalizedEmail,
      fullName: params.fullName || normalizedEmail.split('@')[0] || 'Sakhi Member',
      mobileNumber: params.mobileNumber ?? null,
      role: isInitialAdmin ? 'admin' : 'user',
      isVerified: true,
      phoneVerified: Boolean(params.phoneVerified),
      termsAcceptedAt: new Date(),
    })
    .returning();

  if (isInitialAdmin) {
    await db
      .insert(adminUsers)
      .values({
        userId: created.id,
        adminLevel: 'super_admin',
        canManageUsers: true,
        canManageDevices: true,
        canUpdateIncidents: true,
      })
      .onConflictDoNothing();
  }

  return created;
}

async function resolveUserBySessionToken(rawToken: string): Promise<AuthenticatedUser | null> {
  const tokenHash = hashSessionToken(rawToken);
  const rows = await db
    .select({ user: users, session: userSessions })
    .from(userSessions)
    .innerJoin(users, eq(userSessions.userId, users.id))
    .where(
      and(
        eq(userSessions.sessionTokenHash, tokenHash),
        isNull(userSessions.revokedAt),
        gt(userSessions.expiresAt, new Date()),
      ),
    )
    .limit(1);

  if (rows.length === 0) return null;
  const dbUser = rows[0].user;
  if (dbUser.accountStatus !== 'active') return null;

  const adminRows = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.userId, dbUser.id))
    .limit(1);

  return {
    id: dbUser.id,
    uid: dbUser.uid,
    email: dbUser.email,
    fullName: dbUser.fullName,
    mobileNumber: dbUser.mobileNumber,
    role: dbUser.role,
    isAdmin: dbUser.role === 'admin' || adminRows.length > 0,
    adminLevel: adminRows[0]?.adminLevel ?? null,
    phoneVerified: dbUser.phoneVerified,
    isVerified: dbUser.isVerified,
  };
}

export function isOpaqueSessionToken(token: string): boolean {
  return /^[a-f0-9]{64}$/i.test(token);
}

export async function resolveAuthFromCredentials(
  bearerToken?: string | null,
  cookieToken?: string | null,
  onError?: (reason: { status: number; message: string }) => void,
): Promise<AuthenticatedUser | null> {
  if (bearerToken) {
    // Support opaque server session tokens via Authorization header (reliable in APK/cross-origin WebViews)
    if (isOpaqueSessionToken(bearerToken)) {
      const sessionUser = await resolveUserBySessionToken(bearerToken);
      if (sessionUser) return sessionUser;
      if (cookieToken) {
        const cookieUser = await resolveUserBySessionToken(cookieToken);
        if (cookieUser) return cookieUser;
      }
      onError?.({ status: 401, message: 'Session expired. Please sign in again.' });
      return null;
    }

    let decoded;
    try {
      decoded = await adminAuth.verifyIdToken(bearerToken);
    } catch (error) {
      const code = (error as { code?: string })?.code || 'auth/invalid-id-token';
      const msg = error instanceof Error ? error.message : String(error);
      console.error('Firebase ID token verification failed:', code, msg);
      onError?.({ status: 401, message: `Google sign-in token could not be verified (${code}).` });
      return null;
    }

    try {
      const dbUser = await syncFirebaseUserToDb({
        uid: decoded.uid,
        email: decoded.email || '',
        fullName: decoded.name || undefined,
        mobileNumber: decoded.phone_number || null,
        phoneVerified: Boolean(decoded.phone_number),
      });
      if (dbUser.accountStatus !== 'active') {
        onError?.({ status: 403, message: 'Account is suspended or deactivated.' });
        return null;
      }

      const adminRows = await db
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.userId, dbUser.id))
        .limit(1);

      return {
        id: dbUser.id,
        uid: dbUser.uid,
        email: dbUser.email,
        fullName: dbUser.fullName,
        mobileNumber: dbUser.mobileNumber,
        role: dbUser.role,
        isAdmin: dbUser.role === 'admin' || adminRows.length > 0,
        adminLevel: adminRows[0]?.adminLevel ?? null,
        phoneVerified: dbUser.phoneVerified,
        isVerified: dbUser.isVerified,
      };
    } catch (error) {
      const errObj = error as { code?: string; cause?: { code?: string } };
      const code = errObj?.code || errObj?.cause?.code || 'DB_ERROR';
      const msg = error instanceof Error ? error.message : String(error);
      console.error('Firebase user database sync failed:', code, msg);
      onError?.({ status: 500, message: `Database sync failed (${code}). Check PostgreSQL connection.` });
      return null;
    }
  }

  if (cookieToken) {
    return resolveUserBySessionToken(cookieToken);
  }

  return null;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.slice('Bearer '.length).trim()
        : null;
    const cookieToken = parseCookie(req.headers.cookie, SESSION_COOKIE_NAME);

    if (!bearerToken && cookieToken && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      const origin = req.headers.origin;
      const host = (req.headers['x-forwarded-host'] as string) || req.headers.host;
      const hasCustomHeader = req.headers['x-requested-with'] === 'XMLHttpRequest';
      const originMatchesHost = origin && host && new URL(origin).host === host;
      if (!hasCustomHeader && !originMatchesHost) {
        res.status(403).json({ error: 'Forbidden: Cross-site request check failed' });
        return;
      }
    }

    let failure: { status: number; message: string } | null = null;
    const user = await resolveAuthFromCredentials(bearerToken, cookieToken, (reason) => {
      failure = reason;
    });
    if (!user) {
      const status = failure ? (failure as { status: number; message: string }).status : 401;
      const message = failure ? (failure as { status: number; message: string }).message : 'Unauthorized: Sign in required';
      res.status(status).json({ error: message });
      return;
    }

    req.authUser = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ error: 'Authentication service error. Please try again.' });
  }
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.authUser || !req.authUser.isAdmin) {
    res.status(403).json({ error: 'Forbidden: Administrator privileges required' });
    return;
  }
  next();
};
