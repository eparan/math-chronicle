import { CSSProperties, useEffect, useMemo, useRef } from 'react';
import { Users } from 'lucide-react';
import { ERAS, FIELD_MAP } from '../data/eras';
import { EraId, MathEntity, ThemeMode } from '../types/chronicle';
import { getContemporaries } from '../utils/contemporaries';
import { MathFormula } from './MathFormula';
import { EntityPortrait } from './EntityPortrait';

interface ChronologicalListProps {
  entities: MathEntity[];
  allEntities: MathEntity[];
  theme: ThemeMode;
  selectedEntityId: string | null;
  onSelectEntity: (entity: MathEntity, achievementId?: string) => void;
  scrollTarget: { type: 'era'; eraId: EraId; nonce: number } | { type: 'entity'; entity: MathEntity; nonce: number } | null;
  onVisibleEraChange: (eraId: EraId) => void;
}

export function ChronologicalList({
  entities,
  allEntities,
  theme,
  selectedEntityId,
  onSelectEntity,
  scrollTarget,
  onVisibleEraChange,
}: ChronologicalListProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const groupedByEra = useMemo(() => {
    return ERAS.map((era) => ({
      era,
      items: entities.filter((e) => e.era === era.id),
    })).filter((g) => g.items.length > 0);
  }, [entities]);

  const contemporaryCountMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const entity of entities) {
      map.set(entity.id, getContemporaries(entity, allEntities).length);
    }
    return map;
  }, [entities, allEntities]);

  useEffect(() => {
    if (!scrollTarget) return;
    const selector =
      scrollTarget.type === 'era'
        ? `#era-section-${scrollTarget.eraId}`
        : `#entity-card-${scrollTarget.entity.id}`;
    const el = containerRef.current?.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [scrollTarget]);

  // 스크롤 시 현재 읽고 있는 시대 업데이트
  useEffect(() => {
    const vp = containerRef.current;
    if (!vp) return;

    const handleScroll = () => {
      const sections = vp.querySelectorAll<HTMLElement>('[data-era-id]');
      const vpTop = vp.getBoundingClientRect().top + 120;
      let current: EraId | null = null;
      sections.forEach((sec) => {
        if (sec.getBoundingClientRect().top <= vpTop) {
          current = sec.dataset.eraId as EraId;
        }
      });
      if (current) onVisibleEraChange(current);
    };

    vp.addEventListener('scroll', handleScroll, { passive: true });
    return () => vp.removeEventListener('scroll', handleScroll);
  }, [onVisibleEraChange]);

  if (entities.length === 0) {
    return (
      <div className="empty-state">
        <h3>조건에 맞는 인물 또는 문명이 없습니다</h3>
        <p>검색어나 필터 조건을 변경해 보세요.</p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="list-viewport">
      <div className="list-container">
        {groupedByEra.map(({ era, items }) => {
          const color = theme === 'dark' ? era.colorDark : era.colorLight;
          return (
            <section
              key={era.id}
              id={`era-section-${era.id}`}
              data-era-id={era.id}
              style={{ '--era-color': color } as CSSProperties}
            >
              <div className="era-section-header">
                <div className="era-section-title-row">
                  <h2 className="era-section-title">{era.labelKo}</h2>
                  <span className="era-section-period tabular-nums">
                    {era.periodDisplay}
                  </span>
                </div>
                <p className="era-section-desc">{era.description}</p>
              </div>

              <div className="list-entity-stack">
                {items.map((entity) => {
                  const contempCount = contemporaryCountMap.get(entity.id) ?? 0;
                  const isSelected = selectedEntityId === entity.id;

                  return (
                    <article
                      key={entity.id}
                      id={`entity-card-${entity.id}`}
                      className={`entity-card ${entity.type === 'civilization' ? 'civilization' : ''} ${
                        isSelected ? 'selected' : ''
                      }`}
                    >
                      <div className="entity-card-header">
                        <div className="entity-card-identity">
                          <EntityPortrait
                            entity={entity}
                            size="md"
                            accentColor={color}
                          />
                          <div>
                            <div className="entity-card-name-row">
                              <h3 className="entity-card-name">{entity.nameKo}</h3>
                              <span className="entity-card-original">
                                {entity.nameOriginal}
                              </span>
                              {entity.type === 'civilization' && (
                                <span className="entity-type-tag">문명·학파</span>
                              )}
                            </div>
                            <div className="entity-card-meta">
                              <span
                                className="tabular-nums"
                                style={{ fontWeight: 700, color: 'var(--text-primary)' }}
                              >
                                {entity.periodDisplay}
                              </span>
                              <span>·</span>
                              <span>{entity.region}</span>
                              {entity.fields.map((f) => (
                                <span key={f} className="field-tag">
                                  {FIELD_MAP.get(f)?.shortLabel ?? f}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => onSelectEntity(entity)}
                        >
                          <Users size={14} />
                          <span>상세 · 동시대 {contempCount}명</span>
                        </button>
                      </div>

                      <p className="entity-card-tagline">{entity.tagline}</p>

                      <div className="inline-achievements">
                        {entity.achievements.map((ach) => (
                          <div key={ach.id} className="inline-ach-row">
                            <span className="inline-ach-year tabular-nums">
                              {ach.yearDisplay}
                            </span>
                            <div>
                              <div className="inline-ach-title">{ach.title}</div>
                              {ach.work && (
                                <div className="ach-work">{ach.work}</div>
                              )}
                              <p className="inline-ach-summary">{ach.summary}</p>
                              {ach.formula && <MathFormula formula={ach.formula} />}
                            </div>
                          </div>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
