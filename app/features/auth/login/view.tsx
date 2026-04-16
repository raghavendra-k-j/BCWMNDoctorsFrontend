import { UserType } from "@/domain/common/models/user-type";
import { OtpDeliveryChannel } from "@/domain/common/models/otp-delivery-channel";
import { LOGIN_IDENTIFIER_MAX_LENGTH, PASSWORD_MAX_LENGTH } from "@/domain/common/const/common-entity-const";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button/button";
import { CheckboxItem } from "@/ui/components/checkbox/checkbox";
import { PasswordFormField } from "@/ui/components/password-field/password-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { lengthLimitingFormatter } from "@/ui/input-formatters";
import { ArrowRight, Hospital, UserRound } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import { useTranslation } from "react-i18next";
import { Link, Navigate, useNavigate } from "react-router";
import { useSessionStore } from "../../session/context";
import { AuthLegalFooter } from "../components/auth-page-components";
import {
    AuthCenteredContent,
    AuthFormCard,
    AuthFormHeader,
    AuthPage
} from "../components/auth-page-container";
import { SessionConflict } from "../components/session-conflict";
import { LoginContext, LoginFormState, LoginStore, useLoginStore } from "./store";

const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY as string;
const DISABLE_CAPTCHA = import.meta.env.VITE_DISABLE_CAPTCHA === "true";


//#region Animation Variants
const pageTransition = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
    transition: { duration: 0.2, ease: "easeOut" as const }
};
//#endregion


//#region Props
export interface LoginViewProps {
    userType: UserType;
    redirectPath?: string;
    prefillIdentifier?: string;
}
//#endregion


//#region Login View Component
/**
 * Unified login view component that handles both patient and staff authentication.
 * The behavior is determined by the userType prop.
 */
export function LoginView({ userType, redirectPath, prefillIdentifier }: LoginViewProps) {
    const sessionStore = useSessionStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);
    const navigate = useNavigate();

    // Store Creation
    const store = useMemo(() => new LoginStore({
        sessionStore,
        navigate,
        t,
        userType,
        prefillIdentifier,
    }), [sessionStore, navigate, t, userType]);

    // Update redirect path when provided
    useEffect(() => {
        if (redirectPath) {
            store.setRedirectPath(redirectPath);
        }
    }, [store, redirectPath]);

    // Store Lifecycle
    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <LoginContext.Provider value={store}>
            <Observer>
                {() => {
                    // Handle session conflict
                    const hasConflict =
                        (userType.isPatient && sessionStore.isAdminLoggedIn) ||
                        (userType.isStaff && sessionStore.isPatientLoggedIn);

                    if (hasConflict) {
                        return (
                            <AuthPage contentClassName="flex flex-col">
                                <motion.div className="flex-1 flex flex-col" {...pageTransition}>
                                    <AuthCenteredContent className="max-w-lg">
                                        <AuthFormCard>
                                            <SessionConflict
                                                currentRoleLabel={t(userType.isPatient ? "labels.staff" : "labels.patient", { ns: authNamespace })}
                                                targetRoleLabel={t(userType.isPatient ? "labels.patientPortal" : "labels.staffPortal", { ns: authNamespace })}
                                                onLogout={() => sessionStore.logout()}
                                            />
                                        </AuthFormCard>
                                    </AuthCenteredContent>
                                </motion.div>
                            </AuthPage>
                        );
                    }

                    // Already logged in, redirect to target path
                    if (userType.isPatient && sessionStore.isPatientLoggedIn) {
                        return <Navigate to={store.redirectPath} replace />;
                    }

                    if (userType.isStaff && sessionStore.isAdminLoggedIn) {
                        return <Navigate to={store.redirectPath} replace />;
                    }

                    // Show login form
                    return <LoginContent />;
                }}
            </Observer>
        </LoginContext.Provider>
    );
}
//#endregion


//#region Login Content
/**
 * Renders the main login form content with centered card layout.
 */
