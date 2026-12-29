"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  CheckCircle,
  Clock,
  Users,
  RotateCcw,
} from "lucide-react";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { StatCard } from "@/components/dashboard/StatCard";
import { DashboardCharts } from "@/components/dashboard/DashboardCharts";
import RecentReports from "@/components/dashboard/RecentReports";
import { CommandModal } from "@/components/dashboard/CommandModal";
import { LogoutModal } from "@/components/dashboard/LogoutModal";
import { ToastProvider, toast } from "@/components/ui/toast";
import { getDashboardStats, subscribeToReports } from "@/lib/dashboardService";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import dynamic from "next/dynamic";
const Map = dynamic(() => import("@/components/Map"), { ssr: false });

// Must match the names the phone app saves (civic_app/lib/reportQueue.ts)
const REPORT_CATEGORIES = [
  "Potholes",
  "Streetlights",
  "Waste Management",
  "Water Issues",
  "Traffic",
  "Public Safety",
  "Parks",
  "General",
];

export default function DashboardPage() {
  const router = useRouter();
  const { signOut } = useAuth();
  const [activeItem, setActiveItem] = useState("dashboard");
  const [commandModalOpen, setCommandModalOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [mapStatusFilter, setMapStatusFilter] = useState("all");
  const [mapCategoryFilter, setMapCategoryFilter] = useState("all");
  const [dashboardStats, setDashboardStats] = useState({
    totalReports: 0,
    resolvedReports: 0,
    pendingReports: 0,
    activeUsers: 0,
    averageResponseTime: 0,
    resolutionRate: 0,
  });
  const [statsLoading, setStatsLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Load dashboard stats
  useEffect(() => {
    async function loadStats() {
      try {
        setStatsLoading(true);
        const stats = await getDashboardStats();
        setDashboardStats(stats);
      } catch (error) {
        console.error("Error loading dashboard stats:", error);
        toast.error("Failed to load statistics", "Please refresh the page");
      } finally {
        setStatsLoading(false);
      }
    }

    loadStats();

    // Set up real-time subscription for reports
    const unsubscribe = subscribeToReports(() => {
      // Reload stats when reports change
      loadStats();
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Command modal keyboard shortcut
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandModalOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const handleItemClick = (item: string) => {
    if (item === "logout") {
      setLogoutModalOpen(true);
    } else {
      setActiveItem(item);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();

      // Show success message
      toast.success(
        "Logged out successfully",
        "You have been signed out of your account"
      );

      // Redirect to login page
      router.push("/login");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Logout failed", "Please try again");
    }
  };

  const selectClasses =
    "h-9 rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink";

  const isMap = activeItem === "map";

  return (
    <ToastProvider>
      <div className="flex h-dvh bg-canvas">
        <Sidebar
          activeItem={activeItem}
          onItemClick={handleItemClick}
          mobileOpen={mobileNavOpen}
          onMobileClose={() => setMobileNavOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <DashboardHeader
            title={isMap ? "Live map" : "Overview"}
            subtitle={
              isMap
                ? "Reports by location"
                : "Current reports and recent activity"
            }
            onSearch={(query) => {
              setSearch(query);
              if (query) setActiveItem("dashboard");
            }}
            onLogout={() => setLogoutModalOpen(true)}
            onMenuClick={() => setMobileNavOpen(true)}
          />

          <main className="flex-1 overflow-y-auto p-4 sm:p-6">
            {isMap ? (
              <div className="flex h-full min-h-[28rem] flex-col gap-4">
                <Card className="flex flex-wrap items-center gap-4 p-4">
                  <label className="flex items-center gap-2 text-sm font-medium text-muted">
                    Status
                    <select
                      value={mapStatusFilter}
                      onChange={(e) => setMapStatusFilter(e.target.value)}
                      className={selectClasses}
                    >
                      <option value="all">All statuses</option>
                      <option value="submitted">Submitted</option>
                      <option value="in_progress">In progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </label>

                  <label className="flex items-center gap-2 text-sm font-medium text-muted">
                    Category
                    <select
                      value={mapCategoryFilter}
                      onChange={(e) => setMapCategoryFilter(e.target.value)}
                      className={selectClasses}
                    >
                      <option value="all">All categories</option>
                      {REPORT_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </label>

                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-auto"
                    onClick={() => {
                      setMapStatusFilter("all");
                      setMapCategoryFilter("all");
                    }}
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset
                  </Button>
                </Card>

                <Card className="min-h-0 flex-1 overflow-hidden">
                  <Map
                    statusFilter={mapStatusFilter}
                    categoryFilter={mapCategoryFilter}
                  />
                </Card>
              </div>
            ) : (
              <div className="mx-auto max-w-7xl space-y-4">
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  {statsLoading ? (
                    [1, 2, 3, 4].map((i) => (
                      <Card key={i} className="animate-pulse p-5">
                        <div className="h-4 w-1/2 rounded bg-subtle" />
                        <div className="mt-3 h-8 w-1/3 rounded bg-subtle" />
                      </Card>
                    ))
                  ) : (
                    <>
                      <StatCard
                        title="Total reports"
                        value={dashboardStats.totalReports.toLocaleString()}
                        icon={<FileText className="h-5 w-5 text-primary" />}
                      />
                      <StatCard
                        title="Resolved"
                        value={dashboardStats.resolvedReports.toLocaleString()}
                        icon={<CheckCircle className="h-5 w-5 text-success" />}
                      />
                      <StatCard
                        title="Pending"
                        value={dashboardStats.pendingReports.toLocaleString()}
                        icon={<Clock className="h-5 w-5 text-warning" />}
                      />
                      <StatCard
                        title="Registered citizens"
                        value={dashboardStats.activeUsers.toLocaleString()}
                        icon={<Users className="h-5 w-5 text-faint" />}
                      />
                    </>
                  )}
                </div>

                <DashboardCharts />

                <RecentReports query={search} />
              </div>
            )}
          </main>
        </div>

        <CommandModal
          open={commandModalOpen}
          onClose={() => setCommandModalOpen(false)}
          onNavigate={handleItemClick}
        />

        <LogoutModal
          isOpen={logoutModalOpen}
          onClose={() => setLogoutModalOpen(false)}
          onConfirm={handleLogout}
        />
      </div>
    </ToastProvider>
  );
}
