import crypto from 'node:crypto';
import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  adminUsers,
  alerts,
  auditLogs,
  contactInquiries,
  devicePairings,
  devices,
  emergencyContacts,
  emergencyIncidents,
  emergencyNotifications,
  healthReadings,
  locationHistory,
  userProfiles,
  users,
} from './schema.ts';
import { dispatchQueuedNotifications } from '../lib/emergency-notifier.ts';

export async function writeAuditLog(params: {
  actorUserId?: number | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  details?: Record<string, unknown>;
  ipAddress?: string | null;
}) {
  try {
    await db.insert(auditLogs).values({
      actorUserId: params.actorUserId ?? null,
      action: params.action,
      resourceType: params.resourceType,
      resourceId: params.resourceId ?? null,
      detailsJson: params.details ? JSON.stringify(params.details) : null,
      ipAddress: params.ipAddress ?? null,
    });
  } catch (err) {
    console.error('Audit log insert skipped:', err);
  }
}

export async function ensureUserWorkspaceInitialized(userId: number, fullName: string) {
  await db
    .insert(userProfiles)
    .values({
      userId,
      homeCity: 'Bengaluru',
      homeState: 'Karnataka',
      sosHoldSeconds: 3,
      silentSosMode: false,
      shareLocationDuringSos: true,
      notifyContactsOnLowBattery: true,
    })
    .onConflictDoNothing();

  const existingDevices = await db
    .select()
    .from(devices)
    .where(eq(devices.userId, userId))
    .limit(1);

  if (existingDevices.length === 0) {
    const code = `SKH-SIM-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const [sim] = await db
      .insert(devices)
      .values({
        userId,
        deviceCode: code,
        deviceName: `${fullName.split(' ')[0] || 'Sakhi'} Band Simulator`,
        hardwareType: 'simulator',
        firmwareVersion: '2.4.1-sim',
        connectionStatus: 'connected',
        batteryLevel: 92,
        gpsStatus: 'locked',
        gsmSignal: 4,
        heartRateBpm: 72,
        lastSyncedAt: new Date(),
      })
      .returning();

    await db.insert(devicePairings).values({
      deviceId: sim.id,
      userId,
      pairingCode: code,
      status: 'paired',
    });

    await db.insert(locationHistory).values({
      userId,
      deviceId: sim.id,
      latitude: 12.9716,
      longitude: 77.5946,
      accuracyMeters: 8.5,
      source: 'simulator',
      addressLabel: 'MG Road Corridor, Bengaluru (Simulated)',
      isEmergencyTrack: false,
    });

    await db.insert(healthReadings).values({
      userId,
      deviceId: sim.id,
      heartRateBpm: 72,
      isAbnormal: false,
      source: 'simulator',
    });
  }
}

export async function getUserDashboardData(userId: number) {
  const [userRow] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  const [profile] = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);
  const userDevices = await db
    .select()
    .from(devices)
    .where(eq(devices.userId, userId))
    .orderBy(desc(devices.updatedAt));
  const contacts = await db
    .select()
    .from(emergencyContacts)
    .where(eq(emergencyContacts.userId, userId))
    .orderBy(desc(emergencyContacts.isPrimary), desc(emergencyContacts.createdAt));
  const recentIncidents = await db
    .select()
    .from(emergencyIncidents)
    .where(eq(emergencyIncidents.userId, userId))
    .orderBy(desc(emergencyIncidents.activatedAt))
    .limit(12);
  const recentAlerts = await db
    .select()
    .from(alerts)
    .where(eq(alerts.userId, userId))
    .orderBy(desc(alerts.createdAt))
    .limit(15);
  const recentLocations = await db
    .select()
    .from(locationHistory)
    .where(eq(locationHistory.userId, userId))
    .orderBy(desc(locationHistory.recordedAt))
    .limit(20);
  const recentHealth = await db
    .select()
    .from(healthReadings)
    .where(eq(healthReadings.userId, userId))
    .orderBy(desc(healthReadings.recordedAt))
    .limit(20);
  const recentNotifications = await db
    .select()
    .from(emergencyNotifications)
    .where(eq(emergencyNotifications.userId, userId))
    .orderBy(desc(emergencyNotifications.sentAt))
    .limit(20);
  const adminRows = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.userId, userId))
    .limit(1);

  const activeIncident =
    recentIncidents.find((i) => i.status === 'active' || i.status === 'acknowledged') ?? null;

  return {
    user: userRow
      ? {
          id: userRow.id,
          uid: userRow.uid,
          email: userRow.email,
          fullName: userRow.fullName,
          mobileNumber: userRow.mobileNumber,
          dateOfBirth: userRow.dateOfBirth,
          role: userRow.role,
          isAdmin: userRow.role === 'admin' || adminRows.length > 0,
          adminLevel: adminRows[0]?.adminLevel ?? null,
          phoneVerified: userRow.phoneVerified,
          isVerified: userRow.isVerified,
          createdAt: userRow.createdAt,
        }
      : null,
    profile: profile ?? null,
    devices: userDevices,
    primaryDevice: userDevices[0] ?? null,
    contacts,
    activeIncident,
    recentIncidents,
    recentAlerts,
    recentNotifications,
    latestLocation: recentLocations[0] ?? null,
    recentLocations,
    latestHealthReading: recentHealth[0] ?? null,
    recentHealth,
  };
}

export async function triggerSosIncident(params: {
  userId: number;
  deviceId?: number | null;
  triggerSource: string;
  isTest: boolean;
  latitude?: number | null;
  longitude?: number | null;
  accuracyMeters?: number | null;
  notes?: string | null;
}) {
  const userDevices = await db
    .select()
    .from(devices)
    .where(eq(devices.userId, params.userId))
    .limit(1);
  const device = params.deviceId
    ? (
        await db
          .select()
          .from(devices)
          .where(and(eq(devices.id, params.deviceId), eq(devices.userId, params.userId)))
          .limit(1)
      )[0] ?? userDevices[0]
    : userDevices[0];

  const [userRow] = await db.select().from(users).where(eq(users.id, params.userId)).limit(1);

  const [lastLoc] = await db
    .select()
    .from(locationHistory)
    .where(eq(locationHistory.userId, params.userId))
    .orderBy(desc(locationHistory.recordedAt))
    .limit(1);

  // Never fabricate default coordinates if no GPS fix or previous location exists
  const lat = params.latitude ?? lastLoc?.latitude ?? null;
  const lng = params.longitude ?? lastLoc?.longitude ?? null;
  const hasCoords = typeof lat === 'number' && typeof lng === 'number';
  const code = `SOS-${Date.now().toString(36).toUpperCase()}-${crypto
    .randomBytes(2)
    .toString('hex')
    .toUpperCase()}`;

  const [incident] = await db
    .insert(emergencyIncidents)
    .values({
      incidentCode: code,
      userId: params.userId,
      deviceId: device?.id ?? null,
      status: 'active',
      isTest: params.isTest,
      triggerSource: params.triggerSource,
      latitude: lat,
      longitude: lng,
      accuracyMeters: hasCoords ? (params.accuracyMeters ?? lastLoc?.accuracyMeters ?? null) : null,
      batteryAtTrigger: device?.batteryLevel ?? null,
      notes: params.notes ?? null,
    })
    .returning();

  if (device && !params.isTest) {
    await db
      .update(devices)
      .set({ connectionStatus: 'emergency_active', updatedAt: new Date() })
      .where(eq(devices.id, device.id));
  }

  const locationSource =
    params.triggerSource === 'wearable_hardware' || params.triggerSource === 'wearable_fall_sensor'
      ? 'hardware_gps'
      : params.triggerSource === 'wearable_sim'
        ? 'simulator'
        : 'browser_gps';

  if (hasCoords) {
    await db.insert(locationHistory).values({
      userId: params.userId,
      deviceId: device?.id ?? null,
      incidentId: incident.id,
      latitude: lat,
      longitude: lng,
      accuracyMeters: params.accuracyMeters ?? lastLoc?.accuracyMeters ?? null,
      source: locationSource,
      addressLabel: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
      isEmergencyTrack: !params.isTest,
    });
  }

  const contacts = await db
    .select()
    .from(emergencyContacts)
    .where(eq(emergencyContacts.userId, params.userId));

  const createdNotifications: Array<{
    id: number;
    channel: string;
    recipientName: string;
    recipientTarget: string;
    isTest: boolean;
  }> = [];

  const coordsText = hasCoords ? `${lat.toFixed(4)}, ${lng.toFixed(4)}` : 'GPS unavailable';

  for (const contact of contacts) {
    if (contact.notifyViaSms) {
      const [row] = await db
        .insert(emergencyNotifications)
        .values({
          incidentId: incident.id,
          userId: params.userId,
          contactId: contact.id,
          channel: 'sms',
          recipientName: contact.name,
          recipientTarget: contact.phoneNumber,
          deliveryStatus: 'queued',
          payloadSummary: `${params.isTest ? '[TEST] ' : ''}Queued SOS alert (${code}) · ${coordsText}`,
          isTest: params.isTest,
        })
        .returning();
      createdNotifications.push({
        id: row.id,
        channel: row.channel,
        recipientName: row.recipientName,
        recipientTarget: row.recipientTarget,
        isTest: row.isTest,
      });
    }
    if (contact.notifyViaEmail && contact.email) {
      const [row] = await db
        .insert(emergencyNotifications)
        .values({
          incidentId: incident.id,
          userId: params.userId,
          contactId: contact.id,
          channel: 'email',
          recipientName: contact.name,
          recipientTarget: contact.email,
          deliveryStatus: 'queued',
          payloadSummary: `${params.isTest ? '[TEST] ' : ''}Queued SOS email (${code}) · ${coordsText}`,
          isTest: params.isTest,
        })
        .returning();
      createdNotifications.push({
        id: row.id,
        channel: row.channel,
        recipientName: row.recipientName,
        recipientTarget: row.recipientTarget,
        isTest: row.isTest,
      });
    }
  }

  const notificationSummary = await dispatchQueuedNotifications({
    notifications: createdNotifications,
    alert: {
      incidentCode: code,
      userName: userRow?.fullName || 'SAKHI Member',
      triggerSource: params.triggerSource,
      latitude: lat,
      longitude: lng,
      isTest: params.isTest,
      activatedAt: incident.activatedAt,
    },
  });

  const [createdAlert] = await db
    .insert(alerts)
    .values({
      alertCode: `ALT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      userId: params.userId,
      deviceId: device?.id ?? null,
      incidentId: incident.id,
      category: params.isTest ? 'test_sos' : 'sos',
      severity: params.isTest ? 'warning' : 'critical',
      title: params.isTest ? 'Test SOS Triggered' : 'Emergency SOS Activated',
      description: `Incident ${code} triggered via ${params.triggerSource.replace(/_/g, ' ')}. Alerts — sent: ${notificationSummary.sent}, unconfigured: ${notificationSummary.unconfigured}, failed: ${notificationSummary.failed}, simulated: ${notificationSummary.simulated}.`,
      status: 'unread',
    })
    .returning();

  return {
    incident,
    alert: createdAlert,
    notifiedCount: notificationSummary.sent,
    notificationSummary,
  };
}

