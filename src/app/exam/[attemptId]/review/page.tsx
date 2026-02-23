"use client";

import { useParams, useRouter } from "next/navigation";
import { useExamSession } from "@/hooks/useExamSession";
import Timer from "@/components/exam/Timer";
import { useCallback } from "react";
import { DOMAIN_NAMES } from "@/lib/types";

export default function ReviewPage() {
  const params = useParams();
  const router = useRouter();
  const attemptId = params.attemptId as string;
  const { state, submitExam } = useExamSession(attemptId);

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
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    );
  }

  const answeredCount = Object.keys(state.answers).filter(
    (k) => state.answers[parseInt(k)]?.length > 0
  ).length;
  const flaggedCount = Object.values(state.flags).filter(Boolean).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-sm font-semibold text-gray-900">
              Review - AWS Developer Associate Practice Exam
            </h1>
            <p className="text-xs text-gray-500">
              {answeredCount} answered &middot; {flaggedCount} flagged &middot;{" "}
              {state.totalQuestions - answeredCount} unanswered
            </p>
          </div>
          <Timer
            startedAt={state.startedAt}
            timeLimitSeconds={state.timeLimitSeconds}
            totalPausedSeconds={state.totalPausedSeconds}
            paused={state.paused}
            onTimeUp={handleTimeUp}
          />
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-4 py-3 font-semibold text-gray-600">
                  #
                </th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">
                  Domain
                </th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">
                  Status
                </th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">
                  Flagged
                </th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {state.questions.map((q, i) => {
                const isAnswered =
                  state.answers[q.position]?.length > 0;
                const isFlagged = state.flags[q.position] === true;

                return (
                  <tr
                    key={q.id}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="px-4 py-2 text-gray-900 font-medium">
                      {i + 1}
                    </td>
                    <td className="px-4 py-2 text-gray-600 text-xs">
                      {DOMAIN_NAMES[q.domain]}
                    </td>
                    <td className="px-4 py-2">
                      {isAnswered ? (
                        <span className="text-blue-600 font-medium">
                          Answered
                        </span>
                      ) : (
                        <span className="text-gray-400">Unanswered</span>
                      )}
                    </td>
                    <td className="px-4 py-2">
                      {isFlagged && (
                        <span className="text-orange-500 font-medium">
                          Flagged
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2">
                      <button
                        onClick={() => {
                          router.push(`/exam/${attemptId}#q${i}`);
                          // Navigate back and go to this question
                          // Using a workaround: store in sessionStorage
                          sessionStorage.setItem(
                            "examGoToQuestion",
                            String(i)
                          );
                          router.push(`/exam/${attemptId}`);
                        }}
                        className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                      >
                        Go to Question
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex gap-3 justify-between">
          <button
            onClick={() => router.push(`/exam/${attemptId}`)}
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
          >
            Back to Exam
          </button>
          <button
            onClick={handleSubmit}
            disabled={state.submitting}
            className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
          >
            {state.submitting ? "Submitting..." : "Submit Exam"}
          </button>
        </div>
      </div>
    </div>
  );
}
