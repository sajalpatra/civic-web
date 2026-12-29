"use client";

import { cleanAddress, cleanTitle } from "@/lib/utils";
import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./Map.css";
import L from "leaflet";
import { supabase } from "@/lib/supabaseClient";
import { Report } from "@/lib/dashboardService";
import { StatusBadge } from "@/components/ui/badge";

// Fix default Leaflet icon path issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Custom marker icons for different statuses
const getMarkerIcon = (status: string) => {
  // Fixed colours: the map tiles stay light in both themes
  let color = "#0f6b5c";

  switch (status) {
    case "resolved":
    case "closed":
      color = "#2f7a32";
      break;
    case "in_progress":
      color = "#955305";
      break;
    case "submitted":
      color = "#2557b8";
      break;
    case "draft":
      color = "#617069";
      break;
    default:
      color = "#b3261e";
  }

  const iconHtml = `
    <div style="
      background-color: ${color};
      width: 24px;
      height: 24px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 2px solid white;
      box-shadow: 0 1px 3px rgba(0,0,0,0.3);
    ">
      <div style="
        width: 8px;
        height: 8px;
        margin: 6px;
        background-color: white;
        border-radius: 50%;
      "></div>
    </div>
  `;

  return L.divIcon({
    html: iconHtml,
    className: "custom-marker-icon",
    iconSize: [24, 24],
    iconAnchor: [12, 24],
    popupAnchor: [0, -24],
  });
};

const INDIA: [number, number] = [20.5937, 78.9629];

// MapContainer only reads its centre once, so move the map after reports load
function FitToReports({ reports }: { reports: Report[] }) {
  const map = useMap();
  useEffect(() => {
    const points = reports.flatMap((r) =>
      r.location_latitude && r.location_longitude
        ? [[r.location_latitude, r.location_longitude] as [number, number]]
        : []
    );
    if (points.length) {
      map.fitBounds(points, { padding: [48, 48], maxZoom: 15 });
    } else {
      map.setView(INDIA, 5);
    }
  }, [map, reports]);
  return null;
}

interface MapProps {
  statusFilter?: string;
  categoryFilter?: string;
}

export default function Map({ statusFilter, categoryFilter }: MapProps) {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, [statusFilter, categoryFilter]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from("reports")
        .select("*")
        .not("location_latitude", "is", null)
        .not("location_longitude", "is", null);

      // Apply status filter
      if (statusFilter && statusFilter !== "all") {
        query = query.eq("status", statusFilter);
      }

      // Apply category filter
      if (categoryFilter && categoryFilter !== "all") {
        query = query.eq("category", categoryFilter);
      }

      const { data, error } = await query;

      if (error) {
        console.error("Error fetching reports:", error);
        return;
      }

      setReports(data ?? []);
    } catch (error) {
      console.error("Error fetching reports:", error);
    } finally {
      setLoading(false);
    }
  };

  const overlay =
    "absolute z-[1000] -translate-x-1/2 rounded-lg border border-line bg-surface text-sm text-muted shadow-lg";

  return (
    <div className="relative isolate h-full w-full">
      {loading && (
        <div
          role="status"
          className={`${overlay} left-1/2 top-4 flex items-center gap-2 px-4 py-2`}
        >
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          Loading reports...
        </div>
      )}

      <MapContainer
        center={INDIA}
        zoom={5}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitToReports reports={reports} />

        {reports.map(
          (report) =>
            report.location_latitude &&
            report.location_longitude && (
              <Marker
                key={report.id}
                position={[report.location_latitude, report.location_longitude]}
                icon={getMarkerIcon(report.status)}
              >
                <Popup>
                  <div className="min-w-[200px] space-y-2 text-xs">
                    <h3 className="text-sm font-semibold text-ink">
                      {cleanTitle(report.title)}
                    </h3>
                    <StatusBadge status={report.status} />
                    <dl className="space-y-1">
                      <div className="flex justify-between gap-3">
                        <dt className="text-faint">Category</dt>
                        <dd className="font-medium capitalize text-ink">
                          {report.category}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-faint">Priority</dt>
                        <dd className="font-medium capitalize text-ink">
                          {report.priority}
                        </dd>
                      </div>
                    </dl>
                    {cleanAddress(report.address) && (
                      <p className="border-t border-line pt-2 text-muted">
                        {cleanAddress(report.address)}
                      </p>
                    )}
                    {report.description && (
                      <p className="line-clamp-2 border-t border-line pt-2 text-muted">
                        {report.description}
                      </p>
                    )}
                    <p className="border-t border-line pt-2 text-faint">
                      {new Date(report.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </Popup>
              </Marker>
            )
        )}
      </MapContainer>

      {!loading && reports.length === 0 && (
        <div className={`${overlay} left-1/2 top-1/2 -translate-y-1/2 px-6 py-4 text-center`}>
          No reports found with the current filters
        </div>
      )}
    </div>
  );
}
