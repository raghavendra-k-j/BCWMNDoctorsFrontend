import { formatCountdown } from "@/features/shared/utils/time-format";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { OtpFormField } from "@/ui/components/otp-field/otp-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { emailFormatter } from "@/ui/input-formatters/identity-formatters";
import { ArrowLeft, ArrowRight, Clock, Mail, ShieldCheck } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { motion } from "motion/react";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { AuthFormCard, AuthFormHeader } from "../../components/auth-page-container";
import { useAccountSetupStore } from "../context";
import { EmailVerificationContext, EmailVerificationStore, useEmailVerificationStore } from "./store";


//#region Email Verification Step View
/**
 * Orchestrates the email verification step, managing store lifecycle.
 * Integrates with AccountSetupStore to handle the email verification flow.
 */
export function EmailVerificationStepView() {
    const accountSetupStore = useAccountSetupStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);

    // Store Creation
    const store = useMemo(() => new EmailVerificationStore({
        accountSetupStore: accountSetupStore,
        t: t
    }), [accountSetupStore]);

    // Store Lifecycle
    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <EmailVerificationContext.Provider value={store}>
            <Observer>
                {() => {
                    if (store.isOtpStep) {
                        return <OtpVerificationPage />;
                    }
                    return <EmailEntryPage />;
                }}
            </Observer>
        </EmailVerificationContext.Provider>
    );
}
//#endregion


//#region Email Entry Page
/**
 * Page 1: Email entry form for initiating verification.
 */
function EmailEntryPage() {
    const store = useEmailVerificationStore();
    const t = store.t;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await store.sendOtp();
    };

    return (
        <AuthFormCard>
            <AuthFormHeader
                icon={
                    <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{
                            type: "spring",
                            stiffness: 260,
                            damping: 20
                        }}
                    >
                        <Mail className="size-6 text-primary-600" />
                    </motion.div>
                }
                title={t("emailVerification.title", { ns: authNamespace })}
                description={t("emailVerification.description", { ns: authNamespace })}
            />
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                    <TextFormField
                        id="input-email"
                        label={t("fields.email.label", { ns: authNamespace })}
                        placeholder={t("fields.email.placeholder", { ns: authNamespace })}
                        field={store.emailField}
                        required
                        inputFormatters={[emailFormatter()]}
                    />
                </div>
                <Observer>
                    {() => (
                        <div className="flex flex-col gap-3 pt-2">
                            <Button
                                type="submit"
                                size="lg"
                                className="w-full"
                                loading={store.isSendingOtp}
                            >
                                {t("actions.sendCode", { ns: authNamespace })}
                                {!store.isSendingOtp && <ArrowRight className="size-4" />}
                            </Button>
                            {store.canSkip && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full"
                                    onClick={() => store.skipVerification()}
                                    disabled={store.isSkipping}
                                    loading={store.isSkipping}
                                >
                                    {t("actions.skipForNow", { ns: baseNamespace })}
                                </Button>
                            )}
                        </div>
                    )}
                </Observer>
            </form>
        </AuthFormCard>
    );
}
//#endregion


//#region OTP Verification Page
/**
 * Page 2: OTP entry form for verifying the email.
 */
function OtpVerificationPage() {
    const store = useEmailVerificationStore();
    const t = store.t;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await store.verifyOtp();
    };

    return (
        <AuthFormCard>
            <AuthFormHeader
                icon={
                    <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{
                            type: "spring",
                            stiffness: 260,
                            damping: 20
                        }}
                    >
                        <ShieldCheck className="size-6 text-primary-600" />
                    </motion.div>
                }
                title={t("emailVerification.otpTitle", { ns: authNamespace })}
                description={t("emailVerification.otpDescription", { ns: authNamespace })}
            />

            {/* Email Display Banner */}
            <Observer>
                {() => (
                    <motion.div
                        className="mb-6 p-3 bg-primary-50 rounded-lg border border-primary-100"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <div className="flex items-center justify-between gap-2 min-w-0">
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                                <Mail className="size-4 text-primary-600 shrink-0" />
                                <span className="text-sm font-medium text-primary-700 truncate">
                                    {store.emailField.value}
                                </span>
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-auto py-1 px-2 text-primary-600 hover:text-primary-700 hover:bg-primary-100 shrink-0"
                                onClick={() => store.goBackToEmail()}
                            >
                                <ArrowLeft className="size-3 mr-1" />
                                {t("emailVerification.actions.changeEmail", { ns: authNamespace })}
                            </Button>
                        </div>
                    </motion.div>
                )}
            </Observer>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* OTP Input */}
                <Observer>
                    {() => (
                        <div className="space-y-3">
                            <OtpFormField
                                id="input-otp"
                                label={t("fields.otp.label", { ns: authNamespace })}
                                field={store.otpField}
                                maxLength={store.policy.otpLength}
                                onComplete={() => store.verifyOtp()}
                                required
                            />

                            {/* OTP Expiry Hint */}
                            {store.otpExpiryMinutes != null && (
                                <div className="flex items-center justify-center gap-1.5 text-xs text-secondary">
                                    <Clock className="size-3 shrink-0" />
                                    <span>
                                        {t("emailVerification.otpExpiry", { ns: authNamespace, count: store.otpExpiryMinutes })}
                                    </span>
                                </div>
                            )}

                            {/* Resend Button */}
                            <div className="flex justify-center">
                                {store.canResend ? (
                                    <Button
                                        type="button"
                                        variant="link"
                                        size="sm"
                                        className="h-auto p-0"
                                        onClick={() => store.resendOtp()}
                                        loading={store.isResendingOtp}
                                        disabled={store.isResendingOtp}
                                    >
                                        {t("actions.resendCode", { ns: authNamespace })}
                                    </Button>
                                ) : (
                                    <span className="text-sm text-secondary">
                                        {t("actions.resendCountdown", { ns: authNamespace, countdown: formatCountdown(store.resendCountdown, { isShort: true }) })}
                                    </span>
                                )}
                            </div>
                        </div>
                    )}
                </Observer>

                {/* Action Buttons */}
                <Observer>
                    {() => (
                        <div className="flex flex-col gap-3 pt-2">
                            <Button
                                type="submit"
                                size="lg"
                                className="w-full"
                                loading={store.isVerifyingOtp}
                            >
                                {t("actions.verifyCode", { ns: authNamespace })}
                                {!store.isVerifyingOtp && <ArrowRight className="size-4" />}
                            </Button>
                            {store.canSkip && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full"
                                    onClick={() => store.skipVerification()}
                                    disabled={store.isSkipping}
                                    loading={store.isSkipping}
                                >
                                    {t("actions.skipForNow", { ns: baseNamespace })}
                                </Button>
                            )}
                        </div>
                    )}
                </Observer>
            </form>
        </AuthFormCard>
    );
}
//#endregion