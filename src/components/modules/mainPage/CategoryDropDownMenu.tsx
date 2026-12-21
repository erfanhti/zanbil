"use client";

import Link from "next/link";
import { ChevronDown, Menu } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface Category {
  _id: string;
  name: string;
  slug: string;
  parentId: string | null;
  children: Category[];
}

function CategoryDropDownMenu({ closeMenu }: { closeMenu?: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [expandedCategoryId, setExpandedCategoryId] = useState<string | null>(
    null,
  );
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const getData = async () => {
      try {
        const res = await fetch("/api/categories");
        const data = await res.json();
        if (res.status === 200) setCategoryList(data?.categories || []);
      } catch (error) {
        console.error("Category Dropdown Menu Error:", error);
      }
    };
    getData();
  }, []);

  useEffect(
    () => () => {
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    },
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      className="relative z-50 flex w-full justify-center lg:w-auto"
      ref={dropdownRef}
      onMouseEnter={() => {
        if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
        closeTimeoutRef.current = null;
        if (window.matchMedia("(min-width: 64rem)").matches && categoryList.length) {
          setIsOpen(true);
        }
      }}
      onMouseLeave={() => {
        if (window.matchMedia("(min-width: 64rem)").matches) {
          closeTimeoutRef.current = setTimeout(() => setIsOpen(false), 250);
        }
      }}
      onBlur={(event) => {
        if (
          window.matchMedia("(min-width: 64rem)").matches &&
          !event.currentTarget.contains(event.relatedTarget as Node | null)
        ) {
          setIsOpen(false);
        }
      }}
    >
      <Button
        variant="default"
        type="button"
        onClick={() => {
          if (
            !categoryList.length ||
            window.matchMedia("(min-width: 64rem)").matches
          ) return;
          setIsOpen((prev) => !prev);
        }}
        onFocus={() => {
          if (window.matchMedia("(min-width: 64rem)").matches && categoryList.length) {
            setIsOpen(true);
          }
        }}
        aria-expanded={isOpen}
        aria-haspopup="true"
        className="h-11 gap-2 rounded-md px-3 transition-colors"
      >
        <Menu aria-hidden="true" />
        <span>دسته بندی ها</span>
        <ChevronDown
          aria-hidden="true"
          strokeWidth={1.5}
          className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
        />
      </Button>
      {isOpen && (
        <Card
          className="absolute right-0 top-full mt-2 w-full max-w-full overflow-hidden rounded-xl border-border bg-popover p-0 text-popover-foreground shadow-lg animate-in fade-in zoom-in-95 duration-200 lg:w-[min(90vw,768px)] lg:min-w-160"
          dir="rtl"
        >
          <div className="hidden lg:grid grid-cols-1 sm:grid-cols-3 gap-6 p-5">
            <div className="flex flex-col gap-1 border-l border-border pl-4">
              <p className="mb-2 text-xs font-bold text-muted-foreground">
                دسته‌های اصلی
              </p>
              {categoryList.map((category) => (
                <button
                  key={category._id}
                  type="button"
                  onMouseEnter={() => setActiveCategoryId(category._id)}
                  onFocus={() => setActiveCategoryId(category._id)}
                  className={`flex min-h-11 items-center justify-between rounded-md px-3 py-2 text-sm text-right transition-colors ${
                    activeCategoryId === category._id
                      ? "bg-accent text-accent-foreground"
                      : "text-foreground hover:bg-muted"
                  }`}
                >
                  <span>{category.name}</span>
                  <ChevronDown size={15} className="rotate-90" />
                </button>
              ))}
            </div>
            <div className="sm:col-span-2 flex flex-col gap-3">
              {(() => {
                const activeCategory =
                  categoryList.find(
                    (category) => category._id === activeCategoryId,
                  ) ?? categoryList[0];
                if (!activeCategory) return null;
                return (
                  <>
                    <Link
                      href={`/filter?category=${activeCategory._id}`}
                      onClick={() => setIsOpen(false)}
                      className="flex min-h-11 items-center font-bold text-primary hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      مشاهده همه محصولات {activeCategory.name}
                    </Link>
                    <div className="grid grid-cols-2 gap-2">
                      {activeCategory.children.map((child) => (
                        <Link
                          key={child._id}
                          href={`/filter?category=${child._id}`}
                          onClick={() => setIsOpen(false)}
                          className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                        >
                          {child.name}
                        </Link>
                      ))}
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
          <div className="lg:hidden p-3 flex flex-col gap-1">
            {categoryList.map((category) => {
              const isExpanded = expandedCategoryId === category._id;

              return (
                <div
                  key={category._id}
                  className="border-b border-border last:border-b-0 pb-1"
                >
                  {category.children.length > 0 ? (
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      aria-controls={`mobile-category-children-${category._id}`}
                      onClick={() =>
                        setExpandedCategoryId((current) =>
                          current === category._id ? null : category._id,
                        )
                      }
                      className="flex min-h-11 w-full items-center justify-between rounded-md px-3 text-right text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground active:bg-accent active:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                    >
                      <span>{category.name}</span>
                      <ChevronDown
                        aria-hidden="true"
                        size={18}
                        className={`shrink-0 transition-transform duration-300 motion-reduce:transition-none ${isExpanded ? "rotate-180" : ""}`}
                      />
                    </button>
                  ) : (
                    <Link
                      href={`/filter?category=${category._id}`}
                      onClick={() => {
                        setIsOpen(false);
                        closeMenu?.();
                      }}
                      className="flex min-h-11 items-center rounded-lg px-3 text-right text-sm font-medium text-foreground hover:bg-accent hover:text-accent-foreground active:bg-accent active:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {category.name}
                    </Link>
                  )}
                  {isExpanded && (
                    <div
                      id={`mobile-category-children-${category._id}`}
                      className="mb-2 mr-3 flex flex-col border-r-2 border-border pr-3"
                    >
                      <Link
                        href={`/filter?category=${category._id}`}
                        onClick={() => {
                          setIsOpen(false);
                          closeMenu?.();
                        }}
                        className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium text-primary hover:bg-accent hover:text-accent-foreground active:bg-accent active:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        مشاهده همه محصولات {category.name}
                      </Link>
                      {category.children.map((child) => (
                        <Link
                          key={child._id}
                          href={`/filter?category=${child._id}`}
                          onClick={() => {
                            setIsOpen(false);
                            closeMenu?.();
                          }}
                          className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground active:bg-accent active:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {child.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}

export default CategoryDropDownMenu;
