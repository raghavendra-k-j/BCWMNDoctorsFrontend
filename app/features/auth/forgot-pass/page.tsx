import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { PasswordFormField } from "@/ui/components/password-field/password-form-field";
import { ArrowLeft, ArrowRight, CheckCircle2, KeyRound, Lock, Mail, Phone } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { AuthPage, AuthCenteredContent, AuthFormCard, AuthFormHeader } from "../components/auth-page-container";
import { AuthLegalFooter } from "../components/auth-page-components";
import { ForgotPassContext, useForgotPassStore } from "./context";
import { ForgotPassStore } from "./store";
import { EmailResetView } from "./email-reset/view";
import { PhoneResetView } from "./phone-reset/view";
import { cn } from "@/ui/utils/cn";


//#region Animation Variants
const pageTransition = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
    transition: { duration: 0.2, ease: "easeOut" as const }
};
//#endregion


//#region Forgot Password Page
export default function ForgotPassPage() {
    const navigate = useNavigate();
    const { t } = useTranslation([authNamespace, baseNamespace]);

    // Store Creation
    const store = useMemo(() => new ForgotPassStore({
        navigate,
        t,
    }), []);

    // Store Lifecycle
    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <ForgotPassContext.Provider value={store}>
            <AuthPage contentClassName="flex flex-col">
                <AuthCenteredContent className="max-w-lg">
                    <MainContent />
                    <AuthLegalFooter />
                </AuthCenteredContent>
            </AuthPage>
        </ForgotPassContext.Provider>
    );
}
//#endregion


//#region Main Content
function MainContent() {
    const store = useForgotPassStore();

    return (
        <Observer>
            {() => {
                // Success step
                if (store.currentStep === "SUCCESS") {
                    return (
                        <motion.div key="success" {...pageTransition}>
                            <SuccessView />
                        </motion.div>
                    );
                }

                // Set password step
                if (store.currentStep === "SET_PASSWORD") {
                    return (
                        <motion.div key="set-password" {...pageTransition}>
                            <SetPasswordView />
                        </motion.div>
                    );
                }

                // Initiate or OTP step - show method tabs or single method
                return (
                    <AnimatePresence mode="wait">
                        <motion.div key="method-flow" {...pageTransition}>
                            <MethodFlowContent />
                        </motion.div>
                    </AnimatePresence>
                );
            }}
        </Observer>
    );
}
//#endregion


//#region Method Flow Content
function MethodFlowContent() {
    const store = useForgotPassStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);

    // Show back to login button only on initiate step
    const showBackButton = store.currentStep === "INITIATE";

    return (
        <div className="space-y-4">
            {/* Back to Login */}
            {showBackButton && (
                <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-2 text-muted-foreground"
                    onClick={() => store.goToLogin()}
                >
                    <ArrowLeft className="mr-1 size-4" />
                    {t("forgotPass.actions.backToLogin", { ns: authNamespace })}
                </Button>
            )}

            {/* Method Tabs */}
            <Observer>
                {() => (
                    store.showTabs && store.currentStep === "INITIATE" ? (
                        <MethodTabs />
                    ) : null
                )}
            </Observer>

            {/* Method Content */}
            <Observer>
                {() => {
                    if (store.selectedMethod === "EMAIL" || store.isEmailOnly) {
                        return <EmailResetView />;
                    }
                    return <PhoneResetView />;
                }}
            </Observer>
        </div>
    );
}
//#endregion


//#region Method Tabs
function MethodTabs() {
    const store = useForgotPassStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);

    return (
        <Observer>
            {() => (
                <div className="flex rounded-lg border border-default bg-neutral-50 p-1">
                    <button
                        type="button"
                        onClick={() => store.selectMethod("EMAIL")}
                        className={cn(
                            "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-medium transition-all",
                            store.selectedMethod === "EMAIL"
                                ? "bg-surface text-primary-700 shadow-sm border border-default"
                                : "text-secondary hover:text-default"
                        )}
                    >
                        <Mail className="size-4" />
                        {t("forgotPass.tabs.email", { ns: authNamespace })}
                    </button>
                    <button
                        type="button"
                        onClick={() => store.selectMethod("PHONE")}
                        className={cn(
                            "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-medium transition-all",
                            store.selectedMethod === "PHONE"
                                ? "bg-surface text-primary-700 shadow-sm border border-default"
                                : "text-secondary hover:text-default"
                        )}
                    >
                        <Phone className="size-4" />
                        {t("forgotPass.tabs.phone", { ns: authNamespace })}
                    </button>
                </div>
            )}
        </Observer>
    );
}
//#endregion


//#region Set Password View
function SetPasswordView() {
    const store = useForgotPassStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await store.submitNewPassword();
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
                        <KeyRound className="size-6 text-primary-600" />
                    </motion.div>
                }
                title={t("forgotPass.newPassword.title", { ns: authNamespace })}
                description={t("forgotPass.newPassword.description", { ns: authNamespace })}
            />

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                    <PasswordFormField
                        id="input-new-password"
                        label={t("forgotPass.fields.newPassword.label", { ns: authNamespace })}
                        placeholder={t("forgotPass.fields.newPassword.placeholder", { ns: authNamespace })}
                        field={store.newPasswordField}
                        required
                    />

                    <PasswordFormField
                        id="input-confirm-password"
                        label={t("forgotPass.fields.confirmPassword.label", { ns: authNamespace })}
                        placeholder={t("forgotPass.fields.confirmPassword.placeholder", { ns: authNamespace })}
                        field={store.confirmPasswordField}
                        required
                    />
                </div>

                <Observer>
                    {() => (
                        <div className="flex flex-col gap-3 pt-2">
                            <Button
                                type="submit"
                                size="lg"
                                className="w-full"
                                loading={store.isResettingPassword}
                            >
                                {t("forgotPass.actions.resetPassword", { ns: authNamespace })}
                                {!store.isResettingPassword && <ArrowRight className="size-4" />}
                            </Button>
                        </div>
                    )}
                </Observer>
            </form>
        </AuthFormCard>
    );
}
//#endregion


//#region Success View
function SuccessView() {
    const store = useForgotPassStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);

    return (
        <AuthFormCard>
            <div className="flex flex-col items-center text-center">
                <motion.div
                    className="mb-6 p-4 rounded-full bg-success-100"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                        type: "spring",
                        stiffness: 260,
                        damping: 20
                    }}
                >
                    <CheckCircle2 className="size-10 text-success-600" />
                </motion.div>

                <h2 className="text-2xl font-semibold text-default mb-2">
                    {t("forgotPass.success.title", { ns: authNamespace })}
                </h2>
                <p className="text-secondary mb-8">
                    {t("forgotPass.success.description", { ns: authNamespace })}
                </p>

                <Button
                    size="lg"
                    className="w-full"
                    onClick={() => store.goToLogin()}
                >
                    {t("forgotPass.actions.backToLogin", { ns: authNamespace })}
                </Button>
            </div>
        </AuthFormCard>
    );
}
//#endregion
