"use client";

import { ReactNode } from "react";
import ChartSkeleton from "./ChartSkeleton";

interface ChartSectionProps {
  title: string;
  children: ReactNode;
  loading?: boolean;
  error?: string | null;
  extra?: ReactNode;
}

export default function ChartSection({
  title,
  children,
  loading = false,
  error = null,
  extra,
}: ChartSectionProps) {
  return (
    <section className="rounded-lg border border-border bg-card p-4 text-card-foreground shadow-[0_4px_12px_rgb(15_23_42_/_0.12)] dark:shadow-none sm:p-6">
      <div className="mb-4 flex flex-col gap-4 border-b border-border pb-4 sm:mb-6 sm:flex-row sm:items-start sm:justify-between">
        <h2 className="flex items-center gap-2 text-xl leading-tight font-semibold text-foreground">
          <span className="h-6 w-1.5 rounded-full bg-[var(--ds-brand-accent)]" aria-hidden="true" />
          {title}
        </h2>
        {extra}
      </div>
      {loading ? (
        <ChartSkeleton />
      ) : error ? (
        <div className="flex min-h-48 flex-col items-center justify-center gap-4 rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-center">
          <p className="text-sm text-destructive">{error}</p>
          <p className="text-xs text-muted-foreground">
            برای دریافت دوباره، بازهٔ زمانی را تغییر دهید.
          </p>
        </div>
      ) : (
        children
      )}
    </section>
  );
}
