import { RefObject } from 'react';
import {
  BookOpen,
  GanttChart,
  List,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  Search,
  Sun,
  X,
} from 'lucide-react';
import {
  EntityType,
  MathField,
  ScaleMode,
  ThemeMode,
  ViewMode,
} from '../types/chronicle';
import { MATH_FIELDS } from '../data/eras';

interface HeaderProps {
  totalEntities: number;
  totalAchievements: number;
  filteredCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  entityTypeFilter: 'all' | EntityType;
  onEntityTypeChange: (t: 'all' | EntityType) => void;
  fieldFilter: 'all' | MathField;
  onFieldFilterChange: (f: 'all' | MathField) => void;
  viewMode: ViewMode;
  onViewModeChange: (v: ViewMode) => void;
  scaleMode: ScaleMode;
  onScaleModeChange: (s: ScaleMode) => void;
  zoom: number;
  onZoomChange: (z: number) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export function Header({
  totalEntities,
  totalAchievements,
  filteredCount,
  searchQuery,
  onSearchChange,
  searchInputRef,
  entityTypeFilter,
  onEntityTypeChange,
  fieldFilter,
  onFieldFilterChange,
  viewMode,
  onViewModeChange,
  scaleMode,
  onScaleModeChange,
  zoom,
  onZoomChange,
  theme,
  onToggleTheme,
  hasActiveFilters,
  onResetFilters,
}: HeaderProps) {
  return (
    <header className="site-header">
      <div className="header-top">
        <div className="brand-group">
          <span className="brand-mark" aria-hidden="true">
            <BookOpen size={17} />
          </span>
          <h1 className="brand-title">수학연대기</h1>
          <span className="brand-sub">Chronicle of Mathematics</span>
          <span className="stats-pill tabular-nums">
            {hasActiveFilters
              ? `${filteredCount} / ${totalEntities} 주체 표시`
              : `${totalEntities} 인물·문명 · ${totalAchievements} 업적`}
          </span>
        </div>

        <div className="header-controls">
          <div className="search-box">
            <Search size={14} className="search-icon" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="인물, 문명, 업적 검색..."
              aria-label="인물, 문명 또는 업적 검색"
            />
            {searchQuery ? (
              <button
                type="button"
                className="search-clear"
                onClick={() => onSearchChange('')}
                aria-label="검색어 지우기"
              >
                <X size={14} />
              </button>
            ) : (
              <span className="search-shortcut" aria-hidden="true">
                /
              </span>
            )}
          </div>

          <div className="segmented-control" role="tablist" aria-label="보기 방식">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'timeline'}
              className={`segmented-btn ${viewMode === 'timeline' ? 'active' : ''}`}
              onClick={() => onViewModeChange('timeline')}
            >
              <GanttChart size={14} />
              <span>레인 타임라인</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'list'}
              className={`segmented-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => onViewModeChange('list')}
            >
              <List size={14} />
              <span>연대기 목록</span>
            </button>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? '칠판 다크 테마로 전환' : '양피지 라이트 테마로 전환'}
            title={theme === 'light' ? '칠판 다크 테마로 전환' : '양피지 라이트 테마로 전환'}
          >
            {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
            <span>{theme === 'light' ? '칠판' : '양피지'}</span>
          </button>
        </div>
      </div>

      <div className="filter-ribbon">
        <div className="filter-group" aria-label="주체 유형 및 수학 분야 필터">
          <button
            type="button"
            className={`chip-btn ${entityTypeFilter === 'all' ? 'active' : ''}`}
            onClick={() => onEntityTypeChange('all')}
          >
            전체 주체
          </button>
          <button
            type="button"
            className={`chip-btn ${entityTypeFilter === 'individual' ? 'active' : ''}`}
            onClick={() => onEntityTypeChange('individual')}
          >
            개인 수학자
          </button>
          <button
            type="button"
            className={`chip-btn ${entityTypeFilter === 'civilization' ? 'active' : ''}`}
            onClick={() => onEntityTypeChange('civilization')}
          >
            문명·학파
          </button>

          <span className="filter-divider" aria-hidden="true" />

          <button
            type="button"
            className={`chip-btn ${fieldFilter === 'all' ? 'active' : ''}`}
            onClick={() => onFieldFilterChange('all')}
          >
            모든 분야
          </button>
          {MATH_FIELDS.map((field) => (
            <button
              key={field.id}
              type="button"
              className={`chip-btn ${fieldFilter === field.id ? 'active' : ''}`}
              onClick={() => onFieldFilterChange(field.id)}
            >
              {field.labelKo}
            </button>
          ))}

          {hasActiveFilters && (
            <button
              type="button"
              className="icon-btn"
              onClick={onResetFilters}
              style={{ padding: '3px 8px', fontSize: '0.74rem' }}
            >
              <RotateCcw size={12} />
              <span>초기화</span>
            </button>
          )}
        </div>

        {viewMode === 'timeline' && (
          <div className="timeline-toolbar">
            <div className="segmented-control" aria-label="시간축 스케일 모드">
              <button
                type="button"
                className={`segmented-btn ${scaleMode === 'adaptive' ? 'active' : ''}`}
                onClick={() => onScaleModeChange('adaptive')}
                title="고대는 압축하고 근현대는 넓혀 동시대 겹침을 읽기 쉽게 배치"
              >
                시대 가변 스케일
              </button>
              <button
                type="button"
                className={`segmented-btn ${scaleMode === 'proportional' ? 'active' : ''}`}
                onClick={() => onScaleModeChange('proportional')}
                title="BC 3000년부터 현재까지 실제 연수 비례로 표시"
              >
                실제 비례 스케일
              </button>
            </div>

            <div className="zoom-group" aria-label="타임라인 확대/축소">
              <button
                type="button"
                onClick={() => onZoomChange(Math.max(0.6, Number((zoom - 0.2).toFixed(2))))}
                aria-label="축소"
                title="축소"
              >
                <Minus size={13} />
              </button>
              <span className="zoom-readout tabular-nums">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                onClick={() => onZoomChange(Math.min(2.2, Number((zoom + 0.2).toFixed(2))))}
                aria-label="확대"
                title="확대"
              >
                <Plus size={13} />
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
