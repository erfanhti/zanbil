"use client";

import { PERIOD_OPTIONS } from "./chartConstants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface PeriodSelectorProps {
  period: string;
  onChange: (period: string) => void;
  customStart: string;
  customEnd: string;
  onCustomChange: (type: "start" | "end", value: string) => void;
}
export default function PeriodSelector({
  period,
  onChange,
  customStart,
  customEnd,
  onCustomChange,
}: PeriodSelectorProps) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {PERIOD_OPTIONS.map((opt) => (
          <Button
            type="button"
            key={opt.key}
            onClick={() => onChange(opt.key)}
            size="sm"
            variant={period === opt.key ? "default" : "outline"}
            aria-pressed={period === opt.key}
            className={`min-h-10 text-sm font-medium ${
              period === opt.key
                ? "shadow-sm"
                : "text-muted-foreground"
            }`}
          >
            {opt.label}
          </Button>
        ))}
      </div>

      {period === "custom" && (
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="date"
            value={customStart}
            onChange={(e) => onCustomChange("start", e.target.value)}
            aria-label="از تاریخ"
            className="h-10 w-auto min-w-0 text-sm"
          />
          <span className="text-xs text-muted-foreground">تا</span>
          <Input
            type="date"
            value={customEnd}
            onChange={(e) => onCustomChange("end", e.target.value)}
            aria-label="تا تاریخ"
            className="h-10 w-auto min-w-0 text-sm"
          />
        </div>
      )}
    </div>
  );
}

