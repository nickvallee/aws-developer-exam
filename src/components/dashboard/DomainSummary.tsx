import { DOMAIN_NAMES } from "@/lib/types";

interface Attempt {
  domain1Score: number | null;
  domain2Score: number | null;
  domain3Score: number | null;
  domain4Score: number | null;
}

export default function DomainSummary({ attempts }: { attempts: Attempt[] }) {
  if (attempts.length === 0) return null;

  // Average each domain across all attempts
  const domainAvgs: Record<number, number> = {};
  for (const d of [1, 2, 3, 4]) {
    const key = `domain${d}Score` as keyof Attempt;
    const scores = attempts
      .map((a) => a[key] as number | null)
      .filter((s): s is number => s !== null);
    domainAvgs[d] =
      scores.length > 0
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        : 0;
  }

  // Sort by score ascending so weakest domain is first
  const sorted = Object.entries(domainAvgs).sort(
    ([, a], [, b]) => a - b
  );

  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-gray-900">
        Domain Performance (avg across {attempts.length} exam
        {attempts.length !== 1 ? "s" : ""})
      </h3>
      <div className="space-y-3">
        {sorted.map(([domain, avg]) => {
          const d = parseInt(domain);
          return (
            <div key={d} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">{DOMAIN_NAMES[d]}</span>
                <span
                  className={`font-medium ${
                    avg >= 70
                      ? "text-green-700"
                      : avg >= 50
                        ? "text-yellow-700"
                        : "text-red-700"
                  }`}
                >
                  {avg}%
                  {avg < 70 && (
                    <span className="ml-1 text-xs text-red-500">
                      Needs work
                    </span>
                  )}
                </span>
              </div>
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    avg >= 70
                      ? "bg-green-500"
                      : avg >= 50
                        ? "bg-yellow-500"
                        : "bg-red-500"
                  }`}
                  style={{ width: `${avg}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
