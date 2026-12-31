import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calculator,
  GraduationCap,
  Languages,
  Menu,
  Moon,
  RotateCcw,
  Sliders,
  Sun,
  X,
} from 'lucide-react';
import type { ChapterId, Language, RightPanelTab, ViewMode } from './types';
import { CHAPTERS, getDefaultParams } from './data/chapters';
import { t } from './data/translations';
import { Viewport3D } from './components/three/Viewport3D';
import { Viewport2D } from './components/twod/Viewport2D';
import { ParamSlider } from './components/ParamSlider';
import { QuestionBankPanel } from './components/QuestionBankPanel';
import { NumericalSolverPanel } from './components/solvers/NumericalSolverPanel';

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('ce25c12-theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return false;
    } catch {
      return false;
    }
  });

  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('ce25c12-lang');
      return saved === 'ta' ? 'ta' : 'en';
    } catch {
      return 'en';
    }
  });

  const [activeChapterId, setActiveChapterId] = useState<ChapterId>('ch1');
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [rightTab, setRightTab] = useState<RightPanelTab>('qa');
  const [examMode, setExamMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [mode3DByChapter, setMode3DByChapter] = useState<Record<string, string>>({
    ch1: 'venturimeter',
    ch2: 'pipeFlow',
    ch3: 'scalingStudio',
    ch4: 'pelton',
    ch5: 'centrifugal',
  });

  const [mode2DByChapter, setMode2DByChapter] = useState<Record<string, string>>({
    ch1: 'viscosity',
    ch2: 'boundaryLayer',
    ch3: 'buckingham',
    ch4: 'velocityTriangles',
    ch5: 'indicatorDiagram',
  });

  const [params, setParams] = useState<Record<string, number>>(getDefaultParams);
  const [walkthroughActive, setWalkthroughActive] = useState(false);
  const [walkthroughIndex, setWalkthroughIndex] = useState(0);

  // Sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('ce25c12-theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem('ce25c12-lang', lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const activeChapter = useMemo(
    () => CHAPTERS.find((c) => c.id === activeChapterId) ?? null,
    [activeChapterId]
  );

  const activeMode3D = activeChapter ? mode3DByChapter[activeChapter.id] ?? activeChapter.modes3D[0].id : 'venturimeter';
  const activeMode2D = activeChapter ? mode2DByChapter[activeChapter.id] ?? activeChapter.modes2D[0].id : 'viscosity';

  const activeWalkthrough = useMemo(() => {
    if (!activeChapter) return [];
    const m = activeChapter.modes3D.find((x) => x.id === activeMode3D) ?? activeChapter.modes3D[0];
    return m?.walkthrough ?? [];
  }, [activeChapter, activeMode3D]);

  const handleParamChange = (key: string, value: number) => {
    setParams((prev) => ({ ...prev, [key]: value }));
  };

  const handleSelectChapter = (id: ChapterId) => {
    setActiveChapterId(id);
    setWalkthroughActive(false);
    setWalkthroughIndex(0);
    setSidebarOpen(false);
  };

  const handleSyncFromSolver = (
    chapterId: Exclude<ChapterId, 'solver-hub'>,
    nextParams: Record<string, number>
  ) => {
    setParams((prev) => ({ ...prev, ...nextParams }));
    setActiveChapterId(chapterId);
    setRightTab('controls');
  };

  const handleResetParams = () => {
    setParams(getDefaultParams());
  };

  // Live summary readout for current chapter inside Live Controls
  const liveMetrics = useMemo(() => {
    if (activeChapterId === 'ch1') {
      const d1 = params.d1 ?? 0.25;
      const d2 = Math.min(d1 - 0.03, params.d2 ?? 0.12);
      const v1 = params.velocity ?? 1.6;
      const v2 = v1 * Math.pow(d1 / Math.max(0.05, d2), 2);
      const Q = (Math.PI / 4) * d1 * d1 * v1 * 1000;
      const h = (v2 * v2 - v1 * v1) / (2 * 9.81);
      return [
        { label: 'Throat V₂', value: `${v2.toFixed(2)} m/s`, tone: 'text-orange-600 dark:text-orange-400' },
        { label: 'Discharge Q', value: `${Q.toFixed(1)} L/s`, tone: 'text-sky-600 dark:text-sky-400' },
        { label: 'Diff. Head h', value: `${h.toFixed(2)} m`, tone: 'text-amber-600 dark:text-amber-400' },
      ];
    }
    if (activeChapterId === 'ch2') {
      const Re = params.reynolds ?? 1800;
      const regime = Re < 2000 ? 'Laminar' : Re > 4000 ? 'Turbulent' : 'Transition';
      const hf = (4 * (params.frictionF ?? 0.008) * (params.pipeLen ?? 40) * 6.76) / (2 * 9.81 * (params.pipeDia ?? 0.24));
      return [
        { label: 'Regime', value: regime, tone: Re > 4000 ? 'text-orange-600 dark:text-orange-400' : 'text-emerald-600 dark:text-emerald-400' },
        { label: 'Friction hf', value: `${hf.toFixed(2)} m`, tone: 'text-sky-600 dark:text-sky-400' },
      ];
    }
    if (activeChapterId === 'ch3') {
      const Lr = params.scaleRatio ?? 3.5;
      const law = Math.round(params.lawIndex ?? 0);
      const Vr = law === 0 ? Math.sqrt(Lr) : law === 1 ? 1 / Lr : 1;
      const Qr = law === 0 ? Math.pow(Lr, 2.5) : Lr * Lr * Vr;
      return [
        { label: 'Law', value: law === 0 ? 'Froude (Fr)' : law === 1 ? 'Reynolds (Re)' : 'Mach (Ma)', tone: 'text-amber-600 dark:text-amber-400' },
        { label: 'Velocity Vr', value: `${Vr.toFixed(2)}`, tone: 'text-sky-600 dark:text-sky-400' },
        { label: 'Discharge Qr', value: `${Qr.toFixed(1)}`, tone: 'text-emerald-600 dark:text-emerald-400' },
      ];
    }
    if (activeChapterId === 'ch4') {
      const H = params.netHead ?? 85;
      const V1 = 0.98 * Math.sqrt(2 * 9.81 * H);
      const u = 0.46 * V1;
      return [
        { label: 'Jet Velocity V₁', value: `${V1.toFixed(1)} m/s`, tone: 'text-orange-600 dark:text-orange-400' },
        { label: 'Optimal u', value: `${u.toFixed(1)} m/s`, tone: 'text-emerald-600 dark:text-emerald-400' },
      ];
    }
    if (activeChapterId === 'ch5') {
      const hs = params.suctionHead ?? 3.5;
      const npsh = 10.3 - hs - 1.2 - 0.35;
      return [
        { label: 'Est. NPSH', value: `${npsh.toFixed(2)} m`, tone: npsh < 2.5 ? 'text-orange-600 dark:text-orange-400' : 'text-emerald-600 dark:text-emerald-400' },
        { label: 'Delivery Hd', value: `${params.deliveryHead ?? 22} m`, tone: 'text-sky-600 dark:text-sky-400' },
      ];
    }
    return [];
  }, [activeChapterId, params]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 h-14 px-4 lg:px-6 flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setSidebarOpen((o) => !o)}
            aria-label="Toggle syllabus navigation"
            className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
            {t('appBrand', lang)}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Exam Practice Mode */}
          <button
            onClick={() => setExamMode((e) => !e)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              examMode
                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span className="hidden sm:inline">
              {examMode ? t('examModeOn', lang) : t('examModeOff', lang)}
            </span>
          </button>

          {/* Bilingual EN / தமிழ் Toggle */}
          <button
            onClick={() => setLang((l) => (l === 'en' ? 'ta' : 'en'))}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Languages className="w-4 h-4" />
            {lang === 'en' ? 'தமிழ்' : 'English'}
          </button>

          {/* Light / Dark Mode Toggle */}
          <button
            onClick={() => setDarkMode((d) => !d)}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* Sidebar Navigation (5 Chapters + Solver Hub) */}
        <aside
          className={`${
            sidebarOpen ? 'fixed inset-y-14 left-0 z-40 flex' : 'hidden'
          } lg:static lg:flex w-64 shrink-0 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-y-auto lab-scroll`}
        >
          <div className="p-4 space-y-5">
            <div className="space-y-1">
              <p className="px-2 text-xs font-semibold text-slate-500 dark:text-slate-400 pb-1">
                {t('sidebarChapters', lang)}
              </p>
              {CHAPTERS.map((ch) => {
                const active = activeChapterId === ch.id;
                return (
                  <button
                    key={ch.id}
                    onClick={() => handleSelectChapter(ch.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors cursor-pointer ${
                      active
                        ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-semibold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <div className="text-[11px] font-mono tabular-nums opacity-75">
                      {t('chapterLabel', lang)} {ch.number}
                    </div>
                    <div className="text-sm leading-snug">{ch.shortTitle[lang]}</div>
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => handleSelectChapter('solver-hub')}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  activeChapterId === 'solver-hub'
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <Calculator className="w-4 h-4 shrink-0" />
                <span>{t('solverHub', lang)}</span>
              </button>
            </div>
          </div>

          <div className="mt-auto p-4 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            {t('courseTag', lang)}
          </div>
        </aside>

        {/* Mobile Sidebar Backdrop */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 top-14 z-30 bg-slate-950/40 lg:hidden"
          />
        )}

        {/* Main Content Workspace */}
        <main className="flex-1 min-w-0 flex flex-col">
          {activeChapterId === 'solver-hub' ? (
            <div className="max-w-5xl w-full mx-auto p-4 lg:p-6 space-y-6">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {t('solverHub', lang)}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {lang === 'en'
                    ? 'Solve numerical problems across all 5 CE25C12 chapters with color-coded equations and step-by-step calculations.'
                    : 'CE25C12 பாடத்திட்டத்தின் அனைத்து 5 அத்தியாயக் கணக்குகளையும் படிப்படியாகத் தீர்க்கவும்.'}
                </p>
              </div>
              <NumericalSolverPanel
                activeChapter="solver-hub"
                lang={lang}
                onSyncParams={handleSyncFromSolver}
                fullHub
              />
            </div>
          ) : (
            activeChapter && (
              <div className="flex-1 flex flex-col min-h-0">
                {/* Chapter Header & View Mode Toolbar */}
                <div className="px-4 lg:px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/40 flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h1 className="text-lg lg:text-xl font-bold tracking-tight text-slate-900 dark:text-white leading-snug">
                      {activeChapter.title[lang]}
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {activeChapter.subtitle[lang]}
                    </p>
                  </div>

                  {/* 3D / 2D / Split Segmented Switcher */}
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0">
                    {(
                      [
                        { id: '3d', label: t('view3D', lang) },
                        { id: '2d', label: t('view2D', lang) },
                        { id: 'split', label: t('viewSplit', lang) },
                      ] as const
                    ).map((vm) => (
                      <button
                        key={vm.id}
                        onClick={() => setViewMode(vm.id)}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                          viewMode === vm.id
                            ? 'bg-white dark:bg-slate-950 text-sky-700 dark:text-sky-300 shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {vm.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Split-Screen Workspace */}
                <div className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-12 gap-4 p-4 lg:p-6">
                  {/* Left / Top Panel: 3D & 2D Visual Stage */}
                  <section className="xl:col-span-7 flex flex-col gap-3 min-h-0">
                    {/* Sub-mode switcher row */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {(viewMode === '3d' || viewMode === 'split') && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {activeChapter.modes3D.map((m) => (
                            <button
                              key={m.id}
                              onClick={() => {
                                setMode3DByChapter((p) => ({ ...p, [activeChapter.id]: m.id }));
                                setWalkthroughActive(false);
                                setWalkthroughIndex(0);
                              }}
                              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                                activeMode3D === m.id
                                  ? 'bg-sky-600 text-white'
                                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              {m.label[lang]}
                            </button>
                          ))}
                        </div>
                      )}

                      {(viewMode === '2d' || viewMode === 'split') && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {activeChapter.modes2D.map((m) => (
                            <button
                              key={m.id}
                              onClick={() =>
                                setMode2DByChapter((p) => ({ ...p, [activeChapter.id]: m.id }))
                              }
                              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                                activeMode2D === m.id
                                  ? 'bg-amber-500 text-slate-950'
                                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              {m.label[lang]}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Visual Canvases */}
                    <div
                      className={`flex-1 flex flex-col gap-4 ${
                        viewMode === 'split' ? 'min-h-[680px] xl:min-h-[740px]' : 'min-h-[480px] xl:min-h-[620px]'
                      }`}
                    >
                      {(viewMode === '3d' || viewMode === 'split') && (
                        <div className={viewMode === 'split' ? 'h-[380px] xl:h-[54%]' : 'flex-1 min-h-[460px]'}>
                          <Viewport3D
                            chapterId={activeChapter.id}
                            mode3D={activeMode3D}
                            params={params}
                            lang={lang}
                            darkMode={darkMode}
                            walkthrough={activeWalkthrough}
                            walkthroughActive={walkthroughActive}
                            walkthroughIndex={walkthroughIndex}
                            onToggleWalkthrough={() => {
                              setWalkthroughActive((a) => !a);
                              setWalkthroughIndex(0);
                            }}
                            onWalkthroughStep={(idx) => setWalkthroughIndex(idx)}
                            onParamChange={handleParamChange}
                          />
                        </div>
                      )}

                      {(viewMode === '2d' || viewMode === 'split') && (
                        <div className={viewMode === 'split' ? 'flex-1 min-h-[300px]' : 'flex-1'}>
                          <Viewport2D
                            mode2D={activeMode2D}
                            params={params}
                            lang={lang}
                            onParamChange={handleParamChange}
                          />
                        </div>
                      )}
                    </div>
                  </section>

                  {/* Right / Bottom Panel: Q&A, Live Controls, Numerical Solver */}
                  <section className="xl:col-span-5 flex flex-col min-h-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden xl:max-h-[calc(100vh-148px)]">
                    {/* Right Panel Tabs */}
                    <div className="grid grid-cols-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90">
                      {(
                        [
                          { id: 'qa', icon: BookOpen, label: t('tabQA', lang) },
                          { id: 'controls', icon: Sliders, label: t('tabControls', lang) },
                          { id: 'solver', icon: Calculator, label: t('tabSolver', lang) },
                        ] as const
                      ).map((tab) => {
                        const Icon = tab.icon;
                        const active = rightTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            onClick={() => setRightTab(tab.id)}
                            className={`flex items-center justify-center gap-1.5 py-3 px-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                              active
                                ? 'border-sky-600 dark:border-sky-400 text-sky-700 dark:text-sky-300 bg-white dark:bg-slate-900'
                                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Active Tab Body */}
                    <div className="flex-1 overflow-y-auto lab-scroll p-4 lg:p-5">
                      {rightTab === 'qa' && (
                        <QuestionBankPanel
                          chapterId={activeChapter.id}
                          lang={lang}
                          examMode={examMode}
                        />
                      )}

                      {rightTab === 'controls' && (
                        <div className="space-y-5">
                          <div className="flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {lang === 'en' ? 'Live Simulation Parameters' : 'நேரடி மாறிகள்'}
                            </h3>
                            <button
                              onClick={handleResetParams}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              {t('resetParams', lang)}
                            </button>
                          </div>

                          {/* Live Readouts Strip */}
                          {liveMetrics.length > 0 && (
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                              {liveMetrics.map((m) => (
                                <div key={m.label}>
                                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                    {m.label}
                                  </div>
                                  <div className={`font-mono text-sm font-bold tabular-nums ${m.tone}`}>
                                    {m.value}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Parameter Sliders */}
                          <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {activeChapter.params.map((p) => (
                              <ParamSlider
                                key={p.key}
                                id={`slider-${p.key}`}
                                label={p.label[lang]}
                                value={params[p.key] ?? p.defaultValue}
                                min={p.min}
                                max={p.max}
                                step={p.step}
                                unit={p.unit}
                                onChange={(val) => handleParamChange(p.key, val)}
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      {rightTab === 'solver' && (
                        <NumericalSolverPanel
                          activeChapter={activeChapter.id}
                          lang={lang}
                          onSyncParams={handleSyncFromSolver}
                        />
                      )}
                    </div>
                  </section>
                </div>
              </div>
            )
          )}
        </main>
      </div>
    </div>
  );
}
