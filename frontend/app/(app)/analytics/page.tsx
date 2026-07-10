"use client";

import { useEffect, useState } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { StatCard } from "@/components/dashboard/StatCard";
import { api } from "@/lib/api";
import type { DashboardStats } from "@/lib/types";
import { Users, TrendingUp, TrendingDown, Award } from "lucide-react";

export default function AnalyticsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    api.get("/leads/stats/dashboard").then(({ data }) => setStats(data.stats));
  }, []);

  const conversionRate = stats && stats.totalLeads > 0 ? Math.round((stats.saleDone / stats.totalLeads) * 100) : 0;

  return (
    <div>
      <Topbar title="Analytics" subtitle="How your imported leads are performing." />
      <div className="p-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total Leads" value={stats?.totalLeads ?? 0} icon={Users} tone="primary" />
          <StatCard label="Follow-up Leads" value={stats?.goodLeads ?? 0} icon={TrendingUp} tone="primary" />
          <StatCard label="Bad Leads" value={stats?.badLeads ?? 0} icon={TrendingDown} tone="secondary" />
          <StatCard label="Conversion Rate" value={`${conversionRate}%`} icon={Award} tone="ink" />
        </div>
        <div className="card mt-6 p-6 text-sm text-ink-500">
          Deeper funnel charts (by source, by owner, over time) are a natural next step here — wire up{" "}
          <code className="font-mono text-ink-700">recharts</code> against the same{" "}
          <code className="font-mono text-ink-700">/api/leads</code> data once you have enough imported volume to
          make the trends meaningful.
        </div>
      </div>
    </div>
  );
}
