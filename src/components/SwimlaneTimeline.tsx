import {
  CSSProperties,
  MouseEvent as ReactMouseEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ERA_MAP } from '../data/eras';
import {
  Achievement,
  EraId,
  MathEntity,
  ScaleMode,
  ThemeMode,
} from '../types/chronicle';
import { isContemporaryPair } from '../utils/contemporaries';
import { computeLaneLayout } from '../utils/laneLayout';
import {
  createTimelineScale,
  ERA_ANCHOR_YEAR,
  formatShortYear,
  getAxisTicks,
} from '../utils/timelineScale';
import { EntityPortrait } from './EntityPortrait';

interface SwimlaneTimelineProps {
  entities: MathEntity[];
  scaleMode: ScaleMode;
  zoom: number;
  theme: ThemeMode;
  selectedEntityId: string | null;
  onSelectEntity: (entity: MathEntity, achievementId?: string) => void;
  scrollTarget: { type: 'era'; eraId: EraId; nonce: number } | { type: 'entity'; entity: MathEntity; nonce: number } | null;
  onVisibleEraChange: (eraId: EraId) => void;
}

interface HoveredAchievement {
  entity: MathEntity;
  achievement: Achievement;
  x: number;
  y: number;
}

const LANE_HEIGHT = 62;

function compactYears(entity: MathEntity): string {
  const s = formatShortYear(entity.startYear);
  const e = entity.isLiving ? '현재' : formatShortYear(entity.endYear);
  return `${s}–${e}`;
}

function yearToEraId(year: number): EraId {
  if (year < -650) return 'ancient-civilizations';
  if (year < 220) return 'classical-greece';
  if (year < 1495) return 'medieval-global';
  if (year < 1595) return 'renaissance';
  if (year < 1705) return 'seventeenth-century';
  if (year < 1775) return 'eighteenth-century';
  if (year < 1880) return 'nineteenth-century';
  return 'twentieth-century';
}

