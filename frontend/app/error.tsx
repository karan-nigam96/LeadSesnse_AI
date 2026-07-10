"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary-50 text-secondary-600">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h1 className="font-display text-2xl font-bold text-ink">Something went wrong</h1>
      <p className="max-w-md text-sm text-ink-500">
        LeadSense AI hit an unexpected error. You can try again, or head back to your dashboard.
      </p>
      <div className="flex gap-3">
        <button onClick={reset} className="btn-outline">
          Try again
        </button>
        <Link href="/dashboard" className="btn-primary">
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
