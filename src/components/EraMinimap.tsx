import { ERAS } from '../data/eras';
import { EraId, ThemeMode } from '../types/chronicle';

interface EraMinimapProps {
  activeEra: EraId | null;
  eraCounts: Record<string, number>;
  theme: ThemeMode;
  onSelectEra: (eraId: EraId) => void;
}

export function EraMinimap({
  activeEra,
  eraCounts,
  theme,
  onSelectEra,
}: EraMinimapProps) {
  return (
    <nav className="era-minimap" aria-label="시대 빠른 이동">
      {ERAS.map((era) => {
        const count = eraCounts[era.id] ?? 0;
        const color = theme === 'dark' ? era.colorDark : era.colorLight;
        const isActive = activeEra === era.id;

        return (
          <button
            key={era.id}
            type="button"
            className={`era-tab ${isActive ? 'active' : ''}`}
            onClick={() => onSelectEra(era.id)}
            title={`${era.labelKo} (${era.periodDisplay})`}
          >
            <span className="era-dot" style={{ backgroundColor: color }} />
            <span>{era.shortLabel}</span>
            <span className="era-count tabular-nums">{count}</span>
          </button>
        );
      })}
    </nav>
  );
}