export async function getAdminOverviewData() {
  const [{ count: userCount }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(users);
  const [{ count: deviceCount }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(devices);
  const [{ count: activeSosCount }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(emergencyIncidents)
    .where(inArray(emergencyIncidents.status, ['active', 'acknowledged']));

  const allUsers = await db
    .select({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
      mobileNumber: users.mobileNumber,
      role: users.role,
      isVerified: users.isVerified,
      phoneVerified: users.phoneVerified,
      accountStatus: users.accountStatus,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(desc(users.createdAt))
    .limit(100);

  const allDevices = await db
    .select()
    .from(devices)
    .orderBy(desc(devices.updatedAt))
    .limit(100);

  const allIncidents = await db
    .select()
    .from(emergencyIncidents)
    .orderBy(desc(emergencyIncidents.activatedAt))
    .limit(100);

  const recentAuditLogs = await db
    .select()
    .from(auditLogs)
    .orderBy(desc(auditLogs.createdAt))
    .limit(60);

  const inquiries = await db
    .select()
    .from(contactInquiries)
    .orderBy(desc(contactInquiries.createdAt))
    .limit(50);

  return {
    summary: {
      totalUsers: userCount,
      totalDevices: deviceCount,
      activeIncidents: activeSosCount,
    },
    users: allUsers,
    devices: allDevices,
    incidents: allIncidents,
    auditLogs: recentAuditLogs,
    inquiries,
  };
}
