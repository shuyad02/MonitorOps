import Link from "next/link";
import { Activity, Server, Bell, BarChart3, Shield, Zap, CheckCircle, ArrowRight, Globe, Users, TrendingUp } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 overflow-x-hidden">
      {/* Ambient background glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-blue-600/8 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-violet-600/8 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 left-1/3 w-[300px] h-[300px] bg-emerald-600/6 rounded-full blur-[80px]" />
      </div>

      {/* ── Navbar ── */}
      <nav className="relative z-50 flex items-center justify-between px-6 md:px-16 py-5 border-b border-zinc-800/60 backdrop-blur-sm">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/30">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">MonitorOps</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm text-zinc-400">
          <a href="#features" className="hover:text-zinc-100 transition-colors">Features</a>
          <a href="#pricing" className="hover:text-zinc-100 transition-colors">Pricing</a>
          <a href="#how-it-works" className="hover:text-zinc-100 transition-colors">How it works</a>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm text-zinc-400 hover:text-zinc-100 transition-colors px-3 py-1.5">
            Sign in
          </Link>
          <Link
            href="/register"
            className="text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg transition-colors shadow-lg shadow-blue-600/20"
          >
            Get started free
          </Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative z-10 flex flex-col items-center text-center px-6 pt-24 pb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium mb-6">
          <div className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-pulse" />
          Real-time server monitoring — now live
        </div>

        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-zinc-50 max-w-4xl leading-[1.1] mb-6">
          Monitor your servers
          <span className="block bg-gradient-to-r from-blue-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent">
            before they fail.
          </span>
        </h1>

        <p className="text-lg md:text-xl text-zinc-400 max-w-2xl leading-relaxed mb-10">
          MonitorOps gives you real-time CPU, RAM, and disk metrics for all your servers — with instant alerts when things go wrong.
          Built for DevOps teams that can't afford downtime.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 mb-16">
          <Link
            href="/register"
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all shadow-xl shadow-blue-600/25 hover:shadow-blue-600/40 hover:-translate-y-0.5"
          >
            Start monitoring free
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/login"
            className="flex items-center gap-2 px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium rounded-xl transition-colors border border-zinc-700"
          >
            View demo dashboard
          </Link>
        </div>

        {/* Stats Row */}
        <div className="flex flex-wrap justify-center gap-8 md:gap-16 text-center">
          {[
            { label: "Servers Monitored", value: "10K+", icon: Server },
            { label: "Uptime Guaranteed", value: "99.9%", icon: TrendingUp },
            { label: "Teams Using It", value: "500+", icon: Users },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col items-center gap-1">
              <span className="text-3xl font-bold text-zinc-50">{stat.value}</span>
              <span className="text-sm text-zinc-500">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Dashboard Preview ── */}
      <section className="relative z-10 px-6 md:px-16 pb-20">
        <div className="max-w-5xl mx-auto rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm p-2 shadow-2xl shadow-black/50">
          {/* Fake browser chrome */}
          <div className="flex items-center gap-2 px-3 py-2 border-b border-zinc-800">
            <div className="h-3 w-3 rounded-full bg-red-500/60" />
            <div className="h-3 w-3 rounded-full bg-yellow-500/60" />
            <div className="h-3 w-3 rounded-full bg-emerald-500/60" />
            <div className="flex-1 mx-4 h-6 rounded bg-zinc-800 flex items-center px-3">
              <span className="text-xs text-zinc-500">localhost:3000/dashboard</span>
            </div>
          </div>
          {/* Dashboard mockup */}
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-zinc-100">Overview</h2>
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs text-emerald-400">Live Monitoring</span>
              </div>
            </div>
            {/* Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Total Servers", value: "4", color: "bg-blue-500/10 border-blue-500/20 text-blue-400" },
                { label: "Online", value: "3", color: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" },
                { label: "Avg CPU", value: "67%", color: "bg-amber-500/10 border-amber-500/20 text-amber-400" },
                { label: "Avg RAM", value: "54%", color: "bg-violet-500/10 border-violet-500/20 text-violet-400" },
              ].map((card) => (
                <div key={card.label} className={`rounded-xl border p-3 ${card.color}`}>
                  <div className="text-xs opacity-70 mb-1">{card.label}</div>
                  <div className="text-2xl font-bold">{card.value}</div>
                </div>
              ))}
            </div>
            {/* Fake Chart */}
            <div className="h-32 rounded-xl border border-zinc-800 bg-zinc-800/40 flex items-end px-4 pb-4 gap-1">
              {[40, 55, 70, 45, 80, 65, 90, 72, 58, 85, 67, 75].map((h, i) => (
                <div key={i} className="flex-1 rounded-t" style={{ height: `${h}%`, background: `rgba(59,130,246,${0.3 + i * 0.03})` }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="relative z-10 px-6 md:px-16 py-20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-50 mb-4">Everything you need to stay online</h2>
            <p className="text-zinc-500 max-w-xl mx-auto">From real-time metrics to instant alerts — MonitorOps has your infrastructure covered.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: BarChart3,
                title: "Real-time Metrics",
                desc: "CPU, RAM, Disk, and Network usage updated every 30 seconds. See your servers breathing.",
                color: "text-blue-400",
                bg: "bg-blue-500/10 border-blue-500/20",
              },
              {
                icon: Bell,
                title: "Smart Alerts",
                desc: "Get notified via Email, Slack, or Discord the moment CPU spikes or a server goes down.",
                color: "text-amber-400",
                bg: "bg-amber-500/10 border-amber-500/20",
              },
              {
                icon: Shield,
                title: "Role-Based Access",
                desc: "Admins manage infrastructure. Viewers get read-only access. Keep control of who does what.",
                color: "text-emerald-400",
                bg: "bg-emerald-500/10 border-emerald-500/20",
              },
              {
                icon: Globe,
                title: "Uptime Monitoring",
                desc: "Ping your websites and APIs every minute. Know when your services are down before your users do.",
                color: "text-violet-400",
                bg: "bg-violet-500/10 border-violet-500/20",
              },
              {
                icon: Zap,
                title: "Lightweight Agent",
                desc: "A tiny Python agent runs on your servers — no bloat, no complexity. Just install and forget it.",
                color: "text-rose-400",
                bg: "bg-rose-500/10 border-rose-500/20",
              },
              {
                icon: TrendingUp,
                title: "Export Reports",
                desc: "Download full CSV reports for audits, analysis, or sharing with your team — one click.",
                color: "text-cyan-400",
                bg: "bg-cyan-500/10 border-cyan-500/20",
              },
            ].map((f) => (
              <div key={f.title} className={`rounded-2xl border p-6 ${f.bg} hover:scale-[1.02] transition-transform`}>
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center mb-4 ${f.bg}`}>
                  <f.icon className={`h-5 w-5 ${f.color}`} />
                </div>
                <h3 className="font-semibold text-zinc-100 mb-2">{f.title}</h3>
                <p className="text-sm text-zinc-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="relative z-10 px-6 md:px-16 py-20 border-t border-zinc-800/60">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-zinc-50 mb-4">Up and running in 3 minutes</h2>
          <p className="text-zinc-500 mb-14">No complex setup. No infrastructure changes. Just install and monitor.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Create your account", desc: "Sign up free. No credit card required." },
              { step: "02", title: "Add your server", desc: "Register your server in the dashboard and get your Agent config file." },
              { step: "03", title: "Install the agent", desc: "Run our lightweight Python agent on your server. Metrics start flowing instantly." },
            ].map((s) => (
              <div key={s.step} className="flex flex-col items-center gap-3">
                <span className="text-5xl font-black text-zinc-800">{s.step}</span>
                <h3 className="font-semibold text-zinc-100">{s.title}</h3>
                <p className="text-sm text-zinc-500">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="relative z-10 px-6 md:px-16 py-20 border-t border-zinc-800/60">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-zinc-50 mb-4">Simple, honest pricing</h2>
          <p className="text-zinc-500 mb-14">Start free. Upgrade when you need more.</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            {/* Free */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8 text-left">
              <h3 className="font-semibold text-zinc-100 text-lg mb-1">Free</h3>
              <div className="text-4xl font-black text-zinc-50 mb-1">₹0<span className="text-lg font-normal text-zinc-500">/mo</span></div>
              <p className="text-sm text-zinc-500 mb-6">Perfect to get started</p>
              <ul className="space-y-3 mb-8">
                {["Up to 3 servers", "30s metric interval", "Email alerts", "7-day data retention", "CSV export"].map(f => (
                  <li key={f} className="flex items-center gap-2 text-sm text-zinc-400">
                    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/register" className="block text-center py-2.5 rounded-xl border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-sm font-medium text-zinc-200 transition-colors">
                Get started free
              </Link>
            </div>

            {/* Pro */}
            <div className="rounded-2xl border border-blue-500/40 bg-blue-600/5 p-8 text-left relative overflow-hidden">
              <div className="absolute top-4 right-4 text-xs font-semibold bg-blue-600 text-white px-2.5 py-1 rounded-full">Popular</div>
              <h3 className="font-semibold text-zinc-100 text-lg mb-1">Pro</h3>
              <div className="text-4xl font-black text-zinc-50 mb-1">₹999<span className="text-lg font-normal text-zinc-500">/mo</span></div>
              <p className="text-sm text-zinc-500 mb-6">For growing teams</p>
              <ul className="space-y-3 mb-8">
                {["Unlimited servers", "10s metric interval", "Email + Slack + Discord alerts", "90-day data retention", "Uptime monitoring", "Audit logs", "Priority support"].map(f => (
                  <li key={f} className="flex items-center gap-2 text-sm text-zinc-400">
                    <CheckCircle className="h-4 w-4 text-blue-400 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/register" className="block text-center py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white transition-colors shadow-lg shadow-blue-600/25">
                Start Pro trial
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="relative z-10 px-6 md:px-16 py-24 border-t border-zinc-800/60">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-zinc-50 mb-6">
            Your servers deserve
            <span className="block bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">better monitoring.</span>
          </h2>
          <p className="text-zinc-500 mb-10 text-lg">Join 500+ teams who monitor smarter with MonitorOps. Free forever to start.</p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all shadow-xl shadow-blue-600/30 hover:shadow-blue-600/50 hover:-translate-y-0.5 text-lg"
          >
            Get started for free
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="relative z-10 px-6 md:px-16 py-8 border-t border-zinc-800/60 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-lg bg-blue-600 flex items-center justify-center">
            <Activity className="h-3.5 w-3.5 text-white" />
          </div>
          <span className="text-sm font-semibold text-zinc-400">MonitorOps</span>
        </div>
        <p className="text-xs text-zinc-600">© 2026 MonitorOps. Built with Next.js + Django.</p>
        <div className="flex gap-6 text-xs text-zinc-600">
          <Link href="/login" className="hover:text-zinc-400 transition-colors">Login</Link>
          <Link href="/register" className="hover:text-zinc-400 transition-colors">Sign up</Link>
        </div>
      </footer>
    </div>
  );
}
