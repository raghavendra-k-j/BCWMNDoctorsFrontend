import { formatOtpTimer } from "@/features/shared/utils/time-format";
import { ForgotPasswordContext, ForgotPasswordStore, useForgotPasswordStore } from "./store";
import { Observer } from "mobx-react-lite";
import { useMemo, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { authNamespace } from "@/i18n/namespaces";
import { AuthPageContainer, AuthCardHeader, AuthHeroContent } from "../components/auth-container";
import { Button } from "@/ui/components/button/button";
import { ArrowLeft, ArrowRight, LockKeyhole, CheckCircle2 } from "lucide-react";
import { FaWhatsapp, FaSms } from "react-icons/fa";
import { useNavigate, useSearchParams } from "react-router";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { PasswordFormField } from "@/ui/components/password-field/password-form-field";
import { PasswordRequirementsChecklist } from "@/ui/components/password-field/password-checklist";
import { motion, AnimatePresence } from "motion/react";
import { PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH } from "@/domain/common/const/common-entity-const";
import ReCAPTCHA from "react-google-recaptcha";

const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY as string;

const pageVariants = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
};
const pageTransition = { duration: 0.2, ease: "easeOut" as const };

export default function ForgotPasswordPage() {
    const { t } = useTranslation(authNamespace);
    const [searchParams] = useSearchParams();
    const userType = searchParams.get("userType") === "STAFF" ? "STAFF" : "PATIENT";
    const store = useMemo(() => new ForgotPasswordStore({ t, userType }), [t]);

    useEffect(() => {
        return () => store.unmount();
    }, [store]);

    return (
        <ForgotPasswordContext.Provider value={store}>
            <AuthPageContainer
                hero={
                    <AuthHeroContent
                        title={t("forgotPassword.hero.title")}
                        subtitle={t("forgotPassword.hero.subtitle")}
                        icon={LockKeyhole}
                    />
                }
            >
                <Content />
            </AuthPageContainer>
        </ForgotPasswordContext.Provider>
    );
}

function Content() {
    const store = useForgotPasswordStore();

    return (
        <Observer>
            {() => (
                <AnimatePresence mode="wait">
                    <motion.div
                        key={store.step}
                        variants={pageVariants}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        transition={pageTransition}
                    >
                        {store.step === "IDENTIFIER_INPUT" && <IdentifierInput />}
                        {store.step === "METHOD_SELECTION" && <MethodSelection />}
                        {store.step === "OTP_INPUT" && <OtpInput />}
                        {store.step === "RESET_PASSWORD" && <ResetPasswordForm />}
                        {store.step === "SUCCESS" && <SuccessView />}
                    </motion.div>
                </AnimatePresence>
            )}
        </Observer>
    );
}

function IdentifierInput() {
    const store = useForgotPasswordStore();
    const { t } = useTranslation(authNamespace);
    const navigate = useNavigate();
    const recaptchaRef = useRef<ReCAPTCHA>(null);
    const captchaWrapperRef = useRef<HTMLDivElement>(null);
    const [captchaToken, setCaptchaToken] = useState<string | null>(null);
    const loginRoute = store.userType === "STAFF" ? "/admin-login" : "/patient-login";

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
        if (!captchaToken) return;
        await store.submitIdentifier();
        recaptchaRef.current?.reset();
        setCaptchaToken(null);
    };

    return (
        <div className="w-full max-w-[400px] mx-auto">
            <Button
                variant="ghost"
                size="sm"
                className="mb-4 -ml-2 text-muted-foreground"
                onClick={() => navigate(loginRoute)}
            >
                <ArrowLeft className="mr-1 size-4" />
                Back to Login
            </Button>

            <AuthCardHeader
                title={t("forgotPassword.title")}
                description={t("forgotPassword.description")}
            />

            <form onSubmit={handleSubmit} className="space-y-4">
                <TextFormField
                    id="input-identifier"
                    label={t("forgotPassword.unified.identifierLabel")}
                    placeholder={t("forgotPassword.unified.identifierPlaceholder")}
                    field={store.identifierField}
                    autoFocus
                />

                {/* reCAPTCHA */}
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

                <Observer>
                    {() => (
                        <Button
                            type="submit"
                            className="w-full"
                            loading={store.isLoading}
                            disabled={!captchaToken || store.isLoading}
                        >
                            Continue
                            {!store.isLoading && <ArrowRight className="size-4" />}
                        </Button>
                    )}
                </Observer>
            </form>
        </div>
    );
}

function MethodSelection() {
    const store = useForgotPasswordStore();
    const { t } = useTranslation(authNamespace);

    return (
        <div className="w-full max-w-[400px] mx-auto">
            <Button
                variant="ghost"
                size="sm"
                className="mb-4 -ml-2 text-muted-foreground"
                onClick={() => store.reset()}
            >
                <ArrowLeft className="mr-1 size-4" />
                Change Number
            </Button>

            <AuthCardHeader
                title={t("forgotPassword.unified.selectMethodTitle")}
                description={t("forgotPassword.unified.selectMethodDescription")}
            />

            <div className="space-y-3 mt-4">
                <Button
                    variant="outline"
                    className="w-full h-16 justify-start px-4 text-base font-medium relative hover:bg-green-50 hover:border-green-200 transition-colors"
                    onClick={() => store.selectMethod("WHATSAPP")}
                >
                    <div className="p-2 rounded-full bg-green-100 text-green-600 mr-3">
                        <FaWhatsapp className="size-5" />
                    </div>
                    Send via WhatsApp
                    <ArrowRight className="size-4 ml-auto text-muted-foreground opacity-50" />
                </Button>

                <Button
                    variant="outline"
                    className="w-full h-16 justify-start px-4 text-base font-medium relative hover:bg-blue-50 hover:border-blue-200 transition-colors"
                    onClick={() => store.selectMethod("SMS")}
                >
                    <div className="p-2 rounded-full bg-blue-100 text-blue-600 mr-3">
                        <FaSms className="size-5" />
                    </div>
                    Send via SMS
                    <ArrowRight className="size-4 ml-auto text-muted-foreground opacity-50" />
                </Button>
            </div>
        </div>
    );
}

