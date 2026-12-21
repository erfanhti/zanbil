import type { ICategory } from "@/models/Category";
import CategoryCombobox from "@/components/elements/CategoryCombobox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type InputType = "text" | "textarea" | "number" | "select";

interface InputTextProps {
  type: InputType;
  label: string;
  placeholder?: string;
  name: string;
  rows?: number;
  id: string;
  categoryList?: ICategory[];
  defaultValue?: string | number;
}

const discountDurationOptions = [
  { value: "0", label: "بدون محدودیت زمانی" },
  { value: "12", label: "۱۲ ساعت" },
  { value: "24", label: "۲۴ ساعت" },
  { value: "48", label: "۴۸ ساعت" },
  { value: "168", label: "۷ روز" },
] as const;

function InputText({
  type,
  label,
  placeholder,
  name,
  rows,
  id,
  categoryList,
  defaultValue,
}: InputTextProps) {
  const resolvedDefaultValue = defaultValue?.toString() ?? "";

  if (type === "select" && name === "category") {
    return (
      <div className="flex min-w-0 flex-col gap-2">
        <Label htmlFor={id}>{label}</Label>
        <CategoryCombobox
          id={id}
          name={name}
          categories={categoryList ?? []}
          defaultValue={resolvedDefaultValue}
          className="[&>button]:min-h-11"
        />
      </div>
    );
  }

  if (type === "select") {
    const isStatus = name === "isActive";
    const options = isStatus
      ? [
          { value: "true", label: "فعال" },
          { value: "false", label: "غیرفعال" },
        ]
      : discountDurationOptions;

    return (
      <div className="flex min-w-0 flex-col gap-2">
        <Label htmlFor={id}>{label}</Label>
        <Select name={name} defaultValue={resolvedDefaultValue}>
          <SelectTrigger id={id} className="min-h-11">
            <SelectValue
              placeholder={isStatus ? "انتخاب وضعیت" : "انتخاب مدت اعتبار"}
            />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }

  if (type === "textarea") {
    return (
      <div className="flex flex-col gap-2">
        <Label htmlFor={id}>{label}</Label>
        <Textarea
          id={id}
          name={name}
          rows={rows ?? 3}
          placeholder={placeholder}
          defaultValue={resolvedDefaultValue}
        />
      </div>
    );
  }

  const isNumber = type === "number";
  const maxLimit = name === "discount" ? 100 : name === "rating" ? 5 : undefined;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={isNumber ? "number" : "text"}
        inputMode={isNumber ? "numeric" : undefined}
        name={name}
        min={isNumber ? 0 : undefined}
        max={maxLimit}
        placeholder={placeholder}
        defaultValue={resolvedDefaultValue}
        className="min-h-11"
      />
    </div>
  );
}

export default InputText;
