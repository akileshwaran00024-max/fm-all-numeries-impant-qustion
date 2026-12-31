import { useState } from 'react';
import type { Language } from '../../types';
import { FormulaBox } from '../MathFormula';

interface DiagramProps {
  params: Record<string, number>;
  lang: Language;
  onParamChange: (key: string, value: number) => void;
}

const BUCKINGHAM_PRESETS = [
  {
    id: 'drag',
    title: { en: 'Drag Force on a Sphere', ta: 'கோளத்தின் மீதான இழுவிசை' },
    vars: [
      { sym: 'F', m: 1, l: 1, t: -2, role: 'Dependent' },
      { sym: 'D', m: 0, l: 1, t: 0, role: 'Repeating' },
      { sym: 'V', m: 0, l: 1, t: -1, role: 'Repeating' },
      { sym: '\\rho', m: 1, l: -3, t: 0, role: 'Repeating' },
      { sym: '\\mu', m: 1, l: -1, t: -1, role: 'Non-repeat' },
    ],
    repeating: ['D', 'V', '\\rho'],
    piTerms: [
      { label: 'Π₁ (Force / Drag Number)', latex: '\\Pi_1 = D^{a_1} V^{b_1} \\rho^{c_1} F = \\frac{F}{\\rho V^2 D^2}' },
      { label: 'Π₂ (Inverse Reynolds Number)', latex: '\\Pi_2 = D^{a_2} V^{b_2} \\rho^{c_2} \\mu = \\frac{\\mu}{\\rho V D} = \\frac{1}{Re}' },
    ],
    finalLaw: 'F = \\rho V^2 D^2 \\, \\phi\\!\\left(\\frac{\\rho V D}{\\mu}\\right)',
  },
  {
    id: 'pump',
    title: { en: 'Centrifugal Pump Power / Head', ta: 'மையவிலக்கு எக்கி திறன்' },
    vars: [
      { sym: 'P', m: 1, l: 2, t: -3, role: 'Dependent' },
      { sym: 'D', m: 0, l: 1, t: 0, role: 'Repeating' },
      { sym: 'N', m: 0, l: 0, t: -1, role: 'Repeating' },
      { sym: '\\rho', m: 1, l: -3, t: 0, role: 'Repeating' },
      { sym: 'Q', m: 0, l: 3, t: -1, role: 'Non-repeat' },
      { sym: 'gH', m: 0, l: 2, t: -2, role: 'Non-repeat' },
    ],
    repeating: ['D', 'N', '\\rho'],
    piTerms: [
      { label: 'Π₁ (Power Coefficient)', latex: '\\Pi_1 = \\frac{P}{\\rho N^3 D^5}' },
      { label: 'Π₂ (Flow Coefficient)', latex: '\\Pi_2 = \\frac{Q}{N D^3}' },
      { label: 'Π₃ (Head Coefficient)', latex: '\\Pi_3 = \\frac{gH}{N^2 D^2}' },
    ],
    finalLaw: '\\frac{P}{\\rho N^3 D^5} = \\phi\\!\\left(\\frac{Q}{N D^3},\\ \\frac{gH}{N^2 D^2}\\right)',
  },
  {
    id: 'weir',
    title: { en: 'Discharge over a Weir', ta: 'அணைக்கட்டு வழி வெளியேற்றம்' },
    vars: [
      { sym: 'Q', m: 0, l: 3, t: -1, role: 'Dependent' },
      { sym: 'H', m: 0, l: 1, t: 0, role: 'Repeating' },
      { sym: 'g', m: 0, l: 1, t: -2, role: 'Repeating' },
      { sym: '\\rho', m: 1, l: -3, t: 0, role: 'Repeating' },
      { sym: 'b', m: 0, l: 1, t: 0, role: 'Non-repeat' },
    ],
    repeating: ['H', 'g', '\\rho'],
    piTerms: [
      { label: 'Π₁ (Dimensionless Discharge)', latex: '\\Pi_1 = \\frac{Q}{H^{5/2}\\sqrt{g}}' },
      { label: 'Π₂ (Aspect Ratio)', latex: '\\Pi_2 = \\frac{b}{H}' },
    ],
    finalLaw: 'Q = \\sqrt{g}\\, H^{5/2} \\, \\phi\\!\\left(\\frac{b}{H}\\right)',
  },
];

