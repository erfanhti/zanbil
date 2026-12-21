import { e2p } from "@/utils/replaceNumbers";
import type { IProduct } from "@/models/Product";

interface ProductSpecsTableProps {
  specs: IProduct["specs"];
  brand: IProduct["brand"];
  category: {
    _id: string;
    name: string;
  };
  sku: IProduct["sku"];
}

export default function ProductSpecsTable({
  specs,
  brand,
  category,
  sku,
}: ProductSpecsTableProps) {
  const systemSpecs = [
    { key: "دسته‌بندی", value: category.name || "-" },
    { key: "برند", value: brand || "-" },
    {
      key: "کد کالا (SKU)",
      value: sku ? `SKU-${String(sku).padStart(5, "0")}` : "-",
    },

    { key: "مهلت بازگشت", value: "۷ روز" },
  ];

  const allSpecs = [
    ...systemSpecs,
    ...(specs || []).map((s) => ({ key: s.key, value: s.value })),
  ];

  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <table className="w-full text-sm">
        <tbody>
          {allSpecs.map((spec, i) => (
            <tr
              key={i}
              className={`flex ${
                i % 2 === 0
                  ? "bg-muted/50"
                  : "bg-card"
              }`}
            >
              <td className="w-2/5 border-l border-border px-4 py-3 font-semibold text-muted-foreground">
                {spec.key}
              </td>
              <td className="flex-1 px-4 py-3 font-medium text-foreground">
                {e2p(spec.value)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
