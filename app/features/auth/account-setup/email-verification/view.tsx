import { formatCountdown } from "@/features/shared/utils/time-format";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { Mail } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { AuthFormContainer, AuthFormHeader, AuthMainContainer } from "../../components/auth-page-components";
import { useAccountSetupStore } from "../context";
import { EmailVerificationContext, EmailVerificationStore } from "./store";


//#region Email Verification Step View
export function EmailVerificationStepView() {
    const accountSetupStore = useAccountSetupStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);

    // Store Initialization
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
        <AuthMainContainer>
            <EmailVerificationContext.Provider value={store}>
                <AuthFormContainer>
                    <AuthFormHeader
                        icon={Mail}
                        title={t("emailVerification.title")}
                        subtitle={t("emailVerification.description")}
                    />
                    <div className="flex flex-col gap-6">
                        <div className="flex flex-col gap-4">
                            <TextFormField
                                label={t("fields.email.label")}
                                placeholder={t("fields.email.placeholder")}
                                field={store.emailField}
                            />
                            <Observer>
                                {() => {
                                    if (store.isOtpStep) {
                                        return (
                                            <div className="flex flex-col gap-2">
                                                <TextFormField
                                                    label={t("fields.otp.label")}
                                                    placeholder={t("fields.otp.placeholder", { otpLength: store.policy.otpLength })}
                                                    field={store.otpField}
                                                    disabled={!store.isOtpStep}
                                                />
                                                <ResendOtpButton store={store} />
                                            </div>
                                        );
                                    }
                                    return null;
                                }}
                            </Observer>
                        </div>
                        <Observer>
                            {() => {
                                if (store.isOtpStep) {
                                    return (
                                        <div className="flex flex-col gap-3">
                                            <Button
                                                onClick={() => store.verifyOtp()}
                                                disabled={store.verifyOtpState.isLoading}
                                                loading={store.verifyOtpState.isLoading}
                                            >
                                                {t("actions.verifyCode")}
                                            </Button>
                                            {store.canSkip && (
                                                <Button
                                                    variant="outline"
                                                    onClick={() => store.skipEmailVerification()}
                                                    disabled={store.skipState.isLoading}
                                                    loading={store.skipState.isLoading}
                                                >
                                                    {t("actions.skipVerification")}
                                                </Button>
                                            )}
                                        </div>
                                    );
                                }
                                return (
                                    <div className="flex flex-col gap-3">
                                        <Button
                                            onClick={() => store.initRequest()}
                                            disabled={store.initVerificationState.isLoading}
                                            loading={store.initVerificationState.isLoading}
                                        >
                                            {t("actions.sendCode")}
                                        </Button>
                                        {store.canSkip && (
                                            <Button
                                                variant="outline"
                                                onClick={() => store.skipEmailVerification()}
                                                disabled={store.skipState.isLoading}
                                                loading={store.skipState.isLoading}
                                            >
                                                {t("actions.skipVerification")}
                                            </Button>
                                        )}
                                    </div>
                                );
                            }}
                        </Observer>
                    </div>
                </AuthFormContainer>
            </EmailVerificationContext.Provider>
        </AuthMainContainer>
    );
}
//#endregion


//#region Resend OTP Button
interface ResendOtpButtonProps {
    store: EmailVerificationStore;
}

function ResendOtpButton({ store }: ResendOtpButtonProps) {
    const { t } = useTranslation([authNamespace]);

    return (
        <Observer>
            {() => (
                <div className="flex justify-end">
                    {store.canResend ? (
                        <Button
                            type="button"
                            variant="link"
                            size="sm"
                            className="h-auto p-0"
                            onClick={() => store.resendOtp()}
                            loading={store.resentOtpState.isLoading}
                            disabled={store.resentOtpState.isLoading}
                        >
                            {t("actions.resendCode")}
                        </Button>
                    ) : (
                        <span className="text-sm text-secondary">
                            {t("actions.resendCountdown", { countdown: formatCountdown(store.resendCountdown, {isShort: true}) })}
                        </span>
                    )}
                </div>
            )}
        </Observer>
    );
}
//#endregion