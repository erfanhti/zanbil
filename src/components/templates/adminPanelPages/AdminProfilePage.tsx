"use client";

import { useActionState, useEffect, useState, type ChangeEvent } from "react";
import { useSession } from "next-auth/react";
import { KeyRound, Save, UserRound } from "lucide-react";
import type { IUser } from "@/models/User";
import {
  updatePassword,
  updateProfile,
  type PasswordActionState,
  type ProfileActionState,
} from "@/actions/profileActions";
import { useActionToast } from "@/hooks/useActionToast";
import PhoneNumberInput from "@/components/elements/PhoneNumberInput";
import ProvinceCityFields from "@/components/elements/ProvinceCityFields";
import InputError from "@/components/elements/InputError";
import toast from "react-hot-toast";
import { e2p } from "@/utils/replaceNumbers";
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

interface AdminProfilePageProps {
  user: IUser;
}

const initialProfileState: ProfileActionState = {
  success: false,
  message: "",
  errors: {},
  actionId: null,
};

const initialPasswordState: PasswordActionState = {
  success: false,
  message: "",
  errors: {},
  actionId: null,
};

export default function AdminProfilePage({ user }: AdminProfilePageProps) {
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
    if (
      profileState.success &&
      profileState.updatedName &&
      profileState.updatedEmail
    ) {
      void update({
        name: profileState.updatedName,
        email: profileState.updatedEmail,
      });
    }
  }, [profileState, update]);

  const handleProfileSubmit = (formData: FormData) => {
    const normalizePhone = (value: string) => {
      const digits = value.replace(/\D/g, "");
      const nationalNumber = digits.startsWith("98") ? digits.slice(2) : digits;
      return nationalNumber.startsWith("0")
        ? nationalNumber
        : `0${nationalNumber}`;
    };

    const unchanged =
      String(formData.get("name") ?? "").trim() === user.name.trim() &&
      String(formData.get("email") ?? "")
        .trim()
        .toLowerCase() === user.email.toLowerCase() &&
      String(formData.get("nationalCode") ?? "").trim() ===
        (user.nationalCode ?? "").trim() &&
      String(formData.get("province") ?? "").trim() ===
        (user.province ?? "").trim() &&
      String(formData.get("city") ?? "").trim() === (user.city ?? "").trim() &&
      normalizePhone(String(formData.get("phoneNumber") ?? "")) ===
        normalizePhone(user.phoneNumber ?? "") &&
      String(formData.get("gender") ?? "") === (user.gender ?? "");

    if (unchanged) {
      toast.error("تغییری در اطلاعات پروفایل ایجاد نشده است");
      return;
    }
    profileAction(formData);
  };

  return (
    <div className="space-y-6" dir="rtl">
      <header>
        <h1 className="text-2xl font-bold text-foreground">
          حساب کاربری ادمین
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          اطلاعات شخصی و امنیت حساب خود را مدیریت کنید.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card className="gap-0 border-border p-4 shadow-sm sm:p-6">
          <h2 className="mb-6 flex items-center gap-2 text-lg font-bold text-foreground">
            <UserRound className="size-5 text-primary" /> اطلاعات شخصی
          </h2>
          <form action={handleProfileSubmit} className="space-y-4">
            <div className="space-y-2">
              <Field
                label="نام و نام‌خانوادگی"
                name="name"
                defaultValue={user.name}
                disabled={isProfilePending}
                error={profileState.errors?.name}
              />
            </div>
            <div className="space-y-2">
              <Field
                label="ایمیل"
                name="email"
                type="email"
                defaultValue={user.email}
                disabled={isProfilePending}
                required
                autoComplete="email"
                error={profileState.errors?.email}
              />
            </div>
            <div className="space-y-2">
              <Field
                label="کد ملی"
                name="nationalCode"
                defaultValue={user.nationalCode ?? ""}
                disabled={isProfilePending}
                inputMode="numeric"
                maxLength={10}
                onChange={keepDigitsOnly}
                error={profileState.errors?.nationalCode}
              />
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
                defaultValue={user.phoneNumber ?? ""}
                disabled={isProfilePending}
                error={Boolean(profileState.errors?.phoneNumber?.length)}
              />
              <InputError error={profileState.errors?.phoneNumber} />
            </div>
            <div className="space-y-1.5">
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
            <p className="pt-1 text-xs text-muted-foreground">
              عضویت از:{" "}
              {e2p(new Date(user.createdAt).toLocaleDateString("fa-IR"))}
            </p>
            <Button
              type="submit"
              disabled={isProfilePending}
              className="min-h-11 gap-2 px-5 text-sm font-medium"
            >
              <Save className="h-4 w-4" />{" "}
              {isProfilePending ? "در حال ذخیره..." : "ذخیره تغییرات"}
            </Button>
          </form>
        </Card>

        <Card className="h-fit gap-0 border-border p-4 shadow-sm sm:p-6">
          <h2 className="mb-2 flex items-center gap-2 text-lg font-bold text-foreground">
            <KeyRound className="size-5 text-primary" /> تغییر رمز عبور
          </h2>
          <p className="mb-6 text-sm text-muted-foreground">
            برای امنیت حساب، رمز فعلی را برای ثبت رمز جدید وارد کنید.
          </p>
          <form action={passwordAction} className="space-y-4">
            <div className="space-y-2">
              <Field
                label="رمز عبور فعلی"
                name="currentPassword"
                type="password"
                disabled={isPasswordPending}
                autoComplete="current-password"
                error={passwordState.errors?.currentPassword}
              />
            </div>
            <div className="space-y-2">
              <Field
                label="رمز عبور جدید"
                name="newPassword"
                type="password"
                disabled={isPasswordPending}
                autoComplete="new-password"
                error={passwordState.errors?.newPassword}
              />
            </div>
            <div className="space-y-2">
              <Field
                label="تکرار رمز عبور جدید"
                name="confirmPassword"
                type="password"
                disabled={isPasswordPending}
                autoComplete="new-password"
                error={passwordState.errors?.confirmPassword}
              />
            </div>
            <Button
              type="submit"
              disabled={isPasswordPending}
              className="min-h-11 gap-2 px-5 text-sm font-medium"
            >
              <KeyRound className="h-4 w-4" />{" "}
              {isPasswordPending ? "در حال تغییر..." : "تغییر رمز عبور"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

interface FieldProps {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string;
  disabled: boolean;
  required?: boolean;
  autoComplete?: string;
  inputMode?: "text" | "numeric" | "tel" | "email";
  maxLength?: number;
  error?: string[];
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
}

function Field({
  label,
  name,
  type = "text",
  defaultValue,
  disabled,
  required,
  autoComplete,
  inputMode,
  maxLength,
  error,
  onChange,
}: FieldProps) {
  const hasError = Boolean(error?.length);
  return (
    <>
      <Label
        htmlFor={name}
        className={hasError ? "text-destructive" : "text-muted-foreground"}
      >
        {error?.[0] ?? label}
      </Label>
      <Input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        disabled={disabled}
        required={required}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        onChange={onChange}
        aria-invalid={hasError}
        className={`min-h-11 ${hasError ? "border-destructive focus-visible:ring-destructive/20" : ""}`}
      />
      <InputError error={error} />
    </>
  );
}

function keepDigitsOnly(event: ChangeEvent<HTMLInputElement>) {
  event.currentTarget.value = event.currentTarget.value.replace(/\D/g, "");
}
