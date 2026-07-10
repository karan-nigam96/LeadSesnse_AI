"use client";

import { useEffect, useState } from "react";
import { Sparkles, Check, Loader2 } from "lucide-react";

const steps = [
  "Reading CSV",
  "Detecting columns",
  "Mapping fields",
  "Validating leads",
  "Creating CRM records",
];

export function AiProcessingStep({ done }: { done: boolean }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (done) {
      setActiveIndex(steps.length);
      return;
    }
    const interval = setInterval(() => {
      setActiveIndex((i) => (i < steps.length - 1 ? i + 1 : i));
    }, 900);
    return () => clearInterval(interval);
  }, [done]);

  return (
    <div className="card mx-auto max-w-lg p-10 text-center">
      <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-white">
        <span className="absolute inset-0 rounded-2xl bg-primary/30 animate-pulseRing" />
        <Sparkles className="relative h-7 w-7" />
      </div>
      <h2 className="mt-5 font-display text-xl font-bold text-ink">LeadSense AI is understanding your data</h2>
      <p className="mt-1.5 text-sm text-ink-500">
        Mapping unknown columns into your CRM schema and validating every lead.
      </p>

      <ul className="mt-8 space-y-2 text-left">
        {steps.map((label, i) => {
          const isComplete = i < activeIndex || done;
          const isActive = i === activeIndex && !done;
          return (
            <li
              key={label}
              className={
                "flex items-center gap-3 rounded-lg border px-4 py-3 text-sm transition " +
                (isComplete
                  ? "border-primary-100 bg-primary-50 text-primary-700"
                  : isActive
                  ? "border-primary text-ink"
                  : "border-ink-100 text-ink-300")
              }
            >
              {isComplete ? (
                <Check className="h-4 w-4 shrink-0" />
              ) : isActive ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
              ) : (
                <span className="h-4 w-4 shrink-0 rounded-full border border-ink-100" />
              )}
              {label}
            </li>
          );
        })}
      </ul>

      <p className="mt-6 text-xs text-ink-300">This may take a few moments…</p>
    </div>
  );
}
