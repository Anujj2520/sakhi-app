import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  DEFAULT_VOICE_SETTINGS,
  type SosVoiceSettings,
  type VoiceAlertLanguage,
} from './sos-audio.ts';
import { OperationType, auth, db, handleFirestoreError } from './firebase.ts';

// Constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const BLUEPRINT_ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;
export const MAX_ID_LENGTH = 128;
export const MAX_DISPLAY_NAME_LENGTH = 100;
export const MAX_MESSAGE_LENGTH = 500;
export const MAX_CHECKIN_NOTE_LENGTH = 300;
const ALLOWED_LANGUAGES: ReadonlySet<VoiceAlertLanguage> = new Set(['bilingual', 'hi-IN', 'en-IN']);

export interface CloudVoiceAlertPreference {
  enabled: boolean;
  playSiren: boolean;
  repeatUntilStopped: boolean;
  language: VoiceAlertLanguage;
  customMessageEn: string;
  customMessageHi: string;
}

export interface SosCheckinItem {
  id: string;
  ownerId: string;
  status: 'active' | 'test' | 'resolved';
  isTest: boolean;
  note: string;
}

function clampString(value: string, fallback: string, maxLen: number): string {
  const trimmed = value.trim();
  const base = trimmed.length > 0 ? trimmed : fallback;
  return base.slice(0, maxLen);
}

function isValidBlueprintId(id: string): boolean {
  return id.length > 0 && id.length <= MAX_ID_LENGTH && BLUEPRINT_ID_PATTERN.test(id);
}

export function getVerifiedFirebaseUid(): string | null {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || !isValidBlueprintId(user.uid)) return null;
  return user.uid;
}

export function sanitizeVoicePrefs(settings: SosVoiceSettings): CloudVoiceAlertPreference {
  const language: VoiceAlertLanguage = ALLOWED_LANGUAGES.has(settings.language)
    ? settings.language
    : 'bilingual';

  return {
    enabled: Boolean(settings.enabled),
    playSiren: Boolean(settings.playSiren),
    repeatUntilStopped: Boolean(settings.repeatUntilStopped),
    language,
    customMessageEn: clampString(
      settings.customMessageEn,
      DEFAULT_VOICE_SETTINGS.customMessageEn,
      MAX_MESSAGE_LENGTH,
    ),
    customMessageHi: clampString(
      settings.customMessageHi,
      DEFAULT_VOICE_SETTINGS.customMessageHi,
      MAX_MESSAGE_LENGTH,
    ),
  };
}

export function areVoicePrefsEqual(
  a: CloudVoiceAlertPreference,
  b: CloudVoiceAlertPreference,
): boolean {
  return (
    a.enabled === b.enabled &&
    a.playSiren === b.playSiren &&
    a.repeatUntilStopped === b.repeatUntilStopped &&
    a.language === b.language &&
    a.customMessageEn === b.customMessageEn &&
    a.customMessageHi === b.customMessageHi
  );
}

