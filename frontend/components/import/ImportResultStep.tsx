"use client";

import Link from "next/link";
import { CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";
import type { ImportRecord } from "@/lib/types";

export function ImportResultStep({ result, onImportAnother }: { result: ImportRecord; onImportAnother: () => void }) {
  return (
    <div className="card mx-auto max-w-2xl p-8">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div>
          <h2 className="font-display text-xl font-bold text-ink">Import complete</h2>
          <p className="text-sm text-ink-500">{result.fileName}</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="rounded-xl bg-canvas p-4 text-center">
          <p className="font-display text-2xl font-bold text-ink">{result.totalRows}</p>
          <p className="mt-1 text-xs font-medium text-ink-500">Rows detected</p>
        </div>
        <div className="rounded-xl bg-primary-50 p-4 text-center">
          <p className="font-display text-2xl font-bold text-primary-700">{result.successCount}</p>
          <p className="mt-1 text-xs font-medium text-primary-600">Leads created</p>
        </div>
        <div className="rounded-xl bg-secondary-50 p-4 text-center">
          <p className="font-display text-2xl font-bold text-secondary-600">{result.failedCount}</p>
          <p className="mt-1 text-xs font-medium text-secondary-600">Skipped rows</p>
        </div>
      </div>

      <p className="mt-4 text-center text-sm text-ink-500">
        Average AI mapping confidence: <span className="font-semibold text-ink">{result.averageConfidence}%</span>
      </p>

      {result.skippedRows?.length > 0 && (
        <div className="mt-6 rounded-lg border border-secondary-100 bg-secondary-50 px-4 py-3 text-sm text-secondary-600">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-4 w-4" /> {result.skippedRows.length} rows were skipped
          </div>
          <p className="mt-1 text-secondary-600/90">
            Every skipped row was missing both an email and a phone number, so it couldn't be matched to a lead.
          </p>
        </div>
      )}

      <div className="mt-8 flex justify-center gap-3">
        <button onClick={onImportAnother} className="btn-outline">
          Import another file
        </button>
        <Link href="/leads" className="btn-primary">
          View leads <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
