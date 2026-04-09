import { useState, useRef } from "react";
import { useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { Eye, EyeOff, Lock, ArrowLeft, KeyRound } from "lucide-react";
import { Button } from "@/ui/components/button/button";
import { Field, FieldLabel } from "@/ui/components/field/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/ui/components/input-group/input-group";
import { AuthPageContainer, AuthCardHeader, AuthHeroContent } from "../components/auth-container";
import { ChangePasswordStore } from "./store";
import { ChangePasswordContext, useChangePasswordStore } from "./context";
import { useSessionStore } from "@/features/session/context";
import { Observer } from "mobx-react-lite";
import { PasswordRequirementsChecklist } from "@/ui/components/password-field/password-checklist";
import { useTranslation } from "react-i18next";
import { authNamespace } from "@/i18n/namespaces";
import { PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH } from "@/domain/common/const/common-entity-const";

interface FormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export default function ChangePasswordPage() {
  const navigate = useNavigate();
  const session = useSessionStore();
  const storeRef = useRef<ChangePasswordStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = new ChangePasswordStore({ navigate, userType: session.currentUser.userType });
  }

  return (
    <ChangePasswordContext.Provider value={storeRef.current}>
      <AuthPageContainer
        hero={
          <AuthHeroContent
            title={"Change\nPassword"}
            subtitle="Update your account password to keep your account secure."
            icon={KeyRound}
          />
        }
      >
        <ChangePasswordForm />
      </AuthPageContainer>
    </ChangePasswordContext.Provider>
  );
}

function ChangePasswordForm() {
  const store = useChangePasswordStore();
  const { t } = useTranslation(authNamespace);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({ mode: "onChange" });

  const currentPassword = watch("currentPassword", "");
  const newPassword = watch("newPassword", "");

  const onSubmit = (data: FormData) => {
    store.setCurrentPassword(data.currentPassword);
    store.setNewPassword(data.newPassword);
    store.setConfirmPassword(data.confirmPassword);
    store.changePassword();
  };

  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        onClick={() => store.navigate(-1)}
        className="flex items-center text-sm text-primary font-medium hover:underline w-fit"
      >
        <ArrowLeft className="w-4 h-4 mr-1" /> Back
      </button>

      <AuthCardHeader
        title="Change Password"
        description="Your new password must be different from previously used password"
      />

      <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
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
            <span className="text-xs text-destructive mt-1">{errors.currentPassword.message}</span>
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
              {...register("newPassword", {
                required: "New password is required",
                validate: {
                  notSameAsCurrent: (value) =>
                    !currentPassword || value !== currentPassword ||
                    "New password must be different from your current password",
                  minLength: (value) =>
                    value.length >= PASSWORD_MIN_LENGTH ||
                    `Must be at least ${PASSWORD_MIN_LENGTH} characters`,
                  maxLength: (value) =>
                    value.length <= PASSWORD_MAX_LENGTH ||
                    `Must be at most ${PASSWORD_MAX_LENGTH} characters`,
                  uppercase: (value) =>
                    /[A-Z]/.test(value) || "Must contain at least one uppercase letter",
                  lowercase: (value) =>
                    /[a-z]/.test(value) || "Must contain at least one lowercase letter",
                  number: (value) =>
                    /[0-9]/.test(value) || "Must contain at least one number",
                  special: (value) =>
                    /[^A-Za-z0-9]/.test(value) || "Must contain at least one special character",
                },
              })}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton type="button" onClick={() => setShowNew(!showNew)}>
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          {errors.newPassword && (
            <span className="text-xs text-destructive mt-1">{errors.newPassword.message}</span>
          )}
          {/* Password strength checklist — shown while typing */}
          {newPassword.length > 0 && (
            <PasswordRequirementsChecklist
              password={newPassword}
              minLength={PASSWORD_MIN_LENGTH}
              maxLength={PASSWORD_MAX_LENGTH}
              t={t}
            />
          )}
        </Field>

        {/* Confirm Password */}
        <Field>
          <FieldLabel htmlFor="confirmPassword">Confirm New Password</FieldLabel>
          <InputGroup>
            <InputGroupAddon><Lock className="w-4 h-4" /></InputGroupAddon>
            <InputGroupInput
              id="confirmPassword"
              placeholder="Confirm new password "
              type={showConfirm ? "text" : "password"}
              className="ps-10"
              aria-invalid={!!errors.confirmPassword || undefined}
              onPaste={(e) => e.preventDefault()}
              {...register("confirmPassword", {
                validate: (value) => value === newPassword || "New password and confirm password do not match",
              })}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton type="button" onClick={() => setShowConfirm(!showConfirm)}>
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          {errors.confirmPassword && (
            <span className="text-xs text-destructive mt-1">{errors.confirmPassword.message}</span>
          )}
        </Field>

        <Observer>
          {() => (
            <Button
              type="submit"
              size="lg"
              className="w-full mt-2"
              loading={store.updateState.isLoading}
            >
              Change Password
            </Button>
          )}
        </Observer>
      </form>
    </div>
  );
}