export function BuckinghamBuilder2D({ lang }: DiagramProps) {
  const [presetIdx, setPresetIdx] = useState(0);
  const preset = BUCKINGHAM_PRESETS[presetIdx];
  const n = preset.vars.length;
  const m = 3; // [M, L, T]
  const piCount = n - m;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {BUCKINGHAM_PRESETS.map((p, i) => (
          <button
            key={p.id}
            onClick={() => setPresetIdx(i)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              presetIdx === i
                ? 'bg-sky-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {p.title[lang]}
          </button>
        ))}
      </div>

      {/* Dimensional Matrix Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
          <span>{lang === 'en' ? 'Step 1: [M, L, T] Dimensional Matrix' : 'படி 1: [M, L, T] பரிமாண அட்டவணை'}</span>
          <span className="font-mono text-sky-600 dark:text-sky-400">
            n = {n}, m = {m} ⇒ n − m = {piCount} Π-terms
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400">
                <th className="py-2 px-3 text-left font-medium">Variable</th>
                <th className="py-2 px-3 text-center font-mono">M</th>
                <th className="py-2 px-3 text-center font-mono">L</th>
                <th className="py-2 px-3 text-center font-mono">T</th>
                <th className="py-2 px-3 text-left font-medium">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono tabular-nums">
              {preset.vars.map((v) => (
                <tr key={v.sym} className="text-slate-800 dark:text-slate-200">
                  <td className="py-2 px-3 font-semibold text-sky-700 dark:text-sky-300">{v.sym.replace('\\', '')}</td>
                  <td className="py-2 px-3 text-center">{v.m}</td>
                  <td className="py-2 px-3 text-center">{v.l}</td>
                  <td className="py-2 px-3 text-center">{v.t}</td>
                  <td className="py-2 px-3 font-sans text-slate-500 dark:text-slate-400">{v.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Solved Pi Terms */}
      <div className="space-y-3">
        {preset.piTerms.map((term) => (
          <FormulaBox key={term.label} label={term.label} latex={term.latex} tone="formula" />
        ))}
        <FormulaBox
          label={lang === 'en' ? 'Final Dimensionless Relation' : 'இறுதி பரிமாணமில்லா சமன்பாடு'}
          latex={preset.finalLaw}
          tone="answer"
        />
      </div>
    </div>
  );
}

