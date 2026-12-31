import type { Language } from '../../types';
import { FormulaBox } from '../MathFormula';

interface DiagramProps {
  params: Record<string, number>;
  lang: Language;
  onParamChange: (key: string, value: number) => void;
}

export function ViscosityRheology2D({ params, lang }: DiagramProps) {
  const mu = params.viscosity ?? 0.35;
  const duDy = 12;
  const tau = mu * duDy;
  const slope = Math.min(2.6, Math.max(0.22, mu * 1.4));

  // Generate rheology curves in SVG coordinate space (x: 50..320, y: 195..30)
  const makePath = (fn: (g: number) => number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 24; i++) {
      const g = i / 24; // normalized shear rate
      const yVal = Math.min(1.05, Math.max(0, fn(g)));
      const x = 50 + g * 260;
      const y = 195 - yVal * 155;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Newton's Law of Viscosity Shear Plate */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'en' ? "Newton's Law of Viscosity (Shear Profile)" : 'நியூட்டனின் பாகுத்தன்மை விதி'}
          </h4>
          <svg viewBox="0 0 360 220" className="w-full h-48">
            <rect x="40" y="178" width="280" height="16" rx="2" className="fill-slate-400 dark:fill-slate-600" />
            <text x="180" y="210" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px]">
              {lang === 'en' ? 'Stationary Bottom Plate (u = 0)' : 'நிலையான கீழ் தகடு (u = 0)'}
            </text>
            {/* Velocity vectors */}
            {[0.2, 0.4, 0.6, 0.8, 1.0].map((f, idx) => {
              const y = 178 - f * 120;
              const len = f * 155 * (0.45 + 0.55 / (0.6 + mu));
              return (
                <g key={idx}>
                  <line
                    x1="80"
                    y1={y}
                    x2={80 + len}
                    y2={y}
                    stroke={idx === 4 ? '#ea580c' : '#0284c7'}
                    strokeWidth="2.5"
                  />
                  <polygon
                    points={`${80 + len + 7},${y} ${80 + len - 1},${y - 4} ${80 + len - 1},${y + 4}`}
                    fill={idx === 4 ? '#ea580c' : '#0284c7'}
                  />
                </g>
              );
            })}
            <line
              x1="80"
              y1="178"
              x2={80 + 155 * (0.45 + 0.55 / (0.6 + mu))}
              y2="58"
              stroke="#0ea5e9"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            <rect x="40" y="42" width="280" height="16" rx="2" fill="#f97316" opacity="0.9" />
            <text x="180" y="32" textAnchor="middle" className="fill-orange-600 dark:fill-orange-400 text-[11px] font-semibold">
              {lang === 'en' ? `Moving Plate · τ = ${tau.toFixed(2)} Pa` : `நகரும் தகடு · τ = ${tau.toFixed(2)} Pa`}
            </text>
            <text x="34" y="122" textAnchor="end" className="fill-slate-500 text-[11px]">
              dy
            </text>
            <line x1="56" y1="58" x2="56" y2="178" stroke="#64748b" strokeWidth="1.2" strokeDasharray="3 3" />
          </svg>
        </div>

        {/* Fluid Classification Rheology Chart */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'en' ? 'Fluid Classification (τ vs du/dy)' : 'பாய்ம வகைப்பாடு வரைபடம்'}
          </h4>
          <svg viewBox="0 0 360 225" className="w-full h-48">
            {/* Axes */}
            <line x1="50" y1="195" x2="325" y2="195" stroke="currentColor" className="text-slate-400" strokeWidth="1.5" />
            <line x1="50" y1="195" x2="50" y2="25" stroke="currentColor" className="text-slate-400" strokeWidth="1.5" />
            <text x="190" y="216" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px]">
              {lang === 'en' ? 'Shear Rate (du/dy)' : 'வெட்டு விகிதம் (du/dy)'}
            </text>
            <text x="18" y="110" transform="rotate(-90 18 110)" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px]">
              {lang === 'en' ? 'Shear Stress (τ)' : 'வெட்டுத் தகைவு (τ)'}
            </text>

            {/* Curves */}
            <path d={makePath((g) => Math.min(1, g * slope * 0.65))} fill="none" stroke="#0284c7" strokeWidth="2.8" />
            <path d={makePath((g) => 0.28 + g * 0.52)} fill="none" stroke="#f59e0b" strokeWidth="2.2" />
            <path d={makePath((g) => Math.pow(g, 0.52) * 0.9)} fill="none" stroke="#10b981" strokeWidth="2.2" />
            <path d={makePath((g) => Math.pow(g, 1.85) * 0.92)} fill="none" stroke="#ea580c" strokeWidth="2.2" />
            <path d={makePath((g) => 0.08 * g)} fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 4" />

            {/* Legend */}
            <g className="text-[10px] font-medium">
              <text x="225" y="42" fill="#ea580c">● Dilatant (n &gt; 1)</text>
              <text x="225" y="57" fill="#0284c7">● Newtonian (μ = {mu.toFixed(2)})</text>
              <text x="225" y="72" fill="#10b981">● Pseudoplastic (n &lt; 1)</text>
              <text x="225" y="87" fill="#f59e0b">● Bingham Plastic (τ₀)</text>
            </g>
          </svg>
        </div>
      </div>

      <FormulaBox
        label={lang === 'en' ? "Newton's Law of Viscosity" : 'நியூட்டனின் பாகுத்தன்மை விதி'}
        latex={`\\tau = \\mu \\frac{du}{dy} = ${mu.toFixed(2)} \\times ${duDy} = ${tau.toFixed(2)}\\ \\text{N/m}^2`}
        tone="formula"
      />
    </div>
  );
}

