"use client";

import { useActionState, useEffect, useState } from "react";
import { Save } from "lucide-react";
import {
  addAddress,
  AddressActionState,
  updateAddress,
} from "@/actions/profileActions";
import { useActionToast } from "@/hooks/useActionToast";
import type { IAddress } from "@/models/User";
import { e2p } from "@/utils/replaceNumbers";
import PhoneNumberInput from "@/components/elements/PhoneNumberInput";
import ProvinceCityFields from "@/components/elements/ProvinceCityFields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";

interface AddressFormModalProps {
  mode: "add" | "edit";
  address: IAddress | null;
  onClose: () => void;
}

interface FormFieldProps {
  label: string;
  name: string;
  defaultValue?: string;
  error?: string;
  disabled?: boolean;
  as?: "input" | "textarea";
}

const initialState: AddressActionState = {
  success: false,
  message: "",
  errors: {},
  actionId: null,
};

export default function AddressFormModal({
  mode,
  address,
  onClose,
}: AddressFormModalProps) {
  const action = mode === "edit" ? updateAddress : addAddress;
  const [province, setProvince] = useState(address?.province ?? "");
  const [city, setCity] = useState(address?.city ?? "");

  const [state, formAction, isPending] = useActionState<
    AddressActionState,
    FormData
  >(action, initialState);

  useActionToast(state);

  useEffect(() => {
    if (state.success === true && state.message) {
      onClose();
    }
  }, [state]);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto p-5 sm:max-w-lg sm:p-6">
        <DialogTitle className="mb-6 pe-10 text-lg font-bold">
          {mode === "edit" ? "ویرایش آدرس" : "افزودن آدرس جدید"}
        </DialogTitle>

        <form action={formAction} className="space-y-4">
          {mode === "edit" && (
            <input type="hidden" name="addressId" defaultValue={address?._id} />
          )}

          <FormField
            label="عنوان آدرس (مثلا: خانه، محل کار)"
            name="title"
            defaultValue={address?.title}
            error={state?.errors?.title?.[0]}
            disabled={isPending}
          />

          <ProvinceCityFields
            province={province}
            city={city}
            className="grid grid-cols-2 gap-3"
            disabled={isPending}
            provinceError={state.errors?.province?.[0]}
            cityError={state.errors?.city?.[0]}
            onProvinceChange={(value) => {
              setProvince(value);
              setCity("");
            }}
            onCityChange={setCity}
          />

          <FormField
            label="آدرس کامل"
            name="fullAddress"
            as="textarea"
            defaultValue={address?.fullAddress}
            error={state?.errors?.fullAddress?.[0]}
            disabled={isPending}
          />

          <div className="grid grid-cols-2 gap-3">
            <FormField
              label="کد پستی (10 رقم)"
              name="postalCode"
              defaultValue={address?.postalCode}
              error={state?.errors?.postalCode?.[0]}
              disabled={isPending}
            />
            <PhoneNumberInput
              defaultValue={address?.phoneNumber}
              error={Boolean(state?.errors?.phoneNumber?.length)}
              disabled={isPending}
              required
            />
          </div>

          <DialogFooter className="mt-2 flex-row justify-start">
            <Button
              type="submit"
              disabled={isPending}
              className="min-h-11 gap-2 px-6 text-sm font-medium"
            >
              <Save className="w-4 h-4" />
              {isPending ? "در حال ذخیره..." : "ذخیره آدرس"}
            </Button>
            <Button
              type="button"
              onClick={onClose}
              disabled={isPending}
              variant="outline"
              className="min-h-11 px-6 text-sm font-medium"
            >
              انصراف
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function FormField({
  label,
  name,
  defaultValue,
  error,
  disabled,
  as = "input",
}: FormFieldProps) {
  const className = `min-h-11 w-full disabled:opacity-60 ${
    error
      ? "border-destructive focus-visible:ring-destructive/20"
      : "border-input bg-background text-foreground focus-visible:ring-ring"
  }`;

  return (
    <div className="flex flex-col gap-1.5">
      <Label
        htmlFor={name}
        className={`text-sm font-medium ${error ? "text-destructive" : "text-muted-foreground"}`}
      >
        {error || e2p(label)}
      </Label>
      {as === "textarea" ? (
        <Textarea
          id={name}
          name={name}
          defaultValue={defaultValue}
          disabled={disabled}
          rows={2}
          className="min-h-20"
        />
      ) : (
        <Input
          id={name}
          name={name}
          defaultValue={defaultValue}
          disabled={disabled}
          className={`h-11 ${className}`}
        />
      )}
    </div>
  );
}
