"use client";

import { ChevronLeft, SquarePen } from "lucide-react";
import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import ConfirmModal from "@/components/modules/modals/ConfirmModal";
import DeleteButton from "@/components/elements/DeleteButton";
import EditCategoryModal from "@/components/modules/modals/EditCategoryModal";
import CategoryForm from "./CategoryForm";

import type { ICategory } from "@/models/Category";
import { sp } from "@/utils/replaceNumbers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface CategoryPageProps {
  categoryList: ICategory[];
  allCategories: ICategory[];
  productCounts: Record<string, number>;
}

export default function CategoryPage({
  categoryList,
  allCategories,
  productCounts,
}: CategoryPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /*
   * تغییر این key باعث remount شدن CategoryForm
   * و در نتیجه reset شدن useActionState می‌شود.
   */
  const [formKey, setFormKey] = useState(0);

  const setParam = (name: string, value: string) => {
    const params = new URLSearchParams(window.location.search);

    params.set(name, value);

    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  };

  return (
    <div className="flex flex-col gap-8 lg:flex-row">
      {/* Create Category */}
      <section className="w-full lg:w-1/3">
        <Card className="gap-0 border-border p-4 shadow-sm sm:p-6">
          <h2 className="mb-6 flex items-center gap-2 text-lg font-bold text-foreground">
            <span className="h-7 w-2 rounded-full bg-brand-accent" />
            ایجاد دسته‌بندی جدید
          </h2>

          <CategoryForm
            key={formKey}
            allCategories={allCategories}
            onSuccess={() => {
              setFormKey((key) => key + 1);
            }}
          />
        </Card>
      </section>

      {/* Category Tree */}
      <section className="w-full lg:w-2/3">
        <Card className="gap-0 overflow-hidden border-border p-0 shadow-sm">
          <div className="border-b border-border bg-muted/30 p-4 sm:p-6">
            <h2 className="mb-2 flex items-center gap-2 text-lg font-bold text-foreground">
              <span className="h-7 w-2 rounded-full bg-brand-accent" />
              ساختار دسته‌بندی‌ها
            </h2>

            <p className="text-xs text-muted-foreground">
              مدیریت دسته‌های اصلی و زیرمجموعه‌ها
            </p>
          </div>

          {categoryList.length === 0 ? (
            <p className="p-10 text-center text-muted-foreground">
              هنوز هیچ دسته‌بندی ایجاد نشده است.
            </p>
          ) : (
            <CategoryTree
              categories={categoryList}
              productCounts={productCounts}
              onEdit={(id) => setParam("categoryId", id)}
              onDelete={(id) => setParam("deleteId", id)}
            />
          )}
        </Card>
      </section>

      <ConfirmModal actionType="category" />

      {searchParams.get("categoryId") && (
        <EditCategoryModal
          categoryList={categoryList}
          allCategories={allCategories}
          key={searchParams.get("categoryId")}
        />
      )}
    </div>
  );
}

interface CategoryTreeProps {
  categories: ICategory[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  productCounts: Record<string, number>;
}

function CategoryTree({
  categories,
  onEdit,
  onDelete,
  productCounts,
}: CategoryTreeProps) {
  const childrenByParent = new Map<string, ICategory[]>();
  const roots: ICategory[] = [];

  categories.forEach((category) => {
    if (!category.parentId) {
      roots.push(category);
    } else {
      childrenByParent.set(category.parentId, [
        ...(childrenByParent.get(category.parentId) ?? []),
        category,
      ]);
    }
  });

  return (
    <div className="divide-y divide-border">
      {roots.map((category) => (
        <CategoryTreeItem
          key={category._id}
          category={category}
          childrenByParent={childrenByParent}
          level={0}
          onEdit={onEdit}
          onDelete={onDelete}
          productCounts={productCounts}
        />
      ))}
    </div>
  );
}

interface CategoryTreeItemProps extends Omit<CategoryTreeProps, "categories"> {
  category: ICategory;
  childrenByParent: Map<string, ICategory[]>;
  level: number;
  productCounts: Record<string, number>;
}

function CategoryTreeItem({
  category,
  childrenByParent,
  level,
  onEdit,
  onDelete,
  productCounts,
}: CategoryTreeItemProps) {
  const children = childrenByParent.get(category._id) ?? [];
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between gap-3 p-3 transition-colors hover:bg-muted/60 sm:p-4">
        <div
          className="flex items-center gap-2"
          style={{ paddingRight: `${level * 24}px` }}
        >
          {children.length > 0 ? (
              <Button
              type="button"
              onClick={() => setIsOpen((value) => !value)}
                variant="ghost"
                size="icon-xs"
                aria-expanded={isOpen}
                aria-label={isOpen ? "جمع‌کردن زیرمجموعه‌ها" : "نمایش زیرمجموعه‌ها"}
                className="size-8 text-primary"
            >
                {isOpen ? "−" : "+"}
              </Button>
          ) : (
            <span className="w-6" />
          )}

          {level !== 0 && <ChevronLeft className="size-4 text-muted-foreground" />}

          <p className="mx-1 font-medium text-foreground">
            {category.name}
          </p>
          <Badge variant="secondary" className="px-2 py-1 text-xs">
            {sp(productCounts[category._id] ?? 0)}
          </Badge>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            onClick={() => onEdit(category._id)}
            variant="ghost"
            size="icon-sm"
            className="text-primary"
            title="ویرایش"
            aria-label="ویرایش دسته‌بندی"
          >
            <SquarePen className="size-5" />
          </Button>

          <DeleteButton onClick={() => onDelete(category._id)} />
        </div>
      </div>

      {isOpen &&
        children.map((child) => (
          <CategoryTreeItem
            key={child._id}
            category={child}
            childrenByParent={childrenByParent}
            level={level + 1}
            onEdit={onEdit}
            onDelete={onDelete}
            productCounts={productCounts}
          />
        ))}
    </div>
  );
}