export async function ensureParentSafetyProfile(uid: string): Promise<void> {
  if (!isValidBlueprintId(uid)) return;
  const profilePath = `users/${uid}`;
  const profileRef = doc(db, 'users', uid);

  try {
    const snap = await getDoc(profileRef);
    if (snap.exists()) return;

    const rawName = auth.currentUser?.displayName || 'SAKHI User';
    const displayName = clampString(rawName, 'SAKHI User', MAX_DISPLAY_NAME_LENGTH);

    await setDoc(profileRef, {
      ownerId: uid,
      displayName,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profilePath);
  }
}

export async function loadCloudVoicePreferences(): Promise<CloudVoiceAlertPreference | null> {
  await auth.authStateReady();
  const uid = getVerifiedFirebaseUid();
  if (!uid) return null;

  const prefPath = `users/${uid}/voicePreferences/default`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'voicePreferences', 'default'));
    if (!snap.exists()) return null;

    const data = snap.data();
    const language = ALLOWED_LANGUAGES.has(data.language as VoiceAlertLanguage)
      ? (data.language as VoiceAlertLanguage)
      : 'bilingual';

    return {
      enabled: typeof data.enabled === 'boolean' ? data.enabled : DEFAULT_VOICE_SETTINGS.enabled,
      playSiren:
        typeof data.playSiren === 'boolean' ? data.playSiren : DEFAULT_VOICE_SETTINGS.playSiren,
      repeatUntilStopped:
        typeof data.repeatUntilStopped === 'boolean'
          ? data.repeatUntilStopped
          : DEFAULT_VOICE_SETTINGS.repeatUntilStopped,
      language,
      customMessageEn:
        typeof data.customMessageEn === 'string' && data.customMessageEn.trim().length > 0
          ? data.customMessageEn.slice(0, MAX_MESSAGE_LENGTH)
          : DEFAULT_VOICE_SETTINGS.customMessageEn,
      customMessageHi:
        typeof data.customMessageHi === 'string' && data.customMessageHi.trim().length > 0
          ? data.customMessageHi.slice(0, MAX_MESSAGE_LENGTH)
          : DEFAULT_VOICE_SETTINGS.customMessageHi,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, prefPath);
  }
}

export async function saveCloudVoicePreferences(
  settings: SosVoiceSettings,
): Promise<CloudVoiceAlertPreference | null> {
  await auth.authStateReady();
  const uid = getVerifiedFirebaseUid();
  if (!uid) return null;

  const sanitized = sanitizeVoicePrefs(settings);
  await ensureParentSafetyProfile(uid);

  const prefPath = `users/${uid}/voicePreferences/default`;
  const prefRef = doc(db, 'users', uid, 'voicePreferences', 'default');

  try {
    const snap = await getDoc(prefRef);
    if (!snap.exists()) {
      await setDoc(prefRef, {
        ownerId: uid,
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(prefRef, {
        enabled: sanitized.enabled,
        playSiren: sanitized.playSiren,
        repeatUntilStopped: sanitized.repeatUntilStopped,
        language: sanitized.language,
        customMessageEn: sanitized.customMessageEn,
        customMessageHi: sanitized.customMessageHi,
        updatedAt: serverTimestamp(),
      });
    }
    return sanitized;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, prefPath);
  }
}

export async function logCloudSosCheckin(input: {
  id: string;
  isTest: boolean;
  note: string;
}): Promise<void> {
  await auth.authStateReady();
  const uid = getVerifiedFirebaseUid();
  if (!uid || !isValidBlueprintId(input.id)) return;

  await ensureParentSafetyProfile(uid);

  const checkinPath = `users/${uid}/sosCheckins/${input.id}`;
  const checkinRef = doc(db, 'users', uid, 'sosCheckins', input.id);
  const safeNote = input.note.trim().slice(0, MAX_CHECKIN_NOTE_LENGTH);

  try {
    await setDoc(checkinRef, {
      ownerId: uid,
      status: input.isTest ? 'test' : 'active',
      isTest: Boolean(input.isTest),
      note: safeNote,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, checkinPath);
  }
}

export async function listRecentCloudCheckins(maxResults = 10): Promise<SosCheckinItem[]> {
  await auth.authStateReady();
  const uid = getVerifiedFirebaseUid();
  if (!uid) return [];

  const path = `users/${uid}/sosCheckins`;
  try {
    const q = query(
      collection(db, 'users', uid, 'sosCheckins'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(Math.min(Math.max(1, maxResults), 25)),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId ?? uid),
        status:
          data.status === 'active' || data.status === 'resolved' || data.status === 'test'
            ? data.status
            : 'test',
        isTest: Boolean(data.isTest),
        note: typeof data.note === 'string' ? data.note.slice(0, MAX_CHECKIN_NOTE_LENGTH) : '',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
