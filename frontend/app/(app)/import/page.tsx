"use client";

import { useState } from "react";
import Papa from "papaparse";
import { Topbar } from "@/components/dashboard/Topbar";
import { CsvUploadStep } from "@/components/import/CsvUploadStep";
import { CsvPreviewStep } from "@/components/import/CsvPreviewStep";
import { AiProcessingStep } from "@/components/import/AiProcessingStep";
import { ImportResultStep } from "@/components/import/ImportResultStep";
import { api } from "@/lib/api";
import type { ImportRecord } from "@/lib/types";

type WizardStep = "upload" | "preview" | "processing" | "done";

export default function ImportPage() {
  const [step, setStep] = useState<WizardStep>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [result, setResult] = useState<ImportRecord | null>(null);
  const [error, setError] = useState("");

  function handleFileAccepted(accepted: File) {
    setFile(accepted);
    setError("");

    Papa.parse<Record<string, string>>(accepted, {
      header: true,
      skipEmptyLines: true,
      complete: (parsed) => {
        setRows(parsed.data);
        setColumns(parsed.meta.fields ?? []);
        setStep("preview");
      },
      error: () => {
        setError("Couldn't parse this CSV. Please check the file and try again.");
      },
    });
  }

  async function handleAnalyze() {
    if (!file) return;
    setStep("processing");
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      const { data } = await api.post("/leads/import", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(data.import);
      setStep("done");
    } catch (err: any) {
      setError(err.response?.data?.message ?? "AI import failed. Please try again.");
      setStep("preview");
    }
  }

  function reset() {
    setFile(null);
    setRows([]);
    setColumns([]);
    setResult(null);
    setError("");
    setStep("upload");
  }

  return (
    <div>
      <Topbar title="AI Import" subtitle="Upload a CSV and let LeadSense AI map it into CRM-ready leads." />
      <div className="mx-auto max-w-4xl p-8">
        {error && (
          <div className="mb-6 rounded-lg bg-secondary-50 px-4 py-3 text-sm text-secondary-600">{error}</div>
        )}

        {step === "upload" && <CsvUploadStep onFileAccepted={handleFileAccepted} />}

        {step === "preview" && file && (
          <CsvPreviewStep
            fileName={file.name}
            rows={rows}
            columns={columns}
            onCancel={reset}
            onAnalyze={handleAnalyze}
          />
        )}

        {step === "processing" && <AiProcessingStep done={false} />}

        {step === "done" && result && <ImportResultStep result={result} onImportAnother={reset} />}
      </div>
    </div>
  );
}
