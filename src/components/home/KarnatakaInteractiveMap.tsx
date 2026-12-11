import { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Compass, RotateCcw } from 'lucide-react';
import type { Language } from '../../types/inscription';
import type { DistrictInfo } from '../../data/districtsData';
import { HERITAGE_EASE } from '../motion/HeritageMotion';

interface Point2D {
  x: number;
  y: number;
}

const SVG_WIDTH = 560;
const SVG_HEIGHT = 700;

// Geographic bounding box of Karnataka
const LON_MIN = 73.95;
const LON_MAX = 78.68;
const LAT_MIN = 11.45;
const LAT_MAX = 18.58;

function projectLatLon(lat: number, lon: number): Point2D {
  const padX = 44;
  const padY = 38;
  const usableW = SVG_WIDTH - padX * 2;
  const usableH = SVG_HEIGHT - padY * 2;
  const x = padX + ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * usableW;
  const y = padY + ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * usableH;
  return { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) };
}

// Authentic Karnataka state border contour (lat, lon clockwise from Bidar north tip)
const KARNATAKA_BORDER_LATLON: Array<[number, number]> = [
  [18.46, 77.42], // Aurad / Bidar North
  [18.15, 77.66],
  [17.80, 77.62],
  [17.42, 77.52], // Chincholi / Kalaburagi East
  [16.95, 77.45], // Yadgir East
  [16.38, 77.55], // Raichur East
  [15.88, 77.08], // Tungabhadra bend
  [15.52, 77.12],
  [15.05, 77.15], // Ballari East
  [14.72, 76.78],
  [14.52, 77.15], // Molakalmuru / Chitradurga East
  [14.20, 77.26], // Pavagada salient
  [13.92, 77.38],
  [13.78, 77.78], // Gauribidanur / Bagepalli
  [13.48, 78.08], // Chikkaballapur East
  [13.22, 78.52], // Mulbagal / Kolar East
  [12.88, 78.32], // Bangarapet
  [12.74, 77.82], // Hosur border
  [12.35, 77.64], // Ramanagara / Cauvery border
  [12.02, 77.60], // Kollegal East
  [11.78, 77.42],
  [11.58, 76.98], // Chamarajanagar South
  [11.68, 76.48], // Bandipur
  [11.96, 76.08], // Nagarhole
  [12.14, 75.72], // Virajpet / Kodagu South
  [12.48, 75.34], // Sullia
  [12.80, 74.86], // Mangaluru coast
  [13.34, 74.70], // Udupi coast
  [13.98, 74.54], // Bhatkal coast
  [14.48, 74.38], // Kumta / Gokarna coast
  [14.84, 74.12], // Karwar Arabian Sea tip
  [15.02, 74.26], // Goa border inland
  [15.36, 74.34],
  [15.68, 74.22], // Belagavi West
  [16.12, 74.38],
  [16.58, 74.56], // Nippani / Chikkodi
  [16.82, 75.05], // Athani
  [17.16, 75.46],
  [17.34, 75.95], // Vijayapura North
  [17.46, 76.48], // Aland
  [17.78, 76.82],
  [18.12, 77.08],
];

// Real geographic centroids for all 31 districts of Karnataka
const DISTRICT_COORDS: Record<string, { lat: number; lon: number; labelOffset?: [number, number] }> = {
  bidar: { lat: 17.91, lon: 77.46 },
  kalaburagi: { lat: 17.33, lon: 76.83 },
  yadgir: { lat: 16.75, lon: 77.10 },
  vijayapura: { lat: 16.83, lon: 75.76 },
  raichur: { lat: 16.20, lon: 77.12 },
  belagavi: { lat: 16.05, lon: 74.66 },
  bagalkote: { lat: 16.18, lon: 75.68 },
  koppal: { lat: 15.52, lon: 76.16 },
  dharwad: { lat: 15.44, lon: 75.04 },
  gadag: { lat: 15.42, lon: 75.62 },
  vijayanagara: { lat: 15.16, lon: 76.30 },
  ballari: { lat: 15.14, lon: 76.88 },
  'uttara-kannada': { lat: 14.74, lon: 74.52 },
  haveri: { lat: 14.79, lon: 75.40 },
  davanagere: { lat: 14.46, lon: 75.92 },
  chitradurga: { lat: 14.23, lon: 76.48 },
  shivamogga: { lat: 13.94, lon: 75.34 },
  udupi: { lat: 13.48, lon: 74.76 },
  chikkamagaluru: { lat: 13.38, lon: 75.68 },
  tumakuru: { lat: 13.44, lon: 77.00 },
  chikkaballapur: { lat: 13.48, lon: 77.76 },
  'dakshina-kannada': { lat: 12.88, lon: 75.08 },
  hassan: { lat: 12.98, lon: 76.10 },
  'bengaluru-rural': { lat: 13.24, lon: 77.48, labelOffset: [-6, -4] },
  kolar: { lat: 13.14, lon: 78.16 },
  'bengaluru-urban': { lat: 12.97, lon: 77.59, labelOffset: [4, 2] },
  ramanagara: { lat: 12.66, lon: 77.26 },
  mandya: { lat: 12.56, lon: 76.82 },
  kodagu: { lat: 12.34, lon: 75.72 },
  mysuru: { lat: 12.24, lon: 76.48 },
  chamarajanagar: { lat: 11.94, lon: 77.12 },
};

