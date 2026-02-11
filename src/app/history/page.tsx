import { prisma } from "@/lib/db";
import Link from "next/link";
import AttemptList from "@/components/dashboard/AttemptList";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const attempts = await prisma.examAttempt.findMany({
    orderBy: { startedAt: "desc" },
    select: {
      id: true,
      startedAt: true,
      completedAt: true,
      totalScore: true,
      rawScore: true,
      totalQuestions: true,
      passed: true,
      domain1Score: true,
      domain2Score: true,
      domain3Score: true,
      domain4Score: true,
    },
  });

  const serialized = attempts.map((a) => ({
    ...a,
    startedAt: a.startedAt.toISOString(),
    completedAt: a.completedAt?.toISOString() ?? null,
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-lg font-bold text-gray-900">Exam History</h1>
          <Link
            href="/"
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            Back to Dashboard
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <AttemptList attempts={serialized} />
        </div>
      </div>
    </div>
  );
}
