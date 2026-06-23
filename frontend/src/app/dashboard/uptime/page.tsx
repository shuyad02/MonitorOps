"use client";

import { useEffect, useState } from "react";
import { fetchAPI } from "@/lib/api";
import { Globe, CheckCircle, XCircle, Plus, Trash2, RefreshCw, Clock } from "lucide-react";

interface UptimeCheck {
  id: string;
  name: string;
  url: string;
  is_up: boolean;
  last_response_ms: number | null;
  last_checked: string;
  server: string;
}

interface Server {
  id: string;
  hostname: string;
}

export default function UptimePage() {
  const [checks, setChecks] = useState<UptimeCheck[]>([]);
  const [servers, setServers] = useState<Server[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", url: "https://", server: "" });
  const [pinging, setPinging] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [c, s] = await Promise.all([
        fetchAPI("/servers/uptime/"),
        fetchAPI("/servers/"),
      ]);
      setChecks(c.results || c);
      setServers(s.results || s);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetchAPI("/servers/uptime/", { method: "POST", body: JSON.stringify(form) });
      setShowForm(false);
      setForm({ name: "", url: "https://", server: "" });
      load();
    } catch (err: any) {
      alert(err.message || "Failed to add check");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this uptime check?")) return;
    await fetchAPI(`/servers/uptime/${id}/`, { method: "DELETE" });
    load();
  };

  const handlePing = async (id: string) => {
    setPinging(id);
    try {
      await fetchAPI(`/servers/uptime/${id}/ping/`, { method: "POST" });
      load();
    } catch {}
    setPinging(null);
  };

  const upCount = checks.filter(c => c.is_up).length;
  const downCount = checks.length - upCount;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-100">Uptime Monitor</h1>
          <p className="text-sm text-zinc-500 mt-1">Track availability of your websites and APIs</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors"
        >
          <Plus className="h-4 w-4" /> Add Monitor
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Monitors", value: checks.length, icon: Globe, color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
          { label: "Online", value: upCount, icon: CheckCircle, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
          { label: "Down", value: downCount, icon: XCircle, color: "text-red-400 bg-red-500/10 border-red-500/20" },
        ].map(s => (
          <div key={s.label} className={`rounded-xl border p-4 flex items-center gap-4 ${s.color}`}>
            <s.icon className="h-7 w-7 shrink-0" />
            <div>
              <div className="text-2xl font-bold">{s.value}</div>
              <div className="text-xs opacity-70">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-zinc-700 bg-zinc-900 p-6 shadow-2xl">
            <h2 className="text-lg font-semibold text-zinc-100 mb-4">Add Uptime Monitor</h2>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-zinc-400 block mb-1">Monitor Name</label>
                <input
                  value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="My Website"
                  required
                  className="w-full h-9 rounded-lg border border-zinc-700 bg-zinc-800 px-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-400 block mb-1">URL to Monitor</label>
                <input
                  value={form.url} onChange={e => setForm({ ...form, url: e.target.value })}
                  placeholder="https://example.com"
                  required type="url"
                  className="w-full h-9 rounded-lg border border-zinc-700 bg-zinc-800 px-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-400 block mb-1">Linked Server</label>
                <select
                  value={form.server} onChange={e => setForm({ ...form, server: e.target.value })}
                  required
                  className="w-full h-9 rounded-lg border border-zinc-700 bg-zinc-800 px-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a server...</option>
                  {servers.map(s => <option key={s.id} value={s.id}>{s.hostname}</option>)}
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors">
                  Add Monitor
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2 rounded-lg border border-zinc-700 bg-zinc-800 text-zinc-300 text-sm font-medium hover:bg-zinc-700 transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Checks List */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
          <span className="text-sm font-semibold text-zinc-300">All Monitors</span>
          <button onClick={load} className="text-xs text-zinc-500 hover:text-zinc-300 flex items-center gap-1 transition-colors">
            <RefreshCw className="h-3 w-3" /> Refresh
          </button>
        </div>
        {loading ? (
          <div className="py-16 text-center text-zinc-600 text-sm">Loading...</div>
        ) : checks.length === 0 ? (
          <div className="py-16 text-center">
            <Globe className="h-10 w-10 text-zinc-700 mx-auto mb-3" />
            <p className="text-zinc-500 text-sm">No monitors yet. Add your first one!</p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-800">
            {checks.map(check => (
              <div key={check.id} className="px-6 py-4 flex items-center gap-4 hover:bg-zinc-800/30 transition-colors">
                <div className={`h-3 w-3 rounded-full shrink-0 ${check.is_up ? "bg-emerald-500 shadow-lg shadow-emerald-500/30" : "bg-red-500 shadow-lg shadow-red-500/30"} animate-pulse`} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-zinc-100">{check.name || check.url}</div>
                  <div className="text-xs text-zinc-500 truncate">{check.url}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className={`text-xs font-semibold ${check.is_up ? "text-emerald-400" : "text-red-400"}`}>
                    {check.is_up ? "Online" : "Down"}
                  </div>
                  {check.last_response_ms !== null && (
                    <div className="text-xs text-zinc-500">{check.last_response_ms}ms</div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handlePing(check.id)}
                    disabled={pinging === check.id}
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-blue-400 hover:bg-blue-500/10 transition-colors disabled:opacity-40"
                    title="Ping now"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${pinging === check.id ? "animate-spin" : ""}`} />
                  </button>
                  <button
                    onClick={() => handleDelete(check.id)}
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
