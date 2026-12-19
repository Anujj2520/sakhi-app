import { useEffect, useRef, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { unlockSosAudio } from '../lib/sos-audio.ts';

interface SosHoldButtonProps {
  holdSeconds?: number;
  label?: string;
  onTrigger: () => void | Promise<void>;
  disabled?: boolean;
  compact?: boolean;
}

export function SosHoldButton({
  holdSeconds = 3,
  label = 'Hold for Emergency SOS',
  onTrigger,
  disabled = false,
  compact = false,
}: SosHoldButtonProps) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);
  const triggeredRef = useRef(false);

  const stop = () => {
    setHolding(false);
    setProgress(0);
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  useEffect(() => () => stop(), []);

  const start = () => {
    if (disabled) return;
    unlockSosAudio();
    triggeredRef.current = false;
    setHolding(true);
    startRef.current = performance.now();

    const durationMs = Math.max(1000, holdSeconds * 1000);
    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      const pct = Math.min(100, (elapsed / durationMs) * 100);
      setProgress(pct);
      if (pct >= 100 && !triggeredRef.current) {
        triggeredRef.current = true;
        stop();
        void onTrigger();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const sizeClass = compact ? 'h-36 w-36' : 'h-48 w-48';

  return (
    <div className="flex flex-col items-center gap-3 select-none">
      <button
        type="button"
        disabled={disabled}
        onPointerDown={start}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        aria-label={label}
        className={`relative flex ${sizeClass} touch-none flex-col items-center justify-center rounded-full border-2 border-[#EF4444]/60 bg-[#DC2626] text-white transition-transform active:scale-95 disabled:opacity-50`}
        style={{
          boxShadow: holding
            ? '0 0 0 12px rgba(220, 38, 38, 0.28)'
            : '0 0 0 6px rgba(220, 38, 38, 0.14)',
        }}
      >
        <svg className="pointer-events-none absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="56" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="4" />
          <circle
            cx="60"
            cy="60"
            r="56"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeDasharray={2 * Math.PI * 56}
            strokeDashoffset={2 * Math.PI * 56 * (1 - progress / 100)}
          />
        </svg>
        <ShieldAlert className={compact ? 'h-8 w-8' : 'h-10 w-10'} />
        <span className={`font-display mt-1.5 font-extrabold tracking-wide ${compact ? 'text-xl' : 'text-2xl'}`}>
          SOS
        </span>
      </button>
      <p className="text-center text-xs font-medium text-[#C8CDD4]">
        {holding ? `Keep holding… ${Math.ceil(((100 - progress) / 100) * holdSeconds)}s` : label}
      </p>
    </div>
  );
}
