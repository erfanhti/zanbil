import type { IProduct } from "@/models/Product";
import type { ICategory } from "@/models/Category";
import { e2p, sp } from "@/utils/replaceNumbers";
import TimedDiscountIndicator from "@/components/modules/adminPanel/TimedDiscountIndicator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowRight, Boxes, CalendarDays, CircleDollarSign, Package, SquarePen, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface ProductDetailsPageProps {
  product: IProduct;
  categories: ICategory[];
}

function ProductDetailsPage({ product, categories }: ProductDetailsPageProps) {
  if (!product) {
    return (
      <div className="flex h-64 items-center justify-center" role="status">
        <span className="size-8 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
        <span className="sr-only">در حال دریافت اطلاعات محصول</span>
      </div>
    );
  }

  const {
    name,
    description,
    price,
    finalPrice,
    discount,
    brand,
    images,
    stock,
    specs,
    sku,
    isActive,
    createdAt,
    salesHistory,
    _id,
  } = product;

  const categoryById = new Map(categories.map((item) => [item._id, item]));
  const categoryParts: string[] = [];
  let currentCategory = product.category as unknown as ICategory | null;
  const visitedCategories = new Set<string>();
  while (currentCategory && !visitedCategories.has(currentCategory._id)) {
    categoryParts.unshift(currentCategory.name);
    visitedCategories.add(currentCategory._id);
    currentCategory = currentCategory.parentId
      ? categoryById.get(currentCategory.parentId) ?? null
      : null;
  }
  const categoryPath = categoryParts.join(" / ") || "بدون دسته‌بندی";
  const stockVariant =
    stock <= 5 ? "destructive" : stock <= 10 ? "warning" : "success";

  return (
    <div className="space-y-5" dir="rtl">
      <Card className="gap-0 border-border p-0 shadow-sm">
        <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-foreground sm:text-2xl">
              جزئیات محصول
            </h1>
            <p className="mt-1 truncate text-sm text-muted-foreground">{name}</p>
            <p className="mt-2 text-sm text-muted-foreground">{categoryPath}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild className="min-h-11">
              <Link href={`/panel/products/edit/${_id}`}>
                <SquarePen className="size-4" />
                ویرایش محصول
              </Link>
            </Button>
            <Button asChild variant="outline" className="min-h-11">
              <Link href="/panel/products">
                <ArrowRight className="size-4" />
                بازگشت به فهرست
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(18rem,1fr)]">
        <div className="space-y-4">
          <Card className="gap-0 border-border p-0 shadow-sm">
            <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:gap-5 sm:p-5">
              <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-lg border border-border bg-muted sm:aspect-5/4 sm:w-44">
                {images[0]?.url ? (
                  <Image
                    src={images[0].url}
                    alt={name}
                    fill
                    sizes="(max-width: 640px) 100vw, 176px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    <Package className="size-10" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={isActive ? "success" : "destructive"}>
                    {isActive ? "فعال در سایت" : "غیرفعال"}
                  </Badge>
                  <Badge variant="outline" className="font-mono" dir="ltr">
                    SKU: {sku}
                  </Badge>
                </div>
                <div>
                  <h2 className="text-lg font-bold text-foreground sm:text-xl">{name}</h2>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
                    {description || "توضیحی برای این محصول ثبت نشده است."}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 text-sm">
                  <Badge variant="muted">دسته‌بندی: {categoryPath}</Badge>
                  <Badge variant="muted">برند: {brand || "ثبت نشده"}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="gap-0 border-border p-0 shadow-sm">
            <CardHeader className="border-b border-border p-4 sm:p-5">
              <CardTitle className="text-base font-bold">مشخصات فنی</CardTitle>
              <CardDescription>ویژگی‌های ثبت‌شده برای محصول</CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-5">
              {specs?.length ? (
                <dl className="grid gap-2 sm:grid-cols-2">
                  {specs.map((spec) => (
                    <div
                      key={spec.id}
                      className="flex min-w-0 items-start justify-between gap-3 rounded-lg border border-border bg-muted/30 p-3"
                    >
                      <dt className="text-sm text-muted-foreground">{spec.key}</dt>
                      <dd className="text-left text-sm font-semibold text-foreground">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  مشخصات فنی ثبت نشده است.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="gap-0 border-border p-0 shadow-sm">
            <CardHeader className="border-b border-border p-4 sm:p-5">
              <CardTitle className="flex items-center gap-2 text-base font-bold">
                <CircleDollarSign className="size-5 text-primary" />
                اطلاعات مالی
              </CardTitle>
            </CardHeader>
            <CardContent className="gap-4 p-4 sm:p-5">
              <DetailRow
                label="قیمت اصلی"
                value={`${sp(price)} تومان`}
                valueClassName="text-muted-foreground line-through"
              />
              <DetailRow label="درصد تخفیف" value={`${e2p(discount)}٪`} />
              <TimedDiscountIndicator
                discount={discount}
                endsAt={product.discountEndsAt}
              />
              <Separator />
              <DetailRow
                label="قیمت نهایی"
                value={`${sp(finalPrice)} تومان`}
                valueClassName="text-lg font-bold text-primary"
              />
            </CardContent>
          </Card>

          <Card className="gap-0 border-border p-0 shadow-sm">
            <CardHeader className="border-b border-border p-4 sm:p-5">
              <CardTitle className="flex items-center gap-2 text-base font-bold">
                <Boxes className="size-5 text-info" />
                وضعیت موجودی
              </CardTitle>
            </CardHeader>
            <CardContent className="gap-3 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted-foreground">موجود در انبار</span>
                <Badge variant={stockVariant}>{sp(stock)} عدد</Badge>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-muted"
                role="meter"
                aria-label="درصد موجودی نمایش داده‌شده"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.min(stock, 100)}
              >
                <div
                  className={`h-full rounded-full ${stock <= 5 ? "bg-destructive" : stock <= 10 ? "bg-warning" : "bg-success"}`}
                  style={{ width: `${Math.min((stock / 100) * 100, 100)}%` }}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="gap-0 border-border p-0 shadow-sm">
            <CardHeader className="border-b border-border p-4 sm:p-5">
              <CardTitle className="flex items-center gap-2 text-base font-bold">
                <CalendarDays className="size-5 text-info" />
                اطلاعات سیستمی
              </CardTitle>
            </CardHeader>
            <CardContent className="gap-3 p-4 sm:p-5">
              <DetailRow label="برند" value={brand || "ثبت نشده"} />
              <DetailRow
                label="تاریخ ثبت"
                value={e2p(new Date(createdAt).toLocaleDateString("fa-IR"))}
              />
              <DetailRow label="شناسه" value={product._id} valueDir="ltr" />
            </CardContent>
          </Card>
        </div>

        <Card className="gap-0 border-border p-0 shadow-sm xl:col-span-2">
          <CardHeader className="flex flex-col gap-2 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <CardTitle className="text-base font-bold">تاریخچهٔ فروش</CardTitle>
            <Badge variant="success">{e2p(product.totalSold || 0)} عدد فروخته‌شده</Badge>
          </CardHeader>
          <CardContent className="gap-0 p-0">
            {!salesHistory || salesHistory.length === 0 ? (
              <p className="p-8 text-center text-sm text-muted-foreground">
                هنوز فروشی برای این محصول ثبت نشده است.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {salesHistory
                  .slice()
                  .reverse()
                  .map((sale, index) => (
                    <div
                      key={`${sale.orderId?._id ?? "sale"}-${index}`}
                      className="flex flex-wrap items-center justify-between gap-3 p-3 sm:px-5"
                    >
                      <div className="flex items-center gap-3">
                        <Badge variant="muted">{e2p(sale.quantity)} عدد</Badge>
                        <span className="text-xs text-muted-foreground">
                          {e2p(new Date(sale.soldAt).toLocaleDateString("fa-IR"))}
                        </span>
                      </div>
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/panel/orders/${sale?.orderId?._id}`}>
                          مشاهدهٔ سفارش
                        </Link>
                      </Button>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

interface DetailRowProps {
  label: string;
  value: string | number | undefined;
  valueClassName?: string;
  valueDir?: "ltr" | "rtl";
}

function DetailRow({
  label,
  value,
  valueClassName,
  valueDir = "rtl",
}: DetailRowProps) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="shrink-0 text-sm text-muted-foreground">{label}</span>
      <span
        dir={valueDir}
        className={`text-left text-sm font-medium text-foreground ${valueClassName ?? ""}`}
      >
        {value ?? "—"}
      </span>
    </div>
  );
}

export default ProductDetailsPage;
