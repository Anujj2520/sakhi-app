import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

// 1. users
export const users = pgTable(
  'users',
  {
    id: serial('id').primaryKey(),
    uid: text('uid').notNull().unique(),
    email: text('email').notNull().unique(),
    fullName: text('full_name').notNull(),
    mobileNumber: text('mobile_number'),
    passwordHash: text('password_hash'),
    dateOfBirth: text('date_of_birth'),
    role: text('role').notNull().default('user'), // 'user' | 'admin' | 'responder'
    isVerified: boolean('is_verified').notNull().default(false),
    phoneVerified: boolean('phone_verified').notNull().default(false),
    termsAcceptedAt: timestamp('terms_accepted_at'),
    accountStatus: text('account_status').notNull().default('active'), // 'active' | 'suspended' | 'deleted'
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('users_uid_idx').on(table.uid),
    index('users_email_idx').on(table.email),
  ],
);

// 2. user_profiles
export const userProfiles = pgTable('user_profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  bloodGroup: text('blood_group'),
  medicalNotes: text('medical_notes'),
  homeCity: text('home_city'),
  homeState: text('home_state'),
  sosHoldSeconds: integer('sos_hold_seconds').notNull().default(3),
  silentSosMode: boolean('silent_sos_mode').notNull().default(false),
  shareLocationDuringSos: boolean('share_location_during_sos').notNull().default(true),
  notifyContactsOnLowBattery: boolean('notify_contacts_on_low_battery').notNull().default(true),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 3. emergency_contacts
export const emergencyContacts = pgTable(
  'emergency_contacts',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    name: text('name').notNull(),
    relationship: text('relationship').notNull(),
    phoneNumber: text('phone_number').notNull(),
    email: text('email'),
    isPrimary: boolean('is_primary').notNull().default(false),
    isVerified: boolean('is_verified').notNull().default(false),
    notifyViaSms: boolean('notify_via_sms').notNull().default(true),
    notifyViaEmail: boolean('notify_via_email').notNull().default(true),
    notifyViaPush: boolean('notify_via_push').notNull().default(true),
    lastTestNotifiedAt: timestamp('last_test_notified_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('emergency_contacts_user_id_idx').on(table.userId)],
);

// 4. devices
export const devices = pgTable(
  'devices',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
    deviceCode: text('device_code').notNull().unique(),
    deviceName: text('device_name').notNull(),
    hardwareType: text('hardware_type').notNull().default('simulator'), // 'wearable' | 'simulator'
    firmwareVersion: text('firmware_version').notNull().default('2.4.1-sim'),
    connectionStatus: text('connection_status').notNull().default('disconnected'), // 'connected' | 'disconnected' | 'low_battery' | 'emergency_active'
    batteryLevel: integer('battery_level').notNull().default(88),
    gpsStatus: text('gps_status').notNull().default('locked'), // 'locked' | 'searching' | 'unavailable'
    gsmSignal: integer('gsm_signal').notNull().default(4),
    heartRateBpm: integer('heart_rate_bpm'),
    lastSyncedAt: timestamp('last_synced_at').defaultNow(),
    deviceApiKeyHash: text('device_api_key_hash'),
    sosButtonHoldMs: integer('sos_button_hold_ms').notNull().default(3000),
    lowBatteryThreshold: integer('low_battery_threshold').notNull().default(20),
    vibrationAlerts: boolean('vibration_alerts').notNull().default(true),
    ledIndicatorEnabled: boolean('led_indicator_enabled').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('devices_user_id_idx').on(table.userId),
    index('devices_code_idx').on(table.deviceCode),
  ],
);

// 5. device_pairings
export const devicePairings = pgTable(
  'device_pairings',
  {
    id: serial('id').primaryKey(),
    deviceId: integer('device_id')
      .references(() => devices.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    pairingCode: text('pairing_code').notNull(),
    status: text('status').notNull().default('paired'), // 'paired' | 'unpaired'
    pairedAt: timestamp('paired_at').defaultNow().notNull(),
    unpairedAt: timestamp('unpaired_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('device_pairings_user_idx').on(table.userId)],
);

// 6. device_telemetry
export const deviceTelemetry = pgTable(
  'device_telemetry',
  {
    id: serial('id').primaryKey(),
    deviceId: integer('device_id')
      .references(() => devices.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    batteryLevel: integer('battery_level').notNull(),
    gsmSignal: integer('gsm_signal').notNull(),
    gpsAccuracyMeters: doublePrecision('gps_accuracy_meters'),
    heartRateBpm: integer('heart_rate_bpm'),
    temperatureC: doublePrecision('temperature_c'),
    stepCount: integer('step_count'),
    sourceMode: text('source_mode').notNull().default('simulator'), // 'simulator' | 'hardware_api'
    recordedAt: timestamp('recorded_at').defaultNow().notNull(),
  },
  (table) => [index('device_telemetry_device_idx').on(table.deviceId)],
);

// 8. emergency_incidents (defined before locationHistory/alerts so FK works)
export const emergencyIncidents = pgTable(
  'emergency_incidents',
  {
    id: serial('id').primaryKey(),
    incidentCode: text('incident_code').notNull().unique(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    deviceId: integer('device_id').references(() => devices.id, { onDelete: 'set null' }),
    status: text('status').notNull().default('active'), // 'active' | 'acknowledged' | 'responding' | 'resolved' | 'cancelled'
    isTest: boolean('is_test').notNull().default(false),
    triggerSource: text('trigger_source').notNull().default('web_sos_button'), // 'web_sos_button' | 'wearable_button' | 'simulator'
    latitude: doublePrecision('latitude'),
    longitude: doublePrecision('longitude'),
    accuracyMeters: doublePrecision('accuracy_meters'),
    batteryAtTrigger: integer('battery_at_trigger'),
    notes: text('notes'),
    resolutionNotes: text('resolution_notes'),
    resolvedByUserId: integer('resolved_by_user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    activatedAt: timestamp('activated_at').defaultNow().notNull(),
    acknowledgedAt: timestamp('acknowledged_at'),
    resolvedAt: timestamp('resolved_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('incidents_user_id_idx').on(table.userId),
    index('incidents_status_idx').on(table.status),
  ],
);

// 7. location_history
export const locationHistory = pgTable(
  'location_history',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    deviceId: integer('device_id').references(() => devices.id, { onDelete: 'set null' }),
    incidentId: integer('incident_id').references(() => emergencyIncidents.id, {
      onDelete: 'set null',
    }),
    latitude: doublePrecision('latitude').notNull(),
    longitude: doublePrecision('longitude').notNull(),
    accuracyMeters: doublePrecision('accuracy_meters'),
    source: text('source').notNull().default('browser_gps'), // 'browser_gps' | 'wearable_gps' | 'simulator'
    addressLabel: text('address_label'),
    isEmergencyTrack: boolean('is_emergency_track').notNull().default(false),
    recordedAt: timestamp('recorded_at').defaultNow().notNull(),
  },
  (table) => [
    index('location_history_user_idx').on(table.userId),
    index('location_history_incident_idx').on(table.incidentId),
  ],
);

// 9. emergency_notifications
export const emergencyNotifications = pgTable(
  'emergency_notifications',
  {
    id: serial('id').primaryKey(),
    incidentId: integer('incident_id').references(() => emergencyIncidents.id, {
      onDelete: 'cascade',
    }),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    contactId: integer('contact_id').references(() => emergencyContacts.id, {
      onDelete: 'set null',
    }),
    channel: text('channel').notNull(), // 'realtime_ws' | 'sms_gateway' | 'email_gateway'
    recipientName: text('recipient_name').notNull(),
    recipientTarget: text('recipient_target').notNull(),
    deliveryStatus: text('delivery_status').notNull().default('dispatched'),
    payloadSummary: text('payload_summary').notNull(),
    isTest: boolean('is_test').notNull().default(false),
    sentAt: timestamp('sent_at').defaultNow().notNull(),
  },
  (table) => [index('emergency_notifications_incident_idx').on(table.incidentId)],
);

// 10. alerts
export const alerts = pgTable(
  'alerts',
  {
    id: serial('id').primaryKey(),
    alertCode: text('alert_code').notNull().unique(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    deviceId: integer('device_id').references(() => devices.id, { onDelete: 'set null' }),
    incidentId: integer('incident_id').references(() => emergencyIncidents.id, {
      onDelete: 'set null',
    }),
    category: text('category').notNull(), // 'sos_emergency' | 'low_battery' | 'device_disconnected' | 'location_update' | 'health_sensor_alert' | 'system_notification'
    severity: text('severity').notNull().default('info'), // 'critical' | 'warning' | 'info'
    title: text('title').notNull(),
    description: text('description').notNull(),
    status: text('status').notNull().default('unread'), // 'unread' | 'read' | 'acknowledged' | 'resolved'
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('alerts_user_idx').on(table.userId),
    index('alerts_category_idx').on(table.category),
  ],
);

// 11. health_readings
export const healthReadings = pgTable(
  'health_readings',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    deviceId: integer('device_id').references(() => devices.id, { onDelete: 'set null' }),
    heartRateBpm: integer('heart_rate_bpm').notNull(),
    isAbnormal: boolean('is_abnormal').notNull().default(false),
    abnormalityReason: text('abnormality_reason'),
    source: text('source').notNull().default('simulator'), // 'simulator' | 'wearable_sensor'
    recordedAt: timestamp('recorded_at').defaultNow().notNull(),
  },
  (table) => [index('health_readings_user_idx').on(table.userId)],
);

// 12. user_sessions
export const userSessions = pgTable(
  'user_sessions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    sessionTokenHash: text('session_token_hash').notNull().unique(),
    authProvider: text('auth_provider').notNull(), // 'firebase_google' | 'firebase_phone' | 'email_password'
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    expiresAt: timestamp('expires_at').notNull(),
    revokedAt: timestamp('revoked_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('user_sessions_user_idx').on(table.userId)],
);

// 13. admin_users
export const adminUsers = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  adminLevel: text('admin_level').notNull().default('operations_admin'), // 'super_admin' | 'operations_admin' | 'dispatcher'
  canManageUsers: boolean('can_manage_users').notNull().default(true),
  canManageDevices: boolean('can_manage_devices').notNull().default(true),
  canUpdateIncidents: boolean('can_update_incidents').notNull().default(true),
  assignedRegion: text('assigned_region').default('India National'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 14. audit_logs
export const auditLogs = pgTable(
  'audit_logs',
  {
    id: serial('id').primaryKey(),
    actorUserId: integer('actor_user_id').references(() => users.id, { onDelete: 'set null' }),
    action: text('action').notNull(),
    resourceType: text('resource_type').notNull(),
    resourceId: text('resource_id'),
    detailsJson: text('details_json'),
    ipAddress: text('ip_address'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('audit_logs_actor_idx').on(table.actorUserId)],
);

// Public contact inquiries
export const contactInquiries = pgTable('contact_inquiries', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  organization: text('organization'),
  topic: text('topic').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('new'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(userProfiles, {
    fields: [users.id],
    references: [userProfiles.userId],
  }),
  adminRecord: one(adminUsers, {
    fields: [users.id],
    references: [adminUsers.userId],
  }),
  contacts: many(emergencyContacts),
  devices: many(devices),
  incidents: many(emergencyIncidents),
  alerts: many(alerts),
  locations: many(locationHistory),
  healthReadings: many(healthReadings),
}));

export const emergencyContactsRelations = relations(emergencyContacts, ({ one }) => ({
  user: one(users, {
    fields: [emergencyContacts.userId],
    references: [users.id],
  }),
}));

export const devicesRelations = relations(devices, ({ one, many }) => ({
  user: one(users, {
    fields: [devices.userId],
    references: [users.id],
  }),
  telemetry: many(deviceTelemetry),
}));

export const emergencyIncidentsRelations = relations(emergencyIncidents, ({ one, many }) => ({
  user: one(users, {
    fields: [emergencyIncidents.userId],
    references: [users.id],
  }),
  device: one(devices, {
    fields: [emergencyIncidents.deviceId],
    references: [devices.id],
  }),
  notifications: many(emergencyNotifications),
}));