function LoginContent() {
    const store = useLoginStore();
    const t = store.t;

    const icon = store.userType.isPatient
        ? <UserRound className="size-6 text-primary-600" />
        : <Hospital className="size-6 text-primary-600" />;

    const recaptchaRef = useRef<ReCAPTCHA>(null);
    const captchaWrapperRef = useRef<HTMLDivElement>(null);
    const [captchaToken, setCaptchaToken] = useState<string | null>(null);

    useEffect(() => {
        const el = captchaWrapperRef.current;
        if (!el) return;

        const observer = new ResizeObserver(() => {
            const scale = Math.min(el.offsetWidth / 304, 1);
            el.style.setProperty("--rc-scale", String(scale));
        });

        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (store.loginFormState === LoginFormState.INITIAL) {
            await store.continueToCheckAccount();
            return;
        }
        if (store.isAccountSetupPending) {
            await store.goToAccountSetup();
            return;
        }
        if (store.shouldShowPasswordField) {
            if (!DISABLE_CAPTCHA && !captchaToken) return;
            await store.login();
            recaptchaRef.current?.reset();
            setCaptchaToken(null);
        }
    };

    return (
        <AuthPage contentClassName="flex flex-col">
            <motion.div className="flex-1 flex flex-col" {...pageTransition}>
                <AuthCenteredContent className="max-w-lg">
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
                                    {icon}
                                </motion.div>
                            }
                            title={store.title}
                            description={store.description}
                        />

                        <form className="flex flex-col gap-4 mt-6" onSubmit={handleSubmit}>
                            {/* Identifier Field */}
                            <div className="relative">
                                <Observer>
                                    {() => (
                                        <div className="relative">
                                            <TextFormField
                                                id="input-identifier"
                                                label={store.t("fields.identifier.label", { ns: authNamespace })}
                                                placeholder={store.t("fields.identifier.placeholder", { ns: authNamespace })}
                                                field={store.identifierField}
                                                required
                                                maxLength={LOGIN_IDENTIFIER_MAX_LENGTH}
                                                inputFormatters={[lengthLimitingFormatter(LOGIN_IDENTIFIER_MAX_LENGTH)]}
                                                disabled={!store.isIdentifierEditable}
                                                onValueChange={() => store.triggerDebouncedCheck()}
                                            />
                                            {!store.isIdentifierEditable && (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="link"
                                                    onClick={() => store.handleEditIdentifier()}
                                                    className="absolute right-2 top-0 shadow-none h-auto p-0"
                                                >
                                                    {t("actions.edit", { ns: baseNamespace })}
                                                </Button>
                                            )}
                                        </div>
                                    )}
                                </Observer>
                            </div>

                            <Observer>
                                {() => {
                                    if (store.loginFormState === LoginFormState.INITIAL ||
                                        store.loginFormState === LoginFormState.CHECKING_PREFLIGHT) {
                                        return (
                                            <Button
                                                type="submit"
                                                size="lg"
                                                className="w-full mt-4"
                                                loading={store.isCheckingAccount || store.isSilentCheckInProgress}
                                            >
                                                {store.isCheckingAccount ? t("actions.checkingAuthPreflight", { ns: authNamespace }) : t("actions.continue", { ns: authNamespace })}
                                                {!store.isCheckingAccount && !store.isSilentCheckInProgress && <ArrowRight className="size-4 ml-1" />}
                                            </Button>
                                        );
                                    }

                                    if (store.isAccountSetupPending) {
                                        return (
                                            <>
                                                <div className="mt-4 border-l-4 border-l-primary-500 bg-primary/5 px-4 py-3">
                                                    <p className="text-sm font-semibold text-default">
                                                        {t("loginForm.pendingSetup.title", { ns: authNamespace })}
                                                    </p>
                                                    <p className="text-sm text-secondary mt-1">
                                                        {t("loginForm.pendingSetup.message", { ns: authNamespace })}
                                                    </p>
                                                </div>

                                                {/* Channel selector — only for phone identifiers */}
                                                {store.identifierType === "phone" && (
                                                    <div className="space-y-2 mt-4">
                                                        <p className="text-sm font-medium text-secondary">
                                                            {t("phoneVerification.channelLabel", { ns: authNamespace })}
                                                        </p>
                                                        <div className="flex gap-2">
                                                            <Button type="button" variant="outline"
                                                                className={`flex-1 ${store.selectedOtpChannel === OtpDeliveryChannel.SMS ? "border-primary-500 bg-primary-50 text-primary-700" : ""}`}
                                                                onClick={() => store.setOtpChannel(OtpDeliveryChannel.SMS)}>
                                                                {t("phoneVerification.channels.sms", { ns: authNamespace })}
                                                            </Button>
                                                            <Button type="button" variant="outline"
                                                                className={`flex-1 ${store.selectedOtpChannel === OtpDeliveryChannel.WHATSAPP ? "border-primary-500 bg-primary-50 text-primary-700" : ""}`}
                                                                onClick={() => store.setOtpChannel(OtpDeliveryChannel.WHATSAPP)}>
                                                                {t("phoneVerification.channels.whatsapp", { ns: authNamespace })}
                                                            </Button>
                                                        </div>
                                                    </div>
                                                )}

                                                <Button
                                                    type="submit"
                                                    size="lg"
                                                    className="w-full mt-4"
                                                    loading={store.isInitiatingSetup}
                                                >
                                                    {store.isInitiatingSetup 
                                                        ? t("actions.settingUp", { ns: authNamespace }) 
                                                        : store.identifierType === "email"
                                                            ? t("actions.sendCodeToEmail", { ns: authNamespace })
                                                            : store.selectedOtpChannel === OtpDeliveryChannel.WHATSAPP
                                                                ? t("actions.sendCodeToWhatsapp", { ns: authNamespace })
                                                                : t("actions.sendCodeToSms", { ns: authNamespace })
                                                    }
                                                    {!store.isInitiatingSetup && <ArrowRight className="size-4 ml-1" />}
                                                </Button>
                                            </>
                                        );
                                    }

                                    if (store.shouldShowPasswordField) {
                                        return (
                                            <div className="flex flex-col gap-4 mt-2">
                                                {/* Password Field */}
                                                <PasswordFormField
                                                    id="input-password"
                                                    label={t("commonLogin.password.label", { ns: authNamespace })}
                                                    placeholder={t("commonLogin.password.placeholder", { ns: authNamespace })}
                                                    field={store.passwordField}
                                                    required
                                                    autoFocus={true}
                                                    maxLength={PASSWORD_MAX_LENGTH}
                                                />

                                                {/* Remember Me & Forgot Password */}
                                                <div className="flex items-center justify-between flex-wrap gap-2 mt-2">
                                                    <CheckboxItem
                                                        id="checkbox-remember-me"
                                                        checked={store.rememberMe}
                                                        onCheckedChange={(checked) => store.setRememberMe(!!checked)}
                                                        label={t("actions.rememberMe", { ns: authNamespace })}
                                                        tooltip={t("commonLogin.tooltip.rememberMe", { ns: authNamespace })}
                                                    />
                                                    <Button
                                                        size="sm"
                                                        className="shadow-none h-auto p-0 text-sm"
                                                        variant="link"
                                                        type="button"
                                                        onClick={() => store.goToForgotPassword()}
                                                    >
                                                        {t("actions.forgotPassword", { ns: authNamespace })}
                                                    </Button>
                                                </div>

                                                {/* reCAPTCHA */}
                                                {!DISABLE_CAPTCHA && (
                                                    <div
                                                        ref={captchaWrapperRef}
                                                        className="w-full overflow-hidden"
                                                        style={{ height: "calc(78px * var(--rc-scale, 1))" }}
                                                    >
                                                        <div
                                                            style={{
                                                                width: "304px",
                                                                transformOrigin: "top left",
                                                                transform: "scale(var(--rc-scale, 1))",
                                                            }}
                                                        >
                                                            <ReCAPTCHA
                                                                ref={recaptchaRef}
                                                                sitekey={RECAPTCHA_SITE_KEY}
                                                                onChange={setCaptchaToken}
                                                                onExpired={() => setCaptchaToken(null)}
                                                            />
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Submit Button */}
                                                <Button
                                                    type="submit"
                                                    size="lg"
                                                    loading={store.isLoggingIn}
                                                    disabled={(!DISABLE_CAPTCHA && !captchaToken) || store.isLoggingIn}
                                                    className="w-full mt-2"
                                                >
                                                    {store.isLoggingIn
                                                        ? t("actions.loginInProgress", { ns: authNamespace })
                                                        : t("actions.login", { ns: authNamespace })}
                                                    {!store.isLoggingIn && <ArrowRight className="size-4 ml-1" />}
                                                </Button>
                                            </div>
                                        );
                                    }

                                    return null;
                                }}
                            </Observer>
                        </form>

                        {store.showSignUpLink && (
                            <div className="mt-6 text-center text-sm text-secondary">
                                {t("patientLogin.noAccount", { ns: authNamespace })}{" "}
                                <Link to="/patient-signup" className="font-semibold text-primary hover:text-primary-600 hover:underline">
                                    {t("patientLogin.signUp", { ns: authNamespace })}
                                </Link>
                            </div>
                        )}
                    </AuthFormCard>
                    <AuthLegalFooter />
                </AuthCenteredContent>
            </motion.div>
        </AuthPage>
    );
}
//#endregion
