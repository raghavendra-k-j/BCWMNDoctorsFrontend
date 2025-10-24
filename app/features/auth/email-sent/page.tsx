// page.tsx
import React from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { AuthCard, AuthLayout } from "../layout/auth-layout";
import { useEmailSentStore } from "./store";
import { useEmailSentContext } from "./context";

export default function EmailSentPage() {
  const { email } = useEmailSentStore();
  const { handleBack } = useEmailSentContext();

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
          <div className="text-center mt-4">
            <div className="flex justify-center mb-4">
              <Mail className="w-12 h-12 text-primary" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
              Check your email
            </h1>
            <p className="text-base text-secondary">
              We’ve sent a password reset link to{" "}
              {/* <span className="font-medium text-primary">{email || "your email"}</span>. */}
            </p>
            <p className="text-sm text-secondary mt-2">
              Please check your inbox and follow the instructions to reset your password.
            </p>
          </div>

        </div>
      </AuthCard>
    </AuthLayout>
  );
}
