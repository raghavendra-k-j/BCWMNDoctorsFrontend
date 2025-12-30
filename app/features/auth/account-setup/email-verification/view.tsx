import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button/button";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { ArrowRight, CheckCircle, Mail, RefreshCw } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { AuthFormContainer, AuthFormHeader, AuthMainContainer } from "../../components/auth-page-components";
import { useAccountSetupStore } from "../context";
import { EmailVerificationContext, EmailVerificationStore, useEmailVerificationStore } from "./store";


//#region Email Verification Step View
export function EmailVerificationStepView() {
    const accountSetupStore = useAccountSetupStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);
    const store = useMemo(() => new EmailVerificationStore({
        accountSetupStore: accountSetupStore,
        t: t
    }), [accountSetupStore]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <AuthMainContainer>
            <EmailVerificationContext.Provider value={store}>
                <AuthFormContainer>
                    <AuthFormHeader
                        icon={Mail}
                        title={t("emailVerification.title")}
                        subtitle={t("emailVerification.description")}
                    />
                    <Observer>
                        {() => {
                            if (store.step === "SUCCESS") {
                                return <SuccessView />;
                            }
                            return <EmailVerificationBody />;
                        }}
                    </Observer>
                </AuthFormContainer>
            </EmailVerificationContext.Provider>
        </AuthMainContainer>
    );
}
//#endregion


//#region Email Verification Body
function EmailVerificationBody() {
    const store = useEmailVerificationStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);

    // Update email field disabled state based on current state
    useEffect(() => {
        const shouldDisable = store.step === "OTP_INPUT" || (store.hasExistingEmail && !store.isAddingNewEmail);
        store.emailField.setDisabled(shouldDisable);
    }, [store.step, store.hasExistingEmail, store.isAddingNewEmail]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (store.step === "OTP_INPUT") {
            store.verifyOtp();
        } else {
            store.sendVerificationCode();
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-10">
            <div className="space-y-4">
                {/* Email Input */}
                <Observer>
                    {() => (
                        <TextFormField
                            id="email-input"
                            label={t("fields.email.label")}
                            placeholder={t("fields.email.placeholder")}
                            field={store.emailField}
                        />
                    )}
                </Observer>

                {/* Code sent indicator + action links */}
                <Observer>
                    {() => (
                        <div className="flex items-center justify-between -mt-2">
                            {/* Left: Code sent indicator */}
                            {store.step === "OTP_INPUT" ? (
                                <div className="flex items-center gap-1.5 text-success text-sm">
                                    <CheckCircle className="size-4" />
                                    <span>{t("verification.status.sent")}</span>
                                </div>
                            ) : (
                                <div />
                            )}

                            {/* Right: Action link */}
                            {store.step === "OTP_INPUT" && (
                                <Button
                                    type="button"
                                    variant="link"
                                    size="sm"
                                    className="h-auto p-0"
                                    onClick={() => store.goBack()}
                                >
                                    Change email
                                </Button>
                            )}
                            
                            {store.step === "INIT" && store.hasExistingEmail && (
                                <Button
                                    type="button"
                                    variant="link"
                                    size="sm"
                                    className="h-auto p-0"
                                    onClick={() => store.setAddingNewEmail(!store.isAddingNewEmail)}
                                >
                                    {store.isAddingNewEmail ? "Use existing email" : "Use a different email"}
                                </Button>
                            )}
                        </div>
                    )}
                </Observer>

                {/* OTP Section - appears after code is sent */}
                <Observer>
                    {() => {
                        if (store.step !== "OTP_INPUT") return null;
                        return (
                            <div className="flex flex-col gap-4 pt-4 border-t border-default">
                                <p className="text-sm text-secondary">
                                    Enter the 6-digit code sent to your email
                                </p>
                                
                                <TextFormField
                                    id="email-otp-input"
                                    label={t("fields.otp.label")}
                                    placeholder={t("fields.otp.placeholder", { otpLength: 6 })}
                                    field={store.otpField}
                                    autoFocus
                                />

                                <div className="flex items-center justify-end -mt-2">
                                    <Button
                                        type="button"
                                        variant="link"
                                        size="sm"
                                        className="h-auto p-0 gap-1.5"
                                        onClick={() => store.resendOtp()}
                                        disabled={store.isResending}
                                    >
                                        <RefreshCw className={`size-3.5 ${store.isResending ? "animate-spin" : ""}`} />
                                        {store.isResending ? "Resending..." : "Resend Code"}
                                    </Button>
                                </div>
                            </div>
                        );
                    }}
                </Observer>
            </div>

            {/* Main Action Button */}
            <Observer>
                {() => (
                    <Button
                        type="submit"
                        size="lg"
                        className="w-full"
                        loading={store.isLoading}
                    >
                        {store.step === "OTP_INPUT" ? t("actions.verifyOtp") : t("actions.sendCode")}
                        {!store.isLoading && <ArrowRight className="size-4" />}
                    </Button>
                )}
            </Observer>
        </form>
    );
}
//#endregion


//#region Success View
function SuccessView() {
    return (
        <div className="flex flex-col items-center justify-center py-6 text-center">
            <div className="w-14 h-14 bg-success/10 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="size-7 text-success" />
            </div>
            <h3 className="text-lg font-semibold text-strong">Email Verified!</h3>
            <p className="text-sm text-secondary mt-1">Proceeding to next step...</p>
        </div>
    );
}
//#endregion