export function SwimlaneTimeline({
  entities,
  scaleMode,
  zoom,
  theme,
  selectedEntityId,
  onSelectEntity,
  scrollTarget,
  onVisibleEraChange,
}: SwimlaneTimelineProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [hoveredEntityId, setHoveredEntityId] = useState<string | null>(null);
  const [hoveredAch, setHoveredAch] = useState<HoveredAchievement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [visibleRange, setVisibleRange] = useState<{ start: number; end: number }>({
    start: -3000,
    end: -500,
  });

  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    scrollLeft: number;
    scrollTop: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    scrollLeft: 0,
    scrollTop: 0,
    moved: false,
  });

  const scale = useMemo(
    () => createTimelineScale(scaleMode, zoom),
    [scaleMode, zoom],
  );

  const ticks = useMemo(() => getAxisTicks(scale), [scale]);

  const layout = useMemo(
    () => computeLaneLayout(entities, scale),
    [entities, scale],
  );

  const focusEntity = useMemo(() => {
    const id = hoveredEntityId ?? selectedEntityId;
    if (!id) return null;
    return entities.find((e) => e.id === id) ?? null;
  }, [entities, hoveredEntityId, selectedEntityId]);

  const focusPosition = useMemo(() => {
    if (!focusEntity) return null;
    return layout.items.find((item) => item.entity.id === focusEntity.id) ?? null;
  }, [focusEntity, layout.items]);

  // 시대 점프 또는 인물 선택 시 부드러운 스크롤 이동
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp || !scrollTarget) return;

    let targetX = 0;
    if (scrollTarget.type === 'era') {
      const anchorYear = ERA_ANCHOR_YEAR[scrollTarget.eraId];
      targetX = Math.max(0, scale.yearToX(anchorYear) - 80);
    } else {
      const midYear = (scrollTarget.entity.startYear + scrollTarget.entity.endYear) / 2;
      targetX = Math.max(0, scale.yearToX(midYear) - vp.clientWidth * 0.42);
    }

    vp.scrollTo({ left: targetX, behavior: 'smooth' });
  }, [scrollTarget, scale]);

  // 가로 스크롤 시 현재 화면 연도 범위 및 활성 시대 계산
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;

    const updateVisible = () => {
      const leftYear = scale.xToYear(vp.scrollLeft);
      const rightYear = scale.xToYear(vp.scrollLeft + vp.clientWidth);
      const centerYear = scale.xToYear(vp.scrollLeft + vp.clientWidth * 0.35);
      setVisibleRange({ start: leftYear, end: rightYear });
      onVisibleEraChange(yearToEraId(centerYear));
    };

    updateVisible();
    vp.addEventListener('scroll', updateVisible, { passive: true });
    window.addEventListener('resize', updateVisible);
    return () => {
      vp.removeEventListener('scroll', updateVisible);
      window.removeEventListener('resize', updateVisible);
    };
  }, [scale, onVisibleEraChange]);

  // 마우스 휠 가로 이동 편의 지원
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;

    const onWheel = (e: WheelEvent) => {
      const noVerticalOverflow = vp.scrollHeight <= vp.clientHeight + 4;
      if ((e.shiftKey || noVerticalOverflow) && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        vp.scrollLeft += e.deltaY;
      }
    };

    vp.addEventListener('wheel', onWheel, { passive: false });
    return () => vp.removeEventListener('wheel', onWheel);
  }, []);

  // 드래그 패닝
  const handleMouseDown = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;
    const vp = viewportRef.current;
    if (!vp) return;

    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: vp.scrollLeft,
      scrollTop: vp.scrollTop,
      moved: false,
    };
    setIsDragging(true);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const ds = dragStateRef.current;
      if (!ds.active || !viewportRef.current) return;
      const dx = e.clientX - ds.startX;
      const dy = e.clientY - ds.startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        ds.moved = true;
      }
      viewportRef.current.scrollLeft = ds.scrollLeft - dx;
      viewportRef.current.scrollTop = ds.scrollTop - dy;
    };

    const handleMouseUp = () => {
      if (dragStateRef.current.active) {
        dragStateRef.current.active = false;
        setIsDragging(false);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  if (entities.length === 0) {
    return (
      <div className="empty-state">
        <h3>조건에 맞는 인물 또는 문명이 없습니다</h3>
        <p>검색어나 분야 필터를 초기화하여 전체 수학연대기를 탐색해 보세요.</p>
      </div>
    );
  }

  const canvasHeight = Math.max(460, layout.laneCount * LANE_HEIGHT + 140);

  return (
    <div
      ref={viewportRef}
      className={`timeline-viewport ${isDragging ? 'dragging' : ''}`}
      onMouseDown={handleMouseDown}
      aria-label="수학연대기 가로 레인 타임라인"
    >
      <div
        className="timeline-canvas"
        style={{ width: `${scale.totalWidth}px`, minHeight: `${canvasHeight}px` }}
      >
        {/* 상단 고정 연도 눈금 축 */}
        <div className="timeline-axis">
          {ticks.map((tick) => (
            <div key={tick.year}>
              <span
                className={`axis-tick-label tabular-nums ${tick.major ? 'major' : ''}`}
                style={{ left: `${tick.x}px` }}
              >
                {tick.label}
              </span>
              <span
                className={`axis-tick-mark ${tick.major ? 'major' : ''}`}
                style={{ left: `${tick.x}px` }}
              />
            </div>
          ))}
        </div>

        {/* 배경 수직 격자 */}
        <div className="grid-layer" aria-hidden="true">
          {ticks.map((tick) => (
            <div
              key={tick.year}
              className={`grid-line ${tick.major ? 'major' : ''}`}
              style={{ left: `${tick.x}px` }}
            />
          ))}
        </div>

        {/* 선택·호버 인물의 동시대 수직 가이드 밴드 */}
        {focusEntity && focusPosition && (
          <div
            className="contemporary-band"
            style={{
              left: `${focusPosition.xStart}px`,
              width: `${focusPosition.barWidth}px`,
            }}
            aria-hidden="true"
          >
            <div className="contemporary-band-header tabular-nums">
              <span>{focusEntity.nameKo}</span>
              <span>·</span>
              <span>{compactYears(focusEntity)}</span>
            </div>
          </div>
        )}

        {/* 평행 레인 위의 인물·문명 막대 */}
        <div className="lanes-layer" style={{ height: `${layout.laneCount * LANE_HEIGHT + 90}px` }}>
          {layout.items.map((item) => {
            const { entity } = item;
            const era = ERA_MAP.get(entity.era);
            const color = era
              ? theme === 'dark'
                ? era.colorDark
                : era.colorLight
              : '#b45309';

            const isFocused = focusEntity?.id === entity.id;
            const isContemporary =
              focusEntity !== null && isContemporaryPair(focusEntity, entity);
            const isDimmed = focusEntity !== null && !isFocused && !isContemporary;

            const wrapperClasses = [
              'entity-bar-wrapper',
              isFocused ? 'focused' : '',
              isContemporary ? 'contemporary' : '',
              isDimmed ? 'dimmed' : '',
            ]
              .filter(Boolean)
              .join(' ');

            const barClasses = [
              'entity-bar',
              entity.type === 'civilization' ? 'civilization' : '',
              entity.startApproximate ? 'approx-start' : '',
              entity.endApproximate ? 'approx-end' : '',
            ]
              .filter(Boolean)
              .join(' ');

            const top = 28 + item.lane * LANE_HEIGHT;

            return (
              <div
                key={entity.id}
                className={wrapperClasses}
                style={
                  {
                    left: `${item.xStart}px`,
                    top: `${top}px`,
                    '--entity-color': color,
                  } as CSSProperties
                }
                onMouseEnter={() => setHoveredEntityId(entity.id)}
                onMouseLeave={() => {
                  setHoveredEntityId((prev) => (prev === entity.id ? null : prev));
                  setHoveredAch(null);
                }}
              >
                <div
                  role="button"
                  tabIndex={0}
                  className={barClasses}
                  style={{ width: `${item.barWidth}px` }}
                  onClick={() => {
                    if (dragStateRef.current.moved) return;
                    onSelectEntity(entity);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectEntity(entity);
                    }
                  }}
                  aria-label={`${entity.nameKo} (${entity.periodDisplay}), 주요 업적 ${entity.achievements.length}건`}
                >
                  {!item.externalLabel && (
                    <>
                      <EntityPortrait
                        entity={entity}
                        size="xs"
                        accentColor={color}
                      />
                      <div className="entity-bar-label">
                        <span className="entity-bar-name">{entity.nameKo}</span>
                        {entity.type === 'civilization' && (
                          <span className="entity-type-tag">문명·학파</span>
                        )}
                        <span className="entity-bar-years tabular-nums">
                          {compactYears(entity)}
                        </span>
                      </div>
                    </>
                  )}

                  {/* 인물 생존기간 막대 위의 시간순 업적 마커(◆) */}
                  {entity.achievements.map((ach) => {
                    const rawOffset = scale.yearToX(ach.year) - item.xStart;
                    const clampedOffset = Math.max(
                      8,
                      Math.min(item.barWidth - 8, rawOffset),
                    );
                    return (
                      <button
                        key={ach.id}
                        type="button"
                        className="achievement-dot"
                        style={{ left: `${clampedOffset}px` }}
                        aria-label={`${ach.yearDisplay} 업적: ${ach.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectEntity(entity, ach.id);
                        }}
                        onMouseEnter={(e) => {
                          e.stopPropagation();
                          const rect = e.currentTarget.getBoundingClientRect();
                          setHoveredAch({
                            entity,
                            achievement: ach,
                            x: rect.left + rect.width / 2,
                            y: rect.top,
                          });
                        }}
                        onMouseLeave={() => setHoveredAch(null)}
                      />
                    );
                  })}
                </div>

                {/* 비례 스케일 등에서 막대가 좁을 때 외부 라벨 표시 */}
                {item.externalLabel && (
                  <button
                    type="button"
                    className="entity-external-label"
                    onClick={() => onSelectEntity(entity)}
                  >
                    <EntityPortrait
                      entity={entity}
                      size="xs"
                      accentColor={color}
                    />
                    <span className="entity-bar-name">{entity.nameKo}</span>
                    <span className="entity-bar-years tabular-nums">
                      {compactYears(entity)}
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 업적 마커 호버 툴팁 */}
      {hoveredAch && (
        <div
          className="timeline-tooltip"
          style={{
            left: `${Math.min(window.innerWidth - 316, Math.max(12, hoveredAch.x - 140))}px`,
            top: `${Math.max(12, hoveredAch.y - 96)}px`,
          }}
        >
          <div className="tooltip-meta tabular-nums">
            {hoveredAch.entity.nameKo} · {hoveredAch.achievement.yearDisplay}
          </div>
          <div className="tooltip-title">{hoveredAch.achievement.title}</div>
          {hoveredAch.achievement.work && (
            <div className="tooltip-work">{hoveredAch.achievement.work}</div>
          )}
        </div>
      )}

      {/* 하단 플로팅 탐색 정보 및 범례 */}
      <div className="timeline-floating-bar">
        <span className="tabular-nums" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
          {formatShortYear(visibleRange.start)} ~ {formatShortYear(visibleRange.end)}
        </span>
        <span className="legend-item">
          <span className="legend-swatch-solid" />
          개인
        </span>
        <span className="legend-item">
          <span className="legend-swatch-dashed" />
          문명·학파
        </span>
        <span className="legend-item">
          <span className="legend-diamond" />
          주요 업적 (클릭)
        </span>
      </div>
    </div>
  );
}
