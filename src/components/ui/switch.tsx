"use client";

import * as React from "react";
import { Switch as SwitchPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

type SwitchProps = React.ComponentProps<typeof SwitchPrimitive.Root> & {
  size?: "sm" | "default";
};

function Switch({ className, size = "default", ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer relative inline-flex shrink-0 items-center rounded-full border border-transparent bg-input transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-checked:bg-primary data-unchecked:bg-input data-disabled:cursor-not-allowed data-disabled:opacity-50 motion-reduce:transition-none",
        size === "default" && "h-6 w-10",
        size === "sm" && "h-5 w-8",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block rounded-full bg-background shadow-sm transition-transform duration-300 motion-reduce:transition-none",
          size === "default" &&
            "size-5 data-checked:translate-x-4 data-unchecked:translate-x-0 rtl:data-checked:-translate-x-4 rtl:data-unchecked:translate-x-0",
          size === "sm" &&
            "size-4 data-checked:translate-x-3 data-unchecked:translate-x-0 rtl:data-checked:-translate-x-3 rtl:data-unchecked:translate-x-0",
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
