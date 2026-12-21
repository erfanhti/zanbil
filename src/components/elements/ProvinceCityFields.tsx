import { IRAN_PROVINCES } from "@/data/iranLocations";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface ProvinceCityFieldsProps {
  province: string;
  city: string;
  onProvinceChange: (value: string) => void;
  onCityChange: (value: string) => void;
  provinceError?: string;
  cityError?: string;
  disabled?: boolean;
  className?: string;
}

export default function ProvinceCityFields({
  province,
  city,
  onProvinceChange,
  onCityChange,
  provinceError,
  cityError,
  disabled = false,
  className = "grid grid-cols-1 gap-4 sm:grid-cols-2",
}: ProvinceCityFieldsProps) {
  const cities =
    IRAN_PROVINCES.find((item) => item.name === province)?.cities ?? [];

  return (
    <div className={className}>
      <LocationSelect
        id="province"
        name="province"
        label="استان"
        value={province}
        options={IRAN_PROVINCES.map(({ name }) => name)}
        error={provinceError}
        disabled={disabled}
        onChange={onProvinceChange}
      />
      <LocationSelect
        id="city"
        name="city"
        label="شهرستان"
        value={city}
        options={cities}
        error={cityError}
        disabled={disabled || !province}
        onChange={onCityChange}
      />
    </div>
  );
}

interface LocationSelectProps {
  id: string;
  name: string;
  label: string;
  value: string;
  options: readonly string[];
  error?: string;
  disabled: boolean;
  onChange: (value: string) => void;
}

function LocationSelect({
  id,
  name,
  label,
  value,
  options,
  error,
  disabled,
  onChange,
}: LocationSelectProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label
        htmlFor={id}
        className={error ? "text-destructive" : "text-muted-foreground"}
      >
        {error || label}
      </Label>
      <Select
        name={name}
        value={value}
        disabled={disabled}
        onValueChange={onChange}
        required
      >
        <SelectTrigger
          id={id}
          aria-invalid={Boolean(error)}
          className="min-h-11"
        >
          <SelectValue placeholder={`انتخاب ${label}`} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
