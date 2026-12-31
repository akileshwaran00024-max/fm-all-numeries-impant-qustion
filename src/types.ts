export type Language = 'en' | 'ta';

export type ChapterId = 'ch1' | 'ch2' | 'ch3' | 'ch4' | 'ch5' | 'solver-hub';

export type ViewMode = '3d' | '2d' | 'split';

export type RightPanelTab = 'qa' | 'controls' | 'solver';

export interface BilingualText {
  en: string;
  ta: string;
}

export interface WalkthroughStep {
  id: string;
  title: BilingualText;
  description: BilingualText;
  focusPart: string;
  formula?: string;
}

export interface ParamDefinition {
  key: string;
  label: BilingualText;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  group?: string;
}

export interface SubMode3D {
  id: string;
  label: BilingualText;
  walkthrough: WalkthroughStep[];
}

export interface SubMode2D {
  id: string;
  label: BilingualText;
}

export interface ChapterConfig {
  id: Exclude<ChapterId, 'solver-hub'>;
  number: number;
  shortTitle: BilingualText;
  title: BilingualText;
  subtitle: BilingualText;
  modes3D: SubMode3D[];
  modes2D: SubMode2D[];
  params: ParamDefinition[];
}

export interface QuestionStep {
  stepNumber: number;
  heading: BilingualText;
  explanation: BilingualText;
  formula?: string;
  formulaTone?: 'formula' | 'law' | 'answer';
}

export interface QuestionItem {
  id: string;
  chapterId: Exclude<ChapterId, 'solver-hub'>;
  marks: string;
  topic: BilingualText;
  question: BilingualText;
  keyFormula: string;
  steps: QuestionStep[];
  finalAnswer?: {
    label: BilingualText;
    latex: string;
  };
}

export interface SolverInputField {
  key: string;
  label: BilingualText;
  unit: string;
  defaultValue: number;
  min?: number;
  max?: number;
  step?: number;
}

export interface SolverStepResult {
  stepNumber: number;
  category: 'given' | 'formula' | 'substitution' | 'calculation' | 'answer';
  title: BilingualText;
  description: BilingualText;
  latex: string;
}

export interface SolverResult {
  steps: SolverStepResult[];
  summaryLabel: BilingualText;
  summaryValue: string;
  summaryUnit: string;
  warning?: BilingualText;
  syncToParams?: Record<string, number>;
}

export interface SolverDefinition {
  id: string;
  chapterId: Exclude<ChapterId, 'solver-hub'>;
  title: BilingualText;
  subtitle: BilingualText;
  formulaPreview: string;
  inputs: SolverInputField[];
  solve: (values: Record<string, number>) => SolverResult;
}

export interface Label3DItem {
  id: string;
  text: string;
  x: number;
  y: number;
  visible: boolean;
  tone: 'blue' | 'orange' | 'green' | 'amber' | 'slate';
}
