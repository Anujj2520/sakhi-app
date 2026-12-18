import { useEffect, useRef, useState } from 'react';
import { AlertOctagon, CheckCircle2, MapPin, ShieldAlert, XCircle } from 'lucide-react';
import { apiFetch } from '../lib/firebase.ts';
import { useAuth } from '../context/AuthContext.tsx';

export function SosHoldButton({
  holdSeconds = 3,
  compact = false,
}: {
  holdSeconds?: number;
  compact?: boolean;
}) {
  const { dashboard, refreshDashboard } = useAuth();
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelNotes, setCancelNotes] = useState('Safe and accounted for');
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const activeIncident = dashboard?.activeIncident;

  const getBrowserPosition = (): Promise<{
    latitude: number | null;
    longitude: number | null;
    accuracyMeters: number | null;
  }> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve({ latitude: null, longitude: null, accuracyMeters: null });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracyMeters: pos.coords.accuracy,
          }),
        () => resolve({ latitude: null, longitude: null, accuracyMeters: null }),
        { enableHighAccuracy: true, timeout: 4500, maximumAge: 10000 },
      );
    });
  };

  const activateSos = async (isTest: boolean) => {
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const coords = await getBrowserPosition();
      const res = await apiFetch('/api/sos/trigger', {
        method: 'POST',
        body: JSON.stringify({
          isTest,
          triggerSource: 'web_sos_button',
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracyMeters: coords.accuracyMeters,
          notes: isTest
            ? 'User-initiated Test SOS verification'
            : 'Emergency SOS triggered from Sakhi app',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to activate SOS');
      }
      await refreshDashboard();
      setFeedback(
        isTest
          ? `Test SOS ${data.incident.incidentCode} dispatched to ${data.notifications.length} contact(s).`
          : `Emergency SOS ${data.incident.incidentCode} active. Contacts notified.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to trigger SOS');
    } finally {
      setBusy(false);
    }
  };

  const cancelActiveSos = async () => {
    if (!activeIncident) return;
    setBusy(true);
    setError(null);
    try {
      const res = await apiFetch(`/api/sos/${activeIncident.id}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ resolutionNotes: cancelNotes }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to cancel SOS');
      }
      setShowCancelModal(false);
      await refreshDashboard();
      setFeedback(`Incident ${activeIncident.incidentCode} cancelled and logged.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to cancel SOS');
    } finally {
      setBusy(false);
    }
  };

  const startHold = () => {
    if (busy || activeIncident) return;
    setHolding(true);
    setProgress(0);
    startTimeRef.current = performance.now();
    const durationMs = Math.max(1000, holdSeconds * 1000);

    timerRef.current = window.setInterval(() => {
      const elapsed = performance.now() - startTimeRef.current;
      const pct = Math.min(100, (elapsed / durationMs) * 100);
      setProgress(pct);
      if (pct >= 100) {
        stopHold();
        void activateSos(false);
      }
    }, 40);
  };

  const stopHold = () => {
    setHolding(false);
    setProgress(0);
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  return (
    <div className="rounded-xl border border-[#2A2D34] bg-[#181A1F] p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            {activeIncident
              ? activeIncident.isTest
                ? 'Test SOS Incident Active'
                : 'Emergency SOS Active'
              : 'Emergency SOS Dispatch'}
          </h2>
          <p className="mt-1 text-sm text-[#9AA1AD]">
            {activeIncident
              ? `Incident ${activeIncident.incidentCode} · Triggered ${new Date(
                  activeIncident.activatedAt,
                ).toLocaleTimeString()}`
              : `Press and hold for ${holdSeconds}s to send live GPS coordinates and alerts to your trusted contacts.`}
          </p>
        </div>

        {!activeIncident && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void activateSos(true)}
            className="min-h-[42px] rounded-lg border border-[#363A44] px-4 py-2 text-xs font-semibold text-[#C8CDD4] whitespace-nowrap shrink-0 transition-colors hover:bg-[#24272E] hover:text-white disabled:opacity-50"
          >
            Trigger Test SOS
          </button>
        )}
      </div>

      {activeIncident ? (
        <div className="mt-5 rounded-xl border border-[#DC2626]/50 bg-[#DC2626]/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <ShieldAlert className="h-4 w-4 text-[#EF4444]" />
                <span>
                  {activeIncident.isTest ? 'TEST ALERT' : 'REAL EMERGENCY'} · Status:{' '}
                  {activeIncident.status}
                </span>
              </div>
              {activeIncident.latitude != null && activeIncident.longitude != null ? (
                <a
                  href={`https://www.google.com/maps?q=${activeIncident.latitude},${activeIncident.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-[#C8CDD4] underline hover:text-white"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#EF4444]" />
                  <span>
                    {activeIncident.latitude.toFixed(5)}, {activeIncident.longitude.toFixed(5)}
                  </span>
                </a>
              ) : (
                <p className="text-xs text-[#9AA1AD]">GPS coordinates unavailable at trigger</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowCancelModal(true)}
              className="min-h-[44px] rounded-lg border border-[#3F4450] bg-[#1D2026] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2A2E36]"
            >
              Cancel SOS
            </button>
          </div>
        </div>
      ) : (
        <div className={`mt-5 flex ${compact ? 'flex-row items-center gap-4' : 'flex-col items-center py-2'}`}>
          <button
            type="button"
            disabled={busy}
            onPointerDown={startHold}
            onPointerUp={stopHold}
            onPointerLeave={stopHold}
            onPointerCancel={stopHold}
            className={`relative select-none overflow-hidden rounded-full bg-[#DC2626] text-white shadow-lg shadow-[#DC2626]/25 transition-transform active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
              compact ? 'h-20 w-20 text-sm' : 'h-36 w-36 text-base'
            } font-display font-bold`}
          >
            <div
              className="absolute inset-0 bg-[#991B1B] transition-none"
              style={{
                transform: `scaleY(${progress / 100})`,
                transformOrigin: 'bottom',
              }}
            />
            <span className="relative z-10 flex flex-col items-center justify-center gap-1">
              <AlertOctagon className={compact ? 'h-6 w-6' : 'h-9 w-9'} />
              <span>{busy ? 'Sending' : holding ? 'Hold...' : 'SOS'}</span>
            </span>
          </button>
          {!compact && (
            <p className="mt-3 text-xs text-[#9AA1AD]">
              {holding
                ? `Keep holding (${Math.ceil(((100 - progress) / 100) * holdSeconds)}s remaining)`
                : 'Hold button continuously to prevent accidental activation'}
            </p>
          )}
        </div>
      )}

      {feedback && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#DC2626]/40 bg-[#DC2626]/10 px-3.5 py-2.5 text-xs text-red-300">
          <XCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#2E323A] bg-[#181A1F] p-6">
            <h3 className="font-display text-lg font-bold text-white">Confirm SOS Cancellation</h3>
            <p className="mt-1 text-sm text-[#9AA1AD]">
              Confirm you are safe before closing incident{' '}
              <span className="font-mono text-white">{activeIncident?.incidentCode}</span>.
            </p>
            <label className="mt-4 block text-xs font-medium text-[#C8CDD4]">
              Status note
              <input
                type="text"
                value={cancelNotes}
                onChange={(e) => setCancelNotes(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#2E323A] bg-[#121316] px-3 py-2.5 text-sm text-white focus:border-[#C8CDD4] focus:outline-none"
              />
            </label>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="min-h-[42px] rounded-lg border border-[#2E323A] px-4 text-sm font-medium text-[#C8CDD4] hover:text-white"
              >
                Keep Active
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void cancelActiveSos()}
                className="min-h-[42px] rounded-lg bg-[#DC2626] px-4 text-sm font-semibold text-white hover:bg-[#B91C1C]"
              >
                {busy ? 'Cancelling...' : 'Confirm Cancel SOS'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
