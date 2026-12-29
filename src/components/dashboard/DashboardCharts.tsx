"use client";

import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getReportsOverTime,
  getCategoryDistribution,
  getResponseTimeData,
} from "@/lib/dashboardService";
import { cn } from "@/lib/utils";

const axis = {
  tick: { fill: "var(--faint)", fontSize: 12 },
  tickLine: false,
  axisLine: false,
};

const tooltip = {
  cursor: { fill: "var(--subtle)" },
  contentStyle: {
    background: "var(--surface)",
    border: "1px solid var(--line)",
    borderRadius: 8,
    color: "var(--ink)",
    fontSize: 12,
  },
};

export function DashboardCharts() {
  const [reportsData, setReportsData] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [responseTimeData, setResponseTimeData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchChartData() {
      try {
        setLoading(true);
        const [reports, categories, responseTime] = await Promise.all([
          getReportsOverTime(),
          getCategoryDistribution(),
          getResponseTimeData(),
        ]);

        setReportsData(reports);
        setCategoryData(categories);
        setResponseTimeData(responseTime);
      } catch (error) {
        console.error("Error fetching chart data:", error);
        // Fallback data if API fails
        setReportsData([
          { month: "Jan", resolved: 0, pending: 0, total: 0 },
          { month: "Feb", resolved: 0, pending: 0, total: 0 },
          { month: "Mar", resolved: 0, pending: 0, total: 0 },
        ]);
        setCategoryData([{ name: "No Data", value: 100, color: "#9CA3AF" }]);
        setResponseTimeData([
          { day: "Mon", avgTime: 0 },
          { day: "Tue", avgTime: 0 },
          { day: "Wed", avgTime: 0 },
        ]);
      } finally {
        setLoading(false);
      }
    }

    fetchChartData();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Card
            key={i}
            className={cn("animate-pulse p-5", i !== 2 && "xl:col-span-2")}
          >
            <div className="h-4 w-1/3 rounded bg-subtle" />
            <div className="mt-4 h-64 rounded bg-subtle" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <Card className="min-w-0 xl:col-span-2">
        <CardHeader>
          <CardTitle>Reports over time</CardTitle>
        </CardHeader>
        <CardContent>
          {reportsData.length === 0 ? (
            <p className="text-sm text-faint">No reports yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={reportsData} margin={{ left: -20 }}>
                <CartesianGrid stroke="var(--line)" vertical={false} />
                <XAxis dataKey="month" {...axis} />
                <YAxis allowDecimals={false} {...axis} />
                <Tooltip {...tooltip} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: 12 }}
                />
                <Bar
                  dataKey="resolved"
                  fill="var(--success)"
                  name="Resolved"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={48}
                />
                <Bar
                  dataKey="pending"
                  fill="var(--accent)"
                  name="Pending"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Issue categories</CardTitle>
        </CardHeader>
        <CardContent>
          {categoryData.length === 0 ? (
            <p className="text-sm text-faint">No reports yet.</p>
          ) : (
            <ul className="space-y-4">
              {categoryData.map((category) => (
                <li key={category.name}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className="capitalize text-ink">{category.name}</span>
                    <span className="tabular-nums text-faint">
                      {category.value}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-subtle">
                    <div
                      className="h-2 rounded-full bg-primary"
                      style={{ width: `${category.value}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card className="min-w-0 xl:col-span-3">
        <CardHeader>
          <CardTitle>Average response time (hours)</CardTitle>
        </CardHeader>
        <CardContent>
          {!responseTimeData.some((d) => d.avgTime > 0) ? (
            <p className="text-sm text-faint">
              No reports from the last 7 days have been resolved yet.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={responseTimeData} margin={{ left: -20 }}>
                <CartesianGrid stroke="var(--line)" vertical={false} />
                <XAxis dataKey="day" {...axis} />
                <YAxis {...axis} />
                <Tooltip {...tooltip} />
                <Line
                  type="monotone"
                  dataKey="avgTime"
                  name="Average hours"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  dot={{ fill: "var(--primary)", r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
