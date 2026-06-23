"use client";

import { useEffect, useState } from "react";
import { fetchAPI } from "@/lib/api";
import { Activity, Search, RefreshCw, User, Shield, Server as ServerIcon, AlertTriangle, LogIn, Plus } from "lucide-react";

interface AuditLog {
  id: string;
  action: string;
  actor_email: string;
  description: string;
  timestamp: string;
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchAPI("/audit/");
      setLogs(data.results || data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const getActionIcon = (action: string) => {
    if (action.includes("server")) return <ServerIcon className="h-4 w-4 text-blue-400" />;
    if (action.includes("alert")) return <AlertTriangle className="h-4 w-4 text-yellow-400" />;
    if (action.includes("user")) return <User className="h-4 w-4 text-emerald-400" />;
    if (action.includes("threshold")) return <Shield className="h-4 w-4 text-purple-400" />;
    return <Activity className="h-4 w-4 text-zinc-400" />;
  };

  const filteredLogs = logs.filter(log => 
    log.description.toLowerCase().includes(search.toLowerCase()) || 
    log.actor_email.toLowerCase().includes(search.toLowerCase()) ||
    log.action.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-100">Audit Logs</h1>
          <p className="text-sm text-zinc-500 mt-1">Track all system activities and changes</p>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              placeholder="Search logs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 rounded-lg border border-zinc-700 bg-zinc-800 pl-9 pr-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button onClick={load} className="text-xs text-zinc-500 hover:text-zinc-300 flex items-center gap-1 transition-colors bg-zinc-800 px-3 py-1.5 rounded-lg border border-zinc-700">
            <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>

        {loading ? (
          <div className="py-16 text-center text-zinc-600 text-sm">Loading logs...</div>
        ) : filteredLogs.length === 0 ? (
          <div className="py-16 text-center">
            <Activity className="h-10 w-10 text-zinc-700 mx-auto mb-3" />
            <p className="text-zinc-500 text-sm">No audit logs found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-zinc-800/50 text-zinc-400">
                <tr>
                  <th className="px-6 py-3 font-medium">Action</th>
                  <th className="px-6 py-3 font-medium">Description</th>
                  <th className="px-6 py-3 font-medium">Actor</th>
                  <th className="px-6 py-3 font-medium text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800 text-zinc-300">
                {filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-zinc-800/30 transition-colors">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        {getActionIcon(log.action)}
                        <span className="font-medium text-zinc-200 capitalize">{log.action.replace(/_/g, " ")}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-zinc-400 truncate max-w-xs">{log.description}</td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-1.5">
                        <div className="h-5 w-5 rounded-full bg-zinc-700 flex items-center justify-center text-[10px] font-bold text-zinc-300">
                          {log.actor_email.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-xs">{log.actor_email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-right text-zinc-500 text-xs">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
