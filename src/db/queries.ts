import crypto from 'node:crypto';
import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  adminUsers,
  alerts,
  auditLogs,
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
  users,
} from './schema.ts';

function wrapDbError(context: string, error: unknown): never {
  console.error(`Database error (${context}):`, error);
  throw new Error('Database operation failed. Please try again.', { cause: error });
}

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
  } catch (error) {
    console.error('Audit log insert warning:', error);
  }
}

export async function ensureUserWorkspaceInitialized(userId: number, fullName: string) {
  try {
    const profileRows = await db
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.userId, userId))
      .limit(1);

    if (profileRows.length === 0) {
      await db
        .insert(userProfiles)
        .values({
          userId,
          homeCity: 'Bengaluru',
          homeState: 'Karnataka',
          sosHoldSeconds: 3,
          shareLocationDuringSos: true,
          notifyContactsOnLowBattery: true,
        })
        .onConflictDoNothing();
    }

    // Ensure user has a clearly labelled wearable simulator ready for testing if they have no devices yet
    const existingDevices = await db
      .select()
      .from(devices)
      .where(eq(devices.userId, userId))
      .limit(1);

    if (existingDevices.length === 0) {
      const codeSuffix = String(1000 + (userId % 8999));
      const deviceCode = `SKH-SIM-${userId}-${codeSuffix}`;
      const [simDevice] = await db
        .insert(devices)
        .values({
          userId,
          deviceCode,
          deviceName: `${fullName.split(' ')[0]}'s Sakhi Simulator Band`,
          hardwareType: 'simulator',
          firmwareVersion: '2.4.1-sim',
          connectionStatus: 'disconnected',
          batteryLevel: 92,
          gpsStatus: 'locked',
          gsmSignal: 4,
          heartRateBpm: 72,
          lastSyncedAt: new Date(),
        })
        .onConflictDoNothing()
        .returning();

      if (simDevice) {
        await db.insert(devicePairings).values({
          deviceId: simDevice.id,
          userId,
          pairingCode: `PAIR-${codeSuffix}`,
          status: 'paired',
        });

        await db.insert(alerts).values({
          alertCode: `ALT-${Date.now()}-${userId}`,
          userId,
          deviceId: simDevice.id,
          category: 'system_notification',
          severity: 'info',
          title: 'Wearable Simulator Provisioned',
          description:
            'A virtual Sakhi Band simulator is ready for testing SOS, GPS, and heart-rate events.',
          status: 'unread',
        });
      }
    }
  } catch (error) {
    wrapDbError('ensureUserWorkspaceInitialized', error);
  }
}

export async function getUserDashboardData(userId: number) {
  try {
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
      .orderBy(desc(emergencyContacts.isPrimary), emergencyContacts.createdAt);
    const recentIncidents = await db
      .select()
      .from(emergencyIncidents)
      .where(eq(emergencyIncidents.userId, userId))
      .orderBy(desc(emergencyIncidents.activatedAt))
      .limit(10);
    const recentAlerts = await db
      .select()
      .from(alerts)
      .where(eq(alerts.userId, userId))
      .orderBy(desc(alerts.createdAt))
      .limit(10);
    const latestLocations = await db
      .select()
      .from(locationHistory)
      .where(eq(locationHistory.userId, userId))
      .orderBy(desc(locationHistory.recordedAt))
      .limit(10);
    const recentHealth = await db
      .select()
      .from(healthReadings)
      .where(eq(healthReadings.userId, userId))
      .orderBy(desc(healthReadings.recordedAt))
      .limit(10);

    const activeIncident =
      recentIncidents.find((inc) =>
        ['active', 'acknowledged', 'responding'].includes(inc.status),
      ) || null;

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
            phoneVerified: userRow.phoneVerified,
            isVerified: userRow.isVerified,
            createdAt: userRow.createdAt,
          }
        : null,
      profile: profile || null,
      devices: userDevices,
      primaryDevice: userDevices[0] || null,
      contacts,
      activeIncident,
      recentIncidents,
      recentAlerts,
      latestLocation: latestLocations[0] || null,
      recentLocations: latestLocations,
      latestHealthReading: recentHealth[0] || null,
      recentHealth,
    };
  } catch (error) {
    wrapDbError('getUserDashboardData', error);
  }
}

