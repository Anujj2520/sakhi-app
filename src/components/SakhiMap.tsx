import { ExternalLink, MapPin, Navigation } from 'lucide-react';

interface MapPoint {
  lat: number;
  lng: number;
  label?: string;
}

interface SakhiMapProps {
  center: MapPoint;
  trail?: MapPoint[];
  heightClass?: string;
  isEmergency?: boolean;
}

export function SakhiMap({
  center,
  trail = [],
  heightClass = 'h-72',
  isEmergency = false,
}: SakhiMapProps) {
  const latStr = center.lat.toFixed(5);
  const lngStr = center.lng.toFixed(5);
  const externalMapUrl = `https://www.google.com/maps/search/?api=1&query=${center.lat},${center.lng}`;

  // Normalize trail points into an inline tactical SVG grid (monochrome charcoal/silver/signal red)
  const points = trail.length > 0 ? trail : [center];
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const minLat = Math.min(...lats, center.lat) - 0.008;
  const maxLat = Math.max(...lats, center.lat) + 0.008;
  const minLng = Math.min(...lngs, center.lng) - 0.008;
  const maxLng = Math.max(...lngs, center.lng) + 0.008;

  const project = (pt: MapPoint) => {
    const x = 60 + ((pt.lng - minLng) / Math.max(0.0001, maxLng - minLng)) * 480;
    const y = 220 - ((pt.lat - minLat) / Math.max(0.0001, maxLat - minLat)) * 180;
    return { x, y };
  };

  const projectedTrail = points.map(project);
  const current = project(center);
  const pathD = projectedTrail
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  return (
    <div className={`relative w-full overflow-hidden rounded-xl border border-[#272A30] bg-[#0D0E10] ${heightClass}`}>
      <svg
        viewBox="0 0 600 260"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-label="Live location tactical coordinate view"
      >
        <defs>
          <pattern id="sakhiGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1E2128" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="600" height="260" fill="#0D0E10" />
        <rect width="600" height="260" fill="url(#sakhiGrid)" />

        {/* Radar rings centered on live pin */}
        <circle cx={current.x} cy={current.y} r="76" fill="none" stroke="#272A30" strokeWidth="1" strokeDasharray="4 4" />
        <circle cx={current.x} cy={current.y} r="44" fill="none" stroke={isEmergency ? 'rgba(220,38,38,0.4)' : '#2F333D'} strokeWidth="1" />

        {/* Breadcrumb trail */}
        {projectedTrail.length > 1 && (
          <path d={pathD} fill="none" stroke={isEmergency ? '#EF4444' : '#C8CDD4'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
        )}

        {projectedTrail.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3" fill="#9AA1AD" opacity="0.7" />
        ))}

        {/* Current position marker */}
        <circle cx={current.x} cy={current.y} r="14" fill={isEmergency ? 'rgba(220,38,38,0.28)' : 'rgba(200,205,212,0.18)'} />
        <circle cx={current.x} cy={current.y} r="6" fill={isEmergency ? '#DC2626' : '#FFFFFF'} stroke="#0D0E10" strokeWidth="2" />
      </svg>

      {/* Overlay metadata bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 border-t border-[#24272E] bg-[#121316]/90 px-4 py-2.5 text-xs backdrop-blur">
        <div className="flex items-center gap-2 text-[#C8CDD4]">
          <MapPin className={`h-3.5 w-3.5 ${isEmergency ? 'text-[#EF4444]' : 'text-white'}`} />
          <span className="truncate font-mono tabular-nums text-white">
            {latStr}, {lngStr}
          </span>
          {center.label && (
            <span className="hidden truncate text-[#9AA1AD] sm:inline">· {center.label}</span>
          )}
        </div>
        <a
          href={externalMapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="pointer-events-auto inline-flex items-center gap-1 font-medium text-[#E1E4E8] hover:text-white"
        >
          <Navigation className="h-3 w-3" />
          <span>Open in Maps</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}
