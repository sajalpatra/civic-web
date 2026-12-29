import { Card } from "@/components/ui/card";

const statuses = [
  { key: "draft", label: "Draft", color: "var(--faint)" },
  { key: "submitted", label: "Submitted", color: "var(--primary)" },
  { key: "in_progress", label: "In progress", color: "var(--warning)" },
  { key: "resolved", label: "Resolved", color: "var(--success)" },
  { key: "closed", label: "Closed", color: "var(--line-strong)" },
];

export default function StatusBarChart({ stats }: { stats: any }) {
  const totalReports = Object.values(stats).reduce<number>(
    (sum, value) => sum + (Number(value) || 0),
    0
  );

  return (
    <Card className="p-5">
      <h2 className="text-base font-semibold text-ink">Report status</h2>
      <p className="mt-1 text-sm text-faint">Total reports: {totalReports}</p>
      <ul className="mt-5 space-y-4">
        {statuses.map(({ key, label, color }) => {
          const count = Number(stats[key]) || 0;
          return (
            <li key={key}>
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="text-ink">{label}</span>
                <span className="tabular-nums text-faint">{count}</span>
              </div>
              <div className="h-2 rounded-full bg-subtle">
                <div
                  className="h-2 rounded-full"
                  style={{
                    width: totalReports
                      ? `${(count / totalReports) * 100}%`
                      : 0,
                    backgroundColor: color,
                  }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
