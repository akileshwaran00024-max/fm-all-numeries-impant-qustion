import type { SolverDefinition, SolverResult } from '../../types';

const G = 9.81;
const PI = Math.PI;

function invalidResult(msgEn: string, msgTa: string): SolverResult {
  return {
    steps: [],
    summaryLabel: { en: 'Input Error', ta: 'உள்ளீட்டுப் பிழை' },
    summaryValue: '—',
    summaryUnit: '',
    warning: { en: msgEn, ta: msgTa },
  };
}

export const SOLVERS: SolverDefinition[] = [
  // CHAPTER 1
  {
    id: 'venturi',
    chapterId: 'ch1',
    title: { en: 'Venturimeter / Orifice Discharge (Q)', ta: 'வென்சுரி / துளைமானி வெளியேற்றம் (Q)' },
    subtitle: { en: 'Find actual discharge from diameters, mercury deflection, and Cd.', ta: 'விட்டங்கள் மற்றும் பாதரச வேறுபாட்டிலிருந்து Q காண்க.' },
    formulaPreview: 'Q = C_d \\frac{A_1 A_2 \\sqrt{2gh}}{\\sqrt{A_1^2 - A_2^2}}',
    inputs: [
      { key: 'd1', label: { en: 'Inlet Diameter (d₁)', ta: 'உள்நுழைவு விட்டம் (d₁)' }, unit: 'm', defaultValue: 0.25, min: 0.05, step: 0.01 },
      { key: 'd2', label: { en: 'Throat / Orifice Dia (d₂)', ta: 'தொண்டை விட்டம் (d₂)' }, unit: 'm', defaultValue: 0.12, min: 0.02, step: 0.01 },
      { key: 'x', label: { en: 'Mercury Deflection (x)', ta: 'பாதரச வேறுபாடு (x)' }, unit: 'm', defaultValue: 0.18, min: 0.01, step: 0.01 },
      { key: 'cd', label: { en: 'Coeff. of Discharge (Cd)', ta: 'வெளியேற்றக் குணகம் (Cd)' }, unit: '', defaultValue: 0.97, min: 0.5, max: 1.0, step: 0.01 },
    ],
    solve(v) {
      const { d1, d2, x, cd } = v;
      if (!(d1 > d2 && d2 > 0 && x > 0 && cd > 0 && cd <= 1)) {
        return invalidResult(
          'Ensure d₁ > d₂ > 0, x > 0, and 0 < Cd ≤ 1.',
          'd₁ > d₂ > 0, x > 0 மற்றும் 0 < Cd ≤ 1 என்பதை உறுதி செய்க.'
        );
      }
      const A1 = (PI / 4) * d1 * d1;
      const A2 = (PI / 4) * d2 * d2;
      const h = x * (13.6 - 1);
      const Q = (cd * A1 * A2 * Math.sqrt(2 * G * h)) / Math.sqrt(A1 * A1 - A2 * A2);
      const V1 = Q / A1;
      return {
        summaryLabel: { en: 'Actual Discharge (Q)', ta: 'உண்மையான வெளியேற்றம் (Q)' },
        summaryValue: (Q * 1000).toFixed(2),
        summaryUnit: 'L/s',
        syncToParams: { d1: Math.min(0.4, Math.max(0.15, d1)), d2: Math.min(0.2, Math.max(0.06, d2)), velocity: Math.min(4, Math.max(0.5, V1)), cd },
        steps: [
          {
            stepNumber: 1,
            category: 'given',
            title: { en: 'Given Data', ta: 'கொடுக்கப்பட்டவை' },
            description: { en: 'Convert diameters to cross-sectional areas A₁ and A₂.', ta: 'விட்டங்களைப் பரப்பளவாக மாற்றுக.' },
            latex: `A_1 = \\frac{\\pi}{4}(${d1})^2 = ${A1.toFixed(5)}\\ \\text{m}^2,\\quad A_2 = \\frac{\\pi}{4}(${d2})^2 = ${A2.toFixed(5)}\\ \\text{m}^2`,
          },
          {
            stepNumber: 2,
            category: 'formula',
            title: { en: 'Differential Head (h)', ta: 'வேறுபாட்டுத் தலை (h)' },
            description: { en: 'Mercury (Sm = 13.6) in water (Sf = 1.0):', ta: 'நீரில் பாதரசம் (Sm = 13.6):' },
            latex: `h = x\\left(\\frac{S_m}{S_f} - 1\\right) = ${x}(13.6 - 1) = ${h.toFixed(3)}\\ \\text{m}`,
          },
          {
            stepNumber: 3,
            category: 'substitution',
            title: { en: 'Discharge Equation', ta: 'வெளியேற்ற சமன்பாடு' },
            description: { en: 'Substitute A₁, A₂, h, and Cd into the Venturi/Orifice formula.', ta: 'மதிப்புகளை சூத்திரத்தில் பிரதியிடுக.' },
            latex: `Q = ${cd} \\times \\frac{(${A1.toFixed(4)})(${A2.toFixed(4)})\\sqrt{2(9.81)(${h.toFixed(3)})}}{\\sqrt{(${A1.toFixed(4)})^2 - (${A2.toFixed(4)})^2}}`,
          },
          {
            stepNumber: 4,
            category: 'answer',
            title: { en: 'Final Answer', ta: 'இறுதி விடை' },
            description: { en: `Corresponding inlet velocity V₁ = ${V1.toFixed(2)} m/s.`, ta: `உள்நுழைவு வேகம் V₁ = ${V1.toFixed(2)} m/s.` },
            latex: `Q_{act} = ${Q.toFixed(4)}\\ \\text{m}^3/\\text{s} = ${(Q * 1000).toFixed(2)}\\ \\text{L/s}`,
          },
        ],
      };
    },
  },
  {
    id: 'capillarity',
    chapterId: 'ch1',
    title: { en: 'Capillarity & Droplet Pressure', ta: 'நுண்புழை & துளி அழுத்தம்' },
    subtitle: { en: 'Compute capillary rise/fall height and excess droplet pressure.', ta: 'நுண்புழை உயரம் மற்றும் துளி உள் அழுத்தம் காண்க.' },
    formulaPreview: 'h = \\frac{4\\sigma\\cos\\theta}{\\rho g d},\\quad p = \\frac{4\\sigma}{d}',
    inputs: [
      { key: 'dmm', label: { en: 'Tube / Droplet Dia (d)', ta: 'குழாய் / துளி விட்டம் (d)' }, unit: 'mm', defaultValue: 3.0, min: 0.2, step: 0.2 },
      { key: 'sigma', label: { en: 'Surface Tension (σ)', ta: 'பரப்பு இழுவிசை (σ)' }, unit: 'N/m', defaultValue: 0.073, min: 0.01, step: 0.005 },
      { key: 'rho', label: { en: 'Fluid Density (ρ)', ta: 'அடர்த்தி (ρ)' }, unit: 'kg/m³', defaultValue: 1000, min: 500, step: 50 },
      { key: 'theta', label: { en: 'Contact Angle (θ)', ta: 'தொடர்பு கோணம் (θ)' }, unit: '°', defaultValue: 0, min: 0, max: 180, step: 1 },
    ],
    solve(v) {
      const { dmm, sigma, rho, theta } = v;
      if (!(dmm > 0 && sigma > 0 && rho > 0)) {
        return invalidResult('Tube diameter, surface tension, and density must be positive.', 'அனைத்து மதிப்புகளும் நேர்மறையாக இருக்க வேண்டும்.');
      }
      const d = dmm / 1000;
      const rad = (theta * PI) / 180;
      const h = (4 * sigma * Math.cos(rad)) / (rho * G * d);
      const pDrop = (4 * sigma) / d;
      return {
        summaryLabel: { en: h >= 0 ? 'Capillary Rise (h)' : 'Capillary Fall (h)', ta: h >= 0 ? 'நுண்புழை ஏற்றம் (h)' : 'நுண்புழை இறக்கம் (h)' },
        summaryValue: (h * 1000).toFixed(2),
        summaryUnit: 'mm',
        syncToParams: { capDia: Math.min(8, Math.max(1, dmm)), sigma: Math.min(0.12, Math.max(0.02, sigma)) },
        steps: [
          {
            stepNumber: 1,
            category: 'given',
            title: { en: 'Unit Conversion', ta: 'அலகு மாற்றம்' },
            description: { en: 'Convert diameter from millimeters to meters.', ta: 'விட்டத்தை மீட்டராக மாற்றுக.' },
            latex: `d = ${dmm}\\ \\text{mm} = ${d.toFixed(4)}\\ \\text{m},\\quad \\cos(${theta}^\\circ) = ${Math.cos(rad).toFixed(3)}`,
          },
          {
            stepNumber: 2,
            category: 'formula',
            title: { en: 'Formula Used', ta: 'பயன்படுத்திய சூத்திரம்' },
            description: { en: 'Balance vertical surface tension against column weight.', ta: 'பரப்பு இழுவிசையை எடையுடன் சமப்படுத்துக.' },
            latex: 'h = \\frac{4\\sigma\\cos\\theta}{\\rho g d}',
          },
          {
            stepNumber: 3,
            category: 'answer',
            title: { en: 'Final Answer (Capillary & Droplet)', ta: 'இறுதி விடை' },
            description: { en: `Excess pressure inside a droplet of same diameter is ${pDrop.toFixed(1)} Pa.`, ta: `அதே விட்டத் துளியின் கூடுதல் அழுத்தம் ${pDrop.toFixed(1)} Pa.` },
            latex: `h = ${(h * 1000).toFixed(2)}\\ \\text{mm},\\quad p_{\\text{droplet}} = ${pDrop.toFixed(1)}\\ \\text{Pa}`,
          },
        ],
      };
    },
  },

  // CHAPTER 2
  {
    id: 'darcy',
    chapterId: 'ch2',
    title: { en: 'Darcy-Weisbach & Chezy Friction Loss', ta: 'டார்சி-வெயிஸ்பாக் உராய்வு இழப்பு' },
    subtitle: { en: 'Calculate pipe friction head loss (hf) and Reynolds number (Re).', ta: 'உராய்வுத் தலை இழப்பு (hf) மற்றும் ரெனால்ட்ஸ் எண் காண்க.' },
    formulaPreview: 'h_f = \\frac{4fLV^2}{2gD}',
    inputs: [
      { key: 'L', label: { en: 'Pipe Length (L)', ta: 'குழாய் நீளம் (L)' }, unit: 'm', defaultValue: 60, min: 1, step: 5 },
      { key: 'D', label: { en: 'Pipe Diameter (D)', ta: 'குழாய் விட்டம் (D)' }, unit: 'm', defaultValue: 0.24, min: 0.02, step: 0.02 },
      { key: 'V', label: { en: 'Mean Velocity (V)', ta: 'சராசரி வேகம் (V)' }, unit: 'm/s', defaultValue: 2.4, min: 0.1, step: 0.1 },
      { key: 'f', label: { en: 'Friction Coeff. (f)', ta: 'உராய்வுக் குணகம் (f)' }, unit: '', defaultValue: 0.008, min: 0.001, step: 0.001 },
    ],
    solve(v) {
      const { L, D, V, f } = v;
      if (!(L > 0 && D > 0 && V > 0 && f > 0)) {
        return invalidResult('All pipe dimensions and friction values must be positive.', 'அனைத்து மதிப்புகளும் நேர்மறையாக இருக்க வேண்டும்.');
      }
      const hf = (4 * f * L * V * V) / (2 * G * D);
      const chezyC = Math.sqrt((2 * G) / f);
      const re = (1000 * V * D) / 0.001;
      return {
        summaryLabel: { en: 'Friction Head Loss (hf)', ta: 'உராய்வுத் தலை இழப்பு (hf)' },
        summaryValue: hf.toFixed(2),
        summaryUnit: 'm',
        syncToParams: { pipeLen: Math.min(100, Math.max(10, L)), pipeDia: Math.min(0.6, Math.max(0.1, D)), frictionF: Math.min(0.02, Math.max(0.004, f)) },
        steps: [
          {
            stepNumber: 1,
            category: 'formula',
            title: { en: 'Darcy-Weisbach Equation', ta: 'டார்சி-வெயிஸ்பாக் சமன்பாடு' },
            description: { en: 'Where f is the Fanning friction coefficient (Darcy f_D = 4f).', ta: 'இங்கு f என்பது ஃபேனிங் உராய்வுக் குணகம்.' },
            latex: 'h_f = \\frac{4fLV^2}{2gD}',
          },
          {
            stepNumber: 2,
            category: 'substitution',
            title: { en: 'Substitution', ta: 'மதிப்பிடுதல்' },
            description: { en: 'Plug in L, D, V, and f.', ta: 'கொடுக்கப்பட்ட மதிப்புகளைப் பிரதியிடுக.' },
            latex: `h_f = \\frac{4(${f})(${L})(${V}^2)}{2(9.81)(${D})} = \\frac{${(4 * f * L * V * V).toFixed(3)}}{${(2 * G * D).toFixed(3)}}`,
          },
          {
            stepNumber: 3,
            category: 'answer',
            title: { en: 'Final Answer & Chezy Constant', ta: 'இறுதி விடை' },
            description: { en: `Water Re ≈ ${Math.round(re).toLocaleString()} (Turbulent). Equivalent Chezy C = ${chezyC.toFixed(1)}.`, ta: `ரெனால்ட்ஸ் எண் Re ≈ ${Math.round(re).toLocaleString()}.` },
            latex: `h_f = ${hf.toFixed(3)}\\ \\text{m},\\quad C = \\sqrt{\\frac{2g}{f}} = ${chezyC.toFixed(1)}`,
          },
        ],
      };
    },
  },
  {
    id: 'maxPower',
    chapterId: 'ch2',
    title: { en: 'Maximum Power Transmission', ta: 'அதிகபட்ச திறன் கடத்துதல்' },
    subtitle: { en: 'Compute maximum power delivered through a pipeline.', ta: 'குழாய் வழியே கடத்தப்படும் அதிகபட்ச திறனைக் காண்க.' },
    formulaPreview: 'P_{max} = \\rho g Q \\left(\\frac{2}{3}H\\right)',
    inputs: [
      { key: 'H', label: { en: 'Total Head (H)', ta: 'மொத்த தலை (H)' }, unit: 'm', defaultValue: 90, min: 5, step: 5 },
      { key: 'L', label: { en: 'Pipe Length (L)', ta: 'குழாய் நீளம் (L)' }, unit: 'm', defaultValue: 1200, min: 50, step: 50 },
      { key: 'D', label: { en: 'Pipe Diameter (D)', ta: 'குழாய் விட்டம் (D)' }, unit: 'm', defaultValue: 0.3, min: 0.05, step: 0.02 },
      { key: 'f', label: { en: 'Friction Coeff. (f)', ta: 'உராய்வுக் குணகம் (f)' }, unit: '', defaultValue: 0.008, min: 0.002, step: 0.001 },
    ],
    solve(v) {
      const { H, L, D, f } = v;
      if (!(H > 0 && L > 0 && D > 0 && f > 0)) {
        return invalidResult('All values must be positive.', 'அனைத்து மதிப்புகளும் நேர்மறையாக இருக்க வேண்டும்.');
      }
      const hf = H / 3;
      const V = Math.sqrt((2 * G * D * hf) / (4 * f * L));
      const Q = (PI / 4) * D * D * V;
      const Pkw = (1000 * G * Q * (H - hf)) / 1000;
      return {
        summaryLabel: { en: 'Max Power Transmitted', ta: 'அதிகபட்ச திறன்' },
        summaryValue: Pkw.toFixed(2),
        summaryUnit: 'kW',
        steps: [
          {
            stepNumber: 1,
            category: 'formula',
            title: { en: 'Condition for Maximum Power', ta: 'அதிகபட்ச திறன் நிபந்தனை' },
            description: { en: 'Friction loss consumes exactly one-third of available head.', ta: 'உராய்வு இழப்பு மொத்த தலையில் 1/3 பங்காக இருக்கும்.' },
            latex: `h_f = \\frac{H}{3} = \\frac{${H}}{3} = ${hf.toFixed(2)}\\ \\text{m}`,
          },
          {
            stepNumber: 2,
            category: 'calculation',
            title: { en: 'Velocity & Discharge', ta: 'வேகம் & வெளியேற்றம்' },
            description: { en: 'Solve Darcy-Weisbach for V and multiply by cross-section area.', ta: 'டார்சி சமன்பாட்டில் இருந்து V மற்றும் Q காண்க.' },
            latex: `V = ${V.toFixed(2)}\\ \\text{m/s},\\quad Q = A V = ${Q.toFixed(4)}\\ \\text{m}^3/\\text{s}`,
          },
          {
            stepNumber: 3,
            category: 'answer',
            title: { en: 'Final Answer (η = 66.67%)', ta: 'இறுதி விடை (η = 66.67%)' },
            description: { en: 'Net power delivered at pipeline outlet:', ta: 'வெளியேற்ற முனையில் கிடைக்கும் நிகர திறன்:' },
            latex: `P_{max} = \\rho g Q (H - h_f) = ${Pkw.toFixed(2)}\\ \\text{kW}`,
          },
        ],
      };
    },
  },

  // CHAPTER 3
  {
    id: 'modelLaws',
    chapterId: 'ch3',
    title: { en: 'Froude / Reynolds Model Laws', ta: 'ஃப்ரூட் / ரெனால்ட்ஸ் மாதிரி விதிகள்' },
    subtitle: { en: 'Scale velocity, time, force, and discharge between prototype and model.', ta: 'மூலமாதிரி மற்றும் மாதிரி இடையே விகிதங்களைக் கணக்கிடுக.' },
    formulaPreview: 'V_r = \\sqrt{L_r},\\quad Q_r = L_r^{5/2}',
    inputs: [
      { key: 'Lr', label: { en: 'Scale Ratio (Lr = Lp/Lm)', ta: 'அளவு விகிதம் (Lr)' }, unit: ':1', defaultValue: 16, min: 2, step: 1 },
      { key: 'Qp', label: { en: 'Prototype Discharge (Qp)', ta: 'மூலமாதிரி வெளியேற்றம் (Qp)' }, unit: 'm³/s', defaultValue: 120, min: 1, step: 5 },
      { key: 'Vp', label: { en: 'Prototype Velocity (Vp)', ta: 'மூலமாதிரி வேகம் (Vp)' }, unit: 'm/s', defaultValue: 8, min: 0.5, step: 0.5 },
    ],
    solve(v) {
      const { Lr, Qp, Vp } = v;
      if (!(Lr > 0 && Qp > 0 && Vp > 0)) {
        return invalidResult('Scale ratio, discharge, and velocity must be positive.', 'நேர்மறை மதிப்புகளை உள்ளிடவும்.');
      }
      const VrFr = Math.sqrt(Lr);
      const QrFr = Math.pow(Lr, 2.5);
      const VmFr = Vp / VrFr;
      const QmFr = Qp / QrFr;
      const FrRatio = Math.pow(Lr, 3);
      return {
        summaryLabel: { en: 'Froude Model Discharge (Qm)', ta: 'மாதிரி வெளியேற்றம் (Qm)' },
        summaryValue: QmFr.toFixed(4),
        summaryUnit: 'm³/s',
        syncToParams: { scaleRatio: Math.min(10, Math.max(2, Lr / 2)), protoVel: Math.min(12, Math.max(1, Vp)), lawIndex: 0 },
        steps: [
          {
            stepNumber: 1,
            category: 'formula',
            title: { en: 'Froude Model Scale Ratios', ta: 'ஃப்ரூட் மாதிரி விகிதங்கள்' },
            description: { en: 'For open channels, dams, and spillways (gravity dominant):', ta: 'திறந்த கால்வாய்கள் மற்றும் அணைக்கட்டுகளுக்கு:' },
            latex: `V_r = \\sqrt{L_r} = ${VrFr.toFixed(2)},\\quad Q_r = L_r^{5/2} = ${QrFr.toFixed(1)},\\quad F_r = L_r^3 = ${FrRatio.toLocaleString()}`,
          },
          {
            stepNumber: 2,
            category: 'calculation',
            title: { en: 'Model Velocity (Vm)', ta: 'மாதிரி வேகம் (Vm)' },
            description: { en: 'Divide prototype velocity by Vr:', ta: 'மூலமாதிரி வேகத்தை Vr ஆல் வகுக்கவும்:' },
            latex: `V_m = \\frac{V_p}{V_r} = \\frac{${Vp}}{${VrFr.toFixed(2)}} = ${VmFr.toFixed(3)}\\ \\text{m/s}`,
          },
          {
            stepNumber: 3,
            category: 'answer',
            title: { en: 'Final Answer (Model Discharge)', ta: 'இறுதி விடை' },
            description: { en: `Reynolds law equivalent model velocity (same fluid) would be Vm = ${(Vp * Lr).toFixed(1)} m/s.`, ta: `அதே பாய்மத்திற்கு ரெனால்ட்ஸ் வேகம் Vm = ${(Vp * Lr).toFixed(1)} m/s.` },
            latex: `Q_m = \\frac{Q_p}{L_r^{5/2}} = \\frac{${Qp}}{${QrFr.toFixed(1)}} = ${QmFr.toFixed(4)}\\ \\text{m}^3/\\text{s}`,
          },
        ],
      };
    },
  },

  // CHAPTER 4
  {
    id: 'peltonSolver',
    chapterId: 'ch4',
    title: { en: 'Pelton Wheel Power & Specific Speed', ta: 'பெல்டன் சக்கர திறன் & தனி வேகம்' },
    subtitle: { en: 'Calculate jet velocity, shaft power, and specific speed (Ns).', ta: 'தாரை வேகம், தண்டுத் திறன் மற்றும் தனி வேகம் காண்க.' },
    formulaPreview: 'P = \\eta_o \\rho g Q H,\\quad N_s = \\frac{N\\sqrt{P}}{H^{5/4}}',
    inputs: [
      { key: 'H', label: { en: 'Net Head (H)', ta: 'நிகர தலை (H)' }, unit: 'm', defaultValue: 220, min: 10, step: 10 },
      { key: 'Q', label: { en: 'Discharge (Q)', ta: 'வெளியேற்றம் (Q)' }, unit: 'm³/s', defaultValue: 0.45, min: 0.05, step: 0.05 },
      { key: 'N', label: { en: 'Runner Speed (N)', ta: 'சுழற்சி வேகம் (N)' }, unit: 'rpm', defaultValue: 450, min: 100, step: 10 },
      { key: 'etaO', label: { en: 'Overall Efficiency (η₀)', ta: 'ஒட்டுமொத்த திறன் (η₀)' }, unit: '', defaultValue: 0.85, min: 0.5, max: 0.96, step: 0.01 },
    ],
    solve(v) {
      const { H, Q, N, etaO } = v;
      if (!(H > 0 && Q > 0 && N > 0 && etaO > 0 && etaO <= 1)) {
        return invalidResult('Enter positive values with 0 < η₀ ≤ 1.', 'சரியான நேர்மறை மதிப்புகளை உள்ளிடவும்.');
      }
      const V1 = 0.98 * Math.sqrt(2 * G * H);
      const u = 0.46 * V1;
      const Pkw = (etaO * 1000 * G * Q * H) / 1000;
      const Ns = (N * Math.sqrt(Pkw)) / Math.pow(H, 1.25);
      return {
        summaryLabel: { en: 'Shaft Power (P)', ta: 'தண்டுத் திறன் (P)' },
        summaryValue: Pkw.toFixed(1),
        summaryUnit: 'kW',
        syncToParams: { netHead: Math.min(250, Math.max(10, H)), turbineRpm: Math.min(600, Math.max(120, N)) },
        steps: [
          {
            stepNumber: 1,
            category: 'formula',
            title: { en: 'Jet & Bucket Speed', ta: 'தாரை & வாளி வேகம்' },
            description: { en: 'Assuming Cv = 0.98 and speed ratio Ku = 0.46.', ta: 'Cv = 0.98 மற்றும் Ku = 0.46 எனக் கொள்க.' },
            latex: `V_1 = 0.98\\sqrt{2(9.81)(${H})} = ${V1.toFixed(2)}\\ \\text{m/s},\\quad u = ${u.toFixed(2)}\\ \\text{m/s}`,
          },
          {
            stepNumber: 2,
            category: 'calculation',
            title: { en: 'Shaft Power (kW)', ta: 'தண்டுத் திறன் (kW)' },
            description: { en: 'Multiply water power by overall efficiency η₀.', ta: 'நீர் திறனை ஒட்டுமொத்த திறனால் பெருக்குக.' },
            latex: `P = ${etaO} \\times 9.81 \\times ${Q} \\times ${H} = ${Pkw.toFixed(2)}\\ \\text{kW}`,
          },
          {
            stepNumber: 3,
            category: 'answer',
            title: { en: 'Specific Speed (Ns)', ta: 'தனி வேகம் (Ns)' },
            description: { en: 'Low specific speed (10–35) confirms single-jet Pelton wheel suitability.', ta: 'குறைந்த தனி வேகம் பெல்டன் சக்கரத்திற்குப் பொருத்தமானது.' },
            latex: `N_s = \\frac{${N}\\sqrt{${Pkw.toFixed(1)}}}{${H}^{5/4}} = ${Ns.toFixed(2)}`,
          },
        ],
      };
    },
  },

  // CHAPTER 5
  {
    id: 'reciprocatingSolver',
    chapterId: 'ch5',
    title: { en: 'Reciprocating Pump Discharge & Slip', ta: 'ஊசலாடும் எக்கி வெளியேற்றம் & வழுக்கல்' },
    subtitle: { en: 'Find theoretical discharge, percentage slip, and power required.', ta: 'கோட்பாட்டு வெளியேற்றம், வழுக்கல் சதவீதம் மற்றும் திறன் காண்க.' },
    formulaPreview: 'Q_{th} = \\frac{kALN}{60},\\quad \\%\\text{Slip} = \\frac{Q_{th}-Q_{act}}{Q_{th}}\\times 100',
    inputs: [
      { key: 'D', label: { en: 'Piston Diameter (D)', ta: 'பிஸ்டன் விட்டம் (D)' }, unit: 'm', defaultValue: 0.2, min: 0.05, step: 0.01 },
      { key: 'L', label: { en: 'Stroke Length (L)', ta: 'ஸ்ட்ரோக் நீளம் (L)' }, unit: 'm', defaultValue: 0.35, min: 0.05, step: 0.05 },
      { key: 'N', label: { en: 'Crank Speed (N)', ta: 'கிராங்க் வேகம் (N)' }, unit: 'rpm', defaultValue: 60, min: 10, step: 5 },
      { key: 'Cd', label: { en: 'Volumetric Ratio (Qact/Qth)', ta: 'கன அளவு திறன்' }, unit: '', defaultValue: 0.94, min: 0.6, max: 1.05, step: 0.01 },
      { key: 'Htotal', label: { en: 'Total Head (hs + hd)', ta: 'மொத்த தலை (hs + hd)' }, unit: 'm', defaultValue: 26, min: 4, step: 1 },
    ],
    solve(v) {
      const { D, L, N, Cd, Htotal } = v;
      if (!(D > 0 && L > 0 && N > 0 && Htotal > 0)) {
        return invalidResult('Dimensions, speed, and head must be positive.', 'நேர்மறை மதிப்புகளை உள்ளிடவும்.');
      }
      const A = (PI / 4) * D * D;
      const Qth = (A * L * N) / 60;
      const Qact = Qth * Cd;
      const slipPct = ((Qth - Qact) / Qth) * 100;
      const Pkw = (1000 * G * Qth * Htotal) / 1000;
      return {
        summaryLabel: { en: 'Theoretical Discharge (Single)', ta: 'வெளியேற்றம் (ஒற்றை)' },
        summaryValue: (Qth * 1000).toFixed(2),
        summaryUnit: 'L/s',
        syncToParams: { deliveryHead: Math.min(45, Math.max(5, Htotal - 4)) },
        steps: [
          {
            stepNumber: 1,
            category: 'given',
            title: { en: 'Piston Area', ta: 'பிஸ்டன் பரப்பளவு' },
            description: { en: 'Cross-section of circular cylinder.', ta: 'உருளை குறுக்குவெட்டுப் பரப்பு.' },
            latex: `A = \\frac{\\pi}{4}(${D})^2 = ${A.toFixed(5)}\\ \\text{m}^2`,
          },
          {
            stepNumber: 2,
            category: 'formula',
            title: { en: 'Theoretical Discharge (Single-Acting)', ta: 'கோட்பாட்டு வெளியேற்றம்' },
            description: { en: 'For double-acting, multiply by 2 (ignoring piston rod area).', ta: 'இரட்டை செயல்பாட்டிற்கு 2 ஆல் பெருக்குக.' },
            latex: `Q_{th} = \\frac{ALN}{60} = \\frac{(${A.toFixed(4)})(${L})(${N})}{60} = ${Qth.toFixed(5)}\\ \\text{m}^3/\\text{s}`,
          },
          {
            stepNumber: 3,
            category: 'answer',
            title: { en: 'Final Answer (Slip & Power)', ta: 'இறுதி விடை' },
            description: { en: `Actual discharge = ${(Qact * 1000).toFixed(2)} L/s. Power required = ${Pkw.toFixed(2)} kW.`, ta: `உண்மையான வெளியேற்றம் = ${(Qact * 1000).toFixed(2)} L/s.` },
            latex: `\\%\\text{Slip} = ${slipPct.toFixed(2)}\\%,\\quad P = ${Pkw.toFixed(2)}\\ \\text{kW}`,
          },
        ],
      };
    },
  },
  {
    id: 'centrifugalNpsh',
    chapterId: 'ch5',
    title: { en: 'Centrifugal Pump NPSH & Min Speed', ta: 'மையவிலக்கு எக்கி NPSH & Nmin' },
    subtitle: { en: 'Check cavitation margin (NPSH) and minimum starting speed.', ta: 'குழிவு பாதுகாப்பு (NPSH) மற்றும் குறைந்தபட்ச வேகம் காண்க.' },
    formulaPreview: 'NPSH = H_{atm} - h_s - h_{fs} - H_v',
    inputs: [
      { key: 'hs', label: { en: 'Suction Lift (hs)', ta: 'உறிஞ்சு உயரம் (hs)' }, unit: 'm', defaultValue: 4.0, min: 0.5, step: 0.5 },
      { key: 'hfs', label: { en: 'Suction Friction Loss (hfs)', ta: 'உறிஞ்சு உராய்வு (hfs)' }, unit: 'm', defaultValue: 1.2, min: 0.1, step: 0.1 },
      { key: 'hv', label: { en: 'Vapor Pressure Head (Hv)', ta: 'ஆவி அழுத்தத் தலை (Hv)' }, unit: 'm', defaultValue: 0.35, min: 0.1, step: 0.05 },
      { key: 'd1', label: { en: 'Impeller Inlet Dia (D₁)', ta: 'உள்நுழைவு விட்டம் (D₁)' }, unit: 'm', defaultValue: 0.2, min: 0.05, step: 0.02 },
      { key: 'd2', label: { en: 'Impeller Outlet Dia (D₂)', ta: 'வெளியேற்று விட்டம் (D₂)' }, unit: 'm', defaultValue: 0.4, min: 0.1, step: 0.02 },
    ],
    solve(v) {
      const { hs, hfs, hv, d1, d2 } = v;
      if (!(d2 > d1 && d1 > 0)) {
        return invalidResult('Impeller outlet diameter D₂ must exceed inlet diameter D₁.', 'வெளியேற்று விட்டம் D₂ > D₁ ஆக இருக்க வேண்டும்.');
      }
      const Hatm = 10.3; // standard atmospheric head (m of water)
      const npsh = Hatm - hs - hfs - hv;
      const vw2 = 12;
      const etaMano = 0.8;
      const Nmin = (120 * etaMano * vw2 * d2) / (PI * (d2 * d2 - d1 * d1));
      return {
        summaryLabel: { en: 'Available NPSH', ta: 'கிடைக்கும் NPSH' },
        summaryValue: npsh.toFixed(2),
        summaryUnit: 'm',
        syncToParams: { suctionHead: Math.min(7, Math.max(1, hs)) },
        warning:
          npsh < 2.5
            ? {
                en: 'Warning: Low NPSH (< 2.5 m) — high risk of cavitation!',
                ta: 'எச்சரிக்கை: குறைந்த NPSH — குழிவு உருவாக்க அபாயம் அதிகம்!',
              }
            : undefined,
        steps: [
          {
            stepNumber: 1,
            category: 'formula',
            title: { en: 'NPSH Equation (Hatm = 10.3 m)', ta: 'NPSH சமன்பாடு' },
            description: { en: 'Subtract suction lift, friction, and vapor pressure head from atmospheric head.', ta: 'வளிமண்டல தலையிலிருந்து உறிஞ்சு, உராய்வு மற்றும் ஆவி தலையைக் கழிக்கவும்.' },
            latex: `NPSH = ${Hatm} - ${hs} - ${hfs} - ${hv} = ${npsh.toFixed(2)}\\ \\text{m}`,
          },
          {
            stepNumber: 2,
            category: 'calculation',
            title: { en: 'Minimum Starting Speed (Vw₂ = 12 m/s, η = 0.8)', ta: 'குறைந்தபட்ச தொடக்க வேகம்' },
            description: { en: 'Required rpm before centrifugal pump starts delivering water:', ta: 'நீர் வெளியேறத் தேவையான குறைந்தபட்ச வேகம்:' },
            latex: `N_{min} = \\frac{120(0.8)(12)(${d2})}{\\pi(${d2}^2 - ${d1}^2)} = ${Math.round(Nmin)}\\ \\text{rpm}`,
          },
          {
            stepNumber: 3,
            category: 'answer',
            title: { en: 'Cavitation Status', ta: 'குழிவு நிலை' },
            description: {
              en: npsh >= 2.5 ? 'Safe margin against cavitation.' : 'Lower suction lift hs to prevent cavitation.',
              ta: npsh >= 2.5 ? 'பாதுகாப்பான அளவு.' : 'குழிவைத் தவிர்க்க hs ஐக் குறைக்கவும்.',
            },
            latex: `NPSH_{avail} = ${npsh.toFixed(2)}\\ \\text{m},\\quad N_{min} \\approx ${Math.round(Nmin)}\\ \\text{rpm}`,
          },
        ],
      };
    },
  },
];
