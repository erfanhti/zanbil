"use client";

import { ChevronDown, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface CategoryComboboxItem {
  _id: string;
  name: string;
  parentId?: string | null;
}

interface CategoryOption extends CategoryComboboxItem {
  level: number;
  path: string;
}

interface MenuPosition {
  rect: DOMRect;
  top: number;
  maxHeight: number;
}

interface CategoryComboboxProps {
  categories: CategoryComboboxItem[];
  name?: string;
  id?: string;
  label?: string;
  value?: string;
  defaultValue?: string;
  emptyLabel?: string;
  placeholder?: string;
  onChange?: (value: string) => void;
  className?: string;
}

function flattenCategories(
  categories: CategoryComboboxItem[],
): CategoryOption[] {
  const childrenByParent = new Map<string, CategoryComboboxItem[]>();
  const roots: CategoryComboboxItem[] = [];

  categories.forEach((category) => {
    if (category.parentId) {
      const children = childrenByParent.get(category.parentId) ?? [];
      children.push(category);
      childrenByParent.set(category.parentId, children);
    } else {
      roots.push(category);
    }
  });

  const result: CategoryOption[] = [];
  const visit = (
    category: CategoryComboboxItem,
    level: number,
    parentPath = "",
  ) => {
    const path = parentPath
      ? `${parentPath} / ${category.name}`
      : category.name;
    result.push({ ...category, level, path });
    (childrenByParent.get(category._id) ?? []).forEach((child) =>
      visit(child, level + 1, path),
    );
  };

  roots.forEach((root) => visit(root, 0));
  return result;
}

function CategoryCombobox({
  categories,
  name,
  id = "category",
  label,
  value,
  defaultValue = "",
  emptyLabel = "بدون دسته‌بندی",
  placeholder = "جست‌وجوی دسته‌بندی...",
  onChange,
  className = "",
}: CategoryComboboxProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [internalValue, setInternalValue] = useState(defaultValue);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);
  const options = useMemo(() => flattenCategories(categories), [categories]);

  const isControlled = value !== undefined;
  const selectedValue = isControlled ? value : internalValue;
  const selectedOption = options.find((option) => option._id === selectedValue);
  const filteredOptions = options.filter((option) =>
    option.path
      .toLocaleLowerCase("fa")
      .includes(query.trim().toLocaleLowerCase("fa")),
  );

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        !rootRef.current?.contains(event.target as Node) &&
        !menuRef.current?.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const updateMenuRect = () => {
      const button = rootRef.current?.querySelector("button");
      if (!button) return;

      const rect = button.getBoundingClientRect();
      const desiredHeight = Math.min(
        320,
        52 + (filteredOptions.length + 1) * 40,
      );
      const spaceBelow = window.innerHeight - rect.bottom - 8;
      const spaceAbove = rect.top - 8;
      const openAbove = spaceBelow < desiredHeight && spaceAbove > spaceBelow;
      const availableHeight = openAbove ? spaceAbove : spaceBelow;
      const maxHeight = Math.max(120, Math.min(desiredHeight, availableHeight));

      setMenuPosition({
        rect,
        top: openAbove
          ? Math.max(8, rect.top - maxHeight - 4)
          : rect.bottom + 4,
        maxHeight,
      });
    };
    updateMenuRect();
    window.addEventListener("resize", updateMenuRect);
    window.addEventListener("scroll", updateMenuRect, true);
    return () => {
      window.removeEventListener("resize", updateMenuRect);
      window.removeEventListener("scroll", updateMenuRect, true);
    };
  }, [filteredOptions.length, isOpen]);

  const selectCategory = (nextValue: string) => {
    if (!isControlled) setInternalValue(nextValue);
    onChange?.(nextValue);
    setQuery("");
    setIsOpen(false);
  };

  return (
    <div
      ref={rootRef}
      className={cn("relative flex min-w-0 flex-col gap-1", className)}
      dir="rtl"
    >
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </label>
      )}
      {name && <input type="hidden" name={name} value={selectedValue} />}
      <button
        id={id}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-10! w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-input bg-background px-3 text-right text-base font-medium text-foreground outline-none transition-colors hover:border-ring focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={`${id}-listbox`}
      >
        <span
          className={cn(
            "min-w-0 truncate",
            selectedOption ? "text-foreground" : "text-muted-foreground",
          )}
        >
          {selectedOption?.path ?? emptyLabel}
        </span>
        <span className="shrink-0 text-muted-foreground">
          <ChevronDown className="size-4" />
        </span>
      </button>

      {isOpen &&
        menuPosition &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            className="fixed z-120 rounded-lg border border-border bg-popover p-2 text-popover-foreground shadow-[0_8px_24px_rgb(15_23_42/0.16)]"
            style={{
              left: menuPosition.rect.left,
              top: menuPosition.top,
              width: menuPosition.rect.width,
              maxHeight: menuPosition.maxHeight,
            }}
          >
            <div className="relative">
              <Input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={placeholder}
                aria-label={placeholder}
                className="mb-2 h-10 pe-3 ps-10"
              />
              {query && (
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  aria-label="پاک کردن جست‌وجوی دسته‌بندی"
                  onClick={() => setQuery("")}
                  className="absolute left-1 top-1"
                >
                  <X />
                </Button>
              )}
            </div>
            <div
              id={`${id}-listbox`}
              className="max-h-60 overflow-y-auto"
              role="listbox"
              aria-label={label ?? "دسته‌بندی‌ها"}
              aria-activedescendant={
                selectedValue
                  ? `${id}-option-${selectedValue}`
                  : `${id}-option-empty`
              }
            >
              <button
                type="button"
                onClick={() => selectCategory("")}
                id={`${id}-option-empty`}
                role="option"
                aria-selected={!selectedValue}
                className="w-full rounded-md p-2 text-right text-sm text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground"
              >
                {emptyLabel}
              </button>
              {filteredOptions.map((option) => (
                <button
                  key={option._id}
                  type="button"
                  onClick={() => selectCategory(option._id)}
                  id={`${id}-option-${option._id}`}
                  role="option"
                  aria-selected={selectedValue === option._id}
                  className={cn(
                    "block w-full rounded-md p-2 text-right text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground",
                    selectedValue === option._id
                      ? "bg-primary/10 font-bold text-primary"
                      : "text-foreground",
                  )}
                >
                  <span className="text-muted-foreground">
                    {"— ".repeat(option.level)}
                  </span>
                  {option.name}
                  {query && (
                    <span className="mr-2 text-xs text-muted-foreground">
                      ({option.path})
                    </span>
                  )}
                </button>
              ))}
              {filteredOptions.length === 0 && (
                <p className="p-3 text-center text-sm text-muted-foreground">
                  دسته‌بندی‌ای پیدا نشد
                </p>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

export default CategoryCombobox;
