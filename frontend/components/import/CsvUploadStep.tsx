"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, Sparkles, AlertCircle } from "lucide-react";

const MAX_SIZE_MB = 5;

export function CsvUploadStep({ onFileAccepted }: { onFileAccepted: (file: File) => void }) {
  const [error, setError] = useState("");

  const onDrop = useCallback(
    (accepted: File[], rejected: any[]) => {
      setError("");
      if (rejected.length) {
        const rejection = rejected[0];
        if (rejection.errors?.[0]?.code === "file-too-large") {
          setError(`File is too large. Maximum size is ${MAX_SIZE_MB}MB.`);
        } else {
          setError("That file couldn't be used. Please upload a .csv file.");
        }
        return;
      }
      if (accepted[0]) onFileAccepted(accepted[0]);
    },
    [onFileAccepted]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "text/csv": [".csv"] },
    maxSize: MAX_SIZE_MB * 1024 * 1024,
    multiple: false,
  });

  return (
    <div>
      <div
        {...getRootProps()}
        className={
          "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-8 py-16 text-center transition " +
          (isDragActive ? "border-primary bg-primary-50" : "border-ink-100 bg-white hover:border-primary/50")
        }
      >
        <input {...getInputProps()} />
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
          <span className="absolute inset-0 rounded-2xl bg-primary/20 animate-pulseRing" />
          <UploadCloud className="relative h-7 w-7" strokeWidth={1.75} />
        </div>
        <p className="mt-5 font-display text-lg font-semibold text-ink">Drop your lead CSV here</p>
        <p className="mt-1 text-sm text-ink-500">or click to browse from your computer</p>
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-ink-300">
          <Sparkles className="h-3.5 w-3.5" /> Maximum file size: {MAX_SIZE_MB}MB
        </p>
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-secondary-50 px-4 py-3 text-sm text-secondary-600">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}
    </div>
  );
}
