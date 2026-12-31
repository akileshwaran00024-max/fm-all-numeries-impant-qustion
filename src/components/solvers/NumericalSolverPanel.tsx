import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import type { ChapterId, Language } from '../../types';
import { t } from '../../data/translations';
import { SOLVERS } from './solverEngine';
import { FormulaBox, StepCard } from '../MathFormula';

interface NumericalSolverPanelProps {
  activeChapter: ChapterId;
  lang: Language;
  onSyncParams: (chapterId: Exclude<ChapterId, 'solver-hub'>, nextParams: Record<string, number>) => void;
  fullHub?: boolean;
}

export function NumericalSolverPanel({
  activeChapter,
  lang,
  onSyncParams,
  fullHub = false,
}: NumericalSolverPanelProps) {
  const filteredSolvers = useMemo(() => {
    if (fullHub || activeChapter === 'solver-hub') return SOLVERS;
    return SOLVERS.filter((s) => s.chapterId === activeChapter);
  }, [activeChapter, fullHub]);

  const [selectedId, setSelectedId] = useState(filteredSolvers[0]?.id ?? SOLVERS[0].id);

  useEffect(() => {
    if (!filteredSolvers.some((s) => s.id === selectedId) && filteredSolvers[0]) {
      setSelectedId(filteredSolvers[0].id);
    }
  }, [filteredSolvers, selectedId]);

  const solver = filteredSolvers.find((s) => s.id === selectedId) ?? filteredSolvers[0];

  const [inputState, setInputState] = useState<Record<string, Record<string, string>>>(() => {
    const init: Record<string, Record<string, string>> = {};
    for (const s of SOLVERS) {
      init[s.id] = {};
      for (const f of s.inputs) {
        init[s.id][f.key] = String(f.defaultValue);
      }
    }
    return init;
  });

  const currentInputs = inputState[solver.id] ?? {};
  const numericValues = useMemo(() => {
    const out: Record<string, number> = {};
    for (const f of solver.inputs) {
      const parsed = parseFloat(currentInputs[f.key] ?? '');
      out[f.key] = Number.isFinite(parsed) ? parsed : NaN;
    }
    return out;
  }, [solver, currentInputs]);

  const result = useMemo(() => solver.solve(numericValues), [solver, numericValues]);

  const handleInputChange = (key: string, val: string) => {
    setInputState((prev) => ({
      ...prev,
      [solver.id]: {
        ...(prev[solver.id] ?? {}),
        [key]: val,
      },
    }));
  };

  const handleReset = () => {
    const defaults: Record<string, string> = {};
    for (const f of solver.inputs) {
      defaults[f.key] = String(f.defaultValue);
    }
    setInputState((prev) => ({ ...prev, [solver.id]: defaults }));
  };

  const categoryTone = (cat: string): 'formula' | 'law' | 'answer' => {
    if (cat === 'answer') return 'answer';
    if (cat === 'formula' || cat === 'given') return 'law';
    return 'formula';
  };

  return (
    <div className="space-y-5">
      {/* Solver selector buttons */}
      <div className="flex flex-wrap gap-2">
        {filteredSolvers.map((s) => (
          <button
            key={s.id}
            onClick={() => setSelectedId(s.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              s.id === solver.id
                ? 'bg-sky-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700'
            }`}
          >
            {fullHub ? `${s.chapterId.toUpperCase()} · ` : ''}
            {s.title[lang]}
          </button>
        ))}
      </div>

      {/* Main Solver Card */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {solver.title[lang]}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {solver.subtitle[lang]}
            </p>
          </div>
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {t('resetParams', lang)}
          </button>
        </div>

        <FormulaBox label={t('stepFormula', lang)} latex={solver.formulaPreview} tone="formula" />

        {/* Input Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {solver.inputs.map((field) => (
            <div key={field.key} className="space-y-1">
              <label
                htmlFor={`${solver.id}-${field.key}`}
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {field.label[lang]}
                {field.unit ? ` (${field.unit})` : ''}
              </label>
              <input
                id={`${solver.id}-${field.key}`}
                type="number"
                step={field.step ?? 'any'}
                value={currentInputs[field.key] ?? ''}
                onChange={(e) => handleInputChange(field.key, e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          ))}
        </div>

        {/* Result Summary Strip + Sync CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {result.summaryLabel[lang]}
            </div>
            <div className="font-mono text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
              {result.summaryValue}{' '}
              <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                {result.summaryUnit}
              </span>
            </div>
          </div>

          {result.syncToParams && (
            <button
              onClick={() => onSyncParams(solver.chapterId, result.syncToParams!)}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 transition-colors cursor-pointer"
            >
              {t('syncToVisual', lang)}
            </button>
          )}
        </div>

        {result.warning && (
          <div className="flex items-start gap-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 p-3 text-xs font-medium text-amber-800 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{result.warning[lang]}</span>
          </div>
        )}
      </div>

      {/* Step-by-Step Worked Solution Cards */}
      {result.steps.length > 0 && (
        <div className="space-y-3">
          {result.steps.map((st) => (
            <StepCard
              key={st.stepNumber}
              stepNumber={st.stepNumber}
              stepLabel={t('stepLabel', lang)}
              heading={st.title[lang]}
              description={st.description[lang]}
              latex={st.latex}
              formulaTone={categoryTone(st.category)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
