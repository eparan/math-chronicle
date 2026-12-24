import { MathEntity } from '../types/chronicle';

export interface ContemporaryMatch {
  entity: MathEntity;
  overlapStart: number;
  overlapEnd: number;
  overlapYears: number;
}

/**
 * 선택된 인물·문명과 활동/생존 기간이 1년 이상 겹치는 동시대 주체 목록을 계산합니다.
 */
export function getContemporaries(
  target: MathEntity,
  allEntities: MathEntity[],
): ContemporaryMatch[] {
  const matches: ContemporaryMatch[] = [];

  for (const other of allEntities) {
    if (other.id === target.id) continue;
    const overlapStart = Math.max(target.startYear, other.startYear);
    const overlapEnd = Math.min(target.endYear, other.endYear);
    const overlapYears = overlapEnd - overlapStart;

    if (overlapYears >= 1) {
      matches.push({
        entity: other,
        overlapStart,
        overlapEnd,
        overlapYears,
      });
    }
  }

  return matches.sort((a, b) => {
    // 개인 인물끼리 우선 정렬 후 겹친 연수가 긴 순
    if (a.entity.type !== b.entity.type) {
      return a.entity.type === 'individual' ? -1 : 1;
    }
    return b.overlapYears - a.overlapYears;
  });
}

export function isContemporaryPair(a: MathEntity, b: MathEntity): boolean {
  if (a.id === b.id) return false;
  return Math.min(a.endYear, b.endYear) - Math.max(a.startYear, b.startYear) >= 1;
}
