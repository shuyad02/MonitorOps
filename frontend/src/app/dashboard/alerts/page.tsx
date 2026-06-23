"use client";

import { useEffect, useState } from "react";
import { fetchAPI } from "@/lib/api";
import { AlertTriangle, Server, CheckCircle, Clock } from "lucide-react";

interface AlertType {
  id: string;
  server_details: { hostname: string; id: string };
  alert_type: string;
  message: string;
  is_resolved: boolean;
  timestamp: string;
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertType[]>([]);
  const [filter, setFilter] = useState("all");

  const loadAlerts = async () => {
    try {
      const data = await fetchAPI("/alerts/");
      setAlerts(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      console.error("Failed to fetch alerts", err);
    }
  };

  useEffect(() => {
    loadAlerts();
    const interval = setInterval(loadAlerts, 30000); // Auto refresh
    return () => clearInterval(interval);
  }, []);

  const handleResolve = async (id: string) => {
    try {
      await fetchAPI(`/alerts/${id}/`, {
        method: "PATCH",
        body: JSON.stringify({ is_resolved: true }),
      });
      loadAlerts();
    } catch (err) {
      alert("Failed to resolve alert");
    }
  };

  const filtered = alerts.filter((a) => {
    if (filter === "active") return !a.is_resolved;
    if (filter === "resolved") return a.is_resolved;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-100 flex items-center gap-3">
            <AlertTriangle className="h-8 w-8 text-red-500" />
            System Alerts
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Monitoring critical events and thresholds across all servers.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {["all", "active", "resolved"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all capitalize ${
              filter === f
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Alerts Grid */}
      <div className="grid gap-4">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-12 text-center shadow-lg">
            <CheckCircle className="h-12 w-12 text-emerald-500/50 mx-auto mb-3" />
            <h3 className="text-lg font-medium text-zinc-200">All Clear!</h3>
            <p className="text-sm text-zinc-500 mt-1">No alerts found matching the current filter.</p>
          </div>
        ) : (
          filtered.map((alert) => (
            <div
              key={alert.id}
              className={`rounded-xl border p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg transition-all ${
                alert.is_resolved
                  ? "border-zinc-800 bg-zinc-900/50 opacity-70"
                  : alert.alert_type === "Critical"
                  ? "border-red-500/30 bg-zinc-900 relative overflow-hidden"
                  : "border-yellow-500/30 bg-zinc-900"
              }`}
            >
              {/* Critical Alert Glow Effect */}
              {!alert.is_resolved && alert.alert_type === "Critical" && (
                <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 blur-3xl rounded-full" />
              )}

              <div className="flex items-start gap-4 z-10">
                <div className={`p-2 rounded-lg mt-1 ${
                  alert.alert_type === "Critical" ? "bg-red-500/10 text-red-500" : "bg-yellow-500/10 text-yellow-500"
                }`}>
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-zinc-200">{alert.message}</h3>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-xs font-medium text-zinc-400">
                    <span className="flex items-center gap-1.5">
                      <Server className="h-3.5 w-3.5 text-zinc-500" />
                      {alert.server_details?.hostname || "Unknown Server"}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-zinc-500" />
                      {new Date(alert.timestamp).toLocaleString()}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full border ${
                      alert.alert_type === "Critical" ? "bg-red-500/10 border-red-500/20 text-red-400" : "bg-yellow-500/10 border-yellow-500/20 text-yellow-400"
                    }`}>
                      {alert.alert_type}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 z-10 self-end md:self-auto">
                {alert.is_resolved ? (
                  <span className="flex items-center gap-1.5 text-emerald-500 text-sm font-medium px-3 py-1.5">
                    <CheckCircle className="h-4 w-4" />
                    Resolved
                  </span>
                ) : (
                  <button
                    onClick={() => handleResolve(alert.id)}
                    className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-emerald-500/20 text-zinc-300 hover:text-emerald-400 text-sm font-medium transition-colors border border-zinc-700 hover:border-emerald-500/30"
                  >
                    Mark as Resolved
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
