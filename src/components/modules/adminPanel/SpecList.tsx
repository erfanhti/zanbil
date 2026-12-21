import React from "react";
import { Plus, Settings, Trash2 } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface SpecRow {
  id: string;
  key: string;
  value: string;
}

interface SpecListProps {
  specRows: SpecRow[];
  setSpecRows: React.Dispatch<React.SetStateAction<SpecRow[]>>;
}

function SpecList({ specRows, setSpecRows }: SpecListProps) {
  const changeHandler = (
    id: string,
    field: keyof Pick<SpecRow, "key" | "value">,
    value: string,
  ) => {
    setSpecRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  };

  const deleteHandler = (id: string) => {
    if (specRows.length === 1) return;
    setSpecRows((prev) => prev.filter((item) => item.id !== id));
  };

  const addRowHandler = () => {
    if (specRows.length >= 10) return;
    setSpecRows((prev) => [...prev, { id: uuidv4(), key: "", value: "" }]);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 font-semibold text-foreground">
        <Settings className="size-5 text-primary" />
        <h3>مشخصات فنی</h3>
      </div>

      <div className="flex flex-wrap gap-x-3 gap-y-1 rounded-lg border border-info/20 bg-info/5 p-3 text-xs text-info">
        <span className="font-bold">مثال:</span>
        <span>مشخصه: رنگ</span>
        <span>توضیحات: آبی اقیانوسی</span>
      </div>

      <div className="space-y-3">
        {specRows?.map((spec) => (
          <div
            key={spec.id}
            className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)_auto] items-end gap-2"
          >
            <div className="min-w-0 space-y-1.5">
              <label htmlFor={`spec-key-${spec.id}`} className="text-xs text-muted-foreground">
                نام مشخصه
              </label>
              <Input
                id={`spec-key-${spec.id}`}
                type="text"
                name="key"
                placeholder="رنگ"
                value={spec.key}
                onChange={(e) => changeHandler(spec.id, "key", e.target.value)}
                className="h-11"
              />
            </div>

            <div className="min-w-0 space-y-1.5">
              <label htmlFor={`spec-value-${spec.id}`} className="text-xs text-muted-foreground">
                توضیحات
              </label>
              <Input
                id={`spec-value-${spec.id}`}
                type="text"
                name="value"
                placeholder="آبی اقیانوسی"
                value={spec.value}
                onChange={(e) =>
                  changeHandler(spec.id, "value", e.target.value)
                }
                className="h-11"
              />
            </div>

            <Button
              type="button"
              disabled={specRows.length === 1}
              variant="ghost"
              size="icon-sm"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              aria-label="حذف مشخصه"
              onClick={() => deleteHandler(spec.id)}
            >
              <Trash2 />
            </Button>
          </div>
        ))}
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={addRowHandler}
        disabled={specRows.length >= 10}
        className="min-h-11 w-full border-2 border-dashed border-primary/40 bg-primary/5 text-sm font-semibold text-primary hover:border-primary hover:bg-primary/10 hover:text-primary dark:border-primary/70 dark:bg-primary/15 dark:text-sky-200 dark:hover:border-primary dark:hover:bg-primary/25 dark:hover:text-white"
      >
        <Plus className="size-4" />
        افزودن مشخصه جدید
      </Button>
    </div>
  );
}

export default SpecList;
