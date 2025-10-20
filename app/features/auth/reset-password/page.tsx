// reset-password/page.tsx
import React, { useState } from "react";
import { useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { Eye, EyeOff, Lock, ArrowLeft } from "lucide-react";
import { Button } from "@/ui/components/button/button";
import { Field, FieldLabel } from "@/ui/components/field/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/ui/components/input-group/input-group";
import { AuthCard, AuthLayout } from "../layout/auth-layout";
import { validate_login_password } from "@/features/shared/validations/auth-validations";
import { ResetPasswordStore } from "./store";
import { ResetPasswordContext, useResetPasswordStore } from "./context";

interface FormData {
  newPassword: string;
  confirmPassword: string;
}

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const store = new ResetPasswordStore({ navigate });

  return (
    <ResetPasswordContext.Provider value={store}>
      <ResetPasswordForm />
    </ResetPasswordContext.Provider>
  );
}

function ResetPasswordForm() {
  const store = useResetPasswordStore();
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({ mode: "onSubmit" });

  const newPassword = watch("newPassword");

  const onSubmit = (data: FormData) => {
    store.setNewPassword(data.newPassword);
    store.setConfirmPassword(data.confirmPassword);
    store.resetPassword(); // Toasts and navigation handled here
  };

  const handleBack = () => store.navigate(-1);

  return (
    <AuthLayout>
      <AuthCard>
        <div className="p-4 sm:p-6 w-full max-w-md flex flex-col justify-start gap-6 mx-auto">
          {/* Back Button */}
          <button
            type="button"
            onClick={handleBack}
            className="flex items-center text-sm text-primary font-medium hover:underline"
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
          </button>

          {/* Header */}
          <div className="text-start">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
              Reset Password
            </h1>
            <p className="text-base text-secondary">
              Please enter a new password for your account
            </p>
          </div>

          {/* Form */}
          <form className="flex flex-col gap-4 mt-2" onSubmit={handleSubmit(onSubmit)}>
            {/* New Password */}
            <Field>
              <FieldLabel htmlFor="newPassword" className="font-medium text-default text-sm">
                New Password
              </FieldLabel>
              <InputGroup>
                <InputGroupAddon>
                  <Lock className="w-4 h-4" />
                </InputGroupAddon>
                <InputGroupInput
                  id="newPassword"
                  placeholder="Enter new password"
                  type={showNewPassword ? "text" : "password"}
                  className="ps-10"
                  aria-invalid={!!errors.newPassword || undefined}
                  {...register("newPassword", { validate: validate_login_password })}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              {errors.newPassword && (
                <span className="text-xs text-red-600 mt-1">{errors.newPassword.message}</span>
              )}
            </Field>

            {/* Confirm Password */}
            <Field>
              <FieldLabel htmlFor="confirmPassword" className="font-medium text-default text-sm">
                Confirm Password
              </FieldLabel>
              <InputGroup>
                <InputGroupAddon>
                  <Lock className="w-4 h-4" />
                </InputGroupAddon>
                <InputGroupInput
                  id="confirmPassword"
                  placeholder="Confirm new password"
                  type={showConfirmPassword ? "text" : "password"}
                  className="ps-10"
                  aria-invalid={!!errors.confirmPassword || undefined}
                  {...register("confirmPassword", {
                    validate: (value) => value === newPassword || "Passwords do not match",
                  })}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              {errors.confirmPassword && (
                <span className="text-xs text-red-600 mt-1">
                  {errors.confirmPassword.message}
                </span>
              )}
            </Field>

            {/* Reset Button */}
            <Button type="submit" size="lg" className="w-full mt-4">
              Reset Password
            </Button>
          </form>
        </div>
      </AuthCard>
    </AuthLayout>
  );
}
