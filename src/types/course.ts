export type Difficulty = 'متوسط' | 'صعب' | 'متقدم جداً';

export interface McqQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  difficulty: Difficulty;
  topic: string;
  isHighYield?: boolean;
}

export interface TrueFalseQuestion {
  id: string;
  statement: string;
  isTrue: boolean;
  explanation: string;
  difficulty: Difficulty;
  topic: string;
  isHighYield?: boolean;
}

export interface AppliedExample {
  id: string;
  title: string;
  category: string;
  scenario: string;
  question: string;
  solutionSteps: string[];
  keyTakeaway: string;
}

export interface EssayPoint {
  heading: string;
  detail: string;
}

export interface EssayQuestion {
  id: string;
  question: string;
  difficulty: Difficulty;
  expectedImportance: string;
  modelAnswerIntro: string;
  keyPoints: EssayPoint[];
  conclusion: string;
  examTips: string;
}

export interface DefinitionItem {
  id: string;
  term: string;
  englishTerm?: string;
  definition: string;
  distinction?: string;
}

export interface EnumerationEntry {
  label: string;
  detail?: string;
}

export interface EnumerationItem {
  id: string;
  title: string;
  count: number;
  items: EnumerationEntry[];
  note?: string;
}

export interface KeyFormula {
  title: string;
  formula: string;
  note: string;
}

export interface ChapterData {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  sourceDocName: string;
  pageCount: number;
  summaryPoints: string[];
  keyFormulas?: KeyFormula[];
  mcqs: McqQuestion[];
  trueFalse: TrueFalseQuestion[];
  appliedExamples: AppliedExample[];
  essays: EssayQuestion[];
  definitions: DefinitionItem[];
  enumerations: EnumerationItem[];
}

export interface StoredPdfDocument {
  id: string;
  name: string;
  size: number;
  chapterId: string;
  uploadedAt: string;
  notes: string;
  reviewed: boolean;
  data: ArrayBuffer;
}

export interface OfficialExamBranch {
  label: string; // أ، ب، ج، د، هـ
  prompt: string;
  modelAnswer: string[]; // نقاط أو 5 أسطر مركزة
  gradingKey?: string;
}

export interface OfficialExamMcq {
  number: number;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface OfficialExamTrueFalse {
  number: number;
  statement: string;
  isTrue: boolean;
  explanation: string;
}

export interface OfficialExamPaper {
  id: string;
  modelNumber: number;
  title: string;
  focusArea: string;
  courseName: string;
  instructorName: string;
  duration: string;
  totalMarks: number;
  generalNote: string;
  q1: {
    title: string;
    marks: number;
    instruction: string;
    branches: OfficialExamBranch[];
  };
  q2: {
    title: string;
    marks: number;
    instruction: string;
    branches: OfficialExamBranch[];
  };
  q3: {
    title: string;
    marks: number;
    questions: OfficialExamMcq[];
  };
  q4: {
    title: string;
    marks: number;
    questions: OfficialExamTrueFalse[];
  };
}

export type ActiveTab =
  | 'overview'
  | 'finalexams'
  | 'mcq'
  | 'truefalse'
  | 'examples'
  | 'essays'
  | 'glossary'
  | 'pdfs'
  | 'mockexam';