const REGION_FILL: Record<
  DistrictInfo['region'],
  { base: string; hover: string; muted: string }
> = {
  kalyana: { base: '#E4C89A', hover: '#C49A45', muted: '#EFE4CE' },
  kittur: { base: '#DFBF9F', hover: '#A95636', muted: '#EFE4CE' },
  coastal: { base: '#C7D3C5', hover: '#496B50', muted: '#E8ECE6' },
  malenadu: { base: '#CFD9C9', hover: '#4B9B91', muted: '#E8ECE6' },
  central: { base: '#E8CFA2', hover: '#B87A3A', muted: '#EFE4CE' },
  'old-mysuru': { base: '#E6BFA5', hover: '#713B36', muted: '#EFE4CE' },
};

const REGION_CAMERA: Record<string, { scale: number; x: number; y: number }> = {
  all: { scale: 1, x: 0, y: 0 },
  kalyana: { scale: 1.45, x: -75, y: 120 },
  kittur: { scale: 1.45, x: 55, y: 78 },
  coastal: { scale: 1.55, x: 118, y: -35 },
  malenadu: { scale: 1.6, x: 65, y: -62 },
  central: { scale: 1.55, x: -16, y: -32 },
  'old-mysuru': { scale: 1.55, x: -58, y: -135 },
};

/**
 * Sutherland-Hodgman polygon clip against half-plane: (p - mid) . normal >= 0
 */
function clipPolygonHalfPlane(poly: Point2D[], mid: Point2D, normal: Point2D): Point2D[] {
  if (poly.length === 0) return [];
  const out: Point2D[] = [];
  const inside = (p: Point2D) => (p.x - mid.x) * normal.x + (p.y - mid.y) * normal.y >= 0;

  const intersect = (a: Point2D, b: Point2D): Point2D => {
    const da = (a.x - mid.x) * normal.x + (a.y - mid.y) * normal.y;
    const db = (b.x - mid.x) * normal.x + (b.y - mid.y) * normal.y;
    const denom = da - db;
    if (Math.abs(denom) < 1e-6) return a;
    const t = da / denom;
    return {
      x: a.x + t * (b.x - a.x),
      y: a.y + t * (b.y - a.y),
    };
  };

  for (let i = 0; i < poly.length; i++) {
    const curr = poly[i];
    const prev = poly[(i + poly.length - 1) % poly.length];
    const currIn = inside(curr);
    const prevIn = inside(prev);

    if (currIn) {
      if (!prevIn) out.push(intersect(prev, curr));
      out.push(curr);
    } else if (prevIn) {
      out.push(intersect(prev, curr));
    }
  }
  return out;
}

function pointsToSvgPath(pts: Point2D[]): string {
  if (pts.length === 0) return '';
  return (
    pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(' ') + ' Z'
  );
}

interface KarnatakaInteractiveMapProps {
  language: Language;
  districts: DistrictInfo[];
  selectedRegion: string;
  hoveredDistrictId: string | null;
  focusedDistrictId: string | null;
  onHoverDistrict: (id: string | null) => void;
  onSelectDistrict: (district: DistrictInfo) => void;
  onResetRegion: () => void;
}

