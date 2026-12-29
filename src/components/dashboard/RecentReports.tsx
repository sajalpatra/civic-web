"use client";

import { useState, useEffect, useRef } from "react";
import { Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import ReportDetailsModal from "@/components/ReportDetailsModal";
import { cleanAddress, cleanTitle, cn, formatDate } from "@/lib/utils";
import { Badge, statusTone, type BadgeTone } from "@/components/ui/badge";
import {
  getRecentReports,
  searchReports,
  updateReportStatus,
  assignReport,
  addReportComment,
  Report,
} from "@/lib/dashboardService";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/contexts/AuthContext";

const statusSelectTones: Record<BadgeTone, string> = {
  neutral: "bg-subtle text-muted",
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

const priorityTone = (priority: string): BadgeTone => {
  if (priority === "urgent" || priority === "high") return "danger";
  if (priority === "medium") return "warning";
  return "neutral";
};

const columns = [
  "ID",
  "Report",
  "Reporter",
  "Category",
  "Status",
  "Priority",
  "Actions",
];

export default function RecentReports({ query = "" }: { query?: string }) {
  const { user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const section = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchReports() {
      try {
        setLoading(true);
        const data = query
          ? await searchReports(query)
          : await getRecentReports(10);
        if (!cancelled) setReports(data);
      } catch (error) {
        console.error("Error fetching reports:", error);
        toast.error("Failed to load reports", "Please try again later");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchReports();
    return () => {
      cancelled = true;
    };
  }, [query]);

  // Bring search results into view, as the list sits below the charts
  useEffect(() => {
    if (query && !loading) {
      section.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [query, loading]);

  const handleStatusChange = async (reportId: string, newStatus: string) => {
    try {
      setUpdatingStatus(reportId);
      await updateReportStatus(reportId, newStatus);

      // Update local state
      setReports((prev) =>
        prev.map((report) =>
          report.id === reportId
            ? { ...report, status: newStatus as any }
            : report
        )
      );

      toast.success("Status Updated", `Report status changed to ${newStatus}`);
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Update Failed", "Could not update report status");
    } finally {
      setUpdatingStatus(null);
    }
  };

  // Saves a change to the open report, then shows what the database returned
  const saveSelected = async (
    save: (id: string) => Promise<Partial<Report>>,
    done: string
  ) => {
    if (!selectedReport) return;
    const id = selectedReport.id;
    try {
      const saved = await save(id);
      if (!saved) throw new Error("Not saved");
      const merge = (r: Report) => (r.id === id ? { ...r, ...saved } : r);
      setReports((prev) => prev.map(merge));
      setSelectedReport((current) => current && merge(current));
      toast.success(done, "");
    } catch (error) {
      console.error("Error saving report:", error);
      toast.error("Not saved", "Please try again");
    }
  };

  const getDisplayLocation = (report: Report) => {
    return (
      cleanAddress(report.address) ||
      `${report.location_latitude?.toFixed(
        4
      )}, ${report.location_longitude?.toFixed(4)}` ||
      "Unknown location"
    );
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded bg-subtle" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card ref={section}>
      <CardHeader>
        <CardTitle>
          {query
            ? `${reports.length} ${reports.length === 1 ? "result" : "results"} for "${query}"`
            : "Recent reports"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {reports.length === 0 ? (
          <p className="py-8 text-center text-sm text-faint">No reports found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line">
                  {columns.map((column) => (
                    <th
                      key={column}
                      className="whitespace-nowrap px-2 py-2.5 text-left text-xs font-medium uppercase tracking-wide text-faint"
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr
                    key={report.id}
                    className="border-b border-line last:border-0 hover:bg-subtle/60"
                  >
                    <td className="px-2 py-3 font-mono text-xs text-faint">
                      {report.id.slice(0, 8)}
                    </td>
                    <td className="px-2 py-3">
                      <p className="max-w-56 truncate font-medium text-ink">
                        {cleanTitle(report.title)}
                      </p>
                      <p className="max-w-56 truncate text-xs text-faint">
                        {getDisplayLocation(report)}
                      </p>
                      {!!report.supporter_count && (
                        <p className="text-xs font-medium text-warning">
                          +{report.supporter_count} also affected
                        </p>
                      )}
                    </td>
                    <td className="px-2 py-3">
                      <p className="max-w-40 truncate text-ink">
                        {report.reporter || "Anonymous"}
                      </p>
                      <p className="whitespace-nowrap text-xs text-faint">
                        {formatDate(report.created_at)}
                      </p>
                    </td>
                    <td className="px-2 py-3">
                      <Badge className="whitespace-nowrap">{report.category}</Badge>
                    </td>
                    <td className="px-2 py-3">
                      <select
                        value={report.status}
                        aria-label={`Status of ${report.title}`}
                        onChange={(e) =>
                          handleStatusChange(report.id, e.target.value)
                        }
                        disabled={updatingStatus === report.id}
                        className={cn(
                          "h-8 rounded-md px-2 text-xs font-medium disabled:opacity-50 [&>option]:bg-surface [&>option]:text-ink",
                          statusSelectTones[statusTone(report.status)]
                        )}
                      >
                        <option value="draft">Draft</option>
                        <option value="submitted">Submitted</option>
                        <option value="in_progress">In progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>
                    <td className="px-2 py-3">
                      <Badge tone={priorityTone(report.priority)}>
                        {report.priority}
                      </Badge>
                    </td>
                    <td className="px-2 py-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedReport(report);
                          setDetailsModalOpen(true);
                        }}
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>

      {/* Report Details Modal */}
      <ReportDetailsModal
        open={detailsModalOpen}
        onClose={() => {
          setDetailsModalOpen(false);
          setSelectedReport(null);
        }}
        report={selectedReport}
        onAssign={(staff: string) =>
          saveSelected((id) => assignReport(id, staff), `Assigned to ${staff}`)
        }
        onAddComment={(comment: string) =>
          saveSelected(
            (id) => addReportComment(id, comment, user!.id),
            "Comment added"
          )
        }
      />
    </Card>
  );
}
