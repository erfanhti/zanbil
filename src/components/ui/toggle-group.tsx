"use client";

import * as React from "react";
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

type ToggleGroupProps = React.ComponentProps<
  typeof ToggleGroupPrimitive.Root
> & {
  variant?: "default" | "outline";
  size?: "sm" | "default" | "lg";
};

type ToggleGroupItemProps = React.ComponentProps<
  typeof ToggleGroupPrimitive.Item
> & {
  variant?: "default" | "outline";
  size?: "sm" | "default" | "lg";
};

const ToggleGroupContext = React.createContext<{
  variant: NonNullable<ToggleGroupProps["variant"]>;
  size: NonNullable<ToggleGroupProps["size"]>;
}>({ variant: "default", size: "default" });

function ToggleGroup({
  className,
  variant = "default",
  size = "default",
  ...props
}: ToggleGroupProps) {
  return (
    <ToggleGroupContext.Provider value={{ variant, size }}>
      <ToggleGroupPrimitive.Root
        data-slot="toggle-group"
        data-variant={variant}
        data-size={size}
        className={cn("flex w-fit flex-row items-center gap-2", className)}
        {...props}
      />
    </ToggleGroupContext.Provider>
  );
}

function ToggleGroupItem({
  className,
  variant,
  size,
  ...props
}: ToggleGroupItemProps) {
  const context = React.useContext(ToggleGroupContext);
  const resolvedVariant = variant ?? context.variant;
  const resolvedSize = size ?? context.size;

  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      data-variant={resolvedVariant}
      data-size={resolvedSize}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border text-sm font-medium whitespace-nowrap outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground motion-reduce:transition-none",
        resolvedVariant === "default" &&
          "border-transparent bg-transparent text-foreground hover:bg-muted",
        resolvedVariant === "outline" &&
          "border-border bg-background text-foreground hover:bg-muted",
        resolvedSize === "sm" && "h-8 px-2",
        resolvedSize === "default" && "h-10 px-3",
        resolvedSize === "lg" && "h-12 px-4",
        className,
      )}
      {...props}
    />
  );
}

export { ToggleGroup, ToggleGroupItem };
