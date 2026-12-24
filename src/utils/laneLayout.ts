import { MathEntity } from '../types/chronicle';
import { TimelineScale } from './timelineScale';

export interface PositionedEntity {
  entity: MathEntity;
  lane: number;
  xStart: number;
  xEnd: number;
  barWidth: number;
  /** 라벨이 막대 바깥 오른쪽에 표시되어야 하는지 여부 (비례 스케일에서 짧은 생존기간 등) */
  externalLabel: boolean;
}

export interface LaneLayoutResult {
  items: PositionedEntity[];
  laneCount: number;
}

const MIN_VISUAL_BAR_WIDTH = 14;
const INTERNAL_LABEL_THRESHOLD = 136;
const MIN_RESERVED_FOOTPRINT = 178;
const HORIZONTAL_GAP_PX = 18;

/**
 * 겹치는 생존/활동 기간을 충돌 없이 평행 레인(트랙)에 배치하는
 * Greedy Interval Packing 알고리즘.
 */
export function computeLaneLayout(
  entities: MathEntity[],
  scale: TimelineScale,
): LaneLayoutResult {
  const sorted = [...entities].sort((a, b) => {
    if (a.startYear !== b.startYear) return a.startYear - b.startYear;
    return b.endYear - a.endYear;
  });

  // 각 레인의 마지막 점유 x 끝좌표 기록
  const laneEnds: number[] = [];
  const items: PositionedEntity[] = [];

  for (const entity of sorted) {
    const xStart = scale.yearToX(entity.startYear);
    const rawXEnd = scale.yearToX(entity.endYear);
    const rawWidth = Math.max(0, rawXEnd - xStart);
    const barWidth = Math.max(MIN_VISUAL_BAR_WIDTH, rawWidth);
    const xEnd = xStart + barWidth;
    const externalLabel = barWidth < INTERNAL_LABEL_THRESHOLD;

    // 라벨까지 포함하여 다른 항목과 시각적으로 겹치지 않도록 점유 끝좌표 계산
    const footprintEnd = externalLabel
      ? xStart + Math.max(barWidth + 148, MIN_RESERVED_FOOTPRINT)
      : xEnd;

    let assignedLane = -1;
    for (let i = 0; i < laneEnds.length; i++) {
      if (laneEnds[i] + HORIZONTAL_GAP_PX <= xStart) {
        assignedLane = i;
        laneEnds[i] = footprintEnd;
        break;
      }
    }

    if (assignedLane === -1) {
      assignedLane = laneEnds.length;
      laneEnds.push(footprintEnd);
    }

    items.push({
      entity,
      lane: assignedLane,
      xStart,
      xEnd,
      barWidth,
      externalLabel,
    });
  }

  return {
    items,
    laneCount: Math.max(1, laneEnds.length),
  };
}
