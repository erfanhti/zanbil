"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { sp } from "@/utils/replaceNumbers";
import Slider from "rc-slider";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import "rc-slider/assets/index.css";

interface PriceFilterProps {
  minLimit?: number;
  maxLimit?: number;
  value?: PriceRange;
  onValueChange?: (value: PriceRange) => void;
  compact?: boolean;
}

type PriceRange = [number, number];

const PriceFilter = ({
  minLimit = 0,
  maxLimit = 1000000000,
  value,
  onValueChange,
  compact = false,
}: PriceFilterProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const currentMin = Number(searchParams.get("minPrice") ?? minLimit);
  const currentMax = Number(searchParams.get("maxPrice")) || maxLimit;

  const [internalRange, setInternalRange] = useState<PriceRange>([currentMin, currentMax]);
  const range = value ?? internalRange;

  useEffect(() => {
    if (!value) setInternalRange([currentMin, currentMax]);
  }, [currentMin, currentMax, value]);

  const handleChange = (value: number | number[]) => {
    if (!Array.isArray(value)) return;

    const nextRange: PriceRange = [value[0], value[1]];
    if (onValueChange) onValueChange(nextRange);
    else setInternalRange(nextRange);
  };

  const handleChangeComplete = (value: number | number[]) => {
    if (onValueChange) {
      if (!Array.isArray(value)) return;
      onValueChange([value[0], value[1]]);
      return;
    }
    const params = new URLSearchParams(searchParams.toString());
    params.set("minPrice", value[0].toString());
    params.set("maxPrice", value[1].toString());
    params.set("page", "1");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className={cn("flex w-full flex-col", compact ? "gap-0" : "gap-3")}>
      <div className={cn("flex flex-wrap items-center justify-between gap-2", compact && "min-h-11") }>
        <span className="text-sm font-medium text-foreground">
          محدودهٔ قیمت (تومان)
        </span>
        <div className="flex items-center gap-1.5 text-xs">
          <span>از</span>
          <Badge variant="outline">{sp(range[0])}</Badge>
          <span>تا</span>
          <Badge variant="outline">{sp(range[1])}</Badge>
        </div>
      </div>

      <div
        className={cn(
          "relative px-3 [&_.rc-slider-handle]:after:absolute [&_.rc-slider-handle]:after:-inset-3 [&_.rc-slider-handle]:after:content-[''] [&_.rc-slider-handle:focus-visible]:shadow-[0_0_0_3px_var(--ds-ring)] [&_.rc-slider-handle-dragging]:shadow-[0_0_0_4px_var(--ds-ring)]",
          compact ? "py-2" : "py-4",
        )}
      >
        <Slider
          ariaLabelForHandle={["حداقل قیمت", "حداکثر قیمت"]}
          range
          min={minLimit}
          max={maxLimit}
          step={1000000}
          value={range}
          onChange={handleChange}
          onChangeComplete={handleChangeComplete}
          trackStyle={[{ backgroundColor: "var(--ds-brand)", height: 5 }]}
          railStyle={{ backgroundColor: "var(--ds-border)", height: 5 }}
          handleStyle={[
            {
              borderColor: "var(--ds-brand)",
              height: 20,
              width: 20,
              marginTop: -8,
              backgroundColor: "var(--ds-card)",
              opacity: 1,
            },
            {
              borderColor: "var(--ds-brand)",
              height: 20,
              width: 20,
              marginTop: -8,
              backgroundColor: "var(--ds-card)",
              opacity: 1,
            },
          ]}
        />
      </div>
    </div>
  );
};

export default PriceFilter;
