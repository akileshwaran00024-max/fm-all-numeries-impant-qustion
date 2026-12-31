import type { Language } from '../../types';
import {
  BernoulliHeadChart2D,
  BoundaryLayer2D,
  HglTel2D,
  ViscosityRheology2D,
} from './Ch1And2Diagrams';
import {
  BuckinghamBuilder2D,
  CentrifugalCurves2D,
  HydroPlant2D,
  IndicatorDiagram2D,
  VelocityTriangles2D,
} from './Ch3To5Diagrams';

interface Viewport2DProps {
  mode2D: string;
  params: Record<string, number>;
  lang: Language;
  onParamChange: (key: string, value: number) => void;
}

export function Viewport2D({ mode2D, params, lang, onParamChange }: Viewport2DProps) {
  return (
    <div className="w-full h-full overflow-y-auto lab-scroll rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4">
      {mode2D === 'viscosity' && (
        <ViscosityRheology2D params={params} lang={lang} onParamChange={onParamChange} />
      )}
      {mode2D === 'bernoulli' && (
        <BernoulliHeadChart2D params={params} lang={lang} onParamChange={onParamChange} />
      )}
      {mode2D === 'boundaryLayer' && (
        <BoundaryLayer2D params={params} lang={lang} onParamChange={onParamChange} />
      )}
      {mode2D === 'hglTel' && (
        <HglTel2D params={params} lang={lang} onParamChange={onParamChange} />
      )}
      {mode2D === 'buckingham' && (
        <BuckinghamBuilder2D params={params} lang={lang} onParamChange={onParamChange} />
      )}
      {mode2D === 'velocityTriangles' && (
        <VelocityTriangles2D params={params} lang={lang} onParamChange={onParamChange} />
      )}
      {mode2D === 'hydroPlant' && (
        <HydroPlant2D params={params} lang={lang} onParamChange={onParamChange} />
      )}
      {mode2D === 'indicatorDiagram' && (
        <IndicatorDiagram2D params={params} lang={lang} onParamChange={onParamChange} />
      )}
      {mode2D === 'pumpCurves' && (
        <CentrifugalCurves2D params={params} lang={lang} onParamChange={onParamChange} />
      )}
    </div>
  );
}
