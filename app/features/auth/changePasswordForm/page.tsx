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
import { ChangePasswordStore } from "./store";
import { ChangePasswordContext, useChangePasswordStore } from "./context";

interface FormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export default function ChangePasswordPage() {
  const navigate = useNavigate();
  const store = new ChangePasswordStore({ navigate });

  return (
    <ChangePasswordContext.Provider value={store}>
      <ChangePasswordForm />
    </ChangePasswordContext.Provider>
  );
}

function ChangePasswordForm() {
  const store = useChangePasswordStore();
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({ mode: "onSubmit" });

  const newPassword = watch("newPassword");

  const onSubmit = (data: FormData) => {
    store.setCurrentPassword(data.currentPassword);
    store.setNewPassword(data.newPassword);
    store.setConfirmPassword(data.confirmPassword);
    store.changePassword();
  };

  const handleBack = () => store.navigate(-1);

  // Helper to conditionally apply red border
  const inputClass = (error?: any) =>
    `ps-10 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary ${
      error ? "border-red-600" : "border-gray-300"
    }`;

  return (
    <AuthLayout>
      <AuthCard>
        <div className="p-4 sm:p-6 w-full max-w-md flex flex-col justify-start gap-6 mx-auto">
          <button
            type="button"
            onClick={handleBack}
            className="flex items-center text-sm text-primary font-medium hover:underline"
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
          </button>

          <div className="text-start">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
              Change Password
            </h1>
            <p className="text-base text-secondary">Update your account password</p>
          </div>

          <form className="flex flex-col gap-4 mt-2" onSubmit={handleSubmit(onSubmit)}>
            {/* Current Password */}
            <Field>
              <FieldLabel htmlFor="currentPassword">Current Password</FieldLabel>
              <InputGroup>
                <InputGroupAddon><Lock className="w-4 h-4" /></InputGroupAddon>
                <InputGroupInput
                  id="currentPassword"
                  placeholder="Enter current password"
                  type={showCurrent ? "text" : "password"}
                  className="ps-10"
                  aria-invalid={!!errors.currentPassword || undefined}
                  {...register("currentPassword", { required: "Current password is required" })}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton type="button" onClick={() => setShowCurrent(!showCurrent)}>
                    {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              {errors.currentPassword && (
                <span className="text-xs text-red-600 mt-1">{errors.currentPassword.message}</span>
              )}
            </Field>

            {/* New Password */}
            <Field>
              <FieldLabel htmlFor="newPassword">New Password</FieldLabel>
              <InputGroup>
                <InputGroupAddon><Lock className="w-4 h-4" /></InputGroupAddon>
                <InputGroupInput
                  id="newPassword"
                  placeholder="Enter new password"
                  type={showNew ? "text" : "password"}
                   className="ps-10"
               
                  aria-invalid={!!errors.newPassword || undefined}
                  {...register("newPassword", { required: "New password is required" })}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton type="button" onClick={() => setShowNew(!showNew)}>
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              {errors.newPassword && (
                <span className="text-xs text-red-600 mt-1">{errors.newPassword.message}</span>
              )}
            </Field>

            {/* Confirm Password */}
            <Field>
              <FieldLabel htmlFor="confirmPassword">Confirm Password</FieldLabel>
              <InputGroup>
                <InputGroupAddon><Lock className="w-4 h-4" /></InputGroupAddon>
                <InputGroupInput
                  id="confirmPassword"
                  placeholder="Confirm new password"
                  type={showConfirm ? "text" : "password"}
                   className="ps-10"
                  {...register("confirmPassword", {
                    validate: (value) => value === newPassword || "Passwords do not match",
                  })}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton type="button" onClick={() => setShowConfirm(!showConfirm)}>
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              {errors.confirmPassword && (
                <span className="text-xs text-red-600 mt-1">{errors.confirmPassword.message}</span>
              )}
            </Field>

            <Button type="submit" size="lg" className="w-full mt-4">
              Change Password
            </Button>
          </form>
        </div>
      </AuthCard>
    </AuthLayout>
  );
}
