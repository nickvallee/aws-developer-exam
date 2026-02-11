import { PASSING_SCORE } from "@/lib/types";

interface Attempt {
  id: string;
  totalScore: number | null;
  completedAt: string | null;
}

export default function ScoreTrend({ attempts }: { attempts: Attempt[] }) {
  if (attempts.length === 0) return null;

  const scores = attempts
    .filter((a) => a.totalScore !== null)
    .reverse(); // oldest first for chart

  const maxScore = 1000;

  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-gray-900">Score Trend</h3>
      <div className="flex items-end gap-2 h-40">
        {scores.map((a, i) => {
          const height = ((a.totalScore ?? 0) / maxScore) * 100;
          const passing = (a.totalScore ?? 0) >= PASSING_SCORE;

          return (
            <div
              key={a.id}
              className="flex-1 flex flex-col items-center gap-1"
            >
              <span className="text-xs text-gray-600 font-medium">
                {a.totalScore}
              </span>
              <div
                className={`w-full rounded-t-md transition-all ${
                  passing ? "bg-green-500" : "bg-red-400"
                }`}
                style={{ height: `${height}%`, minHeight: "4px" }}
              />
              <span className="text-xs text-gray-400">#{i + 1}</span>
            </div>
          );
        })}
      </div>
      <div className="relative h-0.5 bg-gray-200">
        <div
          className="absolute left-0 right-0 border-t-2 border-dashed border-green-400"
          style={{ top: 0 }}
        />
        <span className="absolute right-0 -top-4 text-xs text-green-600">
          Pass: {PASSING_SCORE}
        </span>
      </div>
    </div>
  );
}