export async function triggerSosIncident(params: {
  userId: number;
  deviceId?: number | null;
  isTest: boolean;
  triggerSource: 'web_sos_button' | 'wearable_button' | 'simulator';
  latitude?: number | null;
  longitude?: number | null;
  accuracyMeters?: number | null;
  notes?: string | null;
}) {
  try {
    const [user] = await db.select().from(users).where(eq(users.id, params.userId)).limit(1);
    if (!user) throw new Error('User not found');

    const userDevices = await db
      .select()
      .from(devices)
      .where(eq(devices.userId, params.userId))
      .orderBy(desc(devices.updatedAt));
    const targetDevice =
      (params.deviceId
        ? userDevices.find((d) => d.id === params.deviceId)
        : userDevices[0]) || null;

    const codePrefix = params.isTest ? 'TEST' : 'SOS';
    const incidentCode = `${codePrefix}-${new Date().getFullYear()}-${crypto
      .randomBytes(3)
      .toString('hex')
      .toUpperCase()}`;

    const [incident] = await db
      .insert(emergencyIncidents)
      .values({
        incidentCode,
        userId: params.userId,
        deviceId: targetDevice?.id ?? null,
        status: 'active',
        isTest: params.isTest,
        triggerSource: params.triggerSource,
        latitude: params.latitude ?? null,
        longitude: params.longitude ?? null,
        accuracyMeters: params.accuracyMeters ?? null,
        batteryAtTrigger: targetDevice?.batteryLevel ?? null,
        notes: params.notes ?? null,
        activatedAt: new Date(),
      })
      .returning();

    if (params.latitude != null && params.longitude != null) {
      await db.insert(locationHistory).values({
        userId: params.userId,
        deviceId: targetDevice?.id ?? null,
        incidentId: incident.id,
        latitude: params.latitude,
        longitude: params.longitude,
        accuracyMeters: params.accuracyMeters ?? null,
        source: params.triggerSource === 'simulator' ? 'simulator' : 'browser_gps',
        isEmergencyTrack: !params.isTest,
      });
    }

    if (targetDevice && !params.isTest) {
      await db
        .update(devices)
        .set({
          connectionStatus: 'emergency_active',
          lastSyncedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(devices.id, targetDevice.id));
    }

    const contacts = await db
      .select()
      .from(emergencyContacts)
      .where(eq(emergencyContacts.userId, params.userId));

    const mapsUrl =
      params.latitude != null && params.longitude != null
        ? `https://www.google.com/maps?q=${params.latitude},${params.longitude}`
        : 'Location unavailable';

    const notificationSummary = `${
      params.isTest ? '[TEST ALERT] ' : '[EMERGENCY SOS] '
    }${user.fullName} triggered ${incidentCode}. Location: ${mapsUrl}${
      targetDevice ? ` · Battery: ${targetDevice.batteryLevel}%` : ''
    }`;

    const createdNotifications = [];
    for (const contact of contacts) {
      const hasSmsGateway = Boolean(process.env['TWILIO_ACCOUNT_SID'] || process.env['MSG91_AUTH_KEY']);
      const [notif] = await db
        .insert(emergencyNotifications)
        .values({
          incidentId: incident.id,
          userId: params.userId,
          contactId: contact.id,
          channel: contact.notifyViaSms ? 'sms_gateway' : 'realtime_ws',
          recipientName: contact.name,
          recipientTarget: contact.phoneNumber,
          deliveryStatus: hasSmsGateway ? 'dispatched' : 'realtime_dispatched',
          payloadSummary: notificationSummary,
          isTest: params.isTest,
        })
        .returning();
      createdNotifications.push(notif);
    }

    const [alert] = await db
      .insert(alerts)
      .values({
        alertCode: `ALT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        userId: params.userId,
        deviceId: targetDevice?.id ?? null,
        incidentId: incident.id,
        category: 'sos_emergency',
        severity: params.isTest ? 'warning' : 'critical',
        title: params.isTest
          ? `Test SOS Triggered (${incidentCode})`
          : `Emergency SOS Activated (${incidentCode})`,
        description: notificationSummary,
        status: 'unread',
      })
      .returning();

    await writeAuditLog({
      actorUserId: params.userId,
      action: params.isTest ? 'SOS_TEST_TRIGGERED' : 'SOS_EMERGENCY_TRIGGERED',
      resourceType: 'emergency_incident',
      resourceId: String(incident.id),
      details: { incidentCode, isTest: params.isTest, triggerSource: params.triggerSource },
    });

    return { incident, notifications: createdNotifications, alert, userName: user.fullName };
  } catch (error) {
    wrapDbError('triggerSosIncident', error);
  }
}

export async function getAdminOverviewData() {
  try {
    const [totalUsersRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(users);
    const [activeDevicesRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(devices)
      .where(inArray(devices.connectionStatus, ['connected', 'emergency_active', 'low_battery']));
    const [disconnectedDevicesRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(devices)
      .where(eq(devices.connectionStatus, 'disconnected'));
    const [totalIncidentsRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(emergencyIncidents);
    const [activeEmergenciesRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(emergencyIncidents)
      .where(
        and(
          inArray(emergencyIncidents.status, ['active', 'acknowledged', 'responding']),
          eq(emergencyIncidents.isTest, false),
        ),
      );
    const [resolvedEmergenciesRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(emergencyIncidents)
      .where(inArray(emergencyIncidents.status, ['resolved', 'cancelled']));

    const allUsers = await db
      .select({
        id: users.id,
        uid: users.uid,
        email: users.email,
        fullName: users.fullName,
        mobileNumber: users.mobileNumber,
        role: users.role,
        phoneVerified: users.phoneVerified,
        accountStatus: users.accountStatus,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(100);

    const allDevices = await db
      .select({
        device: devices,
        ownerName: users.fullName,
        ownerEmail: users.email,
      })
      .from(devices)
      .leftJoin(users, eq(devices.userId, users.id))
      .orderBy(desc(devices.updatedAt))
      .limit(100);

    const allIncidents = await db
      .select({
        incident: emergencyIncidents,
        userName: users.fullName,
        userEmail: users.email,
        userMobile: users.mobileNumber,
      })
      .from(emergencyIncidents)
      .innerJoin(users, eq(emergencyIncidents.userId, users.id))
      .orderBy(desc(emergencyIncidents.activatedAt))
      .limit(100);

    const allAlerts = await db
      .select({
        alert: alerts,
        userName: users.fullName,
        userEmail: users.email,
      })
      .from(alerts)
      .innerJoin(users, eq(alerts.userId, users.id))
      .orderBy(desc(alerts.createdAt))
      .limit(100);

    const recentAuditLogs = await db
      .select({
        log: auditLogs,
        actorName: users.fullName,
      })
      .from(auditLogs)
      .leftJoin(users, eq(auditLogs.actorUserId, users.id))
      .orderBy(desc(auditLogs.createdAt))
      .limit(50);

    const inquiries = await db
      .select()
      .from(contactInquiries)
      .orderBy(desc(contactInquiries.createdAt))
      .limit(50);

    return {
      metrics: {
        totalUsers: totalUsersRow?.count ?? 0,
        activeDevices: activeDevicesRow?.count ?? 0,
        disconnectedDevices: disconnectedDevicesRow?.count ?? 0,
        totalIncidents: totalIncidentsRow?.count ?? 0,
        activeEmergencies: activeEmergenciesRow?.count ?? 0,
        resolvedEmergencies: resolvedEmergenciesRow?.count ?? 0,
      },
      users: allUsers,
      devices: allDevices.map((r) => ({
        ...r.device,
        ownerName: r.ownerName,
        ownerEmail: r.ownerEmail,
      })),
      incidents: allIncidents.map((r) => ({
        ...r.incident,
        userName: r.userName,
        userEmail: r.userEmail,
        userMobile: r.userMobile,
      })),
      alerts: allAlerts.map((r) => ({
        ...r.alert,
        userName: r.userName,
        userEmail: r.userEmail,
      })),
      auditLogs: recentAuditLogs.map((r) => ({
        ...r.log,
        actorName: r.actorName,
      })),
      inquiries,
    };
  } catch (error) {
    wrapDbError('getAdminOverviewData', error);
  }
}