export function VelocityTriangles2D({ params, lang }: DiagramProps) {
  const H = params.netHead ?? 85;
  const alphaDeg = params.alphaDeg ?? 20;
  const betaDeg = params.bladeAngle ?? 24;
  const alpha = (alphaDeg * Math.PI) / 180;
  const beta = (betaDeg * Math.PI) / 180;

  const V1 = 0.96 * Math.sqrt(2 * 9.81 * H);
  const Vf1 = V1 * Math.sin(alpha);
  const Vw1 = V1 * Math.cos(alpha);
  const u1 = Math.max(4, Vw1 * 0.56);
  const Vr1 = Math.hypot(Vw1 - u1, Vf1);

  // Map velocity vectors into SVG space
  const scale = 195 / Math.max(V1, 20);
  const baseX = 75;
  const baseY = 175;
  const apexX = baseX + Vw1 * scale;
  const apexY = baseY - Vf1 * scale;
  const uEndX = baseX + u1 * scale;

  const etaH = Math.min(96, ((2 * Vw1 * u1) / (V1 * V1)) * 100);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'en' ? 'Live Inlet Velocity Triangle (Reaction / Francis)' : 'நேரடி உள்நுழைவு வேக முக்கோணம்'}
          </h4>
          <span className="font-mono text-xs tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
            ηₕ ≈ {etaH.toFixed(1)}%
          </span>
        </div>

        <svg viewBox="0 0 460 220" className="w-full h-52">
          {/* Baseline Vw1 */}
          <line x1={baseX} y1={baseY} x2={apexX} y2={baseY} stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 4" />
          {/* u1 (Blade velocity - green) */}
          <line x1={baseX} y1={baseY + 4} x2={uEndX} y2={baseY + 4} stroke="#10b981" strokeWidth="3.2" />
          <text x={(baseX + uEndX) / 2} y={baseY + 22} textAnchor="middle" className="fill-emerald-600 dark:fill-emerald-400 text-[11px] font-semibold">
            u₁ = {u1.toFixed(1)} m/s
          </text>

          {/* V1 (Absolute jet velocity - orange) */}
          <line x1={baseX} y1={baseY} x2={apexX} y2={apexY} stroke="#f97316" strokeWidth="3" />
          <text x={(baseX + apexX) / 2 - 14} y={(baseY + apexY) / 2 - 8} textAnchor="end" className="fill-orange-600 dark:fill-orange-400 text-[11px] font-semibold">
            V₁ = {V1.toFixed(1)}
          </text>

          {/* Vr1 (Relative velocity - sky) */}
          <line x1={uEndX} y1={baseY} x2={apexX} y2={apexY} stroke="#0284c7" strokeWidth="2.8" />
          <text x={(uEndX + apexX) / 2 + 12} y={(baseY + apexY) / 2} className="fill-sky-600 dark:fill-sky-400 text-[11px] font-semibold">
            Vr₁ = {Vr1.toFixed(1)}
          </text>

          {/* Vf1 (Flow velocity vertical - amber) */}
          <line x1={apexX} y1={baseY} x2={apexX} y2={apexY} stroke="#f59e0b" strokeWidth="2.6" />
          <text x={apexX + 10} y={(baseY + apexY) / 2 + 4} className="fill-amber-600 dark:fill-amber-400 text-[11px] font-semibold">
            Vf₁ = {Vf1.toFixed(1)}
          </text>

          {/* Angle annotations */}
          <text x={baseX + 36} y={baseY - 8} className="fill-orange-600 dark:fill-orange-400 text-[10px] font-semibold">
            α = {alphaDeg}°
          </text>
          <text x={uEndX + 20} y={baseY - 8} className="fill-sky-600 dark:fill-sky-400 text-[10px] font-semibold">
            θ ≈ {Math.round(beta * (180 / Math.PI) + 18)}°
          </text>
          <text x={apexX} y={baseY + 22} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px]">
            Vw₁ = {Vw1.toFixed(1)} m/s
          </text>
        </svg>
      </div>

      <FormulaBox
        label={lang === 'en' ? 'Euler Work Done per Unit Weight' : 'யூலர் வேலை சூத்திரம்'}
        latex={`W = \\frac{V_{w1} u_1}{g} = \\frac{${Vw1.toFixed(1)} \\times ${u1.toFixed(1)}}{9.81} = ${((Vw1 * u1) / 9.81).toFixed(2)}\\ \\text{m}`}
        tone="answer"
      />
    </div>
  );
}

export function HydroPlant2D({ params, lang }: DiagramProps) {
  const H = params.netHead ?? 85;
  const hfLoss = Math.round(H * 0.08 * 10) / 10;
  const grossH = H + hfLoss;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {lang === 'en' ? 'Hydro-Electric Power Plant Layout (Gross vs Net Head)' : 'நீர்மின் நிலைய அமைப்பு (மொத்த vs நிகர தலை)'}
        </h4>
        <svg viewBox="0 0 540 225" className="w-full h-52">
          {/* Dam & Reservoir */}
          <rect x="20" y="38" width="110" height="75" fill="#0ea5e9" opacity="0.35" />
          <path d="M 130 30 L 155 30 L 185 170 L 130 170 Z" className="fill-slate-500 dark:fill-slate-600" />
          <text x="72" y="75" textAnchor="middle" className="fill-sky-900 dark:fill-sky-100 text-[11px] font-semibold">
            Head Race
          </text>
          {/* Surge Tank */}
          <rect x="240" y="25" width="22" height="90" fill="none" stroke="#64748b" strokeWidth="2" />
          <rect x="242" y="50" width="18" height="63" fill="#0ea5e9" opacity="0.55" />
          <text x="251" y="18" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9px] font-semibold">
            Surge Tank
          </text>
          {/* Penstock */}
          <line x1="145" y1="95" x2="365" y2="162" stroke="#334155" strokeWidth="14" />
          <line x1="145" y1="95" x2="365" y2="162" stroke="#0284c7" strokeWidth="6" />
          <text x="268" y="148" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-semibold">
            Penstock (hf = {hfLoss} m)
          </text>
          {/* Powerhouse */}
          <rect x="360" y="130" width="66" height="58" rx="4" fill="#f97316" opacity="0.88" />
          <text x="393" y="163" textAnchor="middle" className="fill-white text-[10px] font-semibold">
            Turbine
          </text>
          {/* Tailrace */}
          <rect x="426" y="170" width="95" height="24" fill="#0ea5e9" opacity="0.4" />
          <text x="473" y="186" textAnchor="middle" className="fill-sky-900 dark:fill-sky-100 text-[10px] font-semibold">
            Tail Race
          </text>
          {/* Head dimension arrow */}
          <line x1="490" y1="38" x2="490" y2="170" stroke="#10b981" strokeWidth="2" />
          <line x1="130" y1="38" x2="495" y2="38" stroke="#10b981" strokeWidth="1" strokeDasharray="4 4" />
          <text x="484" y="102" textAnchor="end" className="fill-emerald-600 dark:fill-emerald-400 text-[11px] font-semibold">
            Hg = {grossH.toFixed(1)} m
          </text>
          <text x="484" y="118" textAnchor="end" className="fill-amber-600 dark:fill-amber-400 text-[11px] font-semibold">
            H = {H.toFixed(1)} m
          </text>
        </svg>
      </div>

      <FormulaBox
        label={lang === 'en' ? 'Net Head & Overall Efficiency' : 'நிகர தலை மற்றும் ஒட்டுமொத்த திறன்'}
        latex="H = H_g - h_f,\\quad \\eta_o = \\eta_h \\times \\eta_m \\times \\eta_v = \\frac{P_{shaft}}{\\rho g Q H}"
        tone="law"
      />
    </div>
  );
}

