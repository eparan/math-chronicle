import { useMemo } from 'react';
import katex from 'katex';

interface MathFormulaProps {
  formula: string;
  displayMode?: boolean;
}

export function MathFormula({ formula, displayMode = true }: MathFormulaProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(formula, {
        displayMode,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return formula;
    }
  }, [formula, displayMode]);

  return (
    <div
      className="formula-box"
      aria-label={`수식: ${formula}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
