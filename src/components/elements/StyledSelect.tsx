"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface StyledSelectOption {
  label: string;
  value: string;
}

interface StyledSelectProps {
  id: string;
  value: string;
  options: StyledSelectOption[];
  onChange: (value: string) => void;
  className?: string;
  contentClassName?: string;
  ariaLabel?: string;
}

function StyledSelect({
  id,
  value,
  options,
  onChange,
  className,
  contentClassName,
  ariaLabel,
}: StyledSelectProps) {
  const emptyValue = "__styled-select-empty__";
  const hasEmptyOption = options.some((option) => option.value === "");
  const selectedValue = value === "" && hasEmptyOption ? emptyValue : value;

  return (
    <Select
      value={selectedValue}
      onValueChange={(nextValue) =>
        onChange(nextValue === emptyValue ? "" : nextValue)
      }
    >
      <SelectTrigger id={id} aria-label={ariaLabel} className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent className={contentClassName}>
        {options.map((option) => (
          <SelectItem
            key={option.value || emptyValue}
            value={option.value || emptyValue}
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default StyledSelect;