export function KarnatakaInteractiveMap({
  language,
  districts,
  selectedRegion,
  hoveredDistrictId,
  focusedDistrictId,
  onHoverDistrict,
  onSelectDistrict,
  onResetRegion,
}: KarnatakaInteractiveMapProps) {
  const reducedMotion = useReducedMotion();

  const { statePath, cells } = useMemo(() => {
    const borderPts = KARNATAKA_BORDER_LATLON.map(([lat, lon]) => projectLatLon(lat, lon));
    const stateSvgPath = pointsToSvgPath(borderPts);

    const sites = districts
      .map((d) => {
        const coord = DISTRICT_COORDS[d.id];
        if (!coord) return null;
        const p = projectLatLon(coord.lat, coord.lon);
        return {
          district: d,
          pt: p,
          labelOffset: coord.labelOffset ?? [0, 0],
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    const computedCells = sites.map((site, idx) => {
      let poly = [...borderPts];
      for (let j = 0; j < sites.length; j++) {
        if (idx === j) continue;
        const other = sites[j];
        const mid = {
          x: (site.pt.x + other.pt.x) * 0.5,
          y: (site.pt.y + other.pt.y) * 0.5,
        };
        const normal = {
          x: site.pt.x - other.pt.x,
          y: site.pt.y - other.pt.y,
        };
        poly = clipPolygonHalfPlane(poly, mid, normal);
        if (poly.length === 0) break;
      }
      return {
        district: site.district,
        center: site.pt,
        labelOffset: site.labelOffset,
        path: pointsToSvgPath(poly),
      };
    });

    return { statePath: stateSvgPath, cells: computedCells };
  }, [districts]);

  const camera = REGION_CAMERA[selectedRegion] || REGION_CAMERA.all;
  const activeId = hoveredDistrictId || focusedDistrictId;

  return (
    <div className="relative rounded-3xl border-2 border-[#C49A45]/50 bg-gradient-to-br from-[#FBF7EE] via-[#F5ECDA] to-[#EADBC0] p-4 sm:p-6 shadow-[0_24px_50px_-14px_rgba(89,70,56,0.2)] overflow-hidden">
      {/* Subtle Cartographic Grid & Compass Header */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 heritage-grid-pattern opacity-60"
      />

      <div className="relative z-10 flex items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-[#EFE3CD] border border-[#C49A45]/45 text-[#713B36]">
            <Compass className="w-4 h-4 text-[#A95636]" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A95636]">
              {language === 'kn' ? 'ಸಂವಾದಾತ್ಮಕ ನಕ್ಷೆ' : 'Interactive 31-District Cartography'}
            </p>
            <p className="text-xs font-semibold text-[#594638]">
              {language === 'kn'
                ? 'ಜಿಲ್ಲೆಯ ಮೇಲೆ ಮೌಸ್ ಇರಿಸಿ ಅಥವಾ ಕ್ಲಿಕ್ ಮಾಡಿ'
                : 'Hover to preview · Click any district to explore'}
            </p>
          </div>
        </div>

        {selectedRegion !== 'all' && (
          <button
            type="button"
            onClick={onResetRegion}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F8F3E8] hover:bg-[#E8D7B8] border border-[#C49A45]/50 text-[#713B36] text-[11px] font-bold shadow-2xs transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{language === 'kn' ? 'ಪೂರ್ಣ ನಕ್ಷೆ' : 'Full State'}</span>
          </button>
        )}
      </div>

      {/* Main Interactive SVG Map */}
      <div className="relative w-full aspect-[4/5] max-h-[540px] mx-auto">
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          role="img"
          aria-label="Interactive map of all 31 districts of Karnataka"
          className="w-full h-full drop-shadow-[0_14px_24px_rgba(89,70,56,0.2)] overflow-visible"
        >
          <defs>
            <filter id="district-glow" x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#713B36" floodOpacity="0.35" />
            </filter>
          </defs>

          <motion.g
            animate={
              reducedMotion
                ? undefined
                : { scale: camera.scale, x: camera.x, y: camera.y }
            }
            transition={{ duration: 0.65, ease: HERITAGE_EASE }}
            style={{ transformOrigin: `${SVG_WIDTH / 2}px ${SVG_HEIGHT / 2}px` }}
          >
            {/* Outer Karnataka State Silhouette Plate */}
            <path
              d={statePath}
              fill="#DFC8A0"
              stroke="#713B36"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />

            {/* 31 District Polygons */}
            {cells.map(({ district, path }) => {
              const inRegion =
                selectedRegion === 'all' || district.region === selectedRegion;
              const isHighlighted = activeId === district.id;
              const palette = REGION_FILL[district.region];

              const fill = isHighlighted
                ? palette.hover
                : inRegion
                ? palette.base
                : palette.muted;

              return (
                <path
                  key={district.id}
                  d={path}
                  fill={fill}
                  fillOpacity={inRegion ? 1 : 0.45}
                  stroke={isHighlighted ? '#FFF9ED' : '#713B36'}
                  strokeWidth={isHighlighted ? 2.2 : 0.9}
                  strokeLinejoin="round"
                  filter={isHighlighted ? 'url(#district-glow)' : undefined}
                  onMouseEnter={() => onHoverDistrict(district.id)}
                  onFocus={() => onHoverDistrict(district.id)}
                  onClick={() => onSelectDistrict(district)}
                  tabIndex={0}
                  role="button"
                  aria-label={`${district.nameEn} (${district.nameKn})`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectDistrict(district);
                    }
                  }}
                  className="cursor-pointer transition-[fill,fill-opacity] duration-200 outline-none"
                />
              );
            })}

            {/* District Markers & Clean Legible Labels */}
            {cells.map(({ district, center, labelOffset }) => {
              const inRegion =
                selectedRegion === 'all' || district.region === selectedRegion;
              const isHighlighted = activeId === district.id;
              if (!inRegion && !isHighlighted) return null;

              return (
                <g
                  key={`marker-${district.id}`}
                  transform={`translate(${center.x + labelOffset[0]}, ${center.y + labelOffset[1]})`}
                  className="pointer-events-none"
                >
                  <circle
                    r={isHighlighted ? 4.8 : district.isTumakuru ? 3.8 : 2.6}
                    fill={isHighlighted ? '#FFF9ED' : '#713B36'}
                    stroke={isHighlighted ? '#713B36' : '#FFF9ED'}
                    strokeWidth="1.2"
                  />
                  <text
                    y={isHighlighted ? -9 : -6}
                    textAnchor="middle"
                    className={`select-none font-sans ${
                      isHighlighted
                        ? 'text-[10.5px] font-bold fill-[#292821]'
                        : 'text-[7.5px] font-semibold fill-[#292821]/85'
                    }`}
                    style={{
                      paintOrder: 'stroke',
                      stroke: 'rgba(248, 243, 232, 0.92)',
                      strokeWidth: isHighlighted ? 3.2 : 2.2,
                      strokeLinejoin: 'round',
                    }}
                  >
                    {language === 'kn' ? district.nameKn : district.nameEn.replace(' Urban', '').replace(' Rural', ' (R)')}
                  </text>
                </g>
              );
            })}
          </motion.g>
        </svg>
      </div>

      {/* Subtle Region Legend */}
      <div className="relative z-10 pt-2 border-t border-[#C49A45]/30 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[10px] font-bold text-[#594638]">
        {[
          { key: 'kalyana', label: language === 'kn' ? 'ಕಲ್ಯಾಣ' : 'Kalyana', color: '#E4C89A' },
          { key: 'kittur', label: language === 'kn' ? 'ಕಿತ್ತೂರು' : 'Kittur', color: '#DFBF9F' },
          { key: 'coastal', label: language === 'kn' ? 'ಕರಾವಳಿ' : 'Coastal', color: '#C7D3C5' },
          { key: 'malenadu', label: language === 'kn' ? 'ಮಲೆನಾಡು' : 'Malenadu', color: '#CFD9C9' },
          { key: 'central', label: language === 'kn' ? 'ಮಧ್ಯ' : 'Central', color: '#E8CFA2' },
          { key: 'old-mysuru', label: language === 'kn' ? 'ಹಳೆ ಮೈಸೂರು' : 'Old Mysuru', color: '#E6BFA5' },
        ].map((item) => (
          <span key={item.key} className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-xs border border-[#713B36]/40"
              style={{ backgroundColor: item.color }}
            />
            <span>{item.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
