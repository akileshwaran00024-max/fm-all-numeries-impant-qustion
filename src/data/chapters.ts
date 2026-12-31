import type { ChapterConfig } from '../types';

export const CHAPTERS: ChapterConfig[] = [
  {
    id: 'ch1',
    number: 1,
    shortTitle: {
      en: 'Fluid Properties',
      ta: 'பாய்ம பண்புகள்',
    },
    title: {
      en: 'Chapter 1: Fluid Properties & Flow Characteristics',
      ta: 'அத்தியாயம் 1: பாய்ம பண்புகள் மற்றும் ஓட்டப் பண்புகள்',
    },
    subtitle: {
      en: 'Viscosity, surface tension, capillarity, Bernoulli energy, and flow meters',
      ta: 'பாகுத்தன்மை, பரப்பு இழுவிசை, நுண்புழை ஏற்றம், பெர்னௌலி ஆற்றல் மற்றும் ஓட்டமானிகள்',
    },
    modes3D: [
      {
        id: 'venturimeter',
        label: { en: 'Venturimeter', ta: 'வென்சுரிமானி' },
        walkthrough: [
          {
            id: 'v-inlet',
            title: { en: '1. Converging Inlet Cone', ta: '1. குவியும் உள்நுழைவு கூம்பு' },
            description: {
              en: 'Fluid enters at larger diameter d₁ with lower velocity V₁ and higher static pressure P₁ (blue streamlines).',
              ta: 'பாய்மம் பெரிய விட்டம் d₁ வழியே குறைந்த வேகம் V₁ மற்றும் அதிக அழுத்தம் P₁ உடன் நுழைகிறது (நீல ஓட்டக்கோடுகள்).',
            },
            focusPart: 'inlet',
            formula: 'Q = A_1 V_1 = A_2 V_2',
          },
          {
            id: 'v-throat',
            title: { en: '2. High-Velocity Throat', ta: '2. அதிக வேக தொண்டைப் பகுதி' },
            description: {
              en: 'As cross-sectional area shrinks to d₂, velocity rises sharply and static pressure drops (orange/red streamlines).',
              ta: 'குறுக்குவெட்டுப் பரப்பு d₂ ஆகக் குறையும்போது வேகம் வேகமாக உயர்ந்து அழுத்தம் குறைகிறது (ஆரஞ்சு ஓட்டக்கோடுகள்).',
            },
            focusPart: 'throat',
            formula: '\\frac{P_1}{\\rho g} + \\frac{V_1^2}{2g} = \\frac{P_2}{\\rho g} + \\frac{V_2^2}{2g}',
          },
          {
            id: 'v-manometer',
            title: { en: '3. U-Tube Mercury Manometer', ta: '3. U-குழாய் பாதரச அழுத்தமானி' },
            description: {
              en: 'The pressure drop (P₁ − P₂) pushes mercury up on the throat limb by deflection x, giving differential head h.',
              ta: 'அழுத்த வேறுபாடு (P₁ − P₂) பாதரசத்தை தொண்டைப் பக்கத்தில் x அளவுக்கு உயர்த்தி வேறுபாட்டுத் தலை h ஐக் காட்டுகிறது.',
            },
            focusPart: 'manometer',
            formula: 'h = x \\left(\\frac{S_m}{S_f} - 1\\right)',
          },
          {
            id: 'v-diverging',
            title: { en: '4. Gradual Diverging Cone', ta: '4. படிப்படியாக விரியும் கூம்பு' },
            description: {
              en: 'A gentle 5°–7° diverging angle smoothly recovers pressure energy while avoiding boundary layer separation.',
              ta: 'மென்மையான 5°–7° விரியும் கோணம் ஓட்டப் பிரிவைத் தவிர்த்து அழுத்த ஆற்றலை மீண்டும் மீட்டெடுக்கிறது.',
            },
            focusPart: 'outlet',
            formula: 'Q_{act} = C_d \\frac{A_1 A_2 \\sqrt{2gh}}{\\sqrt{A_1^2 - A_2^2}}',
          },
        ],
      },
      {
        id: 'orifice',
        label: { en: 'Orifice Meter', ta: 'துளைமானி' },
        walkthrough: [
          {
            id: 'o-plate',
            title: { en: '1. Sharp-Edged Orifice Plate', ta: '1. கூர்மையான துளைத் தகடு' },
            description: {
              en: 'A thin concentric plate suddenly contracts the flow passage, causing higher head loss than a Venturimeter.',
              ta: 'மெல்லிய துளைத் தகடு பாய்மப் பாதையைத் திடீரென சுருக்குவதால் வென்சுரிமானியை விட அதிக தலை இழப்பு ஏற்படுகிறது.',
            },
            focusPart: 'plate',
            formula: 'C_d \\approx 0.60 - 0.65',
          },
          {
            id: 'o-vena',
            title: { en: '2. Vena Contracta', ta: '2. வீனா கான்ட்ராக்டா' },
            description: {
              en: 'Just downstream of the plate, the fluid jet narrows to its minimum area and reaches peak velocity (red zone).',
              ta: 'தகட்டிற்கு சற்றுப் பின்னால் பாய்மத் தாரை குறைந்தபட்சப் பரப்பையும் உச்ச வேகத்தையும் அடைகிறது.',
            },
            focusPart: 'throat',
            formula: 'C_c = \\frac{A_c}{A_o}',
          },
          {
            id: 'o-mano',
            title: { en: '3. Differential Pressure Tap', ta: '3. அழுத்த வேறுபாட்டுக் குழாய்' },
            description: {
              en: 'Tappings before the plate and at vena contracta connect to the U-tube manometer to measure discharge.',
              ta: 'தகட்டிற்கு முன்பும் வீனா கான்ட்ராக்டாவிலும் உள்ள இணைப்புகள் பாதரச மட்ட வேறுபாட்டை அளக்கின்றன.',
            },
            focusPart: 'manometer',
            formula: 'Q_{act} = C_d \\frac{A_1 A_0 \\sqrt{2gh}}{\\sqrt{A_1^2 - A_0^2}}',
          },
        ],
      },
      {
        id: 'pitot',
        label: { en: 'Pitot-Static Tube', ta: 'பிட்டாட்-நிலை குழாய்' },
        walkthrough: [
          {
            id: 'p-stag',
            title: { en: '1. Stagnation Nose', ta: '1. நிலைப்பு முனை' },
            description: {
              en: 'Fluid hits the nose facing upstream and stops completely (V = 0), converting all kinetic energy to stagnation pressure.',
              ta: 'ஓடும் பாய்மம் முனையில் மோதி நிற்கும்போது (V = 0), இயக்க ஆற்றல் முழுவதும் நிலைப்பு அழுத்தமாக மாறுகிறது.',
            },
            focusPart: 'nose',
            formula: 'P_0 = P_s + \\frac{1}{2}\\rho V^2',
          },
          {
            id: 'p-static',
            title: { en: '2. Static Pressure Ports', ta: '2. நிலை அழுத்தத் துளைகள்' },
            description: {
              en: 'Side holes parallel to the flow sense only the undisturbed static pressure P_s.',
              ta: 'ஓட்டத்திற்கு இணையாக உள்ள பக்கவாட்டுத் துளைகள் சாதாரண நிலை அழுத்தத்தை (P_s) மட்டும் அளக்கின்றன.',
            },
            focusPart: 'static',
            formula: 'h = \\frac{P_0 - P_s}{\\rho g}',
          },
          {
            id: 'p-vel',
            title: { en: '3. Velocity Calculation', ta: '3. வேகக் கணக்கீடு' },
            description: {
              en: 'The dynamic head rise h directly gives local velocity via the coefficient C_v.',
              ta: 'உயரும் தலை h மூலம் குழாயில் உள்ள உள்ளூர் வேகம் கணக்கிடப்படுகிறது.',
            },
            focusPart: 'manometer',
            formula: 'V = C_v \\sqrt{2gh}',
          },
        ],
      },
      {
        id: 'capillary',
        label: { en: 'Droplet & Capillarity', ta: 'துளி & நுண்புழை' },
        walkthrough: [
          {
            id: 'c-drop',
            title: { en: '1. Spherical Liquid Droplet', ta: '1. கோள வடிவ திரவத் துளி' },
            description: {
              en: 'Surface tension σ pulls the droplet surface inward, creating excess internal pressure p = 4σ/d.',
              ta: 'பரப்பு இழுவிசை σ துளியின் மேற்பரப்பை உள்நோக்கி இழுத்து p = 4σ/d என்ற கூடுதல் உள் அழுத்தத்தை உருவாக்குகிறது.',
            },
            focusPart: 'droplet',
            formula: 'p = \\frac{4\\sigma}{d}',
          },
          {
            id: 'c-water',
            title: { en: '2. Water (Wetting, Rise)', ta: '2. நீர் (நனைக்கும், ஏற்றம்)' },
            description: {
              en: 'Adhesion exceeds cohesion (θ ≈ 0°), forming a concave meniscus that lifts water upward in the narrow tube.',
              ta: 'ஒட்டுவிசை கூட்டுவிசையை விட அதிகம் என்பதால் குழிவுப் பிறைவடிவம் உருவாகி நீர் மேலே ஏறுகிறது.',
            },
            focusPart: 'water',
            formula: 'h = \\frac{4\\sigma \\cos\\theta}{\\rho g d}',
          },
          {
            id: 'c-hg',
            title: { en: '3. Mercury (Non-Wetting, Fall)', ta: '3. பாதரசம் (நனைக்கா, இறக்கம்)' },
            description: {
              en: 'Cohesion exceeds adhesion (θ ≈ 128°–140°), forming a convex meniscus and depressing mercury below tank level.',
              ta: 'கூட்டுவிசை அதிகம் என்பதால் குவிவுப் பிறைவடிவம் உருவாகி பாதரசம் கீழே இறங்குகிறது.',
            },
            focusPart: 'mercury',
            formula: '\\cos(128^\\circ) < 0 \\Rightarrow h < 0',
          },
        ],
      },
    ],
    modes2D: [
      { id: 'viscosity', label: { en: 'Viscosity & Rheology', ta: 'பாகுத்தன்மை & வகைகள்' } },
      { id: 'bernoulli', label: { en: 'Bernoulli Head Chart', ta: 'பெர்னௌலி ஆற்றல் வரைபடம்' } },
    ],
    params: [
      {
        key: 'd1',
        label: { en: 'Inlet Diameter (d₁)', ta: 'உள்நுழைவு விட்டம் (d₁)' },
        unit: 'm',
        min: 0.15,
        max: 0.4,
        step: 0.01,
        defaultValue: 0.25,
      },
      {
        key: 'd2',
        label: { en: 'Throat Diameter (d₂)', ta: 'தொண்டை விட்டம் (d₂)' },
        unit: 'm',
        min: 0.06,
        max: 0.2,
        step: 0.01,
        defaultValue: 0.12,
      },
      {
        key: 'velocity',
        label: { en: 'Inlet Velocity (V₁)', ta: 'உள்நுழைவு வேகம் (V₁)' },
        unit: 'm/s',
        min: 0.5,
        max: 4.0,
        step: 0.1,
        defaultValue: 1.6,
      },
      {
        key: 'cd',
        label: { en: 'Coeff. of Discharge (Cd)', ta: 'வெளியேற்றக் குணகம் (Cd)' },
        unit: '',
        min: 0.58,
        max: 0.99,
        step: 0.01,
        defaultValue: 0.97,
      },
      {
        key: 'viscosity',
        label: { en: 'Dynamic Viscosity (μ)', ta: 'இயங்கு பாகுத்தன்மை (μ)' },
        unit: 'Pa·s',
        min: 0.05,
        max: 1.2,
        step: 0.05,
        defaultValue: 0.35,
      },
      {
        key: 'capDia',
        label: { en: 'Capillary Diameter (d)', ta: 'நுண்புழை விட்டம் (d)' },
        unit: 'mm',
        min: 1.0,
        max: 8.0,
        step: 0.2,
        defaultValue: 3.0,
      },
      {
        key: 'sigma',
        label: { en: 'Surface Tension (σ)', ta: 'பரப்பு இழுவிசை (σ)' },
        unit: 'N/m',
        min: 0.02,
        max: 0.12,
        step: 0.005,
        defaultValue: 0.073,
      },
    ],
  },
  {
    id: 'ch2',
    number: 2,
    shortTitle: {
      en: 'Pipes & Boundary Layer',
      ta: 'குழாய்கள் & எல்லை அடுக்கு',
    },
    title: {
      en: 'Chapter 2: Flow through Pipes & Boundary Layer',
      ta: 'அத்தியாயம் 2: குழாய் வழியே ஓட்டம் மற்றும் எல்லை அடுக்கு',
    },
    subtitle: {
      en: 'Laminar vs turbulent transition, HGL/TEL lines, pipe networks, and boundary layer growth',
      ta: 'சீரான vs கொந்தளிப்பான ஓட்டம், HGL/TEL கோடுகள், குழாய் இணைப்புகள் மற்றும் எல்லை அடுக்கு',
    },
    modes3D: [
      {
        id: 'pipeFlow',
        label: { en: 'Laminar vs Turbulent', ta: 'சீரான vs கொந்தளிப்பு' },
        walkthrough: [
          {
            id: 'pf-lam',
            title: { en: '1. Laminar Regime (Re < 2000)', ta: '1. சீரான ஓட்டம் (Re < 2000)' },
            description: {
              en: 'Layers glide smoothly in parallel with a sharp parabolic velocity profile (Vmax = 2 Vavg at centerline).',
              ta: 'பாய்ம அடுக்குகள் இணையாக வழுக்காமல் செல்கின்றன. மைய வேகம் சராசரி வேகத்தை விட இரு மடங்கு (Vmax = 2 Vavg).',
            },
            focusPart: 'profile',
            formula: 'u(r) = u_{max}\\left(1 - \\frac{r^2}{R^2}\\right)',
          },
          {
            id: 'pf-trans',
            title: { en: '2. Transition Zone (2000–4000)', ta: '2. மாறுநிலை மண்டலம் (2000–4000)' },
            description: {
              en: 'Intermittent eddies begin to disturb the smooth streamlines as inertial forces overcome viscous damping.',
              ta: 'நிலைம விசைகள் பாகுத்தன்மை தடுப்பை மீறும்போது சிறிய சுழல்கள் தோன்ற ஆரம்பிக்கின்றன.',
            },
            focusPart: 'pipe',
            formula: 'Re = \\frac{\\rho V D}{\\mu}',
          },
          {
            id: 'pf-turb',
            title: { en: '3. Turbulent Regime (Re > 4000)', ta: '3. கொந்தளிப்பு ஓட்டம் (Re > 4000)' },
            description: {
              en: 'Vigorous radial mixing flattens the velocity profile across the core, leaving a steep shear near the pipe wall.',
              ta: 'கலப்பு இயக்கத்தால் மைய வேகப் பரவல் தட்டையாகி, குழாய்ச் சுவர் அருகே கூர்மையான வேக மாற்றம் ஏற்படுகிறது.',
            },
            focusPart: 'wall',
            formula: 'h_f = \\frac{4fLV^2}{2gD}',
          },
        ],
      },
      {
        id: 'pipeNetwork',
        label: { en: 'Series & Parallel Pipes', ta: 'தொடர் & இணை குழாய்கள்' },
        walkthrough: [
          {
            id: 'pn-series',
            title: { en: '1. Pipes in Series', ta: '1. தொடர் இணைப்புக் குழாய்கள்' },
            description: {
              en: 'Discharge Q stays identical through every pipe segment, while total friction head loss is the sum: hf = hf1 + hf2.',
              ta: 'அனைத்துக் குழாய்களிலும் ஓட்டம் Q சமமாக இருக்கும்; மொத்த உராய்வு இழப்பு கூட்டுத்தொகையாகும்.',
            },
            focusPart: 'series',
            formula: 'Q_1 = Q_2,\\quad h_f = h_{f1} + h_{f2}',
          },
          {
            id: 'pn-parallel',
            title: { en: '2. Pipes in Parallel', ta: '2. இணை குழாய்கள்' },
            description: {
              en: 'Total discharge splits into Q = Q1 + Q2 while the head loss across both branches remains equal (hf1 = hf2).',
              ta: 'மொத்த ஓட்டம் Q = Q1 + Q2 எனப் பிரியும்; இரு கிளைகளிலும் தலை இழப்பு சமமாக இருக்கும்.',
            },
            focusPart: 'parallel',
            formula: 'Q = Q_1 + Q_2,\\quad h_{f1} = h_{f2}',
          },
          {
            id: 'pn-eq',
            title: { en: '3. Dupuit Equivalent Pipe', ta: '3. சமமான குழாய் (Dupuit)' },
            description: {
              en: 'A series system can be replaced by one uniform pipe of length L and diameter d using L/d⁵ summation.',
              ta: 'தொடர் குழாய் அமைப்பை L/d⁵ சூத்திரம் மூலம் ஒரே சீரான குழாயாக மாற்றலாம்.',
            },
            focusPart: 'manifold',
            formula: '\\frac{L}{d^5} = \\frac{L_1}{d_1^5} + \\frac{L_2}{d_2^5}',
          },
        ],
      },
    ],
    modes2D: [
      { id: 'boundaryLayer', label: { en: 'Boundary Layer Plate', ta: 'எல்லை அடுக்கு தகடு' } },
      { id: 'hglTel', label: { en: 'HGL & TEL Plot', ta: 'HGL & TEL வரைபடம்' } },
    ],
    params: [
      {
        key: 'reynolds',
        label: { en: 'Reynolds Number (Re)', ta: 'ரெனால்ட்ஸ் எண் (Re)' },
        unit: '',
        min: 500,
        max: 12000,
        step: 100,
        defaultValue: 1800,
      },
      {
        key: 'pipeLen',
        label: { en: 'Pipe / Plate Length (L)', ta: 'குழாய் / தகடு நீளம் (L)' },
        unit: 'm',
        min: 10,
        max: 100,
        step: 5,
        defaultValue: 40,
      },
      {
        key: 'pipeDia',
        label: { en: 'Pipe Diameter (D)', ta: 'குழாய் விட்டம் (D)' },
        unit: 'm',
        min: 0.1,
        max: 0.6,
        step: 0.02,
        defaultValue: 0.24,
      },
      {
        key: 'frictionF',
        label: { en: 'Friction Coefficient (f)', ta: 'உராய்வுக் குணகம் (f)' },
        unit: '',
        min: 0.004,
        max: 0.02,
        step: 0.001,
        defaultValue: 0.008,
      },
      {
        key: 'freeStreamV',
        label: { en: 'Free-Stream Velocity (U∞)', ta: 'தனி ஓட்ட வேகம் (U∞)' },
        unit: 'm/s',
        min: 1.0,
        max: 10.0,
        step: 0.5,
        defaultValue: 4.0,
      },
    ],
  },
  {
    id: 'ch3',
    number: 3,
    shortTitle: {
      en: 'Dimensional Analysis',
      ta: 'பரிமாணப் பகுப்பாய்வு',
    },
    title: {
      en: 'Chapter 3: Dimensional Analysis & Model Studies',
      ta: 'அத்தியாயம் 3: பரிமாணப் பகுப்பாய்வு மற்றும் மாதிரி ஆய்வுகள்',
    },
    subtitle: {
      en: 'Geometric/kinematic/dynamic similarity, Buckingham Π-Theorem, and model laws',
      ta: 'வடிவியல்/இயக்கவியல் ஒப்புமை, பக்கிங்ஹாம் Π-தேற்றம் மற்றும் மாதிரி விதிகள்',
    },
    modes3D: [
      {
        id: 'scalingStudio',
        label: { en: 'Model vs Prototype', ta: 'மாதிரி vs மூலமாதிரி' },
        walkthrough: [
          {
            id: 'sc-geo',
            title: { en: '1. Geometric Similarity', ta: '1. வடிவியல் ஒப்புமை' },
            description: {
              en: 'All linear dimensions of the prototype and model share the exact scale ratio Lr = Lp / Lm.',
              ta: 'மூலமாதிரி மற்றும் மாதிரியின் அனைத்து நீளங்களும் Lr = Lp / Lm என்ற ஒரே விகிதத்தில் இருக்கும்.',
            },
            focusPart: 'model',
            formula: 'L_r = \\frac{L_p}{L_m},\\quad A_r = L_r^2,\\quad \\forall_r = L_r^3',
          },
          {
            id: 'sc-kin',
            title: { en: '2. Kinematic Similarity', ta: '2. இயக்க ஒப்புமை' },
            description: {
              en: 'Streamline patterns look identical; velocity and acceleration ratios match at corresponding points.',
              ta: 'ஓட்டக் கோடுகள் ஒரே வடிவத்தில் இருக்கும்; ஒத்த புள்ளிகளில் வேக விகிதம் சமமாக இருக்கும்.',
            },
            focusPart: 'flow',
            formula: 'V_r = \\frac{V_p}{V_m} = \\frac{L_r}{T_r}',
          },
          {
            id: 'sc-dyn',
            title: { en: '3. Dynamic Similarity', ta: '3. விசை ஒப்புமை' },
            description: {
              en: 'Match the dominant dimensionless number (Froude for open channels/spillways, Reynolds for enclosed pipes).',
              ta: 'முக்கிய பரிமாணமில்லா எண்ணை சமப்படுத்துங்கள் (திறந்த கால்வாய்க்கு ஃப்ரூட், மூடிய குழாய்க்கு ரெனால்ட்ஸ்).',
            },
            focusPart: 'prototype',
            formula: 'Fr_m = Fr_p \\Rightarrow V_r = \\sqrt{L_r}',
          },
        ],
      },
    ],
    modes2D: [
      { id: 'buckingham', label: { en: 'Buckingham Π Builder', ta: 'பக்கிங்ஹாம் Π உருவாக்கி' } },
    ],
    params: [
      {
        key: 'scaleRatio',
        label: { en: 'Scale Ratio (Lr = Lp / Lm)', ta: 'அளவு விகிதம் (Lr)' },
        unit: ':1',
        min: 2,
        max: 10,
        step: 0.5,
        defaultValue: 3.5,
      },
      {
        key: 'protoVel',
        label: { en: 'Prototype Velocity (Vp)', ta: 'மூலமாதிரி வேகம் (Vp)' },
        unit: 'm/s',
        min: 1.0,
        max: 12.0,
        step: 0.5,
        defaultValue: 5.0,
      },
      {
        key: 'lawIndex',
        label: { en: 'Model Law (0:Fr, 1:Re, 2:Ma)', ta: 'விதி (0:Fr, 1:Re, 2:Ma)' },
        unit: '',
        min: 0,
        max: 2,
        step: 1,
        defaultValue: 0,
      },
    ],
  },
  {
    id: 'ch4',
    number: 4,
    shortTitle: {
      en: 'Hydraulic Turbines',
      ta: 'நீரியல் சுழலிகள்',
    },
    title: {
      en: 'Chapter 4: Hydraulic Turbines',
      ta: 'அத்தியாயம் 4: நீரியல் சுழலிகள் (டர்பைன்கள்)',
    },
    subtitle: {
      en: 'Pelton impulse, Francis inward-flow reaction, Kaplan axial-flow, velocity triangles, and governing',
      ta: 'பெல்டன், பிரான்சிஸ், கப்லான் சுழலிகள், வேக முக்கோணங்கள் மற்றும் கட்டுப்பாட்டு அமைப்பு',
    },
    modes3D: [
      {
        id: 'pelton',
        label: { en: 'Pelton Wheel', ta: 'பெல்டன் சக்கரம்' },
        walkthrough: [
          {
            id: 'pw-nozzle',
            title: { en: '1. Nozzle & Spear Valve', ta: '1. முனைக்குழாய் & ஈட்டி வால்வு' },
            description: {
              en: 'The spear moves axially to regulate jet area and discharge while keeping jet velocity high under constant head.',
              ta: 'ஈட்டி வால்வு முன்னும் பின்னும் நகர்ந்து நீர் தாரையின் பரப்பளவை மாற்றி சுழலியின் வேகத்தை சீராக வைத்திருக்கும்.',
            },
            focusPart: 'spear',
            formula: 'V_1 = C_v \\sqrt{2gH}',
          },
          {
            id: 'pw-jet',
            title: { en: '2. High-Speed Water Jet', ta: '2. அதிவேக நீர் தாரை' },
            description: {
              en: 'Available pressure energy converts entirely into kinetic energy before striking the runner buckets tangentially.',
              ta: 'அழுத்த ஆற்றல் முழுவதும் இயக்க ஆற்றலாக மாறி வாளிகளை தொடுகோட்டுத் திசையில் தாக்குகிறது.',
            },
            focusPart: 'jet',
            formula: 'u = K_u \\sqrt{2gH}',
          },
          {
            id: 'pw-bucket',
            title: { en: '3. Double-Hemispherical Buckets', ta: '3. இரட்டை அரைக்கோள வாளிகள்' },
            description: {
              en: 'The central splitter divides the jet symmetrically to cancel axial thrust and deflect water by 160°–165°.',
              ta: 'நடுவில் உள்ள பிரிப்பான் நீரை இருபுறமும் பிரித்து அச்சுத் தள்ளுவிசையை ரத்து செய்து 160°–165° திருப்புகிறது.',
            },
            focusPart: 'buckets',
            formula: 'F_x = \\rho a V_1 (V_1 - u)(1 + \\cos\\phi)',
          },
        ],
      },
      {
        id: 'francis',
        label: { en: 'Francis Turbine', ta: 'பிரான்சிஸ் சுழலி' },
        walkthrough: [
          {
            id: 'fr-spiral',
            title: { en: '1. Spiral Volute Casing', ta: '1. சுருள் உறை' },
            description: {
              en: 'Area decreases around the circumference so water enters the guide ring evenly at constant velocity.',
              ta: 'சுற்றளவில் குறுக்குவெட்டுப் பரப்பு குறைவதால் நீர் சம வேகத்தில் வழிகாட்டி இதழ்களுக்குள் நுழைகிறது.',
            },
            focusPart: 'casing',
            formula: 'Q = \\pi D_1 B_1 V_{f1}',
          },
          {
            id: 'fr-guide',
            title: { en: '2. Adjustable Guide Vanes', ta: '2. சரிசெய்யக்கூடிய வழிகாட்டி இதழ்கள்' },
            description: {
              en: 'Guide vanes pivot to impart whirl velocity at angle α, guiding water shocklessly into the runner.',
              ta: 'வழிகாட்டி இதழ்கள் சுழன்று α கோணத்தில் சுழல் வேகத்தை வழங்கி நீரை அதிர்வற்ற முறையில் அனுப்புகின்றன.',
            },
            focusPart: 'guideVanes',
            formula: 'P = \\rho Q (V_{w1} u_1)',
          },
          {
            id: 'fr-draft',
            title: { en: '3. Expanding Draft Tube', ta: '3. விரியும் இழுவைக் குழாய்' },
            description: {
              en: 'Recovers exiting kinetic energy into static pressure head, permitting safe installation above the tailrace.',
              ta: 'வெளியேறும் இயக்க ஆற்றலை அழுத்தத் தலையாக மீட்டெடுத்து சுழலியை வால்நீர் மட்டத்திற்கு மேல் அமைக்க உதவுகிறது.',
            },
            focusPart: 'draftTube',
            formula: '\\frac{P_2}{\\rho g} = \\frac{P_a}{\\rho g} - h_s - \\frac{V_2^2 - V_3^2}{2g}',
          },
        ],
      },
      {
        id: 'kaplan',
        label: { en: 'Kaplan Turbine', ta: 'கப்லான் சுழலி' },
        walkthrough: [
          {
            id: 'kp-blades',
            title: { en: '1. Adjustable Propeller Blades', ta: '1. சரிசெய்யக்கூடிய உந்தி இதழ்கள்' },
            description: {
              en: 'Only 3–6 wide axial blades pivot synchronously with guide vanes to stay efficient under low head and part load.',
              ta: 'குறைந்த தலையிலும் பகுதி சுமையிலும் அதிக திறன் பெற 3–6 அகல இதழ்கள் கோணம் மாறுகின்றன.',
            },
            focusPart: 'blades',
            formula: 'N_s = \\frac{N\\sqrt{P}}{H^{5/4}} \\in [300, 1000]',
          },
          {
            id: 'kp-cav',
            title: { en: '2. Cavitation Check Zone', ta: '2. குழிவு உருவாக்க மண்டலம்' },
            description: {
              en: 'When local pressure drops below vapor pressure P_v, vapor bubbles form and collapse violently on blade tips.',
              ta: 'உள் அழுத்தம் ஆவி அழுத்தத்தை விடக் குறையும்போது குமிழிகள் உருவாகி இதழ் முனைகளில் வெடித்து சேதப்படுத்தும்.',
            },
            focusPart: 'cavitation',
            formula: '\\sigma = \\frac{H_a - H_v - H_s}{H} > \\sigma_c',
          },
        ],
      },
    ],
    modes2D: [
      { id: 'velocityTriangles', label: { en: 'Velocity Triangles', ta: 'வேக முக்கோணங்கள்' } },
      { id: 'hydroPlant', label: { en: 'Hydro Plant & Curves', ta: 'நீர்மின் நிலையம் & வரைபடம்' } },
    ],
    params: [
      {
        key: 'netHead',
        label: { en: 'Net Head (H)', ta: 'நிகர தலை (H)' },
        unit: 'm',
        min: 10,
        max: 250,
        step: 5,
        defaultValue: 85,
      },
      {
        key: 'spearOpening',
        label: { en: 'Spear / Gate Opening', ta: 'வால்வு / இதழ் திறப்பு' },
        unit: '%',
        min: 20,
        max: 100,
        step: 5,
        defaultValue: 75,
      },
      {
        key: 'turbineRpm',
        label: { en: 'Runner Speed (N)', ta: 'சுழற்சி வேகம் (N)' },
        unit: 'rpm',
        min: 120,
        max: 600,
        step: 10,
        defaultValue: 320,
      },
      {
        key: 'alphaDeg',
        label: { en: 'Guide Vane Angle (α)', ta: 'வழிகாட்டி கோணம் (α)' },
        unit: '°',
        min: 12,
        max: 35,
        step: 1,
        defaultValue: 20,
      },
      {
        key: 'bladeAngle',
        label: { en: 'Outlet Blade Angle (φ)', ta: 'வெளியேற்று இதழ் கோணம் (φ)' },
        unit: '°',
        min: 15,
        max: 45,
        step: 1,
        defaultValue: 24,
      },
    ],
  },
  {
    id: 'ch5',
    number: 5,
    shortTitle: {
      en: 'Pumps',
      ta: 'எக்கி (பம்புகள்)',
    },
    title: {
      en: 'Chapter 5: Centrifugal, Reciprocating & Rotary Pumps',
      ta: 'அத்தியாயம் 5: மையவிலக்கு, ஊசலாடும் மற்றும் சுழலும் எக்கிகள்',
    },
    subtitle: {
      en: 'Volute casing, multistage staging, air vessels, indicator diagrams, NPSH, and rotary profiles',
      ta: 'சுருள் உறை, பல-நிலை அமைப்பு, காற்றுக் கலம், காட்டி வரைபடம், NPSH மற்றும் சுழல் எக்கிகள்',
    },
    modes3D: [
      {
        id: 'centrifugal',
        label: { en: 'Centrifugal Pump', ta: 'மையவிலக்கு எக்கி' },
        walkthrough: [
          {
            id: 'cf-eye',
            title: { en: '1. Suction Pipe & Impeller Eye', ta: '1. உறிஞ்சு குழாய் & கண் பகுதி' },
            description: {
              en: 'Low-pressure fluid enters axially into the impeller eye (blue zone). Watch NPSH to avoid vapor cavitation.',
              ta: 'குறைந்த அழுத்த திரவம் அச்சு வழியாக மையத்திற்குள் நுழைகிறது. NPSH குறைந்தால் குமிழி உருவாகும்.',
            },
            focusPart: 'suction',
            formula: 'NPSH = \\frac{P_{atm}}{\\rho g} - h_s - h_{fs} - \\frac{P_v}{\\rho g}',
          },
          {
            id: 'cf-impeller',
            title: { en: '2. Backward-Curved Impeller', ta: '2. பின்நோக்கி வளைந்த இம்பெல்லர்' },
            description: {
              en: 'Rotating vanes add angular momentum and fling fluid outward radially, boosting both velocity and pressure.',
              ta: 'சுழலும் இதழ்கள் நீரை வெளிநோக்கித் தள்ளி வேகத்தையும் அழுத்தத்தையும் உயர்த்துகின்றன.',
            },
            focusPart: 'impeller',
            formula: 'H_m = \\eta_{mano} \\frac{V_{w2} u_2}{g}',
          },
          {
            id: 'cf-volute',
            title: { en: '3. Expanding Volute Casing', ta: '3. விரியும் சுருள் உறை' },
            description: {
              en: 'Gradually increasing flow area slows the high-speed liquid smoothly, converting kinetic energy into delivery head.',
              ta: 'விரியும் பாதை வேகத்தைக் குறைத்து இயக்க ஆற்றலை உயர்ந்த அழுத்தத் தலையாக மாற்றுகிறது.',
            },
            focusPart: 'volute',
            formula: 'N_{min} = \\frac{120 \\eta_{mano} V_{w2} D_2}{\\pi (D_2^2 - D_1^2)}',
          },
        ],
      },
      {
        id: 'reciprocating',
        label: { en: 'Reciprocating Pump', ta: 'ஊசலாடும் எக்கி' },
        walkthrough: [
          {
            id: 'rc-crank',
            title: { en: '1. Crank & Connecting Rod', ta: '1. கிராங்க் & இணைப்புக் கம்பி' },
            description: {
              en: 'Converts rotary motor motion into smooth reciprocating piston strokes of length L = 2r.',
              ta: 'சுழலும் இயக்கத்தை L = 2r நீளமுள்ள முன்னும் பின்னுமான பிஸ்டன் இயக்கமாக மாற்றுகிறது.',
            },
            focusPart: 'crank',
            formula: 'Q_{th} = \\frac{ALN}{60}\\ (\\text{single}),\\quad \\frac{2ALN}{60}\\ (\\text{double})',
          },
          {
            id: 'rc-valves',
            title: { en: '2. Suction & Delivery Valves', ta: '2. உறிஞ்சு & வெளியேற்று வால்வுகள்' },
            description: {
              en: 'Spring-loaded non-return valves open on suction stroke and seal tightly during delivery stroke.',
              ta: 'ஒருவழி வால்வுகள் உறிஞ்சு ஸ்ட்ரோக்கில் திறந்து, வெளியேற்று ஸ்ட்ரோக்கில் அழுத்தத்தை வெளியேற்றுகின்றன.',
            },
            focusPart: 'valves',
            formula: '\\text{Slip} = Q_{th} - Q_{act}',
          },
          {
            id: 'rc-air',
            title: { en: '3. Air Vessel Cushion', ta: '3. காற்றுக் கலம் (Air Vessel)' },
            description: {
              en: 'Stores excess flow during acceleration peak and releases it when slow, saving up to 84.8% (single) or 39.2% (double) friction work.',
              ta: 'உச்ச வேகத்தில் அதிக நீரைச் சேமித்து மெதுவான நேரத்தில் வழங்குவதால் உராய்வு வேலையில் 84.8% வரை சேமிக்கலாம்.',
            },
            focusPart: 'airVessel',
            formula: 'W_{saved,single} = 84.8\\%,\\quad W_{saved,double} = 39.2\\%',
          },
        ],
      },
      {
        id: 'rotary',
        label: { en: 'Rotary Pumps (3 Types)', ta: 'சுழலும் எக்கிகள் (3 வகை)' },
        walkthrough: [
          {
            id: 'rt-gear',
            title: { en: '1. External Gear Pump', ta: '1. பற்சக்கர எக்கி (Gear)' },
            description: {
              en: 'Intermeshing teeth trap fluid between tooth spaces and outer casing, carrying high-viscosity oil smoothly without pulsation.',
              ta: 'பற்சக்கரப் பற்கள் திரவத்தை உறைக்கு அருகே பிடித்துச் சென்று அதிர்வற்ற ஓட்டத்தை வழங்குகின்றன.',
            },
            focusPart: 'rotor',
          },
          {
            id: 'rt-lobe',
            title: { en: '2. Lobe Pump', ta: '2. லோப் எக்கி (Lobe)' },
            description: {
              en: 'Smooth rounded rotors maintain clearance without tooth contact—ideal for viscous, food-grade, or shear-sensitive liquids.',
              ta: 'உராய்வு இல்லாத வட்ட முனைகள் கொண்ட ரோட்டார்கள் உணவு மற்றும் அடர்த்தியான திரவங்களுக்கு ஏற்றவை.',
            },
            focusPart: 'rotor',
          },
          {
            id: 'rt-vane',
            title: { en: '3. Sliding Vane Pump', ta: '3. நழுவும் இதழ் எக்கி (Vane)' },
            description: {
              en: 'An eccentric rotor carries spring-loaded vanes that expand on suction side and compress on delivery side.',
              ta: 'மையம் விலகிய ரோட்டாரில் உள்ள நழுவும் இதழ்கள் உறிஞ்சும் பக்கத்தில் விரிந்து வெளியேற்றும் பக்கத்தில் சுருங்குகின்றன.',
            },
            focusPart: 'rotor',
          },
        ],
      },
    ],
    modes2D: [
      { id: 'indicatorDiagram', label: { en: 'Indicator Diagram', ta: 'காட்டி வரைபடம்' } },
      { id: 'pumpCurves', label: { en: 'Centrifugal Curves', ta: 'மையவிலக்கு வரைபடம்' } },
    ],
    params: [
      {
        key: 'pumpRpm',
        label: { en: 'Pump Speed (N)', ta: 'எக்கி வேகம் (N)' },
        unit: 'rpm',
        min: 300,
        max: 1800,
        step: 50,
        defaultValue: 1100,
      },
      {
        key: 'deliveryHead',
        label: { en: 'Delivery Head (Hd)', ta: 'வெளியேற்று தலை (Hd)' },
        unit: 'm',
        min: 5,
        max: 45,
        step: 1,
        defaultValue: 22,
      },
      {
        key: 'suctionHead',
        label: { en: 'Suction Head (hs)', ta: 'உறிஞ்சு தலை (hs)' },
        unit: 'm',
        min: 1,
        max: 7,
        step: 0.5,
        defaultValue: 3.5,
      },
      {
        key: 'accelHead',
        label: { en: 'Acceleration Head (ha)', ta: 'முடுக்கத் தலை (ha)' },
        unit: 'm',
        min: 0,
        max: 12,
        step: 0.5,
        defaultValue: 5.5,
      },
      {
        key: 'frictionHeadP',
        label: { en: 'Max Friction Head (hfm)', ta: 'உராய்வுத் தலை (hfm)' },
        unit: 'm',
        min: 0,
        max: 10,
        step: 0.5,
        defaultValue: 4.5,
      },
    ],
  },
];

export function getDefaultParams(): Record<string, number> {
  const defaults: Record<string, number> = {
    // Extra discrete toggles stored numerically so everything shares a clean ref
    rotaryType: 0, // 0: Gear, 1: Lobe, 2: Vane
    doubleActing: 0, // 0: Single, 1: Double
    airVessel: 1, // 0: Off, 1: On
    multistageMode: 0, // 0: Single, 1: Series, 2: Parallel
    boundarySep: 0, // 0: Normal, 1: Adverse pressure gradient separation
  };
  for (const ch of CHAPTERS) {
    for (const p of ch.params) {
      defaults[p.key] = p.defaultValue;
    }
  }
  return defaults;
}
