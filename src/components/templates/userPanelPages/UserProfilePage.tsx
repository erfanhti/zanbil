"use client";

import { useActionState, useEffect, useState, type ChangeEvent } from "react";
import { useSession } from "next-auth/react";
import { User, Lock, Save } from "lucide-react";
import { e2p } from "@/utils/replaceNumbers";
import type { IUser } from "@/models/User";
import {
  updateProfile,
  updatePassword,
  type ProfileActionState,
  type PasswordActionState,
} from "@/actions/profileActions";
import { useActionToast } from "@/hooks/useActionToast";
import toast from "react-hot-toast";
import PhoneNumberInput from "@/components/elements/PhoneNumberInput";
import ProvinceCityFields from "@/components/elements/ProvinceCityFields";
import InputError from "@/components/elements/InputError";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ProfilePageProps {
  user: IUser;
}

const initialProfileState: ProfileActionState = {
  success: false,
  message: "",
  errors: {},
  updatedEmail: "",
  updatedName: "",
  actionId: null,
};

const initialPasswordState: PasswordActionState = {
  success: false,
  message: "",
  errors: {},
  actionId: null,
};

export default function ProfilePage({ user }: ProfilePageProps) {
  const { update } = useSession();
  const [province, setProvince] = useState(user.province ?? "");
  const [city, setCity] = useState(user.city ?? "");

  const [profileState, profileAction, isProfilePending] = useActionState<
    ProfileActionState,
    FormData
  >(updateProfile, initialProfileState);

  const [passwordState, passwordAction, isPasswordPending] = useActionState<
    PasswordActionState,
    FormData
  >(updatePassword, initialPasswordState);

  useActionToast(profileState);
  useActionToast(passwordState);

  useEffect(() => {
    if (profileState.success === true && profileState.message) {
      // آپدیت session بدون نیاز به refresh صفحه
      update({
        name: profileState.updatedName,
        email: profileState.updatedEmail,
      });
    }
  }, [profileState]);

  const handleProfileSubmit = (formData: FormData) => {
    const normalizePhone = (value: string) => {
      const digits = value.replace(/\D/g, "");
      const nationalNumber = digits.startsWith("98") ? digits.slice(2) : digits;
      return nationalNumber.startsWith("0")
        ? nationalNumber
        : `0${nationalNumber}`;
    };

    const isUnchanged =
      String(formData.get("name") ?? "").trim() === (user.name ?? "").trim() &&
      String(formData.get("email") ?? "")
        .trim()
        .toLowerCase() === (user.email ?? "").trim().toLowerCase() &&
      String(formData.get("nationalCode") ?? "").trim() ===
        (user.nationalCode ?? "").trim() &&
      String(formData.get("province") ?? "").trim() ===
        (user.province ?? "").trim() &&
      String(formData.get("city") ?? "").trim() === (user.city ?? "").trim() &&
      normalizePhone(String(formData.get("phoneNumber") ?? "")) ===
        normalizePhone(user.phoneNumber ?? "") &&
      String(formData.get("gender") ?? "") === (user.gender ?? "");

    if (isUnchanged) {
      toast.error("تغییری در اطلاعات پروفایل ایجاد نشده است");
      return;
    }

    profileAction(formData);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-full">
      {/* اطلاعات پروفایل */}
      <Card className="gap-0 border-border p-4 shadow-sm sm:p-6">
        <h2 className="mb-6 flex items-center gap-2 text-xl font-bold text-foreground">
          <User className="size-6 text-primary" />
          اطلاعات شخصی
        </h2>

        <form action={handleProfileSubmit} className="space-y-4">
          <div className="space-y-2">
            <Field
              label="نام و نام‌خانوادگی"
              name="name"
              type="text"
              defaultValue={user.name}
              error={Boolean(profileState?.errors?.name?.length)}
              disabled={isProfilePending}
            />
            <InputError error={profileState?.errors?.name} />
          </div>
          <div className="space-y-2">
            <Field
              label="ایمیل"
              name="email"
              type="email"
              defaultValue={user.email}
              error={Boolean(profileState?.errors?.email?.length)}
              disabled={isProfilePending}
              required
              autoComplete="email"
            />
            <InputError error={profileState?.errors?.email} />
          </div>
          <div className="space-y-2">
            <Field
              label="کد ملی"
              name="nationalCode"
              type="text"
              defaultValue={user.nationalCode}
              error={Boolean(profileState?.errors?.nationalCode?.length)}
              disabled={isProfilePending}
              inputMode="numeric"
              maxLength={10}
              pattern="[0-9]{10}"
              onChange={keepDigitsOnly}
            />
            <InputError error={profileState?.errors?.nationalCode} />
          </div>
          <ProvinceCityFields
            province={province}
            city={city}
            disabled={isProfilePending}
            provinceError={profileState.errors?.province?.[0]}
            cityError={profileState.errors?.city?.[0]}
            onProvinceChange={(value) => {
              setProvince(value);
              setCity("");
            }}
            onCityChange={setCity}
          />
          <div className="space-y-2">
            <PhoneNumberInput
              defaultValue={user.phoneNumber}
              error={Boolean(profileState?.errors?.phoneNumber?.length)}
              disabled={isProfilePending}
            />
            <InputError error={profileState?.errors?.phoneNumber} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="gender"
              className="text-muted-foreground"
            >
              جنسیت
            </Label>
            <Select
              name="gender"
              defaultValue={user.gender || undefined}
              disabled={isProfilePending}
            >
              <SelectTrigger id="gender" className="min-h-11">
                <SelectValue placeholder="انتخاب نشده" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">مرد</SelectItem>
                <SelectItem value="female">زن</SelectItem>
                <SelectItem value="other">سایر</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="pt-1 text-xs text-muted-foreground">
            عضو از: {e2p(new Date(user.createdAt).toLocaleDateString("fa-IR"))}
          </div>
          <Button
            type="submit"
            disabled={isProfilePending}
            className="min-h-11 gap-2 px-6 text-sm font-medium"
          >
            <Save className="w-4 h-4" />
            {isProfilePending ? "در حال ذخیره..." : "ذخیره تغییرات"}
          </Button>
        </form>
      </Card>

      {/* تغییر رمز عبور */}
      <Card className="gap-0 border-border p-4 shadow-sm sm:p-6">
        <h2 className="mb-6 flex items-center gap-2 text-xl font-bold text-foreground">
          <Lock className="size-6 text-primary" />
          تغییر رمز عبور
        </h2>

        <form action={passwordAction} className="space-y-4">
          <div className="space-y-2">
            <Field
              label="رمز عبور فعلی"
              name="currentPassword"
              type="password"
              error={Boolean(passwordState?.errors?.currentPassword?.length)}
              disabled={isPasswordPending}
            />
            <InputError error={passwordState?.errors?.currentPassword} />
          </div>
          <div className="space-y-2">
            <Field
              label="رمز عبور جدید"
              name="newPassword"
              type="password"
              error={Boolean(passwordState?.errors?.newPassword?.length)}
              disabled={isPasswordPending}
            />
            <InputError error={passwordState?.errors?.newPassword} />
          </div>
          <div className="space-y-2">
            <Field
              label="تکرار رمز عبور جدید"
              name="confirmPassword"
              type="password"
              error={Boolean(passwordState?.errors?.confirmPassword?.length)}
              disabled={isPasswordPending}
            />
            <InputError error={passwordState?.errors?.confirmPassword} />
          </div>
          <Button
            type="submit"
            disabled={isPasswordPending}
            className="min-h-11 gap-2 px-6 text-sm font-medium"
          >
            <Lock className="w-4 h-4" />
            {isPasswordPending ? "در حال تغییر..." : "تغییر رمز عبور"}
          </Button>
        </form>
      </Card>
    </div>
  );
}

interface FieldProps {
  label: string;
  name: string;
  type: string;
  defaultValue?: string;
  error?: boolean;
  disabled: boolean;
  required?: boolean;
  inputMode?: "text" | "numeric" | "tel" | "email";
  maxLength?: number;
  pattern?: string;
  autoComplete?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
}

function Field({
  label,
  name,
  type,
  defaultValue,
  error,
  disabled,
  required,
  inputMode,
  maxLength,
  pattern,
  autoComplete,
  onChange,
}: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label
        htmlFor={name}
        className={error ? "text-destructive" : "text-muted-foreground"}
      >
        {error || label}
      </Label>
      <Input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        disabled={disabled}
        required={required}
        inputMode={inputMode}
        maxLength={maxLength}
        pattern={pattern}
        autoComplete={autoComplete}
        onChange={onChange}
        aria-invalid={error}
        className={`min-h-11 ${error ? "border-destructive focus-visible:ring-destructive/20" : ""}`}
      />
    </div>
  );
}

function keepDigitsOnly(event: ChangeEvent<HTMLInputElement>) {
  event.currentTarget.value = event.currentTarget.value.replace(/\D/g, "");
}
