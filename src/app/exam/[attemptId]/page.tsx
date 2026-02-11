"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { useExamSession } from "@/hooks/useExamSession";
import Timer from "@/components/exam/Timer";
import QuestionDisplay from "@/components/exam/QuestionDisplay";
import QuestionNavigator from "@/components/exam/QuestionNavigator";
import ExamControls from "@/components/exam/ExamControls";

export default function ExamPage() {
  const params = useParams();
  const router = useRouter();
  const attemptId = params.attemptId as string;
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    state,
    setAnswer,
    toggleFlag,
    submitExam,
    goToQuestion,
    nextQuestion,
    prevQuestion,
  } = useExamSession(attemptId);

  const handleSubmit = useCallback(async () => {
    const success = await submitExam();
    if (success) {
      router.push(`/exam/${attemptId}/results`);
    }
  }, [submitExam, router, attemptId]);

  const handleTimeUp = useCallback(() => {
    handleSubmit();
  }, [handleSubmit]);

  if (state.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading exam...</div>
      </div>
    );
  }

  if (state.submitted) {
    router.push(`/exam/${attemptId}/results`);
    return null;
  }

  const currentQuestion = state.questions[state.currentIndex];
  if (!currentQuestion) return null;

  const answeredCount = Object.keys(state.answers).filter(
    (k) => state.answers[parseInt(k)]?.length > 0
  ).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-sm font-semibold text-gray-900">
              AWS Developer Associate Practice Exam
            </h1>
            <p className="text-xs text-gray-500">
              Question {state.currentIndex + 1} of {state.totalQuestions}{" "}
              &middot; {answeredCount} answered
            </p>
          </div>
          <Timer
            startedAt={state.startedAt}
            timeLimitSeconds={state.timeLimitSeconds}
            onTimeUp={handleTimeUp}
          />
        </div>
      </header>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 py-6 flex gap-6">
        {/* Question area */}
        <div className="flex-1 min-w-0">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <QuestionDisplay
              position={currentQuestion.position}
              stem={currentQuestion.stem}
              options={currentQuestion.options}
              type={currentQuestion.type}
              selectedAnswers={
                state.answers[currentQuestion.position] || []
              }
              onAnswer={(answers) =>
                setAnswer(currentQuestion.position, answers)
              }
            />
          </div>

          <div className="mt-4">
            <ExamControls
              currentIndex={state.currentIndex}
              totalQuestions={state.totalQuestions}
              isFlagged={state.flags[currentQuestion.position] === true}
              onPrev={prevQuestion}
              onNext={nextQuestion}
              onFlag={() => toggleFlag(currentQuestion.position)}
              onReview={() => router.push(`/exam/${attemptId}/review`)}
              onEndExam={() => setShowConfirm(true)}
            />
          </div>
        </div>

        {/* Navigator sidebar */}
        <div className="hidden lg:block w-64 shrink-0">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sticky top-20">
            <QuestionNavigator
              totalQuestions={state.totalQuestions}
              currentIndex={state.currentIndex}
              answers={state.answers}
              flags={state.flags}
              onNavigate={goToQuestion}
            />
          </div>
        </div>
      </div>

      {/* Submit confirmation modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md mx-4 shadow-xl">
            <h2 className="text-lg font-bold text-gray-900 mb-2">
              End Exam?
            </h2>
            <p className="text-gray-600 mb-1">
              You have answered {answeredCount} of {state.totalQuestions}{" "}
              questions.
            </p>
            {answeredCount < state.totalQuestions && (
              <p className="text-orange-600 text-sm mb-4">
                {state.totalQuestions - answeredCount} questions are
                unanswered and will be marked incorrect.
              </p>
            )}
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Continue Exam
              </button>
              <button
                onClick={handleSubmit}
                disabled={state.submitting}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {state.submitting ? "Submitting..." : "Submit Exam"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
