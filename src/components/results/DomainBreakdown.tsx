import { DOMAIN_NAMES } from "@/lib/types";

interface DomainBreakdownProps {
  domain1Score: number;
  domain2Score: number;
  domain3Score: number;
  domain4Score: number;
}

export default function DomainBreakdown({
  domain1Score,
  domain2Score,
  domain3Score,
  domain4Score,
}: DomainBreakdownProps) {
  const domains = [
    { num: 1, score: domain1Score },
    { num: 2, score: domain2Score },
    { num: 3, score: domain3Score },
    { num: 4, score: domain4Score },
  ];

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-gray-900">Domain Breakdown</h3>
      {domains.map((d) => (
        <div key={d.num} className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-gray-700">{DOMAIN_NAMES[d.num]}</span>
            <span className="font-medium text-gray-900">{d.score}%</span>
          </div>
          <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                d.score >= 70 ? "bg-green-500" : d.score >= 50 ? "bg-yellow-500" : "bg-red-500"
              }`}
              style={{ width: `${d.score}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
