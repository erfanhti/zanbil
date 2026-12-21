"use client";

import { e2p, sp } from "@/utils/replaceNumbers";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import FilterSection from "@/components/modules/adminPanel/FilterSection";
import StatsCard from "@/components/modules/adminPanel/StatsCard";
import ConfirmModal from "@/components/modules/modals/ConfirmModal";
import Link from "next/link";
import SearchInput from "@/components/modules/adminPanel/SearchInput";
import HighlightText from "@/components/elements/HighlightText";
import Pagination from "@/components/modules/Pagination";
import DeleteButton from "@/components/elements/DeleteButton";
import {
  FileSearchCorner,
  Info,
  MoreHorizontal,
  SquarePen,
  Star,
  Trash2,
} from "lucide-react";
import type { IProduct } from "@/models/Product";
import type { ICategory } from "@/models/Category";
import TimedDiscountIndicator from "@/components/modules/adminPanel/TimedDiscountIndicator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface ProductStats {
  totalCount: number;
  totalStock: number;
  totalValue: number;
  outOfStock: number;
}

type ProductWithCategory = Omit<IProduct, "category"> & {
  _id: string;
  category: ICategory | null;
};

function getCategoryPath(
  category: ICategory | null,
  categories: ICategory[],
): string {
  if (!category) return "بدون دسته‌بندی";

  const categoryById = new Map(categories.map((item) => [item._id, item]));
  const path: string[] = [];
  let current: ICategory | undefined = category;
  const visited = new Set<string>();

  while (current && !visited.has(current._id)) {
    path.unshift(current.name);
    visited.add(current._id);
    current = current.parentId ? categoryById.get(current.parentId) : undefined;
  }

  return path.join(" / ");
}

interface ProductsPageProps {
  productList: ProductWithCategory[];
  categoryList: ICategory[];
  stats: ProductStats;
  totalPages: number;
  currentPage: number;
}

