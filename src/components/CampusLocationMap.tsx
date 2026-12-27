import { useCallback, useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Check,
  Copy,
  ExternalLink,
  LocateFixed,
  Navigation,
  RotateCcw,
  Route as RouteIcon,
  X,
} from 'lucide-react';
import { CAMPUS_GPS_PLUS_CODE, CAMPUS_MAPS_SEARCH_URL } from '../data/schoolData';
import type { SchoolProfile } from '../types/school';

const PLUS_CODE_ALPHABET = '23456789CFGHJMPQRVWX';
const CAMPUS_FULL_PLUS_CODE = '6GCR7QWH+QH';

function decodeFullPlusCode(fullCode: string): { lat: number; lng: number } {
  const clean = fullCode.replace('+', '').toUpperCase();
  let lat = -90;
  let lng = -180;
  let latRes = 400;
  let lngRes = 400;

  for (let i = 0; i < 10 && i + 1 < clean.length; i += 2) {
    latRes /= 20;
    lngRes /= 20;
    const latDigit = PLUS_CODE_ALPHABET.indexOf(clean[i]);
    const lngDigit = PLUS_CODE_ALPHABET.indexOf(clean[i + 1]);
    if (latDigit < 0 || lngDigit < 0) break;
    lat += latDigit * latRes;
    lng += lngDigit * lngRes;
  }

  return {
    lat: Number((lat + latRes / 2).toFixed(7)),
    lng: Number((lng + lngRes / 2).toFixed(7)),
  };
}

const CAMPUS_COORDS = decodeFullPlusCode(CAMPUS_FULL_PLUS_CODE);

const QUICK_ROUTE_ORIGINS = [
  { label: 'Isinya', lat: -1.6859676, lng: 36.8466684 },
  { label: 'Kiserian Town', lat: -1.4304885, lng: 36.6869192 },
  { label: 'Ongata Rongai', lat: -1.395968, lng: 36.7520106 },
  { label: 'Kitengela', lat: -1.4745409, lng: 36.9589935 },
  { label: 'Nairobi CBD', lat: -1.2890006, lng: 36.8172812 },
] as const;

interface OriginPoint {
  label: string;
  lat: number;
  lng: number;
}

interface RouteSummary {
  originLabel: string;
  distanceKm: string;
  durationText: string;
}

function formatDurationSeconds(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return 'Est. time unavailable';
  const totalMinutes = Math.max(1, Math.round(seconds / 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} min`;
  if (minutes === 0) return `${hours} hr`;
  return `${hours} hr ${minutes} min`;
}

function formatDistanceMeters(meters: number): string {
  if (!Number.isFinite(meters) || meters <= 0) return '—';
  const km = meters / 1000;
  return km >= 10 ? `${km.toFixed(0)} km` : `${km.toFixed(1)} km`;
}

function createPinIcon(fill: string, stroke: string, labelText: string): L.DivIcon {
  const safeLabel = labelText.replace(/[<>&"']/g, '');
  return L.divIcon({
    className: 'inkiito-leaflet-pin',
    iconSize: [34, 42],
    iconAnchor: [17, 42],
    popupAnchor: [0, -36],
    html: `<svg xmlns="http://www.w3.org/2000/svg" width="34" height="42" viewBox="0 0 34 42" role="img" aria-label="${safeLabel}"><path d="M17 1C8.716 1 2 7.716 2 16c0 10.65 13.43 23.62 14.01 24.17a1.45 1.45 0 0 0 1.98 0C18.57 39.62 32 26.65 32 16 32 7.716 25.284 1 17 1Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/><circle cx="17" cy="16" r="6" fill="#FAF8F5"/></svg>`,
  });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

interface CampusLocationMapProps {
  schoolProfile: SchoolProfile;
  plusCode?: string;
}

