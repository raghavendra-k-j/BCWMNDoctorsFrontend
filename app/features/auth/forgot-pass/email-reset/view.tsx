import { formatCountdown } from "@/features/shared/utils/time-format";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { OtpFormField } from "@/ui/components/otp-field/otp-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { emailFormatter } from "@/ui/input-formatters/identity-formatters";
import { ArrowLeft, ArrowRight, Mail, ShieldCheck } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { AuthFormCard, AuthFormHeader } from "../../components/auth-page-container";
import { useForgotPassStore } from "../context";


//#region Email Reset View
/**
 * Email reset flow view - handles email entry and OTP verification.
 */
export function EmailResetView() {
    const store = useForgotPassStore();

    return (
        <Observer>
            {() => {
                if (store.currentStep === "OTP_INPUT") {
                    return <EmailOtpPage />;
                }
                return <EmailEntryPage />;
            }}
        </Observer>
    );
}
//#endregion


//#region Email Entry Page
/**
 * Page 1: Email entry form for initiating password reset.
 */
function EmailEntryPage() {
    const store = useForgotPassStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);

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
                title={t("forgotPass.email.title", { ns: authNamespace })}
                description={t("forgotPass.email.description", { ns: authNamespace })}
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
                                {t("forgotPass.actions.sendOtp", { ns: authNamespace })}
                                {!store.isSendingOtp && <ArrowRight className="size-4" />}
                            </Button>
                        </div>
                    )}
                </Observer>
            </form>
        </AuthFormCard>
    );
}
//#endregion


//#region Email OTP Page
/**
 * Page 2: OTP entry form for email verification.
 */
function EmailOtpPage() {
    const store = useForgotPassStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);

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
                title={t("forgotPass.otp.title", { ns: authNamespace })}
                description={t("forgotPass.otp.description", { ns: authNamespace })}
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
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Mail className="size-4 text-primary-600" />
                                <span className="text-sm font-medium text-primary-700">
                                    {store.maskedIdentifier || store.emailField.value}
                                </span>
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-auto py-1 px-2 text-primary-600 hover:text-primary-700 hover:bg-primary-100"
                                onClick={() => store.goBack()}
                            >
                                <ArrowLeft className="size-3 mr-1" />
                                {t("forgotPass.actions.changeEmail", { ns: authNamespace })}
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
                                {t("forgotPass.actions.verifyOtp", { ns: authNamespace })}
                                {!store.isVerifyingOtp && <ArrowRight className="size-4" />}
                            </Button>
                        </div>
                    )}
                </Observer>
            </form>
        </AuthFormCard>
    );
}
//#endregion
