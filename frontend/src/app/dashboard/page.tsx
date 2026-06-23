"use client";

import { useEffect, useState } from "react";
import { Server, CheckCircle2, XCircle, Cpu, MemoryStick, HardDrive, Activity, Download } from "lucide-react";
import { fetchAPI, API_URL } from "@/lib/api";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, AreaChart, Area
} from "recharts";

interface DashboardStats {
  total_servers: number;
  online_servers: number;
  offline_servers: number;
  average_cpu: number;
  average_ram: number;
  uptime_checks?: { total: number; up: number };
}

interface RecentMetric {
  id: string;
  server: string;
  cpu_usage: number;
  ram_usage: number;
  disk_usage: number;
  timestamp: string;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    total_servers: 0, online_servers: 0, offline_servers: 0, average_cpu: 0, average_ram: 0,
  });
  const [cpuData, setCpuData] = useState<any[]>([]);
  const [ramData, setRamData] = useState<any[]>([]);
  const [recentMetrics, setRecentMetrics] = useState<RecentMetric[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string>("");

  const loadDashboard = async () => {
    try {
      const dbStats = await fetchAPI("/dashboard/");
      setStats(dbStats);
    } catch (error) { console.error("Dashboard stats failed:", error); }

    try {
      const cData = await fetchAPI("/analytics/cpu/");
      setCpuData(cData);
    } catch (error) { console.error("CPU analytics failed:", error); }

    try {
      const rData = await fetchAPI("/analytics/ram/");
      setRamData(rData);
    } catch (error) { console.error("RAM analytics failed:", error); }

    try {
      const metrics = await fetchAPI("/metrics/?limit=10&ordering=-timestamp");
      const list = Array.isArray(metrics) ? metrics : metrics.results || [];
      setRecentMetrics(list.slice(0, 8));
    } catch (error) { console.error("Metrics failed:", error); }

    setLastUpdated(new Date().toLocaleTimeString());
  };

  useEffect(() => {
    loadDashboard();
    const interval = setInterval(loadDashboard, 30000);
    return () => clearInterval(interval);
  }, []);

  const cpuWarning = stats.average_cpu > 80;

  const handleDownloadReport = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/metrics/export/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Failed to download");
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `metrics_report_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      alert("Failed to download report");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-zinc-100">Overview</h1>
          <p className="text-xs text-zinc-600 mt-1">Last updated: {lastUpdated || "loading..."}</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleDownloadReport}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-300 transition-colors shadow-sm"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs text-emerald-400 font-medium">Live Monitoring</span>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
        <StatCard title="Total Servers" value={stats.total_servers} icon={<Server className="h-4 w-4" />} color="zinc" />
        <StatCard title="Online" value={stats.online_servers} icon={<CheckCircle2 className="h-4 w-4" />} color="emerald" />
        <StatCard title="Offline" value={stats.offline_servers} icon={<XCircle className="h-4 w-4" />} color="red" />
        <StatCard 
          title="Uptime Monitors" 
          value={stats.uptime_checks?.total || 0} 
          icon={<Activity className="h-4 w-4" />} 
          color="purple"
          sub={`${stats.uptime_checks?.up || 0} Online`}
        />
        <StatCard
          title="Avg CPU"
          value={`${stats.average_cpu}%`}
          icon={<Cpu className="h-4 w-4" />}
          color={cpuWarning ? "red" : "blue"}
          badge={cpuWarning ? "⚠ High Load" : undefined}
          sub={`RAM: ${stats.average_ram}%`}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <ChartCard title="CPU Usage Trend (24h)" data={cpuData} color="#3b82f6" gradientId="cpu" label="CPU %" />
        <ChartCard title="RAM Usage Trend (24h)" data={ramData} color="#a855f7" gradientId="ram" label="RAM %" />
      </div>

      {/* Recent Metrics Table */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden shadow-lg">
        <div className="px-6 py-4 border-b border-zinc-800 flex items-center gap-2">
          <Activity className="h-4 w-4 text-zinc-500" />
          <span className="text-base font-semibold text-zinc-200">Recent Metrics</span>
          <span className="ml-auto text-sm text-zinc-500">Latest {recentMetrics.length} entries</span>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800/60">
              {["Timestamp", "CPU %", "RAM %", "Disk %"].map(h => (
                <th key={h} className="text-left px-6 py-3 text-sm font-semibold text-zinc-400 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recentMetrics.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-10 text-zinc-600 text-sm">
                  Waiting for metrics from agent...
                </td>
              </tr>
            ) : (
              recentMetrics.map((m) => (
                <tr key={m.id} className="border-b border-zinc-800/40 hover:bg-zinc-800/20 transition-colors">
                  <td className="px-6 py-3 text-zinc-400 text-sm font-medium">{new Date(m.timestamp).toLocaleString()}</td>
                  <td className="px-6 py-3">
                    <UsageBar value={m.cpu_usage} color={m.cpu_usage > 80 ? "red" : "blue"} />
                  </td>
                  <td className="px-6 py-3">
                    <UsageBar value={m.ram_usage} color={m.ram_usage > 80 ? "red" : "purple"} />
                  </td>
                  <td className="px-6 py-3">
                    <UsageBar value={m.disk_usage} color={m.disk_usage > 90 ? "red" : "emerald"} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color, badge, sub }: {
  title: string; value: string | number; icon: React.ReactNode;
  color: string; badge?: string; sub?: string;
}) {
  const colors: Record<string, string> = {
    zinc: "text-zinc-100 bg-zinc-700/30",
    emerald: "text-emerald-400 bg-emerald-500/10",
    red: "text-red-400 bg-red-500/10",
    blue: "text-blue-400 bg-blue-500/10",
    purple: "text-purple-400 bg-purple-500/10",
  };
  const iconBg = colors[color] || colors.zinc;
  const textColor = color === "zinc" ? "text-zinc-100" : `text-${color}-400`;

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 flex flex-col gap-3 shadow-lg hover:border-zinc-700 transition-colors">
      <div className="flex items-center justify-between">
        <span className="text-base font-medium text-zinc-400">{title}</span>
        <div className={`p-2 rounded-lg ${iconBg.split(" ")[1]}`}>
          <span className={iconBg.split(" ")[0]}>{icon}</span>
        </div>
      </div>
      <div className={`text-4xl font-bold tracking-tight ${textColor}`}>{value}</div>
      {badge && <span className="text-sm text-yellow-400 font-medium">{badge}</span>}
      {sub && <span className="text-xs text-zinc-600">{sub}</span>}
    </div>
  );
}

function UsageBar({ value, color }: { value: number; color: string }) {
  const barColors: Record<string, string> = {
    blue: "bg-blue-500", red: "bg-red-500", purple: "bg-purple-500", emerald: "bg-emerald-500",
  };
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full bg-zinc-800">
        <div className={`h-full rounded-full ${barColors[color]}`} style={{ width: `${Math.min(value, 100)}%` }} />
      </div>
      <span className={`text-sm font-mono text-${color}-400 w-12 text-right`}>{value.toFixed(1)}%</span>
    </div>
  );
}

function ChartCard({ title, data, color, gradientId, label }: {
  title: string; data: any[]; color: string; gradientId: string; label: string;
}) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-lg">
      <h2 className="text-lg font-bold text-zinc-100 mb-5">{title}</h2>
      <div className="h-[240px]">
        {data.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-zinc-700 text-sm gap-2">
            <Activity className="h-6 w-6 opacity-40" />
            Collecting data... (agent running every 30s)
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.15} />
                  <stop offset="95%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="time" stroke="#52525b" fontSize={10} />
              <YAxis stroke="#52525b" fontSize={10} domain={[0, 100]} />
              <Tooltip
                contentStyle={{ backgroundColor: "#18181b", borderColor: "#27272a", color: "#f4f4f5", borderRadius: "8px" }}
                formatter={(v: any) => [`${v}%`, label]}
              />
              <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2}
                fill={`url(#${gradientId})`} dot={false} name={label} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