export function CampusLocationMap({
  schoolProfile,
  plusCode = CAMPUS_GPS_PLUS_CODE,
}: CampusLocationMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const streetLayerRef = useRef<L.TileLayer | null>(null);
  const satelliteLayerRef = useRef<L.TileLayer | null>(null);
  const campusMarkerRef = useRef<L.Marker | null>(null);
  const originMarkerRef = useRef<L.Marker | null>(null);
  const routePolylineRef = useRef<L.Polyline | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const gestureHintTimerRef = useRef<number | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [mapLayer, setMapLayer] = useState<'street' | 'satellite'>('street');
  const [copied, setCopied] = useState(false);
  const [showTwoFingerHint, setShowTwoFingerHint] = useState(false);
  const [originInput, setOriginInput] = useState('');
  const [activeOriginLabel, setActiveOriginLabel] = useState<string | null>(null);
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [isComputingRoute, setIsComputingRoute] = useState(false);
  const [isLocatingUser, setIsLocatingUser] = useState(false);

  const mapsHref = schoolProfile.mapsUrl || CAMPUS_MAPS_SEARCH_URL;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      if (gestureHintTimerRef.current !== null) {
        window.clearTimeout(gestureHintTimerRef.current);
      }
      abortControllerRef.current?.abort();
    };
  }, []);

  // Initialize Leaflet map once
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      center: [CAMPUS_COORDS.lat, CAMPUS_COORDS.lng],
      zoom: 15,
      scrollWheelZoom: false,
    });

    const streetLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    });

    const satelliteLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 19,
        attribution: 'Imagery &copy; Esri &amp; OpenStreetMap contributors',
      }
    );

    streetLayer.addTo(map);

    const campusMarker = L.marker([CAMPUS_COORDS.lat, CAMPUS_COORDS.lng], {
      icon: createPinIcon('#7D1D25', '#0E233F', schoolProfile.name),
      title: schoolProfile.name,
    }).addTo(map);

    const popupHtml = `
      <div style="min-width:210px;max-width:255px;font-family:Manrope,system-ui,sans-serif;">
        <p style="margin:0;font-family:Fraunces,Georgia,serif;font-size:14px;font-weight:700;color:#0E233F;">
          ${escapeHtml(schoolProfile.name)}
        </p>
        <p style="margin:4px 0 0;font-family:JetBrains Mono,monospace;font-size:11px;font-weight:600;color:#7D1D25;">
          GPS: ${escapeHtml(plusCode)} (${CAMPUS_FULL_PLUS_CODE})
        </p>
        <p style="margin:4px 0 0;font-size:12px;line-height:1.45;color:#4E5968;">
          ${escapeHtml(schoolProfile.location)}
        </p>
        <a
          href="${escapeHtml(mapsHref)}"
          target="_blank"
          rel="noopener noreferrer"
          style="display:inline-block;margin-top:8px;font-size:12px;font-weight:600;color:#0E233F;text-decoration:underline;"
        >
          Open Turn-by-Turn Navigation &rarr;
        </a>
      </div>
    `;

    campusMarker.bindPopup(popupHtml).openPopup();

    const showGestureNotice = () => {
      setShowTwoFingerHint(true);
      if (gestureHintTimerRef.current !== null) {
        window.clearTimeout(gestureHintTimerRef.current);
      }
      gestureHintTimerRef.current = window.setTimeout(() => {
        setShowTwoFingerHint(false);
      }, 1800);
    };

    const isTouchPrimary =
      typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

    if (isTouchPrimary) {
      map.dragging.disable();
      container.style.touchAction = 'pan-y';
    }

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length >= 2) {
        map.dragging.enable();
        map.touchZoom.enable();
        container.style.touchAction = 'none';
        setShowTwoFingerHint(false);
      } else if (e.touches.length === 1) {
        map.dragging.disable();
        container.style.touchAction = 'pan-y';
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 1 && isTouchPrimary) {
        showGestureNotice();
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (isTouchPrimary && e.touches.length < 2) {
        map.dragging.disable();
        container.style.touchAction = 'pan-y';
      }
    };

    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchmove', handleTouchMove, { passive: true });
    container.addEventListener('touchend', handleTouchEnd, { passive: true });
    container.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    mapRef.current = map;
    streetLayerRef.current = streetLayer;
    satelliteLayerRef.current = satelliteLayer;
    campusMarkerRef.current = campusMarker;

    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
      container.removeEventListener('touchcancel', handleTouchEnd);
      map.remove();
      mapRef.current = null;
      streetLayerRef.current = null;
      satelliteLayerRef.current = null;
      campusMarkerRef.current = null;
      originMarkerRef.current = null;
      routePolylineRef.current = null;
    };
  }, [mapsHref, plusCode, schoolProfile.location, schoolProfile.name]);

  // Switch between Street (OSM) and Satellite (Esri) layers
  useEffect(() => {
    const map = mapRef.current;
    const street = streetLayerRef.current;
    const satellite = satelliteLayerRef.current;
    if (!map || !street || !satellite) return;

    if (mapLayer === 'satellite') {
      if (map.hasLayer(street)) map.removeLayer(street);
      if (!map.hasLayer(satellite)) satellite.addTo(map);
    } else {
      if (map.hasLayer(satellite)) map.removeLayer(satellite);
      if (!map.hasLayer(street)) street.addTo(map);
    }
  }, [mapLayer]);

  const handleCopyPlusCode = useCallback(() => {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(plusCode).catch(() => {
        // Ignore clipboard denials silently
      });
    }
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
  }, [plusCode]);

  const clearRouteLayers = useCallback(() => {
    const map = mapRef.current;
    if (map && routePolylineRef.current) {
      map.removeLayer(routePolylineRef.current);
      routePolylineRef.current = null;
    }
    if (map && originMarkerRef.current) {
      map.removeLayer(originMarkerRef.current);
      originMarkerRef.current = null;
    }
  }, []);

  const handleRecenter = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setView([CAMPUS_COORDS.lat, CAMPUS_COORDS.lng], 15, { animate: true });
    campusMarkerRef.current?.openPopup();
  }, []);

  const handleClearRoute = useCallback(() => {
    abortControllerRef.current?.abort();
    clearRouteLayers();
    setActiveOriginLabel(null);
    setRouteSummary(null);
    setRouteError(null);
    setIsComputingRoute(false);
    handleRecenter();
  }, [clearRouteLayers, handleRecenter]);

  const computeOsrmRoute = useCallback(
    async (origin: OriginPoint) => {
      const map = mapRef.current;
      if (!map) return;

      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setActiveOriginLabel(origin.label);
      setIsComputingRoute(true);
      setRouteError(null);

      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${CAMPUS_COORDS.lng},${CAMPUS_COORDS.lat}?overview=full&geometries=geojson`;
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) {
          throw new Error('Routing service temporarily unavailable.');
        }

        const data = (await res.json()) as {
          code?: string;
          routes?: Array<{
            distance: number;
            duration: number;
            geometry?: {
              coordinates?: [number, number][];
            };
          }>;
        };

        const route = data.routes?.[0];
        const coords = route?.geometry?.coordinates;
        if (data.code !== 'Ok' || !route || !coords || coords.length === 0) {
          throw new Error('No road route returned for that starting point.');
        }

        clearRouteLayers();

        const latLngs: L.LatLngExpression[] = coords.map(([lng, lat]) => [lat, lng]);
        const polyline = L.polyline(latLngs, {
          color: '#7D1D25',
          weight: 5,
          opacity: 0.88,
        }).addTo(map);
        routePolylineRef.current = polyline;

        const originMarker = L.marker([origin.lat, origin.lng], {
          icon: createPinIcon('#0E233F', '#FAF8F5', `Start: ${origin.label}`),
          title: `Starting Point: ${origin.label}`,
        })
          .addTo(map)
          .bindPopup(
            `<div style="font-family:Manrope,system-ui,sans-serif;font-size:12px;"><strong>Start:</strong> ${escapeHtml(
              origin.label
            )}</div>`
          );
        originMarkerRef.current = originMarker;

        map.fitBounds(polyline.getBounds(), { padding: [44, 44] });

        setRouteSummary({
          originLabel: origin.label,
          distanceKm: formatDistanceMeters(route.distance),
          durationText: formatDurationSeconds(route.duration),
        });
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        clearRouteLayers();
        setRouteSummary(null);
        setRouteError(
          'Unable to fetch road directions right now. Use "Open in Maps" above for turn-by-turn navigation.'
        );
      } finally {
        if (abortControllerRef.current === controller) {
          setIsComputingRoute(false);
        }
      }
    },
    [clearRouteLayers]
  );

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setRouteError('Geolocation is not supported by your browser. Choose a nearby town below.');
      return;
    }
    setIsLocatingUser(true);
    setRouteError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocatingUser(false);
        void computeOsrmRoute({
          label: 'Your Current Location',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      () => {
        setIsLocatingUser(false);
        setRouteError(
          'Location permission was declined or unavailable. Select a town or enter a starting place.'
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleCustomOriginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = originInput.trim();
    if (!cleaned) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setActiveOriginLabel(cleaned);
    setIsComputingRoute(true);
    setRouteError(null);

    try {
      const searchQuery = /kenya/i.test(cleaned) ? cleaned : `${cleaned}, Kenya`;
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          searchQuery
        )}&format=json&limit=1`,
        { signal: controller.signal }
      );
      if (!res.ok) {
        throw new Error('Location search failed.');
      }
      const matches = (await res.json()) as Array<{
        lat?: string;
        lon?: string;
        display_name?: string;
      }>;
      const first = matches?.[0];
      const lat = first?.lat ? Number.parseFloat(first.lat) : Number.NaN;
      const lng = first?.lon ? Number.parseFloat(first.lon) : Number.NaN;

      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        setIsComputingRoute(false);
        setRouteSummary(null);
        setRouteError(
          `Could not locate "${cleaned}" in Kenya. Try a nearby town such as Isinya, Kiserian, or Ngong.`
        );
        return;
      }

      const shortName = first.display_name?.split(',')[0]?.trim() || cleaned;
      await computeOsrmRoute({
        label: shortName,
        lat,
        lng,
      });
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setIsComputingRoute(false);
      setRouteSummary(null);
      setRouteError(
        'Unable to search that starting town right now. Try selecting one of the preset towns.'
      );
    }
  };

  return (
    <div className="min-w-0 overflow-hidden rounded-lg border border-[#E4DFD5] bg-[#FAF8F5]">
      {/* Operational header bar */}
      <div className="flex flex-col gap-4 border-b border-[#E4DFD5] bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
            <span>GPS Plus Code</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[#0E233F] tabular-nums">{plusCode}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[#4E5968] tabular-nums">
              {Math.abs(CAMPUS_COORDS.lat).toFixed(5)}°S, {CAMPUS_COORDS.lng.toFixed(5)}°E
            </span>
          </div>
          <p className="mt-1 truncate text-sm text-[#4E5968]">
            {schoolProfile.name} · {schoolProfile.location}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Map layer view"
            className="inline-flex rounded-md border border-[#D4CEC2] bg-[#FAF8F5] p-0.5"
          >
            <button
              type="button"
              onClick={() => setMapLayer('street')}
              className={`min-h-[38px] rounded px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                mapLayer === 'street'
                  ? 'bg-[#0E233F] text-white'
                  : 'text-[#4E5968] hover:text-[#0E233F]'
              }`}
            >
              Street Map
            </button>
            <button
              type="button"
              onClick={() => setMapLayer('satellite')}
              className={`min-h-[38px] rounded px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                mapLayer === 'satellite'
                  ? 'bg-[#0E233F] text-white'
                  : 'text-[#4E5968] hover:text-[#0E233F]'
              }`}
            >
              Satellite
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyPlusCode}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#D4CEC2] bg-white px-3 text-xs font-semibold text-[#0E233F] whitespace-nowrap transition-colors hover:bg-[#FAF8F5]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#7D1D25]" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Code</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleRecenter}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#D4CEC2] bg-white px-3 text-xs font-semibold text-[#0E233F] whitespace-nowrap transition-colors hover:bg-[#FAF8F5]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Center Campus</span>
          </button>

          <a
            href={mapsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#7D1D25] px-3.5 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#5F1319]"
          >
            <span>Open in Maps</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Interactive Leaflet Map Canvas (isolated stacking context so controls stay inside frame) */}
      <div className="relative isolate z-0 h-[380px] w-full bg-[#EFECE5] sm:h-[440px]">
        <div
          ref={mapContainerRef}
          className="h-full w-full"
          aria-label={`Interactive campus map for ${schoolProfile.name} at ${plusCode}`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[1000] flex items-center justify-center bg-[#08162B]/40 transition-opacity duration-200 ${
            showTwoFingerHint ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <span className="rounded-md bg-[#0E233F]/90 px-4 py-2 text-xs font-semibold text-white shadow-md">
            Use two fingers to move the map
          </span>
        </div>
      </div>

      {/* Key-Free Driving Route Preview Bar (OSRM + OpenStreetMap) */}
      <div className="border-t border-[#E4DFD5] bg-[#FAF8F5] px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#0E233F] uppercase">
              <Navigation className="h-3.5 w-3.5 text-[#7D1D25]" aria-hidden="true" />
              <span>Preview Driving Route to Campus</span>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              {QUICK_ROUTE_ORIGINS.map((preset) => {
                const isSelected = activeOriginLabel === preset.label;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    disabled={isComputingRoute}
                    onClick={() => void computeOsrmRoute(preset)}
                    className={`min-h-[38px] rounded-md border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors disabled:opacity-50 ${
                      isSelected
                        ? 'border-[#0E233F] bg-[#0E233F] text-white'
                        : 'border-[#D4CEC2] bg-white text-[#0E233F] hover:border-[#0E233F]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={isComputingRoute || isLocatingUser}
                onClick={handleUseMyLocation}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors disabled:opacity-50 ${
                  activeOriginLabel === 'Your Current Location'
                    ? 'border-[#7D1D25] bg-[#7D1D25] text-white'
                    : 'border-[#D4CEC2] bg-white text-[#7D1D25] hover:border-[#7D1D25]'
                }`}
              >
                <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isLocatingUser ? 'Locating…' : 'Use My Location'}</span>
              </button>
            </div>
          </div>

          <form
            onSubmit={handleCustomOriginSubmit}
            className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto lg:min-w-[340px]"
          >
            <label htmlFor="campus-route-origin" className="sr-only">
              Starting town or address in Kenya
            </label>
            <input
              id="campus-route-origin"
              type="text"
              value={originInput}
              onChange={(e) => setOriginInput(e.target.value)}
              placeholder="Or enter starting town (e.g. Ngong)"
              className="min-h-[42px] min-w-0 flex-1 rounded-md border border-[#D4CEC2] bg-white px-3.5 py-2 text-sm text-[#0E233F] placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={!originInput.trim() || isComputingRoute}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md bg-[#0E233F] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#16355E] disabled:opacity-50"
            >
              <RouteIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isComputingRoute ? 'Calculating…' : 'Show Route'}</span>
            </button>
          </form>
        </div>

        {(routeSummary || routeError || isComputingRoute) && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4DFD5] pt-3.5 text-sm">
            {isComputingRoute ? (
              <p className="text-xs font-medium text-[#4E5968]">
                Computing driving distance and path to {plusCode}…
              </p>
            ) : routeError ? (
              <p role="alert" className="text-xs font-medium text-[#7D1D25]">
                {routeError}
              </p>
            ) : routeSummary ? (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4E5968]">
                <span className="font-semibold text-[#0E233F]">
                  From {routeSummary.originLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-semibold text-[#7D1D25] tabular-nums">
                  {routeSummary.distanceKm}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Est. {routeSummary.durationText} drive</span>
              </div>
            ) : null}

            {(routeSummary || routeError) && (
              <button
                type="button"
                onClick={handleClearRoute}
                className="inline-flex min-h-[34px] items-center gap-1 text-xs font-semibold text-[#4E5968] hover:text-[#0E233F]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear Route</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
