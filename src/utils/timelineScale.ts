import { EraId, ScaleMode } from '../types/chronicle';

export interface ScaleSegment {
  startYear: number;
  endYear: number;
  baseWidth: number;
}

export const TIMELINE_MIN_YEAR = -3050;
export const TIMELINE_MAX_YEAR = 2030;
export const TIMELINE_PADDING_X = 96;

/**
 * 시대별 밀도 차이를 해소하기 위한 구간별 가변 스케일 정의.
 * 고대(수천 년간 희소)는 압축하고, 17~20세기(동시대 인물 밀집)는 넓게 배치합니다.
 */
const ADAPTIVE_SEGMENTS: ScaleSegment[] = [
  { startYear: TIMELINE_MIN_YEAR, endYear: -700, baseWidth: 740 },
  { startYear: -700, endYear: 450, baseWidth: 1120 },
  { startYear: 450, endYear: 1480, baseWidth: 1120 },
  { startYear: 1480, endYear: 1600, baseWidth: 640 },
  { startYear: 1600, endYear: 1750, baseWidth: 1180 },
  { startYear: 1750, endYear: 1900, baseWidth: 1380 },
  { startYear: 1900, endYear: TIMELINE_MAX_YEAR, baseWidth: 1080 },
];

const PROPORTIONAL_PX_PER_YEAR = 1.65;

export interface TimelineScale {
  mode: ScaleMode;
  zoom: number;
  totalWidth: number;
  yearToX: (year: number) => number;
  xToYear: (x: number) => number;
}

export function createTimelineScale(mode: ScaleMode, zoom: number): TimelineScale {
  const clampedZoom = Math.max(0.55, Math.min(2.4, zoom));

  if (mode === 'proportional') {
    const pxPerYear = PROPORTIONAL_PX_PER_YEAR * clampedZoom;
    const innerWidth = (TIMELINE_MAX_YEAR - TIMELINE_MIN_YEAR) * pxPerYear;
    const totalWidth = innerWidth + TIMELINE_PADDING_X * 2;

    return {
      mode,
      zoom: clampedZoom,
      totalWidth,
      yearToX: (year: number) => {
        const y = Math.max(TIMELINE_MIN_YEAR, Math.min(TIMELINE_MAX_YEAR, year));
        return TIMELINE_PADDING_X + (y - TIMELINE_MIN_YEAR) * pxPerYear;
      },
      xToYear: (x: number) => {
        const yr = TIMELINE_MIN_YEAR + (x - TIMELINE_PADDING_X) / pxPerYear;
        return Math.round(Math.max(TIMELINE_MIN_YEAR, Math.min(TIMELINE_MAX_YEAR, yr)));
      },
    };
  }

  // Adaptive piecewise-linear scale
  const segments = ADAPTIVE_SEGMENTS.map((seg) => ({
    ...seg,
    width: seg.baseWidth * clampedZoom,
  }));

  let cursor = TIMELINE_PADDING_X;
  const computed = segments.map((seg) => {
    const startX = cursor;
    const endX = cursor + seg.width;
    cursor = endX;
    return { ...seg, startX, endX };
  });

  const totalWidth = cursor + TIMELINE_PADDING_X;

  return {
    mode,
    zoom: clampedZoom,
    totalWidth,
    yearToX: (year: number) => {
      const y = Math.max(TIMELINE_MIN_YEAR, Math.min(TIMELINE_MAX_YEAR, year));
      for (const seg of computed) {
        if (y <= seg.endYear) {
          const ratio = (y - seg.startYear) / (seg.endYear - seg.startYear);
          return seg.startX + ratio * seg.width;
        }
      }
      return computed[computed.length - 1].endX;
    },
    xToYear: (x: number) => {
      for (const seg of computed) {
        if (x <= seg.endX) {
          const ratio = Math.max(0, (x - seg.startX) / seg.width);
          return Math.round(seg.startYear + ratio * (seg.endYear - seg.startYear));
        }
      }
      return TIMELINE_MAX_YEAR;
    },
  };
}

export interface AxisTick {
  year: number;
  x: number;
  label: string;
  major: boolean;
}

const CANDIDATE_TICKS: { year: number; major: boolean }[] = [
  { year: -3000, major: true },
  { year: -2500, major: false },
  { year: -2000, major: true },
  { year: -1500, major: false },
  { year: -1000, major: true },
  { year: -700, major: false },
  { year: -500, major: true },
  { year: -300, major: false },
  { year: -100, major: false },
  { year: 1, major: true },
  { year: 250, major: false },
  { year: 500, major: true },
  { year: 750, major: false },
  { year: 1000, major: true },
  { year: 1200, major: false },
  { year: 1400, major: false },
  { year: 1500, major: true },
  { year: 1550, major: false },
  { year: 1600, major: true },
  { year: 1650, major: false },
  { year: 1700, major: true },
  { year: 1750, major: false },
  { year: 1800, major: true },
  { year: 1850, major: false },
  { year: 1900, major: true },
  { year: 1950, major: false },
  { year: 2000, major: true },
];

export function formatShortYear(year: number): string {
  if (year < 0) return `BC ${Math.abs(year)}`;
  if (year === 1) return 'AD 1';
  return `${year}`;
}

export function getAxisTicks(scale: TimelineScale): AxisTick[] {
  const ticks: AxisTick[] = [];
  let lastX = -Infinity;

  for (const c of CANDIDATE_TICKS) {
    const x = scale.yearToX(c.year);
    const minSpacing = c.major ? 62 : 84;
    if (x - lastX >= minSpacing) {
      ticks.push({
        year: c.year,
        x,
        label: formatShortYear(c.year),
        major: c.major,
      });
      lastX = x;
    }
  }
  return ticks;
}

/** 시대 점프 시 스크롤할 대표 기준 연도 */
export const ERA_ANCHOR_YEAR: Record<EraId, number> = {
  'ancient-civilizations': -3000,
  'classical-greece': -624,
  'medieval-global': 225,
  renaissance: 1500,
  'seventeenth-century': 1595,
  'eighteenth-century': 1705,
  'nineteenth-century': 1775,
  'twentieth-century': 1880,
};
