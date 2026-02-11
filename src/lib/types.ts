export interface QuestionData {
  id: string;
  stem: string;
  options: string[];
  domain: number;
  task: string;
  type: "single" | "multiple";
  difficulty: string;
  // Only included in results, not during active exam
  correctAnswers?: number[];
  explanation?: string;
}

export interface ExamQuestionState {
  id: string;
  questionId: string;
  position: number;
  selectedAnswers: number[];
  flagged: boolean;
  isCorrect?: boolean;
}

export interface ExamState {
  attemptId: string;
  startedAt: string;
  timeLimitSeconds: number;
  totalQuestions: number;
  questions: QuestionData[];
  answers: Record<number, number[]>; // position -> selected indices
  flags: Set<number>; // positions
  currentIndex: number;
  completedAt?: string;
}

export interface ExamAttemptSummary {
  id: string;
  startedAt: string;
  completedAt: string | null;
  totalScore: number | null;
  rawScore: number | null;
  totalQuestions: number;
  passed: boolean | null;
  domain1Score: number | null;
  domain2Score: number | null;
  domain3Score: number | null;
  domain4Score: number | null;
}

export interface ExamResults {
  attempt: ExamAttemptSummary;
  questions: Array<{
    position: number;
    stem: string;
    options: string[];
    correctAnswers: number[];
    selectedAnswers: number[];
    isCorrect: boolean;
    flagged: boolean;
    domain: number;
    task: string;
    explanation: string;
    type: string;
  }>;
}

export const DOMAIN_NAMES: Record<number, string> = {
  1: "Development with AWS Services",
  2: "Security",
  3: "Deployment",
  4: "Troubleshooting and Optimization",
};

export const DOMAIN_WEIGHTS: Record<number, number> = {
  1: 21, // 32%
  2: 17, // 26%
  3: 16, // 24%
  4: 11, // 18%
};

export const TOTAL_QUESTIONS = 65;
export const TIME_LIMIT_SECONDS = 7800; // 130 minutes
export const PASSING_SCORE = 720;
