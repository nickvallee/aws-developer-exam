"use client";

import { useReducer, useCallback, useEffect, useRef } from "react";

interface QuestionData {
  id: string;
  position: number;
  questionId: string;
  selectedAnswers: number[];
  flagged: boolean;
  stem: string;
  options: string[];
  domain: number;
  task: string;
  type: string;
  difficulty: string;
}

interface ExamSessionState {
  attemptId: string;
  startedAt: string;
  timeLimitSeconds: number;
  totalQuestions: number;
  questions: QuestionData[];
  answers: Record<number, number[]>;
  flags: Record<number, boolean>;
  currentIndex: number;
  paused: boolean;
  totalPausedSeconds: number;
  loading: boolean;
  submitting: boolean;
  submitted: boolean;
}

type ExamAction =
  | { type: "LOAD_EXAM"; payload: ExamSessionState }
  | { type: "SET_ANSWER"; position: number; answers: number[] }
  | { type: "TOGGLE_FLAG"; position: number }
  | { type: "GO_TO_QUESTION"; index: number }
  | { type: "NEXT_QUESTION" }
  | { type: "PREV_QUESTION" }
  | { type: "PAUSE_EXAM"; totalPausedSeconds: number }
  | { type: "RESUME_EXAM"; totalPausedSeconds: number }
  | { type: "START_SUBMIT" }
  | { type: "SUBMIT_COMPLETE" };

function examReducer(
  state: ExamSessionState,
  action: ExamAction
): ExamSessionState {
  switch (action.type) {
    case "LOAD_EXAM":
      return { ...action.payload, loading: false };
    case "SET_ANSWER":
      return {
        ...state,
        answers: { ...state.answers, [action.position]: action.answers },
      };
    case "TOGGLE_FLAG":
      return {
        ...state,
        flags: {
          ...state.flags,
          [action.position]: !state.flags[action.position],
        },
      };
    case "GO_TO_QUESTION":
      return { ...state, currentIndex: action.index };
    case "NEXT_QUESTION":
      return {
        ...state,
        currentIndex: Math.min(
          state.currentIndex + 1,
          state.totalQuestions - 1
        ),
      };
    case "PREV_QUESTION":
      return {
        ...state,
        currentIndex: Math.max(state.currentIndex - 1, 0),
      };
    case "PAUSE_EXAM":
      return { ...state, paused: true, totalPausedSeconds: action.totalPausedSeconds };
    case "RESUME_EXAM":
      return { ...state, paused: false, totalPausedSeconds: action.totalPausedSeconds };
    case "START_SUBMIT":
      return { ...state, submitting: true };
    case "SUBMIT_COMPLETE":
      return { ...state, submitting: false, submitted: true };
    default:
      return state;
  }
}

const initialState: ExamSessionState = {
  attemptId: "",
  startedAt: "",
  timeLimitSeconds: 7800,
  totalQuestions: 65,
  questions: [],
  answers: {},
  flags: {},
  currentIndex: 0,
  paused: false,
  totalPausedSeconds: 0,
  loading: true,
  submitting: false,
  submitted: false,
};

export function useExamSession(attemptId: string) {
  const [state, dispatch] = useReducer(examReducer, initialState);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Load exam data
  useEffect(() => {
    async function loadExam() {
      const res = await fetch(`/api/exam/${attemptId}`);
      if (!res.ok) return;
      const data = await res.json();

      if (data.completedAt) {
        dispatch({
          type: "LOAD_EXAM",
          payload: {
            ...initialState,
            attemptId,
            submitted: true,
            loading: false,
            questions: [],
            answers: {},
            flags: {},
          },
        });
        return;
      }

      const answers: Record<number, number[]> = {};
      const flags: Record<number, boolean> = {};

      for (const q of data.questions) {
        if (q.selectedAnswers && q.selectedAnswers.length > 0) {
          answers[q.position] = q.selectedAnswers;
        }
        if (q.flagged) {
          flags[q.position] = true;
        }
      }

      dispatch({
        type: "LOAD_EXAM",
        payload: {
          attemptId,
          startedAt: data.startedAt,
          timeLimitSeconds: data.timeLimitSeconds,
          totalQuestions: data.totalQuestions,
          questions: data.questions,
          answers,
          flags,
          currentIndex: 0,
          paused: !!data.pausedAt,
          totalPausedSeconds: data.totalPausedSeconds || 0,
          loading: false,
          submitting: false,
          submitted: false,
        },
      });
    }

    loadExam();
  }, [attemptId]);

  // beforeunload guard
  useEffect(() => {
    if (state.loading || state.submitted) return;

    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [state.loading, state.submitted]);

  // Auto-save answer
  const saveAnswer = useCallback(
    (position: number, selectedAnswers: number[], flagged?: boolean) => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(() => {
        fetch(`/api/exam/${attemptId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            position,
            selectedAnswers,
            ...(flagged !== undefined ? { flagged } : {}),
          }),
        });
      }, 300);
    },
    [attemptId]
  );

  const setAnswer = useCallback(
    (position: number, answers: number[]) => {
      dispatch({ type: "SET_ANSWER", position, answers });
      saveAnswer(position, answers);
    },
    [saveAnswer]
  );

  const toggleFlag = useCallback(
    (position: number) => {
      dispatch({ type: "TOGGLE_FLAG", position });
      const newFlagged = !state.flags[position];
      const currentAnswers = state.answers[position] || [];
      fetch(`/api/exam/${attemptId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          position,
          selectedAnswers: currentAnswers,
          flagged: newFlagged,
        }),
      });
    },
    [attemptId, state.flags, state.answers]
  );

  const pauseExam = useCallback(async () => {
    try {
      const res = await fetch(`/api/exam/${attemptId}/pause`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "pause" }),
      });
      if (res.ok) {
        const data = await res.json();
        dispatch({ type: "PAUSE_EXAM", totalPausedSeconds: data.totalPausedSeconds });
      }
    } catch (error) {
      console.error("Pause failed:", error);
    }
  }, [attemptId]);

  const resumeExam = useCallback(async () => {
    try {
      const res = await fetch(`/api/exam/${attemptId}/pause`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resume" }),
      });
      if (res.ok) {
        const data = await res.json();
        dispatch({ type: "RESUME_EXAM", totalPausedSeconds: data.totalPausedSeconds });
      }
    } catch (error) {
      console.error("Resume failed:", error);
    }
  }, [attemptId]);

  const submitExam = useCallback(async () => {
    dispatch({ type: "START_SUBMIT" });
    try {
      const res = await fetch(`/api/exam/${attemptId}/submit`, {
        method: "POST",
      });
      if (res.ok) {
        dispatch({ type: "SUBMIT_COMPLETE" });
        return true;
      }
    } catch (error) {
      console.error("Submit failed:", error);
    }
    return false;
  }, [attemptId]);

  return {
    state,
    dispatch,
    setAnswer,
    toggleFlag,
    pauseExam,
    resumeExam,
    submitExam,
    goToQuestion: (index: number) =>
      dispatch({ type: "GO_TO_QUESTION", index }),
    nextQuestion: () => dispatch({ type: "NEXT_QUESTION" }),
    prevQuestion: () => dispatch({ type: "PREV_QUESTION" }),
  };
}
