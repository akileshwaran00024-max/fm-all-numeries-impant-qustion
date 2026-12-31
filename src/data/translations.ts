import type { BilingualText } from '../types';

export const UI_TEXT: Record<string, BilingualText> = {
  appBrand: {
    en: 'CE25C12 Fluid Lab',
    ta: 'CE25C12 பாய்ம ஆய்வகம்',
  },
  courseTag: {
    en: 'Fluid Mechanics & Machinery · Mechanical Engineering',
    ta: 'பாய்ம இயக்கவியல் மற்றும் இயந்திரங்கள் · இயந்திரவியல் பொறியியல்',
  },
  sidebarChapters: {
    en: 'Syllabus Chapters',
    ta: 'பாடத்திட்ட அத்தியாயங்கள்',
  },
  solverHub: {
    en: 'Numerical Solver Hub',
    ta: 'எண்ணிடல் தீர்வி மையம்',
  },
  solverHubShort: {
    en: 'Solver Hub',
    ta: 'தீர்வி மையம்',
  },
  view3D: {
    en: '3D View',
    ta: '3D காட்சி',
  },
  view2D: {
    en: '2D Diagram',
    ta: '2D வரைபடம்',
  },
  viewSplit: {
    en: 'Split 3D + 2D',
    ta: 'பிரித்த 3D + 2D',
  },
  tabQA: {
    en: 'Q&A Bank',
    ta: 'கேள்வி & பதில்',
  },
  tabControls: {
    en: 'Live Controls',
    ta: 'நேரடி கட்டுப்பாடு',
  },
  tabSolver: {
    en: 'Numerical Solver',
    ta: 'எண்ணிடல் தீர்வி',
  },
  examModeOn: {
    en: 'Exam Mode: On',
    ta: 'தேர்வு முறை: ஆம்',
  },
  examModeOff: {
    en: 'Exam Practice Mode',
    ta: 'தேர்வு பயிற்சி முறை',
  },
  revealAnswer: {
    en: 'Reveal Answer',
    ta: 'பதிலைக் காட்டு',
  },
  hideAnswer: {
    en: 'Hide Answer',
    ta: 'பதிலை மறை',
  },
  walkthroughBtn: {
    en: 'Visual Walkthrough',
    ta: 'படிப்படியான விளக்கம்',
  },
  walkthroughStop: {
    en: 'Close Walkthrough',
    ta: 'விளக்கத்தை மூடு',
  },
  prevStep: {
    en: 'Previous',
    ta: 'முந்தையது',
  },
  nextStep: {
    en: 'Next',
    ta: 'அடுத்தது',
  },
  cutawayOn: {
    en: 'Cutaway Casing',
    ta: 'வெட்டுமுக உறை',
  },
  cutawayOff: {
    en: 'Solid Casing',
    ta: 'முழு உறை',
  },
  labelsOn: {
    en: 'Labels',
    ta: 'பெயர்கள்',
  },
  cavitationToggle: {
    en: 'Cavitation Bubbles',
    ta: 'குமிழி உருவாக்கம்',
  },
  resetView: {
    en: 'Reset Camera',
    ta: 'கேமரா மீட்டமை',
  },
  resetParams: {
    en: 'Reset Defaults',
    ta: 'இயல்புநிலை',
  },
  play: {
    en: 'Play',
    ta: 'இயக்கு',
  },
  pause: {
    en: 'Pause',
    ta: 'நிறுத்து',
  },
  stepGiven: {
    en: 'Given Data',
    ta: 'கொடுக்கப்பட்டவை',
  },
  stepFormula: {
    en: 'Formula Used',
    ta: 'பயன்படுத்திய சூத்திரம்',
  },
  stepSubstitution: {
    en: 'Substitution',
    ta: 'மதிப்பிடுதல்',
  },
  stepCalculation: {
    en: 'Calculation',
    ta: 'கணக்கீடு',
  },
  stepAnswer: {
    en: 'Final Answer',
    ta: 'இறுதி விடை',
  },
  syncToVisual: {
    en: 'Sync to 3D / 2D Visual',
    ta: '3D / 2D காட்சியில் பொருத்து',
  },
  invalidInput: {
    en: 'Please enter valid positive numerical values to compute this problem.',
    ta: 'கணக்கிட சரியான நேர்மறை எண்களை உள்ளிடவும்.',
  },
  stepLabel: {
    en: 'Step',
    ta: 'படி',
  },
  chapterLabel: {
    en: 'Chapter',
    ta: 'அத்தியாயம்',
  },
  marksLabel: {
    en: 'Marks',
    ta: 'மதிப்பெண்',
  },
  flowLegendLow: {
    en: 'Low V / High P',
    ta: 'குறைந்த V / அதிக P',
  },
  flowLegendHigh: {
    en: 'High V / Low P',
    ta: 'அதிக V / குறைந்த P',
  },
  flowLegendForce: {
    en: 'Force / Rotation',
    ta: 'விசை / சுழற்சி',
  },
};

export function t(key: string, lang: 'en' | 'ta'): string {
  const entry = UI_TEXT[key];
  return entry ? entry[lang] : key;
}
