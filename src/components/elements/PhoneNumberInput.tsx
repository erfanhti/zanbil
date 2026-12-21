"use client";

import { useState, type ChangeEvent } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PhoneNumberInputProps {
  name?: string;
  id?: string;
  label?: string;
  defaultValue?: string;
  error?: boolean;
  disabled?: boolean;
  required?: boolean;
}

export default function PhoneNumberInput({
  name = "phoneNumber",
  id = name,
  label = "شماره تلفن همراه",
  defaultValue = "",
  error,
  disabled = false,
  required = false,
}: PhoneNumberInputProps) {
  const [digits, setDigits] = useState(() => {
    let initialValue = defaultValue.trim();
    if (initialValue.startsWith("+98")) initialValue = initialValue.slice(3);
    else if (initialValue.startsWith("98")) initialValue = initialValue.slice(2);
    return initialValue.replace(/\D/g, "").slice(0, 11);
  });

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setDigits(event.currentTarget.value.replace(/\D/g, "").slice(0, 11));
  };

  const normalizedValue = digits.startsWith("0") ? digits : `0${digits}`;

  return (
    <div className="flex flex-col gap-1.5">
      <Label
        htmlFor={id}
        className={`text-sm font-medium ${error ? "text-destructive" : "text-muted-foreground"}`}
      >
        {error || label}
      </Label>
      <div
        dir="ltr"
        className={`flex h-11 min-h-11 w-full items-stretch overflow-hidden rounded-lg border bg-background transition focus-within:ring-2 ${
          error
            ? "border-destructive focus-within:ring-destructive/20"
            : "border-input focus-within:border-ring focus-within:ring-ring/20"
        } ${disabled ? "opacity-60" : ""}`}
      >
        <Input
          id={id}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          value={digits}
          onChange={handleChange}
          disabled={disabled}
          maxLength={11}
          pattern="(^(0?9)|(\\+?989))\d{9}"
          placeholder="0912 345 6789"
          aria-invalid={Boolean(error)}
          required={required}
          className="h-full min-w-0 flex-1 rounded-none! border-0 bg-transparent px-3 py-0 text-left tracking-[0.08em] text-foreground shadow-none placeholder:tracking-normal placeholder:text-muted-foreground focus-visible:ring-0"
        />
      </div>
      <input type="hidden" name={name} value={normalizedValue} />
    </div>
  );
}
