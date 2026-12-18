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
  const parts = cookieHeader.split(';');
  for (const part of parts) {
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
    const updated = await db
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

    return updated[0];
  }

  // Check if an account already exists with this email (e.g. email/password signup followed by Google sign-in)
  if (params.email) {
    const existingByEmail = await db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);
    if (existingByEmail.length > 0) {
      const existing = existingByEmail[0];
      const updated = await db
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
      return updated[0];
    }
  }

  const inserted = await db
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
    .onConflictDoUpdate({
      target: users.uid,
      set: {
        email: normalizedEmail,
        updatedAt: new Date(),
      },
    })
    .returning();

  const created = inserted[0];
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

export async function resolveAuthFromCredentials(
  bearerToken?: string | null,
  cookieToken?: string | null,
): Promise<AuthenticatedUser | null> {
  // 1. Try Firebase ID token first
  if (bearerToken) {
    try {
      const decoded = await adminAuth.verifyIdToken(bearerToken);
      const dbUser = await syncFirebaseUserToDb({
        uid: decoded.uid,
        email: decoded.email || '',
        fullName: decoded.name || undefined,
        mobileNumber: decoded.phone_number || null,
        phoneVerified: Boolean(decoded.phone_number),
      });

      if (dbUser.accountStatus !== 'active') {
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
    } catch {
      return null;
    }
  }

  // 2. Fall back to HttpOnly session cookie (email/password sessions)
  if (cookieToken) {
    const tokenHash = hashSessionToken(cookieToken);
    const rows = await db
      .select({
        user: users,
        session: userSessions,
      })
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

    // CSRF protection for cookie-authenticated mutating requests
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

    const user = await resolveAuthFromCredentials(bearerToken, cookieToken);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized: Sign in required' });
      return;
    }

    req.authUser = user;
    next();
  } catch (error) {
    console.error('Authentication middleware error:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid session' });
  }
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.authUser || !req.authUser.isAdmin) {
    res.status(403).json({ error: 'Forbidden: Administrator privileges required' });
    return;
  }
  next();
};
