export type Theme = "light" | "dark";
export type DisplayMode = "pip" | "inline" | "fullscreen";
export type DeviceType = "mobile" | "tablet" | "desktop" | "unknown";

export type SafeArea = {
  insets: { top: number; bottom: number; left: number; right: number };
};

export type UserAgent = {
  device: { type: DeviceType };
  capabilities: { hover: boolean; touch: boolean };
};

export type OpenAiGlobals = {
  theme: Theme;
  userAgent: UserAgent;
  locale: string;
  maxHeight: number;
  displayMode: DisplayMode;
  safeArea: SafeArea;
  toolInput: Record<string, unknown>;
  toolOutput: Record<string, unknown> | null;
  toolResponseMetadata: Record<string, unknown> | null;
  widgetState: Record<string, unknown> | null;
  setWidgetState: (state: Record<string, unknown>) => Promise<void>;
};

declare global {
  interface Window {
    openai: {
      callTool: (
        name: string,
        args: Record<string, unknown>
      ) => Promise<{ result: string }>;
      sendFollowUpMessage: (args: {
        prompt: string;
        scrollToBottom?: boolean;
      }) => Promise<void>;
      openExternal: (payload: { href: string }) => void;
      requestDisplayMode: (args: {
        mode: DisplayMode;
      }) => Promise<{ mode: DisplayMode }>;
      requestModal: (args: {
        title?: string;
        params?: Record<string, unknown>;
      }) => Promise<unknown>;
      requestClose: () => Promise<void>;
    } & OpenAiGlobals;
  }
}

// Quiz types
export interface QuizQuestion {
  id: number;
  questionText: string;
  answer: string;
  category: string;
  difficulty: string;
}

export interface QuizResult {
  questionId: number;
  questionText: string;
  correctAnswer: string;
  userAnswer: string;
  isCorrect: boolean;
}

export interface QuizSession {
  questions: QuizQuestion[];
  currentIndex: number;
  results: QuizResult[];
  difficulty: string;
  category: string;
}

// Grammar types
export interface GrammarCorrection {
  originalText: string;
  correctedText: string;
  changes: {
    original: string;
    corrected: string;
    explanation: string;
  }[];
  overallScore: number;
}

// Stats types
export interface LearningStats {
  totalSessions: number;
  totalCorrect: number;
  totalIncorrect: number;
  accuracyRate: number;
  byCategory: Record<
    string,
    { correct: number; incorrect: number; accuracy: number }
  >;
  recentSessions: {
    date: string;
    correct: number;
    incorrect: number;
  }[];
}
