"use client";

interface ExamControlsProps {
  currentIndex: number;
  totalQuestions: number;
  isFlagged: boolean;
  onPrev: () => void;
  onNext: () => void;
  onFlag: () => void;
  onReview: () => void;
  onEndExam: () => void;
}

export default function ExamControls({
  currentIndex,
  totalQuestions,
  isFlagged,
  onPrev,
  onNext,
  onFlag,
  onReview,
  onEndExam,
}: ExamControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        onClick={onPrev}
        disabled={currentIndex === 0}
        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        Previous
      </button>

      <button
        onClick={onNext}
        disabled={currentIndex === totalQuestions - 1}
        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        Next
      </button>

      <button
        onClick={onFlag}
        className={`px-4 py-2 rounded-lg transition-colors ${
          isFlagged
            ? "bg-orange-400 text-white hover:bg-orange-500"
            : "bg-gray-200 text-gray-700 hover:bg-gray-300"
        }`}
      >
        {isFlagged ? "Unflag" : "Flag"}
      </button>

      <div className="flex-1" />

      <button
        onClick={onReview}
        className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors"
      >
        Review All
      </button>

      <button
        onClick={onEndExam}
        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
      >
        End Exam
      </button>
    </div>
  );
}
