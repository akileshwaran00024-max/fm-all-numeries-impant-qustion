import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import type { ChapterId, Language } from '../types';
import { t } from '../data/translations';
import { QUESTION_BANK } from '../data/questionBank';
import { FormulaBox, StepCard } from './MathFormula';

interface QuestionBankPanelProps {
  chapterId: Exclude<ChapterId, 'solver-hub'>;
  lang: Language;
  examMode: boolean;
}

export function QuestionBankPanel({ chapterId, lang, examMode }: QuestionBankPanelProps) {
  const questions = QUESTION_BANK.filter((q) => q.chapterId === chapterId);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {questions.map((q, qIdx) => {
        const isHidden = examMode && !revealedIds[q.id];
        return (
          <article
            key={q.id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-5"
          >
            {/* Quiet unboxed metadata line */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>Q{qIdx + 1}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{q.topic[lang]}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-sky-700 dark:text-sky-300 font-semibold">
                  {q.marks}
                </span>
              </div>

              {examMode && (
                <button
                  onClick={() => toggleReveal(q.id)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 hover:bg-amber-200/80 dark:hover:bg-amber-900/60 transition-colors cursor-pointer"
                >
                  {isHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {isHidden ? t('revealAnswer', lang) : t('hideAnswer', lang)}
                </button>
              )}
            </div>

            <h3 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
              {q.question[lang]}
            </h3>

            {isHidden ? (
              <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 px-4 py-6 text-center space-y-2">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {lang === 'en'
                    ? 'Exam Practice Mode active — work through the derivation before revealing.'
                    : 'தேர்வு பயிற்சி முறை — விடையைப் பார்க்கும் முன் நீங்களே தீர்த்துப் பாருங்கள்.'}
                </p>
                <button
                  onClick={() => toggleReveal(q.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  {t('revealAnswer', lang)}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <FormulaBox
                  label={lang === 'en' ? 'Key Exam Formula' : 'முக்கியத் தேர்வு சூத்திரம்'}
                  latex={q.keyFormula}
                  tone="law"
                />
                <div className="space-y-3">
                  {q.steps.map((st) => (
                    <StepCard
                      key={st.stepNumber}
                      stepNumber={st.stepNumber}
                      stepLabel={t('stepLabel', lang)}
                      heading={st.heading[lang]}
                      description={st.explanation[lang]}
                      latex={st.formula}
                      formulaTone={st.formulaTone}
                    />
                  ))}
                </div>
                {q.finalAnswer && (
                  <FormulaBox
                    label={q.finalAnswer.label[lang]}
                    latex={q.finalAnswer.latex}
                    tone="answer"
                  />
                )}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
