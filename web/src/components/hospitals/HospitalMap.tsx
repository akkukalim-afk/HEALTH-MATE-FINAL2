import { useMemo, useState } from 'react';
import {
  Building2,
  ExternalLink,
  MapPin,
  Navigation,
  Phone,
  ShieldAlert,
  Star,
  Stethoscope,
} from 'lucide-react';
import type { HospitalRecord } from '@/services/hospitals';

interface HospitalMapProps {
  hospitals: HospitalRecord[];
  selectedHospitalId?: string;
  onSelectHospital?: (hospital: HospitalRecord) => void;
  onViewDoctors?: (hospital: HospitalRecord) => void;
  title?: string;
}

function buildOsmEmbedUrl(lat: number, lng: number): string {
  const deltaLat = 0.015;
  const deltaLng = 0.022;
  const minLng = (lng - deltaLng).toFixed(5);
  const minLat = (lat - deltaLat).toFixed(5);
  const maxLng = (lng + deltaLng).toFixed(5);
  const maxLat = (lat + deltaLat).toFixed(5);
  return `https://www.openstreetmap.org/export/embed.html?bbox=${minLng}%2C${minLat}%2C${maxLng}%2C${maxLat}&layer=mapnik&marker=${lat}%2C${lng}`;
}

export function HospitalMap({
  hospitals,
  selectedHospitalId,
  onSelectHospital,
  onViewDoctors,
  title = 'Partner Hospitals Map (Bengaluru)',
}: HospitalMapProps) {
  const [internalSelectedId, setInternalSelectedId] = useState<string>(
    hospitals[0]?.id || 'hosp-blr-stjohns',
  );
  const [mapMode, setMapMode] = useState<'street' | 'overview'>('street');

  const activeId = selectedHospitalId || internalSelectedId;
  const selectedHospital = useMemo(
    () => hospitals.find((h) => h.id === activeId) || hospitals[0],
    [activeId, hospitals],
  );

  const bounds = useMemo(() => {
    if (hospitals.length === 0) {
      return { minLat: 12.8, maxLat: 13.06, minLng: 77.58, maxLng: 77.7 };
    }
    const lats = hospitals.map((h) => h.lat);
    const lngs = hospitals.map((h) => h.lng);
    return {
      minLat: Math.min(...lats) - 0.025,
      maxLat: Math.max(...lats) + 0.025,
      minLng: Math.min(...lngs) - 0.02,
      maxLng: Math.max(...lngs) + 0.02,
    };
  }, [hospitals]);

  const handleChoose = (hosp: HospitalRecord) => {
    setInternalSelectedId(hosp.id);
    onSelectHospital?.(hosp);
  };

  if (!selectedHospital) return null;

  return (
    <section
      aria-label="Hospital Locations Map"
      className="hm-glass-card rounded-card-lg p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-primary-dark">
              {title}
            </h2>
            <p className="text-xs text-slate-500">
              Click any hospital to view exact pin location, emergency desk & directions
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-full bg-lavender-100 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMapMode('street')}
            className={`rounded-full px-3.5 py-1.5 transition ${
              mapMode === 'street'
                ? 'bg-primary text-white shadow-sm'
                : 'text-primary-dark hover:bg-white/60'
            }`}
          >
            Live Street Map
          </button>
          <button
            type="button"
            onClick={() => setMapMode('overview')}
            className={`rounded-full px-3.5 py-1.5 transition ${
              mapMode === 'overview'
                ? 'bg-primary text-white shadow-sm'
                : 'text-primary-dark hover:bg-white/60'
            }`}
          >
            All {hospitals.length} Pins
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Hospital Selector List */}
        <div className="lg:col-span-5 space-y-2 max-h-[360px] overflow-y-auto pr-1">
          {hospitals.map((hosp) => {
            const isActive = hosp.id === selectedHospital.id;
            return (
              <button
                key={hosp.id}
                type="button"
                onClick={() => handleChoose(hosp)}
                className={`w-full text-left rounded-2xl border p-3 transition ${
                  isActive
                    ? 'border-primary bg-primary-soft/60 shadow-sm'
                    : 'border-lavender-200 bg-white/85 hover:border-primary/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display text-xs sm:text-sm font-bold text-primary-dark truncate">
                      {hosp.name}
                    </p>
                    <p className="text-[11px] text-slate-600 line-clamp-1 mt-0.5">
                      {hosp.address}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 shrink-0">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {hosp.rating.toFixed(1)}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-500">
                  <span>{hosp.phone}</span>
                  {hosp.emergency24x7 && (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      24x7 ER
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Map Canvas */}
        <div className="lg:col-span-7 flex flex-col rounded-2xl border border-lavender-200 bg-white overflow-hidden shadow-inner">
          {mapMode === 'street' ? (
            <div className="relative h-[260px] sm:h-[280px] w-full bg-lavender-50">
              <iframe
                title={`Map of ${selectedHospital.name}`}
                src={buildOsmEmbedUrl(selectedHospital.lat, selectedHospital.lng)}
                loading="lazy"
                className="h-full w-full border-0"
              />
            </div>
          ) : (
            <div className="relative h-[260px] sm:h-[280px] w-full bg-gradient-to-br from-lavender-50 via-white to-primary-soft/40 overflow-hidden p-4">
              {/* Decorative Bengaluru Grid & Outer Ring */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute inset-0 h-full w-full opacity-35 pointer-events-none"
              >
                <defs>
                  <pattern id="hm-map-grid" width="12.5" height="12.5" patternUnits="userSpaceOnUse">
                    <path
                      d="M 12.5 0 L 0 0 0 12.5"
                      fill="none"
                      stroke="#A594F9"
                      strokeWidth="0.3"
                    />
                  </pattern>
                </defs>
                <rect width="100" height="100" fill="url(#hm-map-grid)" />
                <ellipse
                  cx="50"
                  cy="52"
                  rx="34"
                  ry="32"
                  fill="none"
                  stroke="#6C63FF"
                  strokeDasharray="2 2"
                  strokeWidth="0.6"
                />
              </svg>

              <span className="absolute left-3 top-2.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-primary-dark shadow-sm border border-lavender-200">
                Bengaluru Care Network ({hospitals.length} Locations)
              </span>

              {hospitals.map((hosp) => {
                const xPct =
                  ((hosp.lng - bounds.minLng) / Math.max(0.001, bounds.maxLng - bounds.minLng)) *
                    82 +
                  9;
                const yPct =
                  (1 -
                    (hosp.lat - bounds.minLat) / Math.max(0.001, bounds.maxLat - bounds.minLat)) *
                    74 +
                  14;
                const isSelected = hosp.id === selectedHospital.id;

                return (
                  <button
                    key={hosp.id}
                    type="button"
                    onClick={() => handleChoose(hosp)}
                    style={{ left: `${xPct}%`, top: `${yPct}%` }}
                    title={`${hosp.name} (${hosp.address})`}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center transition ${
                      isSelected ? 'z-20 scale-110' : 'z-10 hover:z-20 hover:scale-105'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full shadow-md border-2 border-white ${
                        isSelected
                          ? 'bg-primary text-white ring-4 ring-primary/25'
                          : 'bg-white text-primary group-hover:bg-primary group-hover:text-white'
                      }`}
                    >
                      <Building2 className="h-3.5 w-3.5" />
                    </span>
                    <span
                      className={`mt-0.5 rounded-full px-2 py-0.5 text-[9px] font-semibold whitespace-nowrap shadow-sm ${
                        isSelected
                          ? 'bg-primary-dark text-white'
                          : 'bg-white/95 text-primary-dark border border-lavender-200'
                      }`}
                    >
                      {hosp.name.split(' ').slice(0, 2).join(' ')}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Selected Hospital Details Footer */}
          <div className="p-3.5 sm:p-4 bg-white border-t border-lavender-100 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-display font-bold text-primary-dark truncate">
                  {selectedHospital.name}
                </p>
                {selectedHospital.emergency24x7 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                    <ShieldAlert className="h-3 w-3" />
                    24x7 Emergency
                  </span>
                )}
              </div>
              <p className="text-slate-600">
                {selectedHospital.address} ({selectedHospital.lat.toFixed(4)},{' '}
                {selectedHospital.lng.toFixed(4)})
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href={`tel:${selectedHospital.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1 rounded-full border border-lavender-300 bg-lavender-50 px-3 py-1.5 font-semibold text-primary-dark hover:border-primary"
              >
                <Phone className="h-3.5 w-3.5 text-primary" />
                <span>Call</span>
              </a>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${selectedHospital.lat},${selectedHospital.lng}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-lavender-300 bg-white px-3 py-1.5 font-semibold text-primary-dark hover:border-primary"
              >
                <Navigation className="h-3.5 w-3.5 text-primary" />
                <span>Directions</span>
                <ExternalLink className="h-3 w-3 text-slate-400" />
              </a>
              {onViewDoctors && (
                <button
                  type="button"
                  onClick={() => onViewDoctors(selectedHospital)}
                  className="inline-flex items-center gap-1 rounded-full bg-primary px-3.5 py-1.5 font-semibold text-white shadow-sm hover:opacity-95"
                >
                  <Stethoscope className="h-3.5 w-3.5" />
                  <span>Doctors Here</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
