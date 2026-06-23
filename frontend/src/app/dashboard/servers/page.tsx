"use client";

import { useEffect, useState } from "react";
import { fetchAPI } from "@/lib/api";
import { Server, CheckCircle2, XCircle, Globe, Plus, Pencil, Trash2, X, Settings } from "lucide-react";

interface ServerType {
  id: string;
  hostname: string;
  ip_address: string;
  os: string;
  environment: string;
  is_active: boolean;
  last_seen: string;
  tags?: string;
}

const EMPTY_FORM = { hostname: "", ip_address: "", os: "Linux", environment: "Development", is_active: true, tags: "" };

export default function ServersPage() {
  const [servers, setServers] = useState<ServerType[]>([]);
  const [filter, setFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editingServer, setEditingServer] = useState<ServerType | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [userRole, setUserRole] = useState("Viewer");

  const [showThresholds, setShowThresholds] = useState(false);
  const [thresholdServer, setThresholdServer] = useState<ServerType | null>(null);
  const [thresholdForm, setThresholdForm] = useState({ cpu_warning: 80, cpu_critical: 90, ram_warning: 80, ram_critical: 90, disk_warning: 85, disk_critical: 95 });

  const loadServers = async () => {
    try {
      const data = await fetchAPI("/servers/");
      setServers(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      console.error("Failed to fetch servers", err);
    }
  };

  useEffect(() => { 
    loadServers(); 
    const fetchProfile = async () => {
      try {
        const data = await fetchAPI("/auth/profile/");
        setUserRole(data.role || "Viewer");
      } catch (err) {
        console.error("Failed to fetch profile", err);
      }
    };
    fetchProfile();
  }, []);

  const openAdd = () => {
    setEditingServer(null);
    setForm(EMPTY_FORM);
    setError("");
    setShowModal(true);
  };

  const openEdit = (s: ServerType) => {
    setEditingServer(s);
    setForm({ hostname: s.hostname, ip_address: s.ip_address, os: s.os, environment: s.environment, is_active: s.is_active, tags: s.tags || "" });
    setError("");
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (editingServer) {
        await fetchAPI(`/servers/${editingServer.id}/`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
      } else {
        await fetchAPI("/servers/", {
          method: "POST",
          body: JSON.stringify(form),
        });
      }
      setShowModal(false);
      loadServers();
    } catch (err: any) {
      setError("Failed to save server. Check all fields.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetchAPI(`/servers/${id}/`, { method: "DELETE" });
      setDeleteConfirm(null);
      loadServers();
    } catch {
      alert("Failed to delete server.");
    }
  };

  const openThresholds = async (s: ServerType) => {
    setThresholdServer(s);
    try {
      const data = await fetchAPI(`/servers/${s.id}/thresholds/`);
      setThresholdForm({
        cpu_warning: data.cpu_warning,
        cpu_critical: data.cpu_critical,
        ram_warning: data.ram_warning,
        ram_critical: data.ram_critical,
        disk_warning: data.disk_warning,
        disk_critical: data.disk_critical,
      });
    } catch {
      setThresholdForm({ cpu_warning: 80, cpu_critical: 90, ram_warning: 80, ram_critical: 90, disk_warning: 85, disk_critical: 95 });
    }
    setShowThresholds(true);
  };

  const handleSaveThresholds = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!thresholdServer) return;
    try {
      await fetchAPI(`/servers/${thresholdServer.id}/thresholds/`, {
        method: "PUT",
        body: JSON.stringify(thresholdForm),
      });
      setShowThresholds(false);
    } catch {
      alert("Failed to save thresholds");
    }
  };

  const filtered = servers.filter((s) => {
    if (filter === "online") return s.is_active;
    if (filter === "offline") return !s.is_active;
    return true;
  });

  const envColor: Record<string, string> = {
    Production: "bg-red-500/10 text-red-400 border-red-500/20",
    Staging: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    Development: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-100">Servers</h1>
          <p className="text-sm text-zinc-500 mt-1">{servers.length} server{servers.length !== 1 ? "s" : ""} managed</p>
        </div>
        {userRole === "Admin" && (
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors shadow-lg shadow-blue-600/20"
          >
            <Plus className="h-4 w-4" />
            Add Server
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {["all", "online", "offline"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all capitalize ${
              filter === f ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
            }`}
          >
            {f} {f === "all" ? `(${servers.length})` : f === "online" ? `(${servers.filter(s => s.is_active).length})` : `(${servers.filter(s => !s.is_active).length})`}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden shadow-lg">
        <div className="px-6 py-4 border-b border-zinc-800 flex items-center gap-2">
          <Server className="h-4 w-4 text-zinc-500" />
          <span className="text-sm font-medium text-zinc-300">Managed Servers</span>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800/60">
              {["Hostname", "IP Address", "OS", "Environment", "Last Seen", "Status"].map(h => (
                <th key={h} className="text-left px-6 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wide">{h}</th>
              ))}
              {userRole === "Admin" && (
                <th className="text-left px-6 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wide">Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-16 text-zinc-600">
                  <Server className="h-8 w-8 mx-auto mb-2 opacity-30" />
                  No servers found. Click &quot;Add Server&quot; to get started.
                </td>
              </tr>
            ) : (
              filtered.map((server) => (
                <tr key={server.id} className="border-b border-zinc-800/40 hover:bg-zinc-800/30 transition-colors group">
                  <td className="px-6 py-4 font-medium text-zinc-200">
                    <div className="flex items-center gap-2">
                      <Globe className="h-3.5 w-3.5 text-zinc-600" />
                      {server.hostname}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-zinc-400 font-mono text-xs">{server.ip_address}</td>
                  <td className="px-6 py-4 text-zinc-400">{server.os}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${envColor[server.environment] || "bg-zinc-800 text-zinc-400"}`}>
                      {server.environment}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-zinc-500 text-xs">{new Date(server.last_seen).toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5">
                      <div className={`h-1.5 w-1.5 rounded-full ${server.is_active ? "bg-emerald-500 animate-pulse" : "bg-red-500"}`} />
                      <span className={`text-xs font-medium ${server.is_active ? "text-emerald-400" : "text-red-400"}`}>
                        {server.is_active ? "Online" : "Offline"}
                      </span>
                    </div>
                  </td>
                  {userRole === "Admin" && (
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEdit(server)} className="p-1.5 rounded-md hover:bg-zinc-700 text-zinc-400 hover:text-blue-400 transition-colors">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => openThresholds(server)} className="p-1.5 rounded-md hover:bg-zinc-700 text-zinc-400 hover:text-purple-400 transition-colors" title="Alert Thresholds">
                          <Settings className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => setDeleteConfirm(server.id)} className="p-1.5 rounded-md hover:bg-red-500/10 text-zinc-400 hover:text-red-400 transition-colors">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-zinc-100">{editingServer ? "Edit Server" : "Add New Server"}</h2>
              <button onClick={() => setShowModal(false)} className="text-zinc-500 hover:text-zinc-300 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && <div className="mb-4 rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-400">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
              {[
                { label: "Hostname", key: "hostname", placeholder: "e.g. web-server-01" },
                { label: "IP Address", key: "ip_address", placeholder: "e.g. 192.168.1.10" },
                { label: "Tags (comma separated)", key: "tags", placeholder: "e.g. prod, database, backup" },
              ].map(({ label, key, placeholder }) => (
                <div key={key}>
                  <label className="text-sm font-medium text-zinc-400 block mb-1.5">{label}</label>
                  <input
                    type="text" required={key !== "tags"} placeholder={placeholder}
                    value={(form as any)[key]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    className="w-full h-10 rounded-lg border border-zinc-700 bg-zinc-800 px-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  />
                </div>
              ))}

              <div>
                <label className="text-sm font-medium text-zinc-400 block mb-1.5">Operating System</label>
                <select
                  value={form.os}
                  onChange={e => setForm(f => ({ ...f, os: e.target.value }))}
                  className="w-full h-10 rounded-lg border border-zinc-700 bg-zinc-800 px-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                >
                  {["Linux", "Windows", "macOS", "Ubuntu", "CentOS", "Debian"].map(o => <option key={o}>{o}</option>)}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-zinc-400 block mb-1.5">Environment</label>
                <select
                  value={form.environment}
                  onChange={e => setForm(f => ({ ...f, environment: e.target.value }))}
                  className="w-full h-10 rounded-lg border border-zinc-700 bg-zinc-800 px-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                >
                  {["Production", "Staging", "Development"].map(o => <option key={o}>{o}</option>)}
                </select>
              </div>

              <div className="flex items-center gap-3">
                <input type="checkbox" id="is_active" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))}
                  className="h-4 w-4 rounded border-zinc-600 bg-zinc-800 text-blue-500" />
                <label htmlFor="is_active" className="text-sm text-zinc-400">Mark as Active / Online</label>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 h-10 rounded-lg border border-zinc-700 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 text-sm font-medium transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={loading}
                  className="flex-1 h-10 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors disabled:opacity-60">
                  {loading ? "Saving..." : editingServer ? "Save Changes" : "Add Server"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-500/10 mx-auto mb-4">
              <Trash2 className="h-5 w-5 text-red-400" />
            </div>
            <h2 className="text-center text-lg font-semibold text-zinc-100 mb-1">Delete Server?</h2>
            <p className="text-center text-sm text-zinc-500 mb-5">Yeh server aur uska saara data permanently delete ho jayega.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)}
                className="flex-1 h-10 rounded-lg border border-zinc-700 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 text-sm font-medium transition-colors">
                Cancel
              </button>
              <button onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 h-10 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-medium transition-colors">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Thresholds Modal */}
      {showThresholds && thresholdServer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-semibold text-zinc-100">Alert Thresholds</h2>
                <p className="text-xs text-zinc-500">{thresholdServer.hostname}</p>
              </div>
              <button onClick={() => setShowThresholds(false)} className="text-zinc-500 hover:text-zinc-300 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveThresholds} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "CPU Warning %", key: "cpu_warning" },
                  { label: "CPU Critical %", key: "cpu_critical" },
                  { label: "RAM Warning %", key: "ram_warning" },
                  { label: "RAM Critical %", key: "ram_critical" },
                  { label: "Disk Warning %", key: "disk_warning" },
                  { label: "Disk Critical %", key: "disk_critical" },
                ].map(({ label, key }) => (
                  <div key={key}>
                    <label className="text-xs font-medium text-zinc-400 block mb-1">{label}</label>
                    <input
                      type="number" min="1" max="100" required
                      value={(thresholdForm as any)[key]}
                      onChange={e => setThresholdForm(f => ({ ...f, [key]: Number(e.target.value) }))}
                      className="w-full h-9 rounded-lg border border-zinc-700 bg-zinc-800 px-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowThresholds(false)}
                  className="flex-1 h-10 rounded-lg border border-zinc-700 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 text-sm font-medium transition-colors">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 h-10 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium transition-colors">
                  Save Thresholds
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
