"use client";

interface QuestionDisplayProps {
  position: number;
  stem: string;
  options: string[];
  type: string;
  selectedAnswers: number[];
  onAnswer: (answers: number[]) => void;
}

export default function QuestionDisplay({
  position,
  stem,
  options,
  type,
  selectedAnswers,
  onAnswer,
}: QuestionDisplayProps) {
  const isSingle = type === "single";

  const handleSingleSelect = (index: number) => {
    onAnswer([index]);
  };

  const handleMultiSelect = (index: number) => {
    const current = [...selectedAnswers];
    const pos = current.indexOf(index);
    if (pos >= 0) {
      current.splice(pos, 1);
    } else {
      current.push(index);
    }
    onAnswer(current.sort());
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <span className="shrink-0 bg-gray-800 text-white text-sm font-bold rounded-full w-8 h-8 flex items-center justify-center mt-0.5">
          {position + 1}
        </span>
        <p className="text-gray-900 text-lg leading-relaxed whitespace-pre-wrap">
          {stem}
        </p>
      </div>

      <div className="space-y-3 pl-11">
        {options.map((option, index) => {
          const isSelected = selectedAnswers.includes(index);
          const letter = String.fromCharCode(65 + index);

          return (
            <label
              key={index}
              className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors ${
                isSelected
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
              }`}
            >
              <input
                type={isSingle ? "radio" : "checkbox"}
                name={`question-${position}`}
                checked={isSelected}
                onChange={() =>
                  isSingle
                    ? handleSingleSelect(index)
                    : handleMultiSelect(index)
                }
                className="mt-1 shrink-0"
              />
              <span className="text-gray-700">
                <span className="font-semibold mr-2">{letter}.</span>
                {option}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