function OtpInput() {
    const store = useForgotPasswordStore();
    const { t } = useTranslation(authNamespace);

    return (
        <div className="w-full max-w-[400px] mx-auto">
            <Button
                variant="ghost"
                size="sm"
                className="mb-4 -ml-2 text-muted-foreground"
                onClick={() => store.changeIdentifier()}
            >
                <ArrowLeft className="mr-1 size-4" />
                {t("forgotPassword.unified.changeIdentifier")}
            </Button>

            <AuthCardHeader
                title={t("forgotPassword.unified.otpTitle")}
                description={t("forgotPassword.unified.otpDescription", { identifier: store.maskedIdentifier || store.identifierField.value })}
            />

            <form onSubmit={(e) => { e.preventDefault(); store.verifyOtp(); }} className="space-y-4">
                <TextFormField
                    id="input-otp"
                    label={t("forgotPassword.otp.label")}
                    placeholder={t("forgotPassword.otp.placeholder")}
                    field={store.otpField}
                    autoFocus
                />

                {/* Resend countdown */}
                <Observer>
                    {() => (
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Didn't receive code?</span>
                            {store.maxResendAttemptsReached ? (
                                <span className="text-sm text-destructive">
                                    Maximum resend attempts reached
                                </span>
                            ) : store.canResend ? (
                                <button
                                    type="button"
                                    className="text-sm text-primary hover:underline"
                                    onClick={() => store.resendOtp()}
                                    disabled={store.isLoading}
                                >
                                    {t("forgotPassword.actions.resendOtp")}
                                </button>
                            ) : (
                                <span className="text-sm text-muted-foreground">
                                    Resend in {formatOtpTimer(store.resendCountdown)}
                                </span>
                            )}
                        </div>
                    )}
                </Observer>

                <Observer>
                    {() => (
                        <Button type="submit" className="w-full" loading={store.isLoading}>
                            {t("actions.verifyOtp")}
                            {!store.isLoading && <ArrowRight className="size-4" />}
                        </Button>
                    )}
                </Observer>
            </form>
        </div>
    );
}

function ResetPasswordForm() {
    const store = useForgotPasswordStore();
    const { t } = useTranslation(authNamespace);

    return (
        <div className="w-full max-w-[400px] mx-auto">
            <AuthCardHeader
                title={t("forgotPassword.unified.resetPasswordTitle")}
                description={t("forgotPassword.unified.resetPasswordDescription")}
            />

            <form onSubmit={(e) => { e.preventDefault(); store.submitNewPassword(); }} className="space-y-4">
                <div>
                    <PasswordFormField
                        id="input-new-password"
                        label={t("forgotPassword.unified.newPasswordLabel")}
                        placeholder={t("forgotPassword.unified.newPasswordPlaceholder")}
                        field={store.newPasswordField}
                    />
                    {/* Password strength checklist */}
                    <Observer>
                        {() => (
                            store.newPasswordField.value ? (
                                <PasswordRequirementsChecklist
                                    password={store.newPasswordField.value}
                                    minLength={PASSWORD_MIN_LENGTH}
                                    maxLength={PASSWORD_MAX_LENGTH}
                                    t={t}
                                />
                            ) : null
                        )}
                    </Observer>
                </div>

                <PasswordFormField
                    id="input-confirm-password"
                    label={t("forgotPassword.unified.confirmPasswordLabel")}
                    placeholder={t("forgotPassword.unified.confirmPasswordPlaceholder")}
                    field={store.confirmPasswordField}
                    onPaste={(e) => e.preventDefault()}
                />

                <Observer>
                    {() => (
                        <Button type="submit" className="w-full" loading={store.isLoading}>
                            {t("forgotPassword.unified.resetPasswordAction")}
                            {!store.isLoading && <ArrowRight className="size-4" />}
                        </Button>
                    )}
                </Observer>
            </form>
        </div>
    );
}

function SuccessView() {
    const store = useForgotPasswordStore();
    const { t } = useTranslation(authNamespace);
    const navigate = useNavigate();
    const loginRoute = store.userType === "STAFF" ? "/admin-login" : "/patient-login";
    const identifier = store.identifierField.value;

    const handleBackToLogin = () => {
        const url = identifier
            ? `${loginRoute}?identifier=${encodeURIComponent(identifier)}`
            : loginRoute;
        navigate(url);
    };

    return (
        <div className="w-full max-w-[400px] mx-auto text-center">
            <motion.div
                className="flex justify-center mb-6"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
            >
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="size-8 text-green-600" />
                </div>
            </motion.div>

            <AuthCardHeader
                title={t("forgotPassword.unified.successTitle")}
                description={t("forgotPassword.unified.successDescription")}
            />

            <div className="mt-8">
                <Button className="w-full" onClick={handleBackToLogin}>
                    {t("forgotPassword.unified.backToLogin")}
                </Button>
            </div>
        </div>
    );
}
