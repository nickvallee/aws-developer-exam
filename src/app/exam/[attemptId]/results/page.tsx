import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import ScoreCard from "@/components/results/ScoreCard";
import DomainBreakdown from "@/components/results/DomainBreakdown";
import Link from "next/link";
import { DOMAIN_NAMES } from "@/lib/types";

export default async function ResultsPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;

  const attempt = await prisma.examAttempt.findUnique({
    where: { id: attemptId },
    include: {
      questions: {
        include: { question: true },
        orderBy: { position: "asc" },
      },
    },
  });

  if (!attempt || !attempt.completedAt) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-lg font-bold text-gray-900">Exam Results</h1>
          <Link
            href="/"
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            Back to Dashboard
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {/* Score + Domain breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ScoreCard
            totalScore={attempt.totalScore!}
            rawScore={attempt.rawScore!}
            totalQuestions={attempt.totalQuestions}
            passed={attempt.passed!}
          />
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <DomainBreakdown
              domain1Score={attempt.domain1Score ?? 0}
              domain2Score={attempt.domain2Score ?? 0}
              domain3Score={attempt.domain3Score ?? 0}
              domain4Score={attempt.domain4Score ?? 0}
            />
          </div>
        </div>

        {/* Question-by-question review */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">
            Question Review
          </h3>
          <div className="space-y-6">
            {attempt.questions.map((eq) => {
              const options: string[] = JSON.parse(eq.question.options);
              const correctAnswers: number[] = JSON.parse(
                eq.question.correctAnswers
              );
              const selectedAnswers: number[] = eq.selectedAnswers
                ? JSON.parse(eq.selectedAnswers)
                : [];

              return (
                <div
                  key={eq.id}
                  className={`p-4 rounded-lg border-2 ${
                    eq.isCorrect
                      ? "border-green-200 bg-green-50/50"
                      : "border-red-200 bg-red-50/50"
                  }`}
                >
                  <div className="flex items-start gap-3 mb-3">
                    <span
                      className={`shrink-0 text-sm font-bold rounded-full w-7 h-7 flex items-center justify-center ${
                        eq.isCorrect
                          ? "bg-green-600 text-white"
                          : "bg-red-600 text-white"
                      }`}
                    >
                      {eq.position + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-900 text-sm whitespace-pre-wrap mb-1">
                        {eq.question.stem}
                      </p>
                      <span className="text-xs text-gray-500">
                        {DOMAIN_NAMES[eq.question.domain]} &middot; Task{" "}
                        {eq.question.task}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 pl-10">
                    {options.map((opt, idx) => {
                      const isCorrect = correctAnswers.includes(idx);
                      const isSelected = selectedAnswers.includes(idx);
                      const letter = String.fromCharCode(65 + idx);

                      return (
                        <div
                          key={idx}
                          className={`text-sm px-3 py-1.5 rounded ${
                            isCorrect && isSelected
                              ? "bg-green-200 text-green-900 font-medium"
                              : isCorrect
                                ? "bg-green-100 text-green-800"
                                : isSelected
                                  ? "bg-red-200 text-red-900"
                                  : "text-gray-600"
                          }`}
                        >
                          <span className="font-semibold mr-1">
                            {letter}.
                          </span>
                          {opt}
                          {isCorrect && " ✓"}
                          {isSelected && !isCorrect && " ✗"}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-3 pl-10 text-sm text-gray-700 bg-white/60 rounded p-3">
                    <span className="font-semibold">Explanation:</span>{" "}
                    {eq.question.explanation}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
