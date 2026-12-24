import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ALL_ENTITIES } from './data';
import {
  EntityType,
  EraId,
  MathEntity,
  MathField,
  ScaleMode,
  ThemeMode,
  ViewMode,
} from './types/chronicle';
import { Header } from './components/Header';
import { EraMinimap } from './components/EraMinimap';
import { SwimlaneTimeline } from './components/SwimlaneTimeline';
import { ChronologicalList } from './components/ChronologicalList';
import { EntityDrawer } from './components/EntityDrawer';

type ScrollTarget =
  | { type: 'era'; eraId: EraId; nonce: number }
  | { type: 'entity'; entity: MathEntity; nonce: number }
  | null;

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem('math-chronicle-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

function getInitialViewMode(): ViewMode {
  if (typeof window !== 'undefined' && window.innerWidth <= 768) {
    return 'list';
  }
  return 'timeline';
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [viewMode, setViewMode] = useState<ViewMode>(getInitialViewMode);
  const [scaleMode, setScaleMode] = useState<ScaleMode>('adaptive');
  const [zoom, setZoom] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [entityTypeFilter, setEntityTypeFilter] = useState<'all' | EntityType>('all');
  const [fieldFilter, setFieldFilter] = useState<'all' | MathField>('all');
  const [activeEra, setActiveEra] = useState<EraId>('ancient-civilizations');
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);
  const [focusedAchievementId, setFocusedAchievementId] = useState<string | null>(null);
  const [scrollTarget, setScrollTarget] = useState<ScrollTarget>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // 테마 DOM 적용 및 저장
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('math-chronicle-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const totalAchievements = useMemo(
    () => ALL_ENTITIES.reduce((sum, e) => sum + e.achievements.length, 0),
    [],
  );

  const filteredEntities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return ALL_ENTITIES.filter((entity) => {
      if (entityTypeFilter !== 'all' && entity.type !== entityTypeFilter) {
        return false;
      }
      if (fieldFilter !== 'all' && !entity.fields.includes(fieldFilter)) {
        return false;
      }
      if (!q) return true;

      const haystack = [
        entity.nameKo,
        entity.nameOriginal,
        entity.region,
        entity.tagline,
        entity.bio,
        ...entity.achievements.flatMap((a) => [
          a.title,
          a.work ?? '',
          a.summary,
          a.yearDisplay,
        ]),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [searchQuery, entityTypeFilter, fieldFilter]);

  const eraCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const e of filteredEntities) {
      counts[e.era] = (counts[e.era] ?? 0) + 1;
    }
    return counts;
  }, [filteredEntities]);

  const selectedIndex = useMemo(() => {
    if (!selectedEntityId) return -1;
    return filteredEntities.findIndex((e) => e.id === selectedEntityId);
  }, [filteredEntities, selectedEntityId]);

  const selectedEntity = useMemo(() => {
    if (!selectedEntityId) return null;
    return ALL_ENTITIES.find((e) => e.id === selectedEntityId) ?? null;
  }, [selectedEntityId]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    entityTypeFilter !== 'all' ||
    fieldFilter !== 'all';

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setEntityTypeFilter('all');
    setFieldFilter('all');
  }, []);

  const handleSelectEntity = useCallback(
    (entity: MathEntity, achievementId?: string) => {
      setSelectedEntityId(entity.id);
      setFocusedAchievementId(achievementId ?? null);
      setActiveEra(entity.era);
    },
    [],
  );

  const handleSelectContemporary = useCallback((entity: MathEntity) => {
    setSelectedEntityId(entity.id);
    setFocusedAchievementId(null);
    setActiveEra(entity.era);
    setScrollTarget({ type: 'entity', entity, nonce: Date.now() });
  }, []);

  const handleSelectEra = useCallback((eraId: EraId) => {
    setActiveEra(eraId);
    setScrollTarget({ type: 'era', eraId, nonce: Date.now() });
  }, []);

  const handlePrev = useCallback(() => {
    if (selectedIndex > 0) {
      const prev = filteredEntities[selectedIndex - 1];
      setSelectedEntityId(prev.id);
      setFocusedAchievementId(null);
      setActiveEra(prev.era);
      setScrollTarget({ type: 'entity', entity: prev, nonce: Date.now() });
    }
  }, [filteredEntities, selectedIndex]);

  const handleNext = useCallback(() => {
    if (selectedIndex >= 0 && selectedIndex < filteredEntities.length - 1) {
      const next = filteredEntities[selectedIndex + 1];
      setSelectedEntityId(next.id);
      setFocusedAchievementId(null);
      setActiveEra(next.era);
      setScrollTarget({ type: 'entity', entity: next, nonce: Date.now() });
    }
  }, [filteredEntities, selectedIndex]);

  // 전역 키보드 단축키 (/, Esc, ←, →)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName;
      const inInput = activeTag === 'INPUT' || activeTag === 'TEXTAREA';

      if (e.key === '/' && !inInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }
      if (e.key === 'Escape') {
        if (inInput) {
          (document.activeElement as HTMLElement).blur();
        } else if (selectedEntityId) {
          setSelectedEntityId(null);
          setFocusedAchievementId(null);
        }
        return;
      }
      if (!inInput && selectedEntityId) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handlePrev();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleNext();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedEntityId, handlePrev, handleNext]);

  return (
    <div className="app-shell">
      <Header
        totalEntities={ALL_ENTITIES.length}
        totalAchievements={totalAchievements}
        filteredCount={filteredEntities.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchInputRef={searchInputRef}
        entityTypeFilter={entityTypeFilter}
        onEntityTypeChange={setEntityTypeFilter}
        fieldFilter={fieldFilter}
        onFieldFilterChange={setFieldFilter}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        scaleMode={scaleMode}
        onScaleModeChange={setScaleMode}
        zoom={zoom}
        onZoomChange={setZoom}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
      />

      <EraMinimap
        activeEra={activeEra}
        eraCounts={eraCounts}
        theme={theme}
        onSelectEra={handleSelectEra}
      />

      <main className="main-workspace">
        {viewMode === 'timeline' ? (
          <SwimlaneTimeline
            entities={filteredEntities}
            scaleMode={scaleMode}
            zoom={zoom}
            theme={theme}
            selectedEntityId={selectedEntityId}
            onSelectEntity={handleSelectEntity}
            scrollTarget={scrollTarget}
            onVisibleEraChange={setActiveEra}
          />
        ) : (
          <ChronologicalList
            entities={filteredEntities}
            allEntities={ALL_ENTITIES}
            theme={theme}
            selectedEntityId={selectedEntityId}
            onSelectEntity={handleSelectEntity}
            scrollTarget={scrollTarget}
            onVisibleEraChange={setActiveEra}
          />
        )}

        <EntityDrawer
          entity={selectedEntity}
          allEntities={ALL_ENTITIES}
          focusedAchievementId={focusedAchievementId}
          theme={theme}
          hasPrev={selectedIndex > 0}
          hasNext={selectedIndex >= 0 && selectedIndex < filteredEntities.length - 1}
          onPrev={handlePrev}
          onNext={handleNext}
          onClose={() => {
            setSelectedEntityId(null);
            setFocusedAchievementId(null);
          }}
          onSelectContemporary={handleSelectContemporary}
        />
      </main>
    </div>
  );
}

export default App;
