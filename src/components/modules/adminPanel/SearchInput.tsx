"use client";

import { Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface SearchInputProps {
  placeholder?: string;
}

function SearchInput({ placeholder = "جستجوی نام محصول ..." }: SearchInputProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathName = usePathname();
  const isFirstRender = useRef(true);

  const [searchValue, setSearchValue] = useState(
    searchParams.get("search") ?? "",
  );

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const delayDebounce = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (searchValue) {
        params.set("search", searchValue);
        params.set("page", "1");
      } else {
        params.delete("search");
        params.delete("page");
      }
      router.push(`${pathName}?${params.toString()}`);
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [searchValue]);

  return (
    <div className="group relative mb-4 w-full">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-3 my-auto size-5 text-muted-foreground transition-colors group-focus-within:text-primary"
      />
      <Input
        type="text"
        dir="rtl"
        value={searchValue}
        placeholder={placeholder}
        onChange={(e) => setSearchValue(e.target.value)}
        className="h-11 pe-11 ps-12"
      />
      {searchValue.length > 0 && (
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label="پاک کردن جست‌وجو"
          className="absolute top-1.5 left-1.5 flex items-center  cursor-pointer text-gray-600 dark:text-gray-300 font-bold transition-colors duration-200 hover:text-gray-900 dark:hover:text-gray-200 text-2xl"
          onClick={() => setSearchValue("")}
        >
          <X className="size-4" />
        </Button>
      )}
    </div>
  );
}

export default SearchInput;
