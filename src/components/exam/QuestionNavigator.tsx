"use client";

interface QuestionNavigatorProps {
  totalQuestions: number;
  currentIndex: number;
  answers: Record<number, number[]>;
  flags: Record<number, boolean>;
  onNavigate: (index: number) => void;
}

export default function QuestionNavigator({
  totalQuestions,
  currentIndex,
  answers,
  flags,
  onNavigate,
}: QuestionNavigatorProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
        Questions
      </h3>
      <div className="grid grid-cols-5 gap-1.5">
        {Array.from({ length: totalQuestions }, (_, i) => {
          const isAnswered =
            answers[i] !== undefined && answers[i].length > 0;
          const isFlagged = flags[i] === true;
          const isCurrent = i === currentIndex;

          return (
            <button
              key={i}
              onClick={() => onNavigate(i)}
              className={`
                w-9 h-9 text-xs font-medium rounded transition-colors
                ${isCurrent ? "ring-2 ring-gray-900 ring-offset-1" : ""}
                ${
                  isAnswered
                    ? "bg-blue-500 text-white"
                    : "bg-gray-200 text-gray-600"
                }
                ${isFlagged ? "ring-2 ring-orange-400 ring-offset-1" : ""}
                hover:opacity-80
              `}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-3 text-xs text-gray-500 pt-2">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-gray-200 inline-block" />{" "}
          Unanswered
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-blue-500 inline-block" />{" "}
          Answered
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded ring-2 ring-orange-400 inline-block" />{" "}
          Flagged
        </span>
      </div>
    </div>
  );
}
