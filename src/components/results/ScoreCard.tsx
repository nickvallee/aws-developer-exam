import { PASSING_SCORE } from "@/lib/types";

interface ScoreCardProps {
  totalScore: number;
  rawScore: number;
  totalQuestions: number;
  passed: boolean;
}

export default function ScoreCard({
  totalScore,
  rawScore,
  totalQuestions,
  passed,
}: ScoreCardProps) {
  return (
    <div
      className={`rounded-xl p-6 border-2 ${
        passed
          ? "bg-green-50 border-green-300"
          : "bg-red-50 border-red-300"
      }`}
    >
      <div className="text-center">
        <div
          className={`text-5xl font-bold mb-2 ${
            passed ? "text-green-700" : "text-red-700"
          }`}
        >
          {totalScore}
        </div>
        <div className="text-sm text-gray-600 mb-3">
          out of 1000 (passing: {PASSING_SCORE})
        </div>
        <div
          className={`inline-block px-4 py-1 rounded-full text-sm font-bold ${
            passed
              ? "bg-green-200 text-green-800"
              : "bg-red-200 text-red-800"
          }`}
        >
          {passed ? "PASS" : "FAIL"}
        </div>
        <div className="mt-3 text-gray-600 text-sm">
          {rawScore} / {totalQuestions} correct (
          {Math.round((rawScore / totalQuestions) * 100)}%)
        </div>
      </div>
    </div>
  );
}
