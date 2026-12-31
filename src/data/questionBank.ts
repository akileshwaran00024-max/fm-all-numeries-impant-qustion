import type { QuestionItem } from '../types';

export const QUESTION_BANK: QuestionItem[] = [
  // Chapter 1
  {
    id: 'ch1-q1',
    chapterId: 'ch1',
    marks: '13 Marks',
    topic: { en: 'Venturimeter Derivation', ta: 'வென்சுரிமானி வருவிப்பு' },
    question: {
      en: 'Derive the expression for actual discharge through a horizontal Venturimeter using Continuity and Bernoulli’s equations.',
      ta: 'தொடர்ச்சி மற்றும் பெர்னௌலி சமன்பாடுகளைப் பயன்படுத்தி கிடைமட்ட வென்சுரிமானி வழியே வெளியேறும் உண்மையான ஓட்டத்திற்கான (Q) சமன்பாட்டை வருவிக்கவும்.',
    },
    keyFormula: 'Q_{act} = C_d \\frac{A_1 A_2 \\sqrt{2gh}}{\\sqrt{A_1^2 - A_2^2}}',
    steps: [
      {
        stepNumber: 1,
        heading: { en: 'Apply Bernoulli’s Equation (Sections 1 & 2)', ta: 'பெர்னௌலி சமன்பாட்டைப் பயன்படுத்துதல் (1 & 2)' },
        explanation: {
          en: 'For a horizontal Venturimeter, datum heads are equal (z₁ = z₂).',
          ta: 'கிடைமட்ட வென்சுரிமானிக்கு உயரத் தலைகள் சமம் (z₁ = z₂).',
        },
        formula: '\\frac{P_1}{\\rho g} + \\frac{V_1^2}{2g} = \\frac{P_2}{\\rho g} + \\frac{V_2^2}{2g} \\implies h = \\frac{V_2^2 - V_1^2}{2g}',
        formulaTone: 'law',
      },
      {
        stepNumber: 2,
        heading: { en: 'Apply Continuity Equation', ta: 'தொடர்ச்சி சமன்பாட்டைப் பயன்படுத்துதல்' },
        explanation: {
          en: 'Express inlet velocity V₁ in terms of throat velocity V₂.',
          ta: 'உள்நுழைவு வேகம் V₁ ஐ தொண்டை வேகம் V₂ வடிவில் எழுதுக.',
        },
        formula: 'A_1 V_1 = A_2 V_2 \\implies V_1 = \\frac{A_2}{A_1} V_2',
        formulaTone: 'formula',
      },
      {
        stepNumber: 3,
        heading: { en: 'Substitute and Solve for Throat Velocity V₂', ta: 'மதிப்பிட்டு V₂ ஐக் கண்டறிதல்' },
        explanation: {
          en: 'Insert V₁ into the pressure-head difference equation.',
          ta: 'V₁ மதிப்பை அழுத்த வேறுபாட்டுச் சமன்பாட்டில் பிரதியிடுக.',
        },
        formula: '2gh = V_2^2 \\left(1 - \\frac{A_2^2}{A_1^2}\\right) \\implies V_2 = \\frac{A_1 \\sqrt{2gh}}{\\sqrt{A_1^2 - A_2^2}}',
        formulaTone: 'formula',
      },
      {
        stepNumber: 4,
        heading: { en: 'Multiply by Coefficient of Discharge (Cd)', ta: 'வெளியேற்றக் குணகத்தால் (Cd) பெருக்குதல்' },
        explanation: {
          en: 'Accounting for slight friction loss (Cd ≈ 0.96–0.98 for Venturimeter):',
          ta: 'உராய்வு இழப்பைக் கணக்கில் கொண்டு (Cd ≈ 0.96–0.98):',
        },
        formula: 'Q_{act} = C_d \\cdot A_2 V_2 = C_d \\frac{A_1 A_2 \\sqrt{2gh}}{\\sqrt{A_1^2 - A_2^2}}',
        formulaTone: 'answer',
      },
    ],
    finalAnswer: {
      label: { en: 'Actual Venturimeter Discharge', ta: 'உண்மையான வெளியேற்றம்' },
      latex: 'Q_{act} = C_d \\frac{A_1 A_2 \\sqrt{2gh}}{\\sqrt{A_1^2 - A_2^2}}',
    },
  },
  {
    id: 'ch1-q2',
    chapterId: 'ch1',
    marks: '8 Marks',
    topic: { en: 'Capillary Rise & Droplet Pressure', ta: 'நுண்புழை ஏற்றம் & துளி அழுத்தம்' },
    question: {
      en: 'State and derive the expressions for (a) excess pressure inside a liquid droplet and (b) capillary rise/fall in a narrow glass tube.',
      ta: '(அ) திரவத் துளியின் உள் கூடுதல் அழுத்தம் மற்றும் (ஆ) நுண்புழைக் குழாயில் திரவ ஏற்றம்/இறக்கம் ஆகியவற்றின் சமன்பாடுகளை வருவிக்கவும்.',
    },
    keyFormula: 'p = \\frac{4\\sigma}{d},\\quad h = \\frac{4\\sigma \\cos\\theta}{\\rho g d}',
    steps: [
      {
        stepNumber: 1,
        heading: { en: 'Force Balance on Half Liquid Droplet', ta: 'அரைத் துளியில் விசைச் சமநிலை' },
        explanation: {
          en: 'Pressure force pushing outward balances surface tension force pulling around circumference πd.',
          ta: 'வெளிப்புற அழுத்த விசை சுற்றளவு πd இல் செயல்படும் பரப்பு இழுவிசைக்கு சமமாகும்.',
        },
        formula: 'p \\cdot \\frac{\\pi}{4} d^2 = \\sigma \\cdot \\pi d \\implies p = \\frac{4\\sigma}{d}',
        formulaTone: 'formula',
      },
      {
        stepNumber: 2,
        heading: { en: 'Vertical Force Balance in Capillary Tube', ta: 'நுண்புழைக் குழாயில் செங்குத்து சமநிலை' },
        explanation: {
          en: 'Weight of lifted liquid column equals vertical component of surface tension around the tube rim.',
          ta: 'உயர்ந்த திரவத்தின் எடை பரப்பு இழுவிசையின் செங்குத்துக் கூறிற்கு சமமாக இருக்கும்.',
        },
        formula: '\\rho g \\left(\\frac{\\pi}{4} d^2 h\\right) = \\sigma \\cdot \\pi d \\cos\\theta',
        formulaTone: 'law',
      },
      {
        stepNumber: 3,
        heading: { en: 'Capillary Rise (Water) vs Fall (Mercury)', ta: 'நீர் ஏற்றம் vs பாதரச இறக்கம்' },
        explanation: {
          en: 'Water has θ ≈ 0° (cos θ = 1 → rise); Mercury has θ ≈ 128° (cos θ < 0 → depression).',
          ta: 'நீருக்கு θ ≈ 0° (ஏற்றம்); பாதரசத்திற்கு θ ≈ 128° (இறக்கம்).',
        },
        formula: 'h = \\frac{4\\sigma \\cos\\theta}{\\rho g d}',
        formulaTone: 'answer',
      },
    ],
  },

  // Chapter 2
  {
    id: 'ch2-q1',
    chapterId: 'ch2',
    marks: '13 Marks',
    topic: { en: 'Hagen-Poiseuille Laminar Flow', ta: 'ஹேகன்-பாய்சுயில் சீரான ஓட்டம்' },
    question: {
      en: 'Derive the Hagen-Poiseuille equation for pressure drop in steady laminar flow through a circular pipe and prove Vmax = 2 Vavg.',
      ta: 'வட்டக் குழாயின் சீரான ஓட்டத்தில் அழுத்தக் குறைவிற்கான ஹேகன்-பாய்சுயில் சமன்பாட்டை வருவித்து Vmax = 2 Vavg என நிரூபிக்கவும்.',
    },
    keyFormula: 'P_1 - P_2 = \\frac{32 \\mu \\bar{u} L}{D^2}',
    steps: [
      {
        stepNumber: 1,
        heading: { en: 'Shear Stress Distribution', ta: 'வெட்டுத் தகைவு பரவல்' },
        explanation: {
          en: 'Force balance on a fluid cylinder of radius r gives linear shear stress from 0 at center to τ₀ at wall.',
          ta: 'ஆரம் r கொண்ட உருளையில் விசை சமநிலை நேரியல் வெட்டுத் தகைவைத் தருகிறது.',
        },
        formula: '\\tau = -\\frac{\\partial P}{\\partial x} \\frac{r}{2} = -\\mu \\frac{du}{dr}',
        formulaTone: 'law',
      },
      {
        stepNumber: 2,
        heading: { en: 'Parabolic Velocity Profile', ta: 'பரவளைய வேகப் பரவல்' },
        explanation: {
          en: 'Integrate with boundary condition u = 0 at pipe wall (r = R).',
          ta: 'குழாய்ச் சுவரில் u = 0 (r = R) எனத் தொகையிடவும்.',
        },
        formula: 'u(r) = \\frac{1}{4\\mu}\\left(-\\frac{\\partial P}{\\partial x}\\right)(R^2 - r^2) = u_{max}\\left(1 - \\frac{r^2}{R^2}\\right)',
        formulaTone: 'formula',
      },
      {
        stepNumber: 3,
        heading: { en: 'Mean Velocity & Pressure Drop', ta: 'சராசரி வேகம் & அழுத்தக் குறைவு' },
        explanation: {
          en: 'Integrating across the circular cross-section gives average velocity equal to half of maximum.',
          ta: 'குறுக்குவெட்டுப் பரப்பில் தொகையிட்டால் சராசரி வேகம் அதிகபட்ச வேகத்தில் பாதியாகும்.',
        },
        formula: '\\bar{u} = \\frac{u_{max}}{2},\\quad \\Delta P = \\frac{32 \\mu \\bar{u} L}{D^2}',
        formulaTone: 'answer',
      },
    ],
  },
  {
    id: 'ch2-q2',
    chapterId: 'ch2',
    marks: '10 Marks',
    topic: { en: 'Maximum Power Transmission', ta: 'அதிகபட்ச திறன் கடத்துதல்' },
    question: {
      en: 'Derive the condition for maximum power transmission through a circular pipe and find its efficiency.',
      ta: 'குழாய் வழியே அதிகபட்ச திறன் கடத்துவதற்கான நிபந்தனையையும் திறனையும் வருவிக்கவும்.',
    },
    keyFormula: 'h_f = \\frac{H}{3},\\quad \\eta_{max} = 66.67\\%',
    steps: [
      {
        stepNumber: 1,
        heading: { en: 'Net Power Delivered', ta: 'கிடைக்கும் நிகர திறன்' },
        explanation: {
          en: 'Power is proportional to net head (H − hf) times discharge Q.',
          ta: 'திறன் என்பது நிகர தலை (H − hf) மற்றும் வெளியேற்றம் Q இன் பெருக்கற்பலனாகும்.',
        },
        formula: 'P = \\rho g Q (H - h_f) = \\rho g Q \\left(H - \\frac{4fLQ^2}{12.1 D^5}\\right)',
        formulaTone: 'formula',
      },
      {
        stepNumber: 2,
        heading: { en: 'Differentiate dP/dQ = 0', ta: 'வகையிடுதல் dP/dQ = 0' },
        explanation: {
          en: 'Setting the derivative with respect to discharge Q to zero yields maximum power.',
          ta: 'வெளியேற்றம் Q ஐப் பொருத்து வகையிட்டு பூஜ்ஜியத்திற்கு சமமாக்குக.',
        },
        formula: 'H - 3 h_f = 0 \\implies h_f = \\frac{H}{3}',
        formulaTone: 'law',
      },
      {
        stepNumber: 3,
        heading: { en: 'Maximum Transmission Efficiency', ta: 'அதிகபட்ச கடத்துத் திறன்' },
        explanation: {
          en: 'One-third of total head is lost to friction, leaving two-thirds as useful power.',
          ta: 'மொத்த தலையில் மூன்றில் ஒரு பங்கு உராய்வு இழப்பாகும்; மூன்றில் இரு பங்கு பயன்படுகிறது.',
        },
        formula: '\\eta_{max} = \\frac{H - H/3}{H} = \\frac{2}{3} = 66.67\\%',
        formulaTone: 'answer',
      },
    ],
  },

  // Chapter 3
  {
    id: 'ch3-q1',
    chapterId: 'ch3',
    marks: '13 Marks',
    topic: { en: 'Buckingham Π-Theorem', ta: 'பக்கிங்ஹாம் Π-தேற்றம்' },
    question: {
      en: 'State Buckingham’s Π-Theorem and explain the rules for selecting repeating variables in dimensional analysis.',
      ta: 'பக்கிங்ஹாம் Π-தேற்றத்தைக் கூறி, மீண்டும் வரும் மாறிகளைத் (Repeating variables) தேர்ந்தெடுக்கும் விதிகளை விளக்குக.',
    },
    keyFormula: 'k = n - m',
    steps: [
      {
        stepNumber: 1,
        heading: { en: 'Theorem Statement', ta: 'தேற்றத்தின் கூற்று' },
        explanation: {
          en: 'If a physical phenomenon involves n variables expressed in m fundamental dimensions [M, L, T], they can be grouped into (n − m) independent dimensionless Π-terms.',
          ta: 'ஒரு இயற்பியல் நிகழ்வில் n மாறிகளும் m அடிப்படை பரிமாணங்களும் [M, L, T] இருந்தால், அவற்றை (n − m) பரிமாணமில்லா Π-உறுப்புகளாகப் பிரிக்கலாம்.',
        },
        formula: 'f(X_1, X_2, \\dots, X_n) = 0 \\iff \\phi(\\Pi_1, \\Pi_2, \\dots, \\Pi_{n-m}) = 0',
        formulaTone: 'law',
      },
      {
        stepNumber: 2,
        heading: { en: 'Selection Rules for Repeating Variables', ta: 'மாறிகள் தேர்வு விதிகள்' },
        explanation: {
          en: 'Pick m = 3 variables covering Geometry (D or L), Flow/Kinematics (V or N), and Fluid Property (ρ). Never select the dependent variable as repeating.',
          ta: 'வடிவியல் (D), ஓட்டப் பண்பு (V), பாய்மப் பண்பு (ρ) ஆகிய மூன்றைத் தேர்ந்தெடுக்கவும். சார்ந்த மாறியைத் தேர்ந்தெடுக்கக் கூடாது.',
        },
        formula: '\\text{Standard Set: } (D,\\ V,\\ \\rho) \\quad \\text{or} \\quad (L,\\ V,\\ \\rho)',
        formulaTone: 'formula',
      },
      {
        stepNumber: 3,
        heading: { en: 'Dimensionless Condition', ta: 'பரிமாணமில்லா நிபந்தனை' },
        explanation: {
          en: 'Equate exponents of M, L, T to zero for each Π-group to solve a, b, c.',
          ta: 'ஒவ்வொரு Π-குழுவிற்கும் M, L, T அடுக்குகளை பூஜ்ஜியத்திற்கு சமப்படுத்தி a, b, c ஐக் காண்க.',
        },
        formula: '[\\Pi_i] = M^0 L^0 T^0',
        formulaTone: 'answer',
      },
    ],
  },
  {
    id: 'ch3-q2',
    chapterId: 'ch3',
    marks: '8 Marks',
    topic: { en: 'Reynolds vs Froude Model Law', ta: 'ரெனால்ட்ஸ் vs ஃப்ரூட் மாதிரி விதி' },
    question: {
      en: 'Compare Reynolds and Froude model laws and give their scale ratios for velocity, time, and discharge.',
      ta: 'ரெனால்ட்ஸ் மற்றும் ஃப்ரூட் மாதிரி விதிகளை ஒப்பிட்டு வேகம், நேரம் மற்றும் வெளியேற்ற விகிதங்களைத் தருக.',
    },
    keyFormula: 'V_{r,Fr} = \\sqrt{L_r},\\quad V_{r,Re} = \\frac{1}{L_r}',
    steps: [
      {
        stepNumber: 1,
        heading: { en: 'Froude Law (Gravity Dominant)', ta: 'ஃப்ரூட் விதி (புவியீர்ப்பு)' },
        explanation: {
          en: 'Used for open-channel flow, spillways, ships, and hydraulic jumps.',
          ta: 'திறந்த கால்வாய்கள், அணைக்கட்டுகள் மற்றும் கப்பல் மாதிரிகளுக்குப் பயன்படுகிறது.',
        },
        formula: 'Fr_m = Fr_p \\implies V_r = \\sqrt{L_r},\\quad T_r = \\sqrt{L_r},\\quad Q_r = L_r^{5/2}',
        formulaTone: 'formula',
      },
      {
        stepNumber: 2,
        heading: { en: 'Reynolds Law (Viscosity Dominant)', ta: 'ரெனால்ட்ஸ் விதி (பாகுத்தன்மை)' },
        explanation: {
          en: 'Used for fully enclosed pipe flow, submarines, and aerofoils.',
          ta: 'மூடிய குழாய் ஓட்டம், நீர்மூழ்கிக் கப்பல் மற்றும் விமான இறக்கைகளுக்குப் பயன்படுகிறது.',
        },
        formula: 'Re_m = Re_p \\implies V_r = \\frac{\\mu_r}{\\rho_r L_r},\\quad Q_r = L_r \\nu_r',
        formulaTone: 'law',
      },
    ],
  },

  // Chapter 4
  {
    id: 'ch4-q1',
    chapterId: 'ch4',
    marks: '13 Marks',
    topic: { en: 'Pelton Wheel Max Hydraulic Efficiency', ta: 'பெல்டன் சக்கரம் அதிகபட்ச திறன்' },
    question: {
      en: 'Show that the maximum hydraulic efficiency of a Pelton wheel occurs when blade speed u = V₁/2 and equals (1 + k cos φ)/2.',
      ta: 'பெல்டன் சக்கரத்தின் அதிகபட்ச நீரியல் திறன் u = V₁/2 எனும்போது கிடைக்கும் என நிரூபிக்கவும்.',
    },
    keyFormula: '\\eta_{h,max} = \\frac{1 + k\\cos\\phi}{2}',
    steps: [
      {
        stepNumber: 1,
        heading: { en: 'Work Done per Second on Runner', ta: 'சுழலியில் நொடிக்குச் செய்யப்பட்ட வேலை' },
        explanation: {
          en: 'Applying impulse-momentum equation across the double-hemispherical bucket:',
          ta: 'இரட்டை அரைக்கோள வாளியில் உந்தச் சமன்பாட்டைப் பிரதியிடவும்:',
        },
        formula: 'P = \\rho a V_1 (V_1 - u)(1 + k\\cos\\phi)\\, u',
        formulaTone: 'formula',
      },
      {
        stepNumber: 2,
        heading: { en: 'Hydraulic Efficiency', ta: 'நீரியல் திறன்' },
        explanation: {
          en: 'Divide work done by kinetic energy of incoming jet (½ ρ a V₁³).',
          ta: 'செய்த வேலையை நீர் தாரையின் இயக்க ஆற்றலால் வகுக்கவும்.',
        },
        formula: '\\eta_h = \\frac{2(V_1 - u)(1 + k\\cos\\phi)u}{V_1^2}',
        formulaTone: 'law',
      },
      {
        stepNumber: 3,
        heading: { en: 'Maximize with dηₕ/du = 0', ta: 'dηₕ/du = 0 எனக் காணுதல்' },
        explanation: {
          en: 'Differentiating with respect to u gives V₁ − 2u = 0 ⇒ u = V₁/2.',
          ta: 'u ஐப் பொருத்து வகையிட்டால் u = V₁/2 எனக் கிடைக்கிறது.',
        },
        formula: 'u = \\frac{V_1}{2} \\implies \\eta_{h,max} = \\frac{1 + k\\cos\\phi}{2}',
        formulaTone: 'answer',
      },
    ],
  },
  {
    id: 'ch4-q2',
    chapterId: 'ch4',
    marks: '8 Marks',
    topic: { en: 'Specific Speed & Draft Tube', ta: 'தனி வேகம் & இழுவைக் குழாய்' },
    question: {
      en: 'Define Specific Speed of a turbine and explain the dual purpose of a Draft Tube in reaction turbines.',
      ta: 'சுழலியின் தனி வேகத்தை (Ns) வரையறுத்து, இழுவைக் குழாயின் இரு முக்கியப் பயன்களை விளக்குக.',
    },
    keyFormula: 'N_s = \\frac{N\\sqrt{P}}{H^{5/4}}',
    steps: [
      {
        stepNumber: 1,
        heading: { en: 'Specific Speed Definition', ta: 'தனி வேகம் வரையறை' },
        explanation: {
          en: 'Speed of a geometrically similar turbine producing 1 kW power under 1 m unit head. Pelton: 10–35, Francis: 60–300, Kaplan: 300–1000.',
          ta: '1 மீ தலையில் 1 kW திறனை உருவாக்கும் ஒத்த சுழலியின் வேகம். பெல்டன்: 10–35, பிரான்சிஸ்: 60–300, கப்லான்: 300–1000.',
        },
        formula: 'N_s = \\frac{N\\sqrt{P}}{H^{5/4}}',
        formulaTone: 'formula',
      },
      {
        stepNumber: 2,
        heading: { en: 'Purpose of Draft Tube', ta: 'இழுவைக் குழாயின் பயன்கள்' },
        explanation: {
          en: '1) Allows turbine mounting safely above tailrace water level. 2) Converts exiting kinetic energy into useful pressure head.',
          ta: '1) சுழலியை வால்நீர் மட்டத்திற்கு மேல் அமைக்கலாம். 2) வெளியேறும் இயக்க ஆற்றலை அழுத்தத் தலையாக மீட்கிறது.',
        },
        formula: '\\frac{P_2}{\\rho g} = \\frac{P_{atm}}{\\rho g} - h_s - \\frac{V_2^2 - V_3^2}{2g}',
        formulaTone: 'answer',
      },
    ],
  },

  // Chapter 5
  {
    id: 'ch5-q1',
    chapterId: 'ch5',
    marks: '13 Marks',
    topic: { en: 'Work Saved by Air Vessel', ta: 'காற்றுக் கலத்தால் சேமிப்பு' },
    question: {
      en: 'Derive the percentage of friction work saved by fitting an air vessel on a single-acting reciprocating pump.',
      ta: 'ஒற்றைச் செயல்பாட்டு ஊசலாடும் எக்கியில் காற்றுக் கலம் பொருத்துவதால் சேமிக்கப்படும் உராய்வு வேலையின் சதவீதத்தை வருவிக்கவும்.',
    },
    keyFormula: 'W_{saved,single} = 84.8\\%,\\quad W_{saved,double} = 39.2\\%',
    steps: [
      {
        stepNumber: 1,
        heading: { en: 'Work Without Air Vessel (Parabolic)', ta: 'காற்றுக் கலம் இன்றி வேலை' },
        explanation: {
          en: 'Without an air vessel, velocity fluctuates sinusoidally, so friction head varies parabolically over stroke length L.',
          ta: 'காற்றுக் கலம் இன்றி வேகம் சைன் வடிவத்தில் மாறுவதால் உராய்வுத் தலை பரவளையமாக இருக்கும்.',
        },
        formula: 'W_1 = \\frac{2}{3} \\cdot h_{f,max} \\cdot L = \\frac{2}{3} \\left(\\frac{4fl}{2gd}\\right) \\left(\\frac{A}{a}\\omega r\\right)^2 L',
        formulaTone: 'formula',
      },
      {
        stepNumber: 2,
        heading: { en: 'Work With Air Vessel (Uniform Flow)', ta: 'காற்றுக் கலத்துடன் வேலை' },
        explanation: {
          en: 'With an air vessel, delivery velocity stays constant at Q / (π a), making friction head uniform.',
          ta: 'காற்றுக் கலத்துடன் வெளியேற்று வேகம் சீராக இருப்பதால் உராய்வுத் தலை நிலையாகும்.',
        },
        formula: 'W_2 = h_{f,const} \\cdot L = \\left(\\frac{4fl}{2gd}\\right) \\left(\\frac{A}{a} \\frac{\\omega r}{\\pi}\\right)^2 L',
        formulaTone: 'law',
      },
      {
        stepNumber: 3,
        heading: { en: 'Percentage Work Saved', ta: 'சேமிப்பு சதவீதம்' },
        explanation: {
          en: 'Comparing W₁ and W₂ gives a dramatic reduction in friction power losses.',
          ta: 'W₁ மற்றும் W₂ ஒப்பீடு மிகப்பெரிய உராய்வு ஆற்றல் சேமிப்பைக் காட்டுகிறது.',
        },
        formula: '\\%\\text{Saved} = \\frac{W_1 - W_2}{W_1} = 1 - \\frac{3}{2\\pi^2} = 84.8\\%',
        formulaTone: 'answer',
      },
    ],
  },
  {
    id: 'ch5-q2',
    chapterId: 'ch5',
    marks: '10 Marks',
    topic: { en: 'Minimum Starting Speed & NPSH', ta: 'குறைந்தபட்ச தொடக்க வேகம் & NPSH' },
    question: {
      en: 'Derive the expression for minimum starting speed (Nmin) of a centrifugal pump and define Net Positive Suction Head (NPSH).',
      ta: 'மையவிலக்கு எக்கியின் குறைந்தபட்ச தொடக்க வேகம் (Nmin) மற்றும் NPSH சமன்பாடுகளை எழுதி விளக்குக.',
    },
    keyFormula: 'N_{min} = \\frac{120 \\eta_{mano} V_{w2} D_2}{\\pi (D_2^2 - D_1^2)}',
    steps: [
      {
        stepNumber: 1,
        heading: { en: 'Pressure Rise Threshold', ta: 'அழுத்த உயர்வு நிபந்தனை' },
        explanation: {
          en: 'Flow begins only when centrifugal pressure rise across the impeller exceeds manometric head Hm.',
          ta: 'இம்பெல்லர் உருவாக்கும் மையவிலக்கு அழுத்தம் மனோமெட்ரிக் தலையை (Hm) விட அதிகமானால் மட்டுமே ஓட்டம் தொடங்கும்.',
        },
        formula: '\\frac{u_2^2 - u_1^2}{2g} \\ge H_m = \\eta_{mano} \\frac{V_{w2} u_2}{g}',
        formulaTone: 'law',
      },
      {
        stepNumber: 2,
        heading: { en: 'Solve for Minimum Speed (Nmin)', ta: 'Nmin ஐக் கண்டறிதல்' },
        explanation: {
          en: 'Substitute u = πDN/60 and simplify to isolate Nmin in rpm.',
          ta: 'u = πDN/60 எனப் பிரதியிட்டு Nmin ஐ rpm இல் பெறுக.',
        },
        formula: 'N_{min} = \\frac{120 \\eta_{mano} V_{w2} D_2}{\\pi (D_2^2 - D_1^2)}',
        formulaTone: 'formula',
      },
      {
        stepNumber: 3,
        heading: { en: 'NPSH Cavitation Margin', ta: 'NPSH குழிவு பாதுகாப்பு' },
        explanation: {
          en: 'Always keep Available NPSH greater than Required NPSH to prevent vapor bubble collapse.',
          ta: 'குமிழி வெடிப்பைத் தவிர்க்க கிடைக்கும் NPSH எப்போதும் தேவையான NPSH ஐ விட அதிகமாக இருக்க வேண்டும்.',
        },
        formula: 'NPSH = \\frac{P_{atm}}{\\rho g} - h_s - h_{fs} - \\frac{P_v}{\\rho g}',
        formulaTone: 'answer',
      },
    ],
  },
];
