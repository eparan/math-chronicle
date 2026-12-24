import { CSSProperties, useEffect, useMemo, useRef } from 'react';
import { ChevronLeft, ChevronRight, MapPin, X } from 'lucide-react';
import { ERA_MAP, FIELD_MAP } from '../data/eras';
import { PORTRAIT_MAP } from '../data/portraits';
import { MathEntity, ThemeMode } from '../types/chronicle';
import { getContemporaries } from '../utils/contemporaries';
import { formatShortYear } from '../utils/timelineScale';
import { MathFormula } from './MathFormula';
import { EntityPortrait } from './EntityPortrait';

interface EntityDrawerProps {
  entity: MathEntity | null;
  allEntities: MathEntity[];
  focusedAchievementId: string | null;
  theme: ThemeMode;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
  onSelectContemporary: (entity: MathEntity) => void;
}

export function EntityDrawer({
  entity,
  allEntities,
  focusedAchievementId,
  theme,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onClose,
  onSelectContemporary,
}: EntityDrawerProps) {
  const bodyRef = useRef<HTMLDivElement | null>(null);

  const contemporaries = useMemo(() => {
    if (!entity) return [];
    return getContemporaries(entity, allEntities);
  }, [entity, allEntities]);

  // 특정 업적 마커 클릭 시 해당 업적 카드로 스크롤
  useEffect(() => {
    if (!entity || !bodyRef.current) return;
    if (focusedAchievementId) {
      const target = bodyRef.current.querySelector<HTMLElement>(
        `[data-achievement-id="${focusedAchievementId}"]`,
      );
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
    }
    bodyRef.current.scrollTop = 0;
  }, [entity, focusedAchievementId]);

  if (!entity) return null;

  const era = ERA_MAP.get(entity.era);
  const eraColor = era
    ? theme === 'dark'
      ? era.colorDark
      : era.colorLight
    : '#b45309';

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} aria-hidden="true" />
      <aside
        className="detail-drawer"
        style={{ '--entity-color': eraColor } as CSSProperties}
        aria-label={`${entity.nameKo} 상세 연대기`}
      >
        <div className="drawer-header">
          <div className="drawer-top-bar">
            <div className="drawer-badges">
              {era && (
                <span className="era-pill">
                  <span
                    className="era-dot"
                    style={{ backgroundColor: eraColor }}
                  />
                  <span>{era.shortLabel}</span>
                </span>
              )}
              <span className="entity-type-tag">
                {entity.type === 'civilization' ? '문명·학파' : '개인 수학자'}
              </span>
            </div>

            <div className="drawer-nav-actions">
              <button
                type="button"
                className="icon-btn"
                onClick={onPrev}
                disabled={!hasPrev}
                aria-label="이전 인물"
                title="이전 인물 (←)"
                style={{ padding: '5px 7px' }}
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={onNext}
                disabled={!hasNext}
                aria-label="다음 인물"
                title="다음 인물 (→)"
                style={{ padding: '5px 7px' }}
              >
                <ChevronRight size={15} />
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={onClose}
                aria-label="상세 패널 닫기"
                title="닫기 (Esc)"
                style={{ padding: '5px 7px' }}
              >
                <X size={15} />
              </button>
            </div>
          </div>

          <div className="drawer-identity">
            <EntityPortrait
              entity={entity}
              size="lg"
              accentColor={eraColor}
            />
            <div className="drawer-identity-text">
              <h2 className="drawer-title">{entity.nameKo}</h2>
              <p className="drawer-subtitle">{entity.nameOriginal}</p>
              <div className="drawer-period-row">
                <span className="drawer-period tabular-nums">{entity.periodDisplay}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <MapPin size={13} />
                  {entity.region}
                </span>
              </div>
              {PORTRAIT_MAP[entity.id]?.caption && (
                <p className="drawer-portrait-caption">
                  도판: {PORTRAIT_MAP[entity.id].caption}
                </p>
              )}
            </div>
          </div>
        </div>

        <div ref={bodyRef} className="drawer-body">
          {/* 생애·의의 요약 */}
          <section className="drawer-bio-box">
            <p className="drawer-tagline">{entity.tagline}</p>
            <p className="drawer-bio">{entity.bio}</p>
            <div className="field-tag-row">
              {entity.fields.map((f) => (
                <span key={f} className="field-tag">
                  {FIELD_MAP.get(f)?.labelKo ?? f}
                </span>
              ))}
            </div>
          </section>

          {/* 주요 업적 시간순 타임라인 */}
          <section>
            <h3 className="drawer-section-heading">
              <span>주요 업적 연대기</span>
              <span className="drawer-section-count tabular-nums">
                시간순 · {entity.achievements.length}건
              </span>
            </h3>
            <div className="ach-timeline">
              {entity.achievements.map((ach) => {
                const isHighlighted = focusedAchievementId === ach.id;
                return (
                  <article
                    key={ach.id}
                    data-achievement-id={ach.id}
                    className={`ach-item ${isHighlighted ? 'highlighted' : ''}`}
                  >
                    <div className="ach-year-line">
                      <span className="ach-year-badge tabular-nums">
                        {ach.yearDisplay}
                      </span>
                      {ach.isApproximate && (
                        <span className="approx-badge">추정 연대</span>
                      )}
                    </div>
                    <h4 className="ach-title">{ach.title}</h4>
                    {ach.work && <p className="ach-work">사료·저서: {ach.work}</p>}
                    <p className="ach-summary">{ach.summary}</p>
                    {ach.formula && <MathFormula formula={ach.formula} />}
                    <div className="field-tag-row">
                      {ach.fields.map((f) => (
                        <span key={f} className="field-tag">
                          {FIELD_MAP.get(f)?.shortLabel ?? f}
                        </span>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* 동시대 인물·문명 */}
          <section>
            <h3 className="drawer-section-heading">
              <span>동시대 활동 인물·문명</span>
              <span className="drawer-section-count tabular-nums">
                {contemporaries.length}개 주체와 기간 중복
              </span>
            </h3>
            {contemporaries.length === 0 ? (
              <p className="drawer-bio">
                수록된 주체 중 활동 기간이 겹치는 동시대 항목이 없습니다.
              </p>
            ) : (
              <div className="contemporaries-grid">
                {contemporaries.map((match) => {
                  const matchEra = ERA_MAP.get(match.entity.era);
                  const matchColor = matchEra
                    ? theme === 'dark'
                      ? matchEra.colorDark
                      : matchEra.colorLight
                    : '#b45309';
                  return (
                    <button
                      key={match.entity.id}
                      type="button"
                      className="contemporary-chip"
                      onClick={() => onSelectContemporary(match.entity)}
                    >
                      <div className="contemporary-chip-left">
                        <EntityPortrait
                          entity={match.entity}
                          size="sm"
                          accentColor={matchColor}
                        />
                        <div>
                          <div className="contemporary-name">
                            {match.entity.nameKo}
                            {match.entity.type === 'civilization' && (
                              <span
                                className="entity-type-tag"
                                style={{ marginLeft: 6 }}
                              >
                                문명·학파
                              </span>
                            )}
                          </div>
                          <div className="contemporary-period tabular-nums">
                            {match.entity.periodDisplay}
                          </div>
                        </div>
                      </div>
                      <span className="overlap-pill tabular-nums">
                        약 {match.overlapYears}년 중복 (
                        {formatShortYear(match.overlapStart)}–
                        {formatShortYear(match.overlapEnd)})
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* 참고 출판 수학사 */}
          <section>
            <h3 className="drawer-section-heading">
              <span>참고 수학사 문헌</span>
            </h3>
            <ul className="references-list">
              {entity.references.map((ref) => (
                <li key={ref}>{ref}</li>
              ))}
              {PORTRAIT_MAP[entity.id] && (
                <li>초상·도판 이미지: {PORTRAIT_MAP[entity.id].source}</li>
              )}
            </ul>
          </section>
        </div>
      </aside>
    </>
  );
}
