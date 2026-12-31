import { useMemo } from 'react';
import katex from 'katex';

interface MathFormulaProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export function MathFormula({ latex, displayMode = false, className = '' }: MathFormulaProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return latex;
    }
  }, [latex, displayMode]);

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

interface FormulaBoxProps {
  latex: string;
  label?: string;
  tone?: 'formula' | 'law' | 'answer';
  displayMode?: boolean;
}

/**
 * Distinct, high-contrast color-coded formula box requested for readability:
 * - formula: vibrant cyan/blue
 * - law: warm amber/gold
 * - answer: crisp emerald green
 */
export function FormulaBox({
  latex,
  label,
  tone = 'formula',
  displayMode = true,
}: FormulaBoxProps) {
  const styles = {
    formula: {
      wrap: 'bg-sky-50/90 dark:bg-sky-950/45 border border-sky-200/80 dark:border-sky-800/70 border-l-4 border-l-sky-500 dark:border-l-sky-400',
      label: 'text-sky-700 dark:text-sky-300',
      math: 'formula-cyan text-sky-800 dark:text-sky-300',
    },
    law: {
      wrap: 'bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/70 border-l-4 border-l-amber-500 dark:border-l-amber-400',
      label: 'text-amber-800 dark:text-amber-300',
      math: 'formula-amber text-amber-800 dark:text-amber-300',
    },
    answer: {
      wrap: 'bg-emerald-50/90 dark:bg-emerald-950/45 border border-emerald-200/80 dark:border-emerald-800/70 border-l-4 border-l-emerald-500 dark:border-l-emerald-400',
      label: 'text-emerald-800 dark:text-emerald-300',
      math: 'formula-emerald text-emerald-800 dark:text-emerald-300',
    },
  }[tone];

  return (
    <div className={`rounded-lg px-4 py-3 ${styles.wrap}`}>
      {label && (
        <div className={`text-xs font-semibold mb-1.5 tracking-wide ${styles.label}`}>
          {label}
        </div>
      )}
      <div className={`text-[15px] leading-relaxed overflow-x-auto ${styles.math}`}>
        <MathFormula latex={latex} displayMode={displayMode} />
      </div>
    </div>
  );
}

interface StepCardProps {
  stepNumber: number;
  stepLabel: string;
  heading: string;
  description?: string;
  latex?: string;
  formulaTone?: 'formula' | 'law' | 'answer';
}

export function StepCard({
  stepNumber,
  stepLabel,
  heading,
  description,
  latex,
  formulaTone = 'formula',
}: StepCardProps) {
  const badgeColor =
    formulaTone === 'answer'
      ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950'
      : formulaTone === 'law'
        ? 'bg-amber-500 text-white dark:bg-amber-400 dark:text-slate-950'
        : 'bg-sky-600 text-white dark:bg-sky-400 dark:text-slate-950';

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-4 space-y-3">
      <div className="flex items-start gap-3">
        <span
          className={`shrink-0 inline-flex items-center justify-center rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums ${badgeColor}`}
        >
          {stepLabel} {stepNumber}
        </span>
        <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
          {heading}
        </h4>
      </div>
      {description && (
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {description}
        </p>
      )}
      {latex && <FormulaBox latex={latex} tone={formulaTone} />}
    </div>
  );
}
