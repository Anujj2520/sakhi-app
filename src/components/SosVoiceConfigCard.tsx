import { useEffect, useRef, useState } from 'react';
import { Cloud, CloudOff, Mic, Play, Square, Trash2, Volume2, VolumeX } from 'lucide-react';
import {
  type CloudVoiceAlertPreference,
  MAX_MESSAGE_LENGTH,
  areVoicePrefsEqual,
  getVerifiedFirebaseUid,
  loadCloudVoicePreferences,
  logCloudSosCheckin,
  sanitizeVoicePrefs,
  saveCloudVoicePreferences,
} from '../lib/firestore-sync.ts';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../lib/firebase.ts';
import {
  type SosVoiceSettings,
  type VoiceAlertLanguage,
  loadSosVoiceSettings,
  playSosVoiceAlert,
  saveSosVoiceSettings,
  stopSosVoiceAlert,
  subscribeSosAudioState,
} from '../lib/sos-audio.ts';

type SyncState = 'local' | 'loading' | 'syncing' | 'synced' | 'error';

export function SosVoiceConfigCard() {
  const [settings, setSettings] = useState<SosVoiceSettings>(() => loadSosVoiceSettings());
  const [playing, setPlaying] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordError, setRecordError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [syncState, setSyncState] = useState<SyncState>('local');
  const [syncError, setSyncError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const syncTimerRef = useRef<number | null>(null);
  const lastSyncedRef = useRef<CloudVoiceAlertPreference | null>(null);

  useEffect(() => subscribeSosAudioState(setPlaying), []);

  useEffect(() => {
    let cancelled = false;

    async function hydrateFromCloud() {
      await auth.authStateReady();
      if (cancelled) return;
      if (!getVerifiedFirebaseUid()) {
        setSyncState('local');
        return;
      }

      setSyncState('loading');
      setSyncError(null);
      try {
        const cloud = await loadCloudVoicePreferences();
        if (cancelled) return;
        if (cloud) {
          lastSyncedRef.current = cloud;
          setSettings((prev) => {
            const merged: SosVoiceSettings = { ...prev, ...cloud };
            saveSosVoiceSettings(merged);
            return merged;
          });
          setSyncState('synced');
        } else {
          setSyncState('synced');
        }
      } catch (err) {
        if (cancelled) return;
        setSyncState('error');
        setSyncError(
          err instanceof Error && err.message.includes('Quota exceeded')
            ? 'Daily cloud sync quota reached. Changes remain saved locally.'
            : 'Unable to load cloud voice settings. Using local settings.',
        );
      }
    }

    const unsub = onAuthStateChanged(auth, () => {
      void hydrateFromCloud();
    });

    return () => {
      cancelled = true;
      unsub();
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      if (syncTimerRef.current !== null) window.clearTimeout(syncTimerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  function scheduleCloudSync(next: SosVoiceSettings) {
    if (!getVerifiedFirebaseUid()) return;
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
    }

    const candidate = sanitizeVoicePrefs(next);
    if (lastSyncedRef.current && areVoicePrefsEqual(lastSyncedRef.current, candidate)) {
      return;
    }

    syncTimerRef.current = window.setTimeout(() => {
      void (async () => {
        setSyncState('syncing');
        setSyncError(null);
        try {
          const saved = await saveCloudVoicePreferences(next);
          if (saved) {
            lastSyncedRef.current = saved;
            setSyncState('synced');
          }
        } catch (err) {
          setSyncState('error');
          setSyncError(
            err instanceof Error && err.message.includes('Quota exceeded')
              ? 'Daily cloud sync quota reached. Changes remain saved on this device.'
              : 'Could not sync voice alert settings right now.',
          );
        }
      })();
    }, 1200);
  }

  function update(patch: Partial<SosVoiceSettings>, syncable = true) {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSosVoiceSettings(next);
      if (syncable) {
        scheduleCloudSync(next);
      }
      return next;
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  }

  async function startRecording() {
    setRecordError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      setRecordError('Voice recording is not supported in this browser. You can still use the spoken Hindi/English alert note.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            // Keep recorded audio strictly in localStorage; never store base64 blobs in Firestore.
            update({ recordedAudioDataUrl: reader.result, source: 'recorded' }, false);
          }
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setRecording(false);
        setRecordSeconds(0);
      };

      recorder.start();
      setRecording(true);
      setRecordSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => {
          if (s + 1 >= 10) {
            stopRecording();
            return 10;
          }
          return s + 1;
        });
      }, 1000);
    } catch {
      setRecordError('Microphone permission denied. Allow mic access to record a custom voice note.');
    }
  }

  function stopRecording() {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  }

  function handleTestPlay() {
    void playSosVoiceAlert({
      isTest: true,
      forcePlay: true,
      loopOverride: false,
      settingsOverride: settings,
    });

    if (getVerifiedFirebaseUid()) {
      void logCloudSosCheckin({
        id: `test_${Date.now()}`,
        isTest: true,
        note: `Voice alert test (${settings.language})`,
      }).catch(() => {
        setSyncState('error');
        setSyncError('Voice alert played locally, but cloud test check-in could not be saved.');
      });
    }
  }

  return (
    <div className="space-y-5 rounded-xl border border-[#272A30] bg-[#16181D] p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display flex items-center gap-2 text-lg font-bold text-white">
            <Volume2 className="h-5 w-5 text-[#EF4444]" />
            <span>Instant SOS Alert Voice Note</span>
          </h3>
          <p className="mt-1 text-xs text-[#9AA1AD]">
            Automatically plays a spoken alert voice note (Hindi / English) or your custom recorded clip the moment SOS is triggered on the app or device.
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#C8CDD4]">
            {syncState === 'synced' && (
              <>
                <Cloud className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400">Synced across your verified devices</span>
              </>
            )}
            {(syncState === 'loading' || syncState === 'syncing') && (
              <>
                <Cloud className="h-3.5 w-3.5 text-[#9AA1AD]" />
                <span className="text-[#9AA1AD]">
                  {syncState === 'loading' ? 'Loading cloud preferences…' : 'Syncing changes…'}
                </span>
              </>
            )}
            {syncState === 'error' && (
              <>
                <CloudOff className="h-3.5 w-3.5 text-[#EF4444]" />
                <span className="text-red-300">{syncError || 'Cloud sync unavailable'}</span>
              </>
            )}
            {syncState === 'local' && (
              <>
                <CloudOff className="h-3.5 w-3.5 text-[#7A818D]" />
                <span className="text-[#9AA1AD]">Saved on this device (sign in with verified Google account to sync)</span>
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTestPlay}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#DC2626] px-3.5 text-xs font-semibold text-white hover:bg-[#B91C1C]"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Test Voice Alert</span>
          </button>
          {playing && (
            <button
              type="button"
              onClick={stopSosVoiceAlert}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#343842] px-3.5 text-xs font-semibold text-white hover:bg-[#22252C]"
            >
              <VolumeX className="h-3.5 w-3.5" />
              <span>Stop</span>
            </button>
          )}
        </div>
      </div>

      {/* Toggles */}
      <div className="grid gap-3 border-t border-[#24272E] pt-4 sm:grid-cols-3">
        <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#E1E4E8]">
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={(e) => update({ enabled: e.target.checked })}
            className="h-4 w-4 accent-[#DC2626]"
          />
          <span>Play automatically on SOS</span>
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#E1E4E8]">
          <input
            type="checkbox"
            checked={settings.playSiren}
            onChange={(e) => update({ playSiren: e.target.checked })}
            className="h-4 w-4 accent-[#DC2626]"
          />
          <span>Siren chime before voice</span>
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#E1E4E8]">
          <input
            type="checkbox"
            checked={settings.repeatUntilStopped}
            onChange={(e) => update({ repeatUntilStopped: e.target.checked })}
            className="h-4 w-4 accent-[#DC2626]"
          />
          <span>Repeat until SOS cancelled</span>
        </label>
      </div>

      {/* Mode selector */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => update({ source: 'tts' }, false)}
          className={`min-h-[36px] rounded-lg px-3.5 text-xs font-semibold transition-colors ${
            settings.source === 'tts'
              ? 'bg-[#262A32] text-white'
              : 'border border-[#2E323A] text-[#9AA1AD] hover:text-white'
          }`}
        >
          Spoken Voice Note (Hindi / English)
        </button>
        <button
          type="button"
          onClick={() => update({ source: 'recorded' }, false)}
          className={`min-h-[36px] rounded-lg px-3.5 text-xs font-semibold transition-colors ${
            settings.source === 'recorded'
              ? 'bg-[#262A32] text-white'
              : 'border border-[#2E323A] text-[#9AA1AD] hover:text-white'
          }`}
        >
          Custom Recorded Voice Clip
        </button>
      </div>

      {settings.source === 'tts' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { value: 'bilingual', label: 'Hindi + English' },
                { value: 'hi-IN', label: 'Hindi Only' },
                { value: 'en-IN', label: 'English Only' },
              ] as Array<{ value: VoiceAlertLanguage; label: string }>
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => update({ language: opt.value })}
                className={`min-h-[34px] rounded-md px-3 text-xs font-medium ${
                  settings.language === opt.value
                    ? 'bg-[#DC2626] text-white'
                    : 'border border-[#2E323A] bg-[#121316] text-[#C8CDD4] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block text-xs font-medium text-[#C8CDD4]">
              Hindi Alert Message
              <textarea
                rows={3}
                maxLength={MAX_MESSAGE_LENGTH}
                value={settings.customMessageHi}
                onChange={(e) => update({ customMessageHi: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2 text-xs leading-relaxed text-white focus:border-[#C8CDD4] focus:outline-none"
              />
            </label>
            <label className="block text-xs font-medium text-[#C8CDD4]">
              English Alert Message
              <textarea
                rows={3}
                maxLength={MAX_MESSAGE_LENGTH}
                value={settings.customMessageEn}
                onChange={(e) => update({ customMessageEn: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2 text-xs leading-relaxed text-white focus:border-[#C8CDD4] focus:outline-none"
              />
            </label>
          </div>
        </div>
      ) : (
        <div className="space-y-4 rounded-lg border border-[#24272E] bg-[#121316] p-4">
          <div className="flex flex-wrap items-center gap-3">
            {!recording ? (
              <button
                type="button"
                onClick={() => void startRecording()}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#DC2626] px-4 text-xs font-semibold text-white hover:bg-[#B91C1C]"
              >
                <Mic className="h-4 w-4" />
                <span>{settings.recordedAudioDataUrl ? 'Re-record Voice Note' : 'Record Voice Note (max 10s)'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRecording}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#EF4444] bg-[#DC2626]/20 px-4 text-xs font-semibold text-white"
              >
                <Square className="h-3.5 w-3.5 fill-white" />
                <span className="font-mono tabular-nums">Stop Recording ({recordSeconds}s / 10s)</span>
              </button>
            )}

            {settings.recordedAudioDataUrl && !recording && (
              <button
                type="button"
                onClick={() => update({ recordedAudioDataUrl: null, source: 'tts' }, false)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#343842] px-3 text-xs text-[#C8CDD4] hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Clip</span>
              </button>
            )}
          </div>

          {settings.recordedAudioDataUrl ? (
            <audio controls src={settings.recordedAudioDataUrl} className="w-full" />
          ) : (
            <p className="text-xs text-[#9AA1AD]">
              No custom clip recorded yet. Press Record to save a short personal SOS voice note on this device, or switch back to Spoken Voice Note above.
            </p>
          )}

          {recordError && <p className="text-xs text-red-300">{recordError}</p>}
        </div>
      )}

      {savedNotice && (
        <p className="text-xs text-emerald-400">
          {syncState === 'synced' || syncState === 'syncing'
            ? 'Voice alert settings saved locally and queued for cloud sync.'
            : 'Voice alert settings saved on this device.'}
        </p>
      )}
    </div>
  );
}
