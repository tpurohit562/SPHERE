export enum ViewState {
  LOGIN = 'LOGIN',
  DASHBOARD = 'DASHBOARD',
  LOADING = 'LOADING',
  CONTENT = 'CONTENT',
}

export interface User {
  name: string;
  phoneNumber: string;
  score: number;
  badges: string[];
}

export interface MindMapNode {
  name: string;
  children?: MindMapNode[];
}

export interface MatchPair {
  id: number;
  term: string;
  definition: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number; // Index of correct option
  hint: string;
  explanation: string;
}

export interface QuestionBankItem {
  type: 'theory' | 'problem' | 'program';
  question: string;
  solution: string;
}

export interface GeneratedContent {
  topic: string;
  theory: string; // Markdown/Text
  mindMap: MindMapNode;
  matchPairs: MatchPair[];
  quiz: QuizQuestion[];
  questionBank: QuestionBankItem[];
}
