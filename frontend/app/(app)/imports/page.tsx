"use client";

import { useEffect, useState } from "react";
import { FileText, CheckCircle2, AlertTriangle } from "lucide-react";
import { Topbar } from "@/components/dashboard/Topbar";
import { api } from "@/lib/api";
import type { ImportRecord } from "@/lib/types";

export default function ImportHistoryPage() {
  const [imports, setImports] = useState<ImportRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/imports")
      .then(({ data }) => setImports(data.imports))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <Topbar title="Import History" subtitle="Every CSV you've run through LeadSense AI." />
      <div className="p-8">
        {loading ? (
          <p className="text-ink-300">Loading import history…</p>
        ) : imports.length === 0 ? (
          <div className="card p-10 text-center text-ink-300">No imports yet. Run your first AI import.</div>
        ) : (
          <div className="space-y-3">
            {imports.map((imp) => (
              <div key={imp._id} className="card flex items-center justify-between p-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-ink">{imp.fileName}</p>
                    <p className="text-xs text-ink-500">
                      {imp.totalRows} rows • {imp.createdAt ? new Date(imp.createdAt).toLocaleString() : ""}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-6 text-sm">
                  <span className="flex items-center gap-1.5 text-primary-700">
                    <CheckCircle2 className="h-4 w-4" /> {imp.successCount} imported
                  </span>
                  <span className="flex items-center gap-1.5 text-secondary-600">
                    <AlertTriangle className="h-4 w-4" /> {imp.failedCount} skipped
                  </span>
                  <span className="font-mono text-ink-500">{imp.averageConfidence}% conf.</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
