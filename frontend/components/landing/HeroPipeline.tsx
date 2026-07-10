"use client";

import { FileSpreadsheet, Sparkles, Database } from "lucide-react";

const nodes = [
  { icon: FileSpreadsheet, label: "Messy CSV", sub: "Any columns, any source", tone: "ink" },
  { icon: Sparkles, label: "LeadSense AI", sub: "Understands & maps fields", tone: "primary" },
  { icon: Database, label: "CRM Ready", sub: "Clean, structured leads", tone: "secondary" },
] as const;

export function HeroPipeline() {
  return (
    <div className="relative mx-auto flex w-full max-w-3xl items-center justify-between gap-2 rounded-3xl border border-ink-100 bg-white/80 p-6 shadow-card backdrop-blur sm:p-10">
      {nodes.map((node, i) => {
        const Icon = node.icon;
        const isLast = i === nodes.length - 1;
        return (
          <div key={node.label} className="flex flex-1 items-center">
            <div className="flex flex-col items-center gap-3 text-center">
              <div
                className={
                  "relative flex h-14 w-14 items-center justify-center rounded-2xl sm:h-16 sm:w-16 " +
                  (node.tone === "primary"
                    ? "bg-primary text-white"
                    : node.tone === "secondary"
                    ? "bg-secondary text-white"
                    : "bg-ink text-white")
                }
              >
                {node.tone === "primary" && (
                  <span className="absolute inset-0 rounded-2xl bg-primary/60 animate-pulseRing" />
                )}
                <Icon className="relative h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.75} />
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-ink sm:text-base">{node.label}</p>
                <p className="text-xs text-ink-500 sm:text-sm">{node.sub}</p>
              </div>
            </div>

            {!isLast && (
              <div className="relative mx-2 hidden h-px flex-1 bg-ink-100 sm:mx-4 sm:block">
                <span className="absolute -top-1 left-0 h-2 w-2 rounded-full bg-primary animate-flow" />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
