import Link from "next/link";

interface Attempt {
  id: string;
  startedAt: string;
  completedAt: string | null;
  totalScore: number | null;
  rawScore: number | null;
  totalQuestions: number;
  passed: boolean | null;
}

export default function AttemptList({ attempts }: { attempts: Attempt[] }) {
  if (attempts.length === 0) {
    return (
      <p className="text-gray-500 text-sm">
        No exam attempts yet. Start your first practice exam!
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="text-left px-4 py-3 font-semibold text-gray-600">
              Date
            </th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600">
              Score
            </th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600">
              Raw
            </th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600">
              Result
            </th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {attempts.map((a) => (
            <tr
              key={a.id}
              className="border-b border-gray-100 hover:bg-gray-50"
            >
              <td className="px-4 py-3 text-gray-700">
                {a.completedAt
                  ? new Date(a.completedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })
                  : "In progress"}
              </td>
              <td className="px-4 py-3 font-medium text-gray-900">
                {a.totalScore ?? "—"}
              </td>
              <td className="px-4 py-3 text-gray-600">
                {a.rawScore !== null
                  ? `${a.rawScore}/${a.totalQuestions}`
                  : "—"}
              </td>
              <td className="px-4 py-3">
                {a.passed !== null ? (
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${
                      a.passed
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {a.passed ? "PASS" : "FAIL"}
                  </span>
                ) : (
                  "—"
                )}
              </td>
              <td className="px-4 py-3">
                {a.completedAt ? (
                  <Link
                    href={`/exam/${a.id}/results`}
                    className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                  >
                    View Results
                  </Link>
                ) : (
                  <Link
                    href={`/exam/${a.id}`}
                    className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                  >
                    Continue
                  </Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
