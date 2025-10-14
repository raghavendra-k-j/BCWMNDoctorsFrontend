import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Lock, Eye, EyeOff } from "lucide-react";
import { Button } from "@/ui/components/button/button";
import { Checkbox } from "@/ui/components/checkbox/checkbox";
import { Field, FieldLabel } from "@/ui/components/field/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/ui/components/input-group/input-group";
import { Label } from "@/ui/components/label/label";
import { AuthCard, AuthLayout } from "../layout/auth-layout";
import { validate_login_password } from "@/ui/validations/auth-validations"; // import from login page

interface FormData {
  newPassword: string;
  confirmPassword: string;
  terms: boolean;
}

export default function ResetPasswordPage() {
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
    console.log("Password reset data:", data);
    alert("Password reset successfully!");
  };

  return (
    <AuthLayout>
      <AuthCard>
        <div className="p-6 w-[400px] h-[450px] flex flex-col justify-between">
          <div>
            <div className="mb-6 text-start">
              <h1 className="text-xl font-extrabold tracking-tight">Reset Password</h1>
              <p className="text-base text-secondary">
                Please enter a new password for your account
              </p>
            </div>

            <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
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
                    className="ps-10 pe-12"
                    {...register("newPassword", { validate: validate_login_password })}
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      type="button"
                      className="rounded-md hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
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
                    className="ps-10 pe-12"
                    {...register("confirmPassword", {
                      validate: (value) =>
                        value === newPassword || "Passwords do not match",
                    })}
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      type="button"
                      className="rounded-md hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
                {errors.confirmPassword && (
                  <span className="text-xs text-red-600 mt-1">{errors.confirmPassword.message}</span>
                )}
              </Field>

              {/* Terms Checkbox */}
              <div className="flex items-center gap-2">
                <Checkbox id="terms" {...register("terms", { required: "You must accept terms" })} />
                <Label htmlFor="terms" className="text-sm">
                  I accept the{" "}
                  <span className="text-primary underline cursor-pointer">terms and conditions</span>
                </Label>
              </div>
              {errors.terms && <span className="text-xs text-red-600 mt-1">{errors.terms.message}</span>}

              {/* Reset Button */}
              <Button type="submit" size="lg" className="w-full mt-2">
                Reset Password
              </Button>
            </form>
          </div>
        </div>
      </AuthCard>
    </AuthLayout>
  );
}
