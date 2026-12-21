"use client";

import type { ReactNode } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface FilterAccordionProps {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}

export default function FilterAccordion({
  title,
  children,
  defaultOpen = false,
}: FilterAccordionProps) {
  return (
    <Accordion
      type="single"
      collapsible
      defaultValue={defaultOpen ? "filter-section" : undefined}
      className="w-full"
    >
      <AccordionItem value="filter-section" className="pb-2">
        <AccordionTrigger className="rounded-lg px-2 py-2 text-xs font-bold tracking-wider text-muted-foreground hover:bg-muted hover:no-underline">
          {title}
        </AccordionTrigger>
        <AccordionContent className="pt-1">{children}</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
