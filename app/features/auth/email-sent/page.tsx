// page.tsx
import React, { useEffect, useRef } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { useNavigate, useLocation } from "react-router";
import { AuthCard, AuthLayout } from "../components/auth-layout";
import { authCommonsNamespace } from "@/i18n/namespaces";
import { EmailSentStore } from "./store";

export default function EmailSentPage() {
  const storeRef = useRef<EmailSentStore | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation([authCommonsNamespace]);

  if (!storeRef.current) {
    storeRef.current = new EmailSentStore();
  }
  const store = storeRef.current;

  useEffect(() => {
    const emailFromState = location.state?.email;
    const emailFromStorage = localStorage.getItem("tempLoginEmail");

    if (emailFromState) {
      store.setEmail(emailFromState);
      localStorage.setItem("tempLoginEmail", emailFromState);
    } else if (emailFromStorage) {
      store.setEmail(emailFromStorage);
    }
  }, [location, store]);

  const handleBack = () => {
    navigate(-1);
  };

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
            <ArrowLeft className="w-4 h-4 mr-1" /> {t("back", { ns: authCommonsNamespace })}
          </button>

          {/* Header */}
          <Observer>
            {() => (
              <div className="text-center mt-4">
                <div className="flex justify-center mb-4">
                  <Mail className="w-12 h-12 text-primary" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
                  {t("check_your_email_title", { ns: authCommonsNamespace })}
                </h1>
                <p className="text-base text-secondary">
                  {t("email_sent_description", { ns: authCommonsNamespace })}
                  {store.email && <span className="font-medium text-primary"> {store.email}</span>}.
                </p>
                <p className="text-sm text-secondary mt-2">
                  {t("email_sent_instructions", { ns: authCommonsNamespace })}
                </p>
              </div>
            )}
          </Observer>
        </div>
      </AuthCard>
    </AuthLayout>
  );
}
