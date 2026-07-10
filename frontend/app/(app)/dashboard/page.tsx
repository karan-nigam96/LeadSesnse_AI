"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, CheckCircle2, XCircle, Gauge, UploadCloud } from "lucide-react";
import { Topbar } from "@/components/dashboard/Topbar";
import { StatCard } from "@/components/dashboard/StatCard";
import { api } from "@/lib/api";
import type { DashboardStats } from "@/lib/types";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/leads/stats/dashboard")
      .then(({ data }) => setStats(data.stats))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <Topbar title="Dashboard" subtitle="Your lead pipeline at a glance." />
      <div className="p-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total Leads" value={loading ? "—" : stats?.totalLeads ?? 0} icon={Users} tone="primary" />
          <StatCard
            label="Good Leads / Follow-up"
            value={loading ? "—" : stats?.goodLeads ?? 0}
            icon={CheckCircle2}
            tone="primary"
          />
          <StatCard label="Bad Leads" value={loading ? "—" : stats?.badLeads ?? 0} icon={XCircle} tone="secondary" />
          <StatCard
            label="AI Accuracy"
            value={loading ? "—" : `${stats?.aiAccuracy ?? 0}%`}
            icon={Gauge}
            tone="ink"
          />
        </div>

        <div className="mt-8 card flex flex-col items-start gap-4 bg-ink p-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Import your next batch of leads</h2>
            <p className="mt-1 text-sm text-ink-300">
              Drop a CSV from any source and let LeadSense AI map it into clean CRM records.
            </p>
          </div>
          <Link href="/import" className="btn-secondary shrink-0">
            <UploadCloud className="h-4 w-4" />
            Start AI Import
          </Link>
        </div>
      </div>
    </div>
  );
}