function ProductsPage({
  productList,
  categoryList,
  stats,
  totalPages,
  currentPage,
}: ProductsPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const deleteProductHandler = (id: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set("deleteId", id);
    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  };

  return (
    <div>
      <SearchInput />
      <FilterSection categoryList={categoryList} />

      <div className="my-4 grid grid-cols-2 gap-2 xl:grid-cols-4">
        <StatsCard
          title="تعداد محصولات"
          value={sp(stats.totalCount)}
          name="totalCount"
        />
        <StatsCard
          title="موجودی کل انبار"
          value={sp(stats.totalStock)}
          name="totalStock"
        />
        <StatsCard
          title="ارزش کل انبار (تومان)"
          value={sp(stats.totalValue)}
          name="totalValue"
        />
        <StatsCard
          title="کالاهای ناموجود"
          value={sp(stats.outOfStock)}
          name="outOfStock"
        />
      </div>
      <Card className="gap-0 overflow-hidden border-border p-0 shadow-sm">
        <CardHeader className="border-b border-border bg-muted/30 p-4 sm:p-5">
          <CardTitle className="flex items-center gap-2 text-base font-bold text-foreground">
            <span className="h-6 w-2 rounded-full bg-brand-accent" />
            فهرست محصولات
          </CardTitle>
        </CardHeader>
        <CardContent className="gap-0 p-0">
        <div className="hidden overflow-hidden md:block">
          <Table className="text-right">
            {/* هدر جدول با استایل تخت و فونت برجسته */}
            <TableHeader className="bg-muted/50">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-12 text-center">#</TableHead>
                <TableHead>نام محصول</TableHead>
                <TableHead>دسته‌بندی</TableHead>
                <TableHead>قیمت اصلی</TableHead>
                <TableHead>قیمت با تخفیف</TableHead>
                <TableHead>تخفیف</TableHead>
                <TableHead>موجودی</TableHead>
                <TableHead>تاریخ ساخت</TableHead>
                <TableHead>امتیاز</TableHead>
                <TableHead>وضعیت</TableHead>
                <TableHead className="text-center">عملیات</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {productList.map((p, index) => (
                  <TableRow
                    key={p._id}
                    className="[&_td]:py-3"
                  >
                    <TableCell className="text-center text-muted-foreground">
                      {e2p(index + 1 + (currentPage - 1) * 10)}
                    </TableCell>
                    <TableCell className="font-semibold text-foreground">
                      <HighlightText
                        text={p.name}
                        highlight={searchParams.get("search") as string}
                      />
                    </TableCell>
                    <TableCell>
                      <Badge variant="muted">
                        {getCategoryPath(p.category, categoryList)}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium text-muted-foreground">
                      {sp(p.price)} تومان
                    </TableCell>
                    <TableCell className="font-bold text-primary">
                      {sp(p.finalPrice)} تومان
                    </TableCell>
                    <TableCell>
                      <Badge variant={p.discount > 0 ? "success" : "muted"}>
                        {e2p(p.discount)}٪
                      </Badge>
                      <TimedDiscountIndicator
                        discount={p.discount}
                        endsAt={p.discountEndsAt}
                      />
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          p.stock <= 5
                            ? "destructive"
                            : p.stock <= 10
                              ? "warning"
                              : "secondary"
                        }
                      >
                        {sp(p.stock)}
                      </Badge>
                    </TableCell>
                    <TableCell className="tabular-nums text-muted-foreground">
                      {e2p(new Date(p.createdAt).toLocaleDateString("fa-IR"))}
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1">
                        <Star className="size-4 fill-warning text-warning" />
                        {e2p(p.rating)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={p.isActive ? "success" : "destructive"}>
                        {p.isActive ? "فعال" : "غیرفعال"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-2 [&_button]:cursor-pointer">
                        {/* دکمه مشاهده */}
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-success hover:bg-info/10 hover:text-success"
                          asChild
                        >
                          <Link
                            href={`/panel/products/${p._id}`}
                            title="مشاهده جزئیات بیشتر"
                            aria-label="مشاهده جزئیات محصول"
                          >
                            <FileSearchCorner className="size-4" />
                          </Link>
                        </Button>
                        {/* دکمه ویرایش */}
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-primary hover:bg-primary/10 hover:text-primary"
                          asChild
                        >
                          <Link
                            href={`/panel/products/edit/${p._id}`}
                            title="ویرایش"
                            aria-label="ویرایش محصول"
                          >
                            <SquarePen className="size-4" />
                          </Link>
                        </Button>
                        {/* دکمه حذف */}
                        <DeleteButton
                          onClick={() => deleteProductHandler(p._id)}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </div>
        <div className="divide-y divide-border md:hidden">
          {productList.map((p) => (
            <article key={p._id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="line-clamp-2 font-semibold text-foreground">
                    <HighlightText
                      text={p.name}
                      highlight={searchParams.get("search") ?? ""}
                    />
                  </p>
                  <p className="mt-1 text-sm font-bold text-primary">
                    {sp(p.finalPrice)} تومان
                  </p>
                </div>
                <Badge variant={p.isActive ? "success" : "destructive"}>
                  {p.isActive ? "فعال" : "غیرفعال"}
                </Badge>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">موجودی</span>
                <Badge
                  variant={
                    p.stock <= 5
                      ? "destructive"
                      : p.stock <= 10
                        ? "warning"
                        : "secondary"
                  }
                >
                  {sp(p.stock)}
                </Badge>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-border pt-3">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="min-h-11"
                    >
                      <Info className="size-4" />
                      جزئیات
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    align="end"
                    className="w-[min(20rem,calc(100vw-2rem))]"
                  >
                    <PopoverHeader>
                      <PopoverTitle>جزئیات محصول</PopoverTitle>
                    </PopoverHeader>
                    <div className="grid gap-3 text-sm">
                      <ProductDetail
                        label="دسته‌بندی"
                        value={getCategoryPath(p.category, categoryList)}
                      />
                      <ProductDetail
                        label="قیمت اصلی"
                        value={`${sp(p.price)} تومان`}
                        valueClassName="text-muted-foreground line-through"
                      />
                      <ProductDetail
                        label="قیمت با تخفیف"
                        value={`${sp(p.finalPrice)} تومان`}
                        valueClassName="font-bold text-primary"
                      />
                      <ProductDetail
                        label="درصد تخفیف"
                        value={`${e2p(p.discount)}٪`}
                        valueClassName={
                          p.discount > 0
                            ? "font-bold text-success"
                            : "text-muted-foreground"
                        }
                      />
                      <ProductDetail
                        label="موجودی"
                        value={sp(p.stock)}
                        valueClassName={
                          p.stock <= 5
                            ? "font-bold text-destructive"
                            : p.stock <= 10
                              ? "font-bold text-warning"
                              : "font-bold text-success"
                        }
                      />
                      <ProductDetail
                        label="امتیاز"
                        value={e2p(p.rating)}
                        valueClassName="font-bold text-warning"
                      />
                      <ProductDetail
                        label="تاریخ ساخت"
                        value={e2p(
                          new Date(p.createdAt).toLocaleDateString("fa-IR"),
                        )}
                        valueClassName="text-info"
                      />
                      <TimedDiscountIndicator
                        discount={p.discount}
                        endsAt={p.discountEndsAt}
                      />
                    </div>
                  </PopoverContent>
                </Popover>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      className="size-11"
                      aria-label={`عملیات محصول ${p.name}`}
                    >
                      <MoreHorizontal className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link href={`/panel/products/${p._id}`}>
                        <FileSearchCorner className="size-4" />
                        مشاهده جزئیات محصول
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href={`/panel/products/edit/${p._id}`}>
                        <SquarePen className="size-4" />
                        ویرایش محصول
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onSelect={() => deleteProductHandler(p._id)}
                    >
                      <Trash2 className="size-4" />
                      حذف محصول
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </article>
          ))}
        </div>

        {productList.length === 0 && (
          <Alert variant="default" className="m-4 justify-items-center text-center">
            <AlertDescription>محصولی جهت نمایش وجود ندارد.</AlertDescription>
          </Alert>
        )}
        {totalPages > 1 && (
          <Pagination currentPage={currentPage} totalPages={totalPages} />
        )}
        </CardContent>
      </Card>

      <ConfirmModal actionType="product" />
    </div>
  );
}

interface ProductDetailProps {
  label: string;
  value: string | number | undefined;
  valueClassName?: string;
}

function ProductDetail({
  label,
  value,
  valueClassName,
}: ProductDetailProps) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span
        className={`text-left font-medium text-foreground ${valueClassName ?? ""}`}
      >
        {value ?? "-"}
      </span>
    </div>
  );
}

export default ProductsPage;
