"use client";

import { FileText, X, Sparkles } from "lucide-react";

export function CsvPreviewStep({
  fileName,
  rows,
  columns,
  onCancel,
  onAnalyze,
}: {
  fileName: string;
  rows: Record<string, string>[];
  columns: string[];
  onCancel: () => void;
  onAnalyze: () => void;
}) {
  const previewRows = rows.slice(0, 8);

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-ink-100 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
            <FileText className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div>
            <p className="font-semibold text-ink">{fileName}</p>
            <p className="text-xs text-ink-500">
              {rows.length} rows detected • {columns.length} columns detected
            </p>
          </div>
        </div>
        <button onClick={onCancel} className="rounded-lg p-2 text-ink-300 hover:bg-canvas hover:text-secondary-600">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="max-h-96 overflow-auto">
        <table className="w-full min-w-max border-collapse text-sm">
          <thead className="sticky top-0 bg-canvas">
            <tr>
              {columns.map((col) => (
                <th
                  key={col}
                  className="whitespace-nowrap border-b border-ink-100 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-ink-500"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {previewRows.map((row, i) => (
              <tr key={i} className="border-b border-ink-100 last:border-0">
                {columns.map((col) => (
                  <td key={col} className="whitespace-nowrap px-4 py-3 text-ink-700">
                    {row[col] || <span className="text-ink-300">—</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-ink-100 px-6 py-4">
        <p className="text-xs text-ink-500">Showing {previewRows.length} of {rows.length} rows. AI has not run yet.</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="btn-outline">
            Cancel
          </button>
          <button onClick={onAnalyze} className="btn-primary">
            <Sparkles className="h-4 w-4" />
            Analyze with AI
          </button>
        </div>
      </div>
    </div>
  );
}
