export type VoiceAlertLanguage = 'bilingual' | 'hi-IN' | 'en-IN';
export type VoiceAlertSource = 'tts' | 'recorded';

export interface SosVoiceSettings {
  enabled: boolean;
  playSiren: boolean;
  repeatUntilStopped: boolean;
  language: VoiceAlertLanguage;
  source: VoiceAlertSource;
  customMessageEn: string;
  customMessageHi: string;
  recordedAudioDataUrl: string | null;
}

const STORAGE_KEY = 'sakhi_sos_voice_settings_v1';

export const DEFAULT_VOICE_SETTINGS: SosVoiceSettings = {
  enabled: true,
  playSiren: true,
  repeatUntilStopped: true,
  language: 'bilingual',
  source: 'tts',
  customMessageEn:
    'Emergency alert! SOS button has been pressed on the Sakhi safety device. Immediate assistance is needed. Emergency contacts have been notified with live location.',
  customMessageHi:
    'आपातकालीन चेतावनी! सखी सुरक्षा डिवाइस का एसओएस बटन दबाया गया है। तुरंत मदद की आवश्यकता है। लाइव लोकेशन के साथ आपातकालीन संपर्कों को सूचना भेजी जा रही है।',
  recordedAudioDataUrl: null,
};

export function loadSosVoiceSettings(): SosVoiceSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_VOICE_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SosVoiceSettings>;
    return {
      ...DEFAULT_VOICE_SETTINGS,
      ...parsed,
      recordedAudioDataUrl:
        typeof parsed.recordedAudioDataUrl === 'string' &&
        parsed.recordedAudioDataUrl.startsWith('data:audio/')
          ? parsed.recordedAudioDataUrl
          : null,
    };
  } catch {
    return DEFAULT_VOICE_SETTINGS;
  }
}

export function saveSosVoiceSettings(next: SosVoiceSettings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors (e.g. very large audio recording)
  }
}

let sharedAudioCtx: AudioContext | null = null;
let activeAudioEl: HTMLAudioElement | null = null;
let activeRepeatTimer: number | null = null;
let activeSirenNodes: { osc: OscillatorNode; gain: GainNode; timer: number } | null = null;
let playingState = false;
let lastStartedAt = 0;
let stateListeners = new Set<(playing: boolean) => void>();

function notifyListeners() {
  for (const fn of stateListeners) {
    fn(playingState);
  }
}

export function subscribeSosAudioState(listener: (playing: boolean) => void): () => void {
  stateListeners.add(listener);
  listener(playingState);
  return () => {
    stateListeners.delete(listener);
  };
}

export function isSosVoicePlaying(): boolean {
  return playingState;
}

function getAudioContext(): AudioContext | null {
  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new Ctor();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

/**
 * Call from a user interaction (SOS press, simulator click, or Enable button)
 * so the browser allows instant playback when hardware SOS arrives over Socket.IO.
 */
export function unlockSosAudio(): void {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    void ctx.resume().catch(() => undefined);
  }
}

function stopSiren() {
  if (activeSirenNodes) {
    window.clearInterval(activeSirenNodes.timer);
    try {
      activeSirenNodes.osc.stop();
      activeSirenNodes.osc.disconnect();
      activeSirenNodes.gain.disconnect();
    } catch {
      // already stopped
    }
    activeSirenNodes = null;
  }
}

function playShortSiren(durationMs = 1500): Promise<void> {
  return new Promise((resolve) => {
    const ctx = getAudioContext();
    if (!ctx) {
      resolve();
      return;
    }

    stopSiren();
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => undefined);
    }

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      gain.gain.value = 0.08;
      osc.frequency.value = 780;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();

      let high = true;
      const timer = window.setInterval(() => {
        high = !high;
        try {
          osc.frequency.setTargetAtTime(high ? 960 : 640, ctx.currentTime, 0.04);
        } catch {
          // ignore
        }
      }, 280);

      activeSirenNodes = { osc, gain, timer };

      window.setTimeout(() => {
        stopSiren();
        resolve();
      }, durationMs);
    } catch {
      resolve();
    }
  });
}

function speakUtterance(text: string, lang: string): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.98;
      utterance.pitch = 1.05;
      utterance.volume = 1;

      const voices = window.speechSynthesis.getVoices();
      const exactMatch = voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase());
      const prefixMatch = voices.find((v) =>
        v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()),
      );
      if (exactMatch || prefixMatch) {
        utterance.voice = exactMatch || prefixMatch || null;
      }

      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      window.speechSynthesis.speak(utterance);
    } catch {
      resolve();
    }
  });
}

function playRecordedClip(dataUrl: string): Promise<void> {
  return new Promise((resolve) => {
    try {
      const audio = new Audio(dataUrl);
      audio.volume = 1;
      activeAudioEl = audio;
      audio.onended = () => {
        activeAudioEl = null;
        resolve();
      };
      audio.onerror = () => {
        activeAudioEl = null;
        resolve();
      };
      void audio.play().catch(() => {
        activeAudioEl = null;
        resolve();
      });
    } catch {
      resolve();
    }
  });
}

export function stopSosVoiceAlert(): void {
  playingState = false;
  if (activeRepeatTimer !== null) {
    window.clearTimeout(activeRepeatTimer);
    activeRepeatTimer = null;
  }
  stopSiren();
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  notifyListeners();
}

export interface TriggerVoiceOptions {
  isTest?: boolean;
  incidentCode?: string;
  forcePlay?: boolean;
  loopOverride?: boolean;
  skipIfRecentlyStarted?: boolean;
  settingsOverride?: SosVoiceSettings;
}

export async function playSosVoiceAlert(options: TriggerVoiceOptions = {}): Promise<void> {
  const settings = options.settingsOverride ?? loadSosVoiceSettings();
  if (!options.forcePlay && !settings.enabled) return;

  if (options.skipIfRecentlyStarted && playingState && Date.now() - lastStartedAt < 5000) {
    return;
  }

  stopSosVoiceAlert();
  unlockSosAudio();
  playingState = true;
  lastStartedAt = Date.now();
  notifyListeners();

  const shouldLoop =
    options.loopOverride !== undefined
      ? options.loopOverride
      : !options.forcePlay && settings.repeatUntilStopped;

  const runCycle = async () => {
    if (!playingState) return;

    if (settings.playSiren) {
      await playShortSiren(1400);
      if (!playingState) return;
    }

    if (settings.source === 'recorded' && settings.recordedAudioDataUrl) {
      await playRecordedClip(settings.recordedAudioDataUrl);
    } else {
      const testPrefixEn = options.isTest ? 'This is a test alert. ' : '';
      const testPrefixHi = options.isTest ? 'यह एक परीक्षण चेतावनी है। ' : '';
      const codeEn = options.incidentCode ? ` Incident code ${options.incidentCode}.` : '';

      if (settings.language === 'hi-IN') {
        await speakUtterance(`${testPrefixHi}${settings.customMessageHi}`, 'hi-IN');
      } else if (settings.language === 'en-IN') {
        await speakUtterance(`${testPrefixEn}${settings.customMessageEn}${codeEn}`, 'en-IN');
      } else {
        await speakUtterance(`${testPrefixHi}${settings.customMessageHi}`, 'hi-IN');
        if (!playingState) return;
        await speakUtterance(`${testPrefixEn}${settings.customMessageEn}${codeEn}`, 'en-IN');
      }
    }

    if (!playingState) return;
    if (shouldLoop) {
      activeRepeatTimer = window.setTimeout(() => {
        void runCycle();
      }, 2200);
    } else {
      playingState = false;
      notifyListeners();
    }
  };

  void runCycle();
}
