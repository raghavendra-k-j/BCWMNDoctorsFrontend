import { ForgotPasswordContext, ForgotPasswordStore, useForgotPasswordStore, type FlowStep } from "./store";
import { Observer } from "mobx-react-lite";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { authNamespace } from "@/i18n/namespaces";
import { SplitAuthContainer, AuthCardHeader, AuthHeroContent } from "../components/auth-container";
import { Button } from "@/ui/components/button/button";
import { ArrowLeft, ArrowRight, LockKeyhole, CheckCircle2 } from "lucide-react";
import { FaWhatsapp, FaSms } from "react-icons/fa";
import { useNavigate } from "react-router";
import { cn } from "@/ui/utils/cn";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { PasswordFormField } from "@/ui/components/password-field/password-form-field";

export default function ForgotPasswordPage() {
    const { t } = useTranslation(authNamespace);
    const store = useMemo(() => new ForgotPasswordStore({ t }), [t]);

    return (
        <ForgotPasswordContext.Provider value={store}>
            <SplitAuthContainer 
                hero={
                    <AuthHeroContent
                        title={t("forgotPassword.hero.title")}
                        subtitle={t("forgotPassword.hero.subtitle")}
                        icon={LockKeyhole}
                    />
                }
            >
                 <Content />
            </SplitAuthContainer>
        </ForgotPasswordContext.Provider>
    );
}

function Content() {
    const store = useForgotPasswordStore();

    return (
        <Observer>
            {() => {
                switch(store.step) {
                    case "IDENTIFIER_INPUT": return <IdentifierInput />;
                    case "METHOD_SELECTION": return <MethodSelection />;
                    case "OTP_INPUT": return <OtpInput />;
                    case "RESET_PASSWORD": return <ResetPasswordForm />;
                    case "SUCCESS": return <SuccessView />;
                    default: return null;
                }
            }}
        </Observer>
    );
}

function IdentifierInput() {
    const store = useForgotPasswordStore();
    const { t } = useTranslation(authNamespace);
    const navigate = useNavigate();

    return (
        <div className="w-full max-w-[400px] mx-auto">
             <Button
                variant="ghost"
                size="sm"
                className="mb-4 -ml-2 text-muted-foreground"
                onClick={() => navigate("/patient-login")}
            >
                <ArrowLeft className="mr-1 size-4" />
                Back to Login
            </Button>
            
            <AuthCardHeader
                title={t("forgotPassword.title")}
                description={t("forgotPassword.description")}
            />
            
            <form onSubmit={(e) => { e.preventDefault(); store.submitIdentifier(); }} className="space-y-4">
                <TextFormField
                    id="input-identifier"
                    label={t("forgotPassword.unified.identifierLabel")}
                    placeholder={t("forgotPassword.unified.identifierPlaceholder")}
                    field={store.identifierField}
                    autoFocus
                />
                <Button 
                    type="submit"
                    className="w-full" 
                    loading={store.isLoading}
                >
                    Continue
                </Button>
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
            
            <form onSubmit={(e) => { e.preventDefault(); store.verifyOtp(); }} className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                <div className="space-y-2">
                    <TextFormField
                        id="input-otp"
                        label={t("forgotPassword.otp.label")}
                        placeholder={t("forgotPassword.otp.placeholder")}
                        field={store.otpField}
                        autoFocus
                    />
                    <div className="text-right">
                         <button 
                            type="button"
                            className="text-sm text-muted-foreground hover:text-foreground"
                            onClick={() => store.resendOtp()}
                            disabled={store.isLoading}
                        >
                            {t("forgotPassword.actions.resendOtp")}
                        </button>
                    </div>
                </div>
                <Button 
                    type="submit"
                    className="w-full" 
                    loading={store.isLoading}
                >
                    {t("actions.verifyOtp")}
                </Button>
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
                <PasswordFormField
                    id="input-new-password"
                    label={t("forgotPassword.unified.newPasswordLabel")}
                    placeholder={t("forgotPassword.unified.newPasswordPlaceholder")}
                    field={store.newPasswordField}
                />
                
                <PasswordFormField
                    id="input-confirm-password"
                    label={t("forgotPassword.unified.confirmPasswordLabel")}
                    placeholder={t("forgotPassword.unified.confirmPasswordPlaceholder")}
                    field={store.confirmPasswordField}
                />
                
                <Button 
                    type="submit"
                    className="w-full" 
                    loading={store.isLoading}
                >
                    {t("forgotPassword.unified.resetPasswordAction")}
                </Button>
            </form>
        </div>
    );
}

function SuccessView() {
    const { t } = useTranslation(authNamespace);
    const navigate = useNavigate();
    
    return (
        <div className="w-full max-w-[400px] mx-auto text-center">
            <div className="flex justify-center mb-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="size-8 text-green-600" />
                </div>
            </div>
            
            <AuthCardHeader
                title={t("forgotPassword.unified.successTitle")}
                description={t("forgotPassword.unified.successDescription")}
            />
            
            <div className="mt-8">
                <Button className="w-full" onClick={() => navigate("/patient-login")}>
                    {t("forgotPassword.unified.backToLogin")}
                </Button>
            </div>
        </div>
    );
}
