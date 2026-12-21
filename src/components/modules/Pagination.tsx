"use client";

import type { MouseEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import {
  Pagination as PaginationRoot,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { e2p } from "@/utils/replaceNumbers";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
}

type TPages = (number | "...")[];

function Pagination({ currentPage, totalPages }: PaginationProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const getPageHref = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", newPage.toString());
    return `${pathname}?${params.toString()}`;
  };

  const changePage = (
    event: MouseEvent<HTMLAnchorElement>,
    newPage: number,
  ) => {
    event.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", newPage.toString());
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const getVisiblePages = (): TPages => {
    const pages: TPages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 4) pages.push("...");
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) {
        if (!pages.includes(i)) pages.push(i);
      }
      if (currentPage < totalPages - 3) pages.push("...");
      if (!pages.includes(totalPages)) pages.push(totalPages);
    }
    return pages;
  };

  const visiblePages = getVisiblePages();
  const isPreviousDisabled = currentPage === 1;
  const isNextDisabled = currentPage === totalPages;

  return (
    <PaginationRoot>
      <PaginationContent className="gap-1 py-4">
        <PaginationItem>
          <PaginationPrevious
            href={getPageHref(currentPage - 1)}
            aria-disabled={isPreviousDisabled}
            tabIndex={isPreviousDisabled ? -1 : undefined}
            className={isPreviousDisabled ? "pointer-events-none opacity-50" : undefined}
            onClick={(event) => {
              if (isPreviousDisabled) event.preventDefault();
              else changePage(event, currentPage - 1);
            }}
          />
        </PaginationItem>

        {visiblePages.map((page, index) => (
          <PaginationItem key={page === "..." ? `ellipsis-${index}` : page}>
            {page === "..." ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink
                href={getPageHref(page)}
                isActive={currentPage === page}
                aria-label={`رفتن به صفحهٔ ${e2p(page)}`}
                onClick={(event) => changePage(event, page)}
              >
                {e2p(page)}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}

        <PaginationItem>
          <PaginationNext
            href={getPageHref(currentPage + 1)}
            aria-disabled={isNextDisabled}
            tabIndex={isNextDisabled ? -1 : undefined}
            className={isNextDisabled ? "pointer-events-none opacity-50" : undefined}
            onClick={(event) => {
              if (isNextDisabled) event.preventDefault();
              else changePage(event, currentPage + 1);
            }}
          />
        </PaginationItem>
      </PaginationContent>
    </PaginationRoot>
  );
}

export default Pagination;