export function BernoulliHeadChart2D({ params, lang }: DiagramProps) {
  const d1 = params.d1 ?? 0.25;
  const d2 = Math.min(d1 - 0.03, params.d2 ?? 0.12);
  const v1 = params.velocity ?? 1.6;
  const v2 = v1 * Math.pow(d1 / Math.max(0.05, d2), 2);
  const v3 = v1;

  const g = 9.81;
  const Htotal = 12.0; // constant total head (m)
  const z1 = 1.5, z2 = 1.5, z3 = 1.5;
  const hv1 = (v1 * v1) / (2 * g);
  const hv2 = Math.min(Htotal - z2 - 0.6, (v2 * v2) / (2 * g));
  const hv3 = (v3 * v3) / (2 * g);
  const hp1 = Math.max(0.4, Htotal - z1 - hv1);
  const hp2 = Math.max(0.4, Htotal - z2 - hv2);
  const hp3 = Math.max(0.4, Htotal - z3 - hv3 - 0.45); // minor friction recovery loss

  const sections = [
    { name: lang === 'en' ? '1. Inlet (d₁)' : '1. உள்நுழைவு', z: z1, hp: hp1, hv: hv1, v: v1 },
    { name: lang === 'en' ? '2. Throat (d₂)' : '2. தொண்டை', z: z2, hp: hp2, hv: hv2, v: v2 },
    { name: lang === 'en' ? '3. Outlet (d₁)' : '3. வெளியேற்றம்', z: z3, hp: hp3, hv: hv3, v: v3 },
  ];

  const chartH = 190;
  const scale = chartH / Htotal;

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'en' ? "Bernoulli's Energy Head Conservation" : 'பெர்னௌலி ஆற்றல் தலை காப்பு வரைபடம்'}
          </h4>
          <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />Datum z</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-sky-500" />Pressure P/ρg</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-orange-500" />Velocity V²/2g</span>
          </div>
        </div>

        <svg viewBox="0 0 460 250" className="w-full h-56">
          {/* Total Energy Line */}
          <line x1="50" y1={215 - Htotal * scale} x2="430" y2={215 - Htotal * scale} stroke="#f59e0b" strokeWidth="2" strokeDasharray="6 4" />
          <text x="52" y={210 - Htotal * scale} className="fill-amber-600 dark:fill-amber-400 text-[10px] font-semibold">
            TEL = {Htotal.toFixed(1)} m (Constant)
          </text>

          {/* Base axis */}
          <line x1="50" y1="215" x2="430" y2="215" stroke="currentColor" className="text-slate-400" strokeWidth="1.5" />

          {sections.map((s, i) => {
            const x = 95 + i * 125;
            const w = 68;
            const hZ = s.z * scale;
            const hP = s.hp * scale;
            const hV = s.hv * scale;
            return (
              <g key={s.name}>
                {/* Datum */}
                <rect x={x} y={215 - hZ} width={w} height={hZ} fill="#10b981" rx="2" />
                {/* Pressure */}
                <rect x={x} y={215 - hZ - hP} width={w} height={hP} fill="#0284c7" rx="2" />
                {/* Velocity */}
                <rect x={x} y={215 - hZ - hP - hV} width={w} height={hV} fill="#f97316" rx="2" />
                <text x={x + w / 2} y="234" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-semibold">
                  {s.name}
                </text>
                <text x={x + w / 2} y={215 - hZ - hP / 2 + 4} textAnchor="middle" className="fill-white text-[10px] font-mono tabular-nums font-semibold">
                  {s.hp.toFixed(1)}m
                </text>
                {hV > 16 && (
                  <text x={x + w / 2} y={215 - hZ - hP - hV / 2 + 4} textAnchor="middle" className="fill-white text-[10px] font-mono tabular-nums font-semibold">
                    {s.hv.toFixed(1)}m
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <FormulaBox
        label={lang === 'en' ? 'Total Energy Conservation (Inlet → Throat)' : 'மொத்த ஆற்றல் காப்பு சமன்பாடு'}
        latex={`\\frac{P_1}{\\rho g} + \\frac{V_1^2}{2g} + z_1 = \\frac{P_2}{\\rho g} + \\frac{V_2^2}{2g} + z_2 \\quad (V_2 = ${v2.toFixed(2)}\\ \\text{m/s})`}
        tone="law"
      />
    </div>
  );
}

export function BoundaryLayer2D({ params, lang, onParamChange }: DiagramProps) {
  const U = params.freeStreamV ?? 4.0;
  const L = params.pipeLen ?? 40;
  const isSep = (params.boundarySep ?? 0) > 0.5;
  const nu = 1.5e-5;
  const xEval = Math.min(2.0, L * 0.04); // illustrative flat plate length in m
  const Rex = Math.max(1e4, (U * xEval) / nu);
  const deltaLam = (5.0 * xEval) / Math.sqrt(Rex); // m
  const deltaStar = (1.729 * xEval) / Math.sqrt(Rex);
  const theta = (0.664 * xEval) / Math.sqrt(Rex);
  const deltaEE = 1.04 * deltaLam * 0.25;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'en' ? 'Flat Plate Boundary Layer Growth' : 'தட்டைத் தகடு எல்லை அடுக்கு வளர்ச்சி'}
          </h4>
          <button
            onClick={() => onParamChange('boundarySep', isSep ? 0 : 1)}
            className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
              isSep
                ? 'bg-orange-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
            }`}
          >
            {isSep
              ? lang === 'en' ? 'Adverse ∂P/∂x: Separation ON' : 'ஓட்டப் பிரிவு: ஆம்'
              : lang === 'en' ? 'Toggle Separation (∂P/∂x > 0)' : 'ஓட்டப் பிரிவு காட்டு'}
          </button>
        </div>

        <svg viewBox="0 0 540 220" className="w-full h-52">
          {/* Free-stream flow arrows */}
          {[40, 75, 110].map((y) => (
            <line key={y} x1="15" y1={y} x2="55" y2={y} stroke="#0284c7" strokeWidth="2" />
          ))}
          <text x="15" y="28" className="fill-sky-600 dark:fill-sky-400 text-[11px] font-semibold">
            U∞ = {U.toFixed(1)} m/s
          </text>

          {/* Plate */}
          <rect x="65" y="185" width="445" height="10" rx="2" className="fill-slate-700 dark:fill-slate-300" />

          {/* Laminar Zone */}
          <path d="M 65 185 Q 150 155 210 148 L 210 185 Z" fill="#0ea5e9" opacity="0.28" />
          {/* Transition Zone */}
          <path d="M 210 148 Q 250 140 290 112 L 290 185 L 210 185 Z" fill="#f59e0b" opacity="0.3" />
          {/* Turbulent Zone */}
          <path
            d={
              isSep
                ? 'M 290 112 Q 390 78 510 42 L 510 185 L 290 185 Z'
                : 'M 290 112 Q 400 84 510 68 L 510 185 L 290 185 Z'
            }
            fill="#f97316"
            opacity="0.25"
          />
          {/* Laminar sub-layer */}
          <rect x="290" y="176" width="220" height="9" fill="#0284c7" opacity="0.55" />

          {/* Separation backflow bubble if toggled */}
          {isSep && (
            <g>
              <path d="M 355 185 Q 425 112 510 120 L 510 185 Z" fill="#dc2626" opacity="0.25" />
              <text x="430" y="160" textAnchor="middle" className="fill-red-600 dark:fill-red-400 text-[10px] font-semibold">
                Reverse Flow (∂u/∂y &lt; 0)
              </text>
              <circle cx="355" cy="185" r="5" fill="#dc2626" />
              <text x="355" y="172" textAnchor="middle" className="fill-red-600 dark:fill-red-400 text-[10px] font-semibold">
                S (Sep. Point)
              </text>
            </g>
          )}

          {/* Zone dividers & labels */}
          <line x1="210" y1="60" x2="210" y2="185" stroke="#64748b" strokeDasharray="4 4" strokeWidth="1" />
          <line x1="290" y1="50" x2="290" y2="185" stroke="#64748b" strokeDasharray="4 4" strokeWidth="1" />
          <text x="138" y="212" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[11px] font-semibold">
            Laminar
          </text>
          <text x="250" y="212" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[11px] font-semibold">
            Transition
          </text>
          <text x="400" y="212" textAnchor="middle" className="fill-orange-700 dark:fill-orange-300 text-[11px] font-semibold">
            Turbulent + Sub-layer
          </text>
        </svg>

        {/* Live computed boundary layer thickness metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div>
            <div className="text-slate-500 dark:text-slate-400">δ (BL Thickness)</div>
            <div className="font-mono font-semibold text-sm tabular-nums text-sky-700 dark:text-sky-300">
              {(deltaLam * 1000).toFixed(2)} mm
            </div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">δ* (Displacement)</div>
            <div className="font-mono font-semibold text-sm tabular-nums text-amber-700 dark:text-amber-300">
              {(deltaStar * 1000).toFixed(2)} mm
            </div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">θ (Momentum)</div>
            <div className="font-mono font-semibold text-sm tabular-nums text-emerald-700 dark:text-emerald-300">
              {(theta * 1000).toFixed(2)} mm
            </div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">δ** (Energy)</div>
            <div className="font-mono font-semibold text-sm tabular-nums text-orange-700 dark:text-orange-300">
              {(deltaEE * 1000).toFixed(2)} mm
            </div>
          </div>
        </div>
      </div>

      <FormulaBox
        label={lang === 'en' ? 'Blasius Boundary Layer Relations' : 'பிளேசியஸ் எல்லை அடுக்கு சமன்பாடுகள்'}
        latex="\\delta = \\frac{5x}{\\sqrt{Re_x}},\\quad \\delta^* = \\frac{1.729x}{\\sqrt{Re_x}},\\quad \\theta = \\frac{0.664x}{\\sqrt{Re_x}}"
        tone="formula"
      />
    </div>
  );
}

export function HglTel2D({ params, lang }: DiagramProps) {
  const f = params.frictionF ?? 0.008;
  const L = params.pipeLen ?? 40;
  const D = params.pipeDia ?? 0.24;
  const V = 2.6;
  const hf = (4 * f * L * V * V) / (2 * 9.81 * D);
  const hv = (V * V) / (2 * 9.81);
  const telDrop = Math.min(82, hf * 5.2);
  const hvPx = Math.max(12, Math.min(28, hv * 45));

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'en' ? 'Hydraulic Gradient Line (HGL) & Total Energy Line (TEL)' : 'HGL மற்றும் TEL ஆற்றல் கோடுகள்'}
          </h4>
          <span className="font-mono text-xs tabular-nums text-orange-600 dark:text-orange-400 font-semibold">
            hf = {hf.toFixed(2)} m
          </span>
        </div>

        <svg viewBox="0 0 540 230" className="w-full h-52">
          {/* Upstream Tank */}
          <rect x="35" y="45" width="75" height="155" fill="#0ea5e9" opacity="0.28" stroke="#0284c7" strokeWidth="1.5" />
          <line x1="35" y1="55" x2="110" y2="55" stroke="#0284c7" strokeWidth="2.5" />
          <text x="72" y="38" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-semibold">
            Reservoir A
          </text>

          {/* Pipe */}
          <path d="M 110 165 L 430 165" stroke="#475569" strokeWidth="18" />
          <path d="M 110 165 L 430 165" stroke="#0ea5e9" strokeWidth="10" opacity="0.55" />

          {/* Downstream Tank */}
          <rect x="430" y="100" width="75" height="100" fill="#0ea5e9" opacity="0.25" stroke="#0284c7" strokeWidth="1.5" />
          <line x1="430" y1={55 + telDrop + hvPx} x2="505" y2={55 + telDrop + hvPx} stroke="#0284c7" strokeWidth="2" />

          {/* TEL Line (Amber solid) */}
          <line x1="110" y1="55" x2="430" y2={55 + telDrop} stroke="#f59e0b" strokeWidth="2.8" />
          <text x="275" y={46 + telDrop * 0.48} textAnchor="middle" className="fill-amber-600 dark:fill-amber-400 text-[11px] font-semibold">
            TEL (P/ρg + V²/2g + z)
          </text>

          {/* HGL Line (Sky dashed) */}
          <line x1="110" y1={55 + hvPx} x2="430" y2={55 + telDrop + hvPx} stroke="#0284c7" strokeWidth="2.5" strokeDasharray="7 4" />
          <text x="275" y={76 + telDrop * 0.5 + hvPx} textAnchor="middle" className="fill-sky-600 dark:fill-sky-400 text-[11px] font-semibold">
            HGL (P/ρg + z)
          </text>

          {/* Gap annotation V^2/2g */}
          <line x1="410" y1={55 + telDrop} x2="410" y2={55 + telDrop + hvPx} stroke="#ea580c" strokeWidth="2" />
          <text x="405" y={55 + telDrop + hvPx / 2 + 3} textAnchor="end" className="fill-orange-600 dark:fill-orange-400 text-[10px] font-semibold">
            V²/2g
          </text>

          {/* Datum */}
          <line x1="25" y1="205" x2="515" y2="205" stroke="currentColor" className="text-slate-400" strokeWidth="1.2" strokeDasharray="4 4" />
          <text x="270" y="222" textAnchor="middle" className="fill-slate-500 text-[10px]">
            Datum Reference Line (z = 0)
          </text>
        </svg>
      </div>

      <FormulaBox
        label={lang === 'en' ? 'Darcy-Weisbach Friction Head Loss' : 'டார்சி-வெயிஸ்பாக் உராய்வு தலை இழப்பு'}
        latex={`h_f = \\frac{4fLV^2}{2gD} = \\frac{4(${f.toFixed(3)})(${L})(${V}^2)}{2(9.81)(${D.toFixed(2)})} = ${hf.toFixed(2)}\\ \\text{m}`}
        tone="answer"
      />
    </div>
  );
}