export function IndicatorDiagram2D({ params, lang }: DiagramProps) {
  const hs = params.suctionHead ?? 3.5;
  const hd = params.deliveryHead ?? 22;
  const ha = params.accelHead ?? 5.5;
  const hfm = params.frictionHeadP ?? 4.5;
  const isDouble = (params.doubleActing ?? 0) > 0.5;
  const hasAV = (params.airVessel ?? 1) > 0.5;
  const workSavedPct = isDouble ? 39.2 : 84.8;

  // Map vertical head (0..totalMax) into SVG y (205..28)
  const totalMax = hd + ha + hs + 6;
  const mapY = (hVal: number) => 205 - (hVal / totalMax) * 172;
  const x0 = 70;
  const x1 = 445;
  const yAtm = mapY(hs + 1.5);
  const ySuc = mapY(1.5);
  const yDel = mapY(hs + 1.5 + hd);

  // Friction parabola on delivery stroke
  const frictionPath = (() => {
    const pts: string[] = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const x = x0 + u * (x1 - x0);
      const y = mapY(hs + 1.5 + hd + hfm * 4 * u * (1 - u));
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  })();

  const frictionFill = `${frictionPath} L ${x1} ${yDel} L ${x0} ${yDel} Z`;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'en' ? 'Reciprocating Pump Indicator Diagram' : 'ஊசலாடும் எக்கி காட்டி வரைபடம்'}
          </h4>
          <span className="font-mono text-xs tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
            {lang === 'en' ? 'Work Saved (AV):' : 'சேமிப்பு (AV):'} {workSavedPct}%
          </span>
        </div>

        <svg viewBox="0 0 500 232" className="w-full h-56">
          {/* Ideal Indicator Rectangle */}
          <rect
            x={x0}
            y={yDel}
            width={x1 - x0}
            height={ySuc - yDel}
            fill="#0284c7"
            opacity="0.14"
            stroke="#0284c7"
            strokeWidth="2"
          />

          {/* Shaded Work Saved by Air Vessel */}
          {hasAV && <path d={frictionFill} fill="#10b981" opacity="0.34" />}
          <path d={frictionPath} fill="none" stroke="#f59e0b" strokeWidth="2.4" />

          {/* Acceleration head slanted line */}
          <line
            x1={x0}
            y1={mapY(hs + 1.5 + hd + ha)}
            x2={x1}
            y2={mapY(hs + 1.5 + hd - ha)}
            stroke="#ea580c"
            strokeWidth="2.2"
            strokeDasharray="6 4"
          />

          {/* Atmospheric Datum */}
          <line x1="45" y1={yAtm} x2="465" y2={yAtm} stroke="#64748b" strokeWidth="1.2" strokeDasharray="4 4" />
          <text x="46" y={yAtm - 4} className="fill-slate-500 text-[9px]">Atm. Line</text>

          {/* Labels */}
          <text x="255" y={(yDel + yAtm) / 2 + 4} textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[11px] font-semibold">
            Delivery Head (hd = {hd} m)
          </text>
          <text x="255" y={ySuc - 6} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-semibold">
            Suction Stroke (hs = {hs} m)
          </text>
          {hasAV && (
            <text x="255" y={mapY(hs + 1.5 + hd + hfm * 0.45)} textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[10px] font-semibold">
              Work Saved by Air Vessel ({workSavedPct}%)
            </text>
          )}
          <text x="255" y="224" textAnchor="middle" className="fill-slate-500 text-[10px]">
            Stroke Length (L)
          </text>
        </svg>
      </div>

      <FormulaBox
        label={lang === 'en' ? 'Friction Work Saved by Air Vessel' : 'காற்றுக் கலத்தால் சேமிக்கப்படும் உராய்வு வேலை'}
        latex={`W_{\\text{saved}} = \\frac{\\text{Area}_{\\text{parabola}} - \\text{Area}_{\\text{const}}}{\\text{Area}_{\\text{parabola}}} = ${workSavedPct}\\%\\ (${isDouble ? '\\text{Double-Acting}' : '\\text{Single-Acting}'})`}
        tone="answer"
      />
    </div>
  );
}

