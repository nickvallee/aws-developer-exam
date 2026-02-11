import { prisma } from "@/lib/db";
import Link from "next/link";
import AttemptList from "@/components/dashboard/AttemptList";
import ScoreTrend from "@/components/dashboard/ScoreTrend";
import DomainSummary from "@/components/dashboard/DomainSummary";
import StartExamButton from "@/components/dashboard/StartExamButton";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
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

  const completedAttempts = attempts.filter((a) => a.completedAt !== null);
  const inProgressAttempt = attempts.find((a) => a.completedAt === null);

  const serialized = attempts.map((a) => ({
    ...a,
    startedAt: a.startedAt.toISOString(),
    completedAt: a.completedAt?.toISOString() ?? null,
  }));

  const completedSerialized = serialized.filter(
    (a) => a.completedAt !== null
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              AWS Developer Associate Exam Simulator
            </h1>
            <p className="text-sm text-gray-500">DVA-C02 Practice Exams</p>
          </div>
          <Link
            href="/history"
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            Full History
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-gray-900 text-lg">
                Practice Exam
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                65 questions &middot; 130 minutes &middot; Passing score: 720/1000
              </p>
            </div>
            <div className="flex gap-3">
              {inProgressAttempt && (
                <Link
                  href={`/exam/${inProgressAttempt.id}`}
                  className="px-5 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 font-medium text-sm"
                >
                  Resume Exam
                </Link>
              )}
              <StartExamButton />
            </div>
          </div>
        </div>

        {completedAttempts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <ScoreTrend attempts={completedSerialized} />
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <DomainSummary attempts={completedAttempts} />
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">
            Recent Attempts
          </h3>
          <AttemptList attempts={serialized} />
        </div>
      </div>
    </div>
  );
}
