import { MathEntity } from '../types/chronicle';
import { ANCIENT_ENTITIES } from './ancient';
import { MEDIEVAL_ENTITIES } from './medieval';
import { MODERN_ENTITIES } from './modern';
import { CONTEMPORARY_ENTITIES } from './contemporary';

const rawEntities: MathEntity[] = [
  ...ANCIENT_ENTITIES,
  ...MEDIEVAL_ENTITIES,
  ...MODERN_ENTITIES,
  ...CONTEMPORARY_ENTITIES,
];

/**
 * 전체 인물·문명을 시작 연도 오름차순(동일 시 종료 연도 오름차순)으로 정렬하고,
 * 각 주체 내부의 주요 업적 역시 반드시 연도 오름차순으로 정렬하여 반환합니다.
 */
export const ALL_ENTITIES: MathEntity[] = rawEntities
  .map((entity) => ({
    ...entity,
    achievements: [...entity.achievements].sort((a, b) => a.year - b.year),
  }))
  .sort((a, b) => {
    if (a.startYear !== b.startYear) return a.startYear - b.startYear;
    return a.endYear - b.endYear;
  });

export const ENTITY_MAP = new Map<string, MathEntity>(
  ALL_ENTITIES.map((e) => [e.id, e]),
);