export function CentrifugalCurves2D({ params, lang }: DiagramProps) {
  const rpm = params.pumpRpm ?? 1100;
  const speedRatio = rpm / 1100;

  const curvePath = (fn: (q: number) => number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 24; i++) {
      const q = i / 24;
      const yVal = Math.max(0, Math.min(1.05, fn(q)));
      pts.push(`${i === 0 ? 'M' : 'L'} ${(50 + q * 370).toFixed(1)} ${(195 - yVal * 155).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'en' ? 'Centrifugal Pump Characteristic Curves' : 'மையவிலக்கு எக்கி பண்பு வரைபடங்கள்'}
          </h4>
          <span className="font-mono text-xs tabular-nums text-sky-600 dark:text-sky-400 font-semibold">
            N = {rpm} rpm
          </span>
        </div>

        <svg viewBox="0 0 460 225" className="w-full h-52">
          <line x1="50" y1="195" x2="430" y2="195" stroke="currentColor" className="text-slate-400" strokeWidth="1.5" />
          <line x1="50" y1="195" x2="50" y2="25" stroke="currentColor" className="text-slate-400" strokeWidth="1.5" />

          {/* Head vs Q (drops parabolically, rises with N^2) */}
          <path d={curvePath((q) => Math.min(1.0, (0.72 * speedRatio * speedRatio) * (1 - 0.58 * q * q)))} fill="none" stroke="#0284c7" strokeWidth="2.8" />
          {/* Efficiency vs Q (bell curve) */}
          <path d={curvePath((q) => 0.85 * Math.sin(q * Math.PI))} fill="none" stroke="#10b981" strokeWidth="2.8" />
          {/* Power vs Q (rising with N^3) */}
          <path d={curvePath((q) => (0.22 + 0.58 * q) * Math.pow(speedRatio, 1.4))} fill="none" stroke="#f97316" strokeWidth="2.4" strokeDasharray="6 4" />

          <g className="text-[10px] font-semibold">
            <text x="315" y="42" fill="#0284c7">● Head (Hm ∝ N²)</text>
            <text x="315" y="57" fill="#10b981">● Efficiency (η)</text>
            <text x="315" y="72" fill="#f97316">● Shaft Power (P ∝ N³)</text>
          </g>
          <text x="240" y="216" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px]">
            {lang === 'en' ? 'Discharge (Q ∝ N)' : 'வெளியேற்றம் (Q ∝ N)'}
          </text>
        </svg>
      </div>

      <FormulaBox
        label={lang === 'en' ? 'Pump Affinity Laws' : 'எக்கி ஒப்புமை விதிகள்'}
        latex="\\frac{Q_1}{Q_2} = \\frac{N_1}{N_2},\\quad \\frac{H_1}{H_2} = \\left(\\frac{N_1}{N_2}\\right)^2,\\quad \\frac{P_1}{P_2} = \\left(\\frac{N_1}{N_2}\\right)^3"
        tone="law"
      />
    </div>
  );
}
