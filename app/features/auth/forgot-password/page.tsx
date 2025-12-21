import { ForgotPasswordContext, ForgotPasswordStore, useForgotPasswordStore, type FlowStep } from "./store";
import { Observer } from "mobx-react-lite";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { authNamespace } from "@/i18n/namespaces";
import { SplitAuthContainer, AuthCardHeader, AuthHeroContent } from "../components/auth-container";
import { Button } from "@/ui/components/button/button";
import { Input } from "@/ui/components/input/input";
import { Label } from "@/ui/components/label/label";
import { ArrowLeft, ArrowRight, LockKeyhole, CheckCircle2 } from "lucide-react";
import { FaWhatsapp, FaSms } from "react-icons/fa";
import { useNavigate } from "react-router";
import { cn } from "@/ui/utils/cn";

export default function ForgotPasswordPage() {
    const { t } = useTranslation(authNamespace);
    const store = useMemo(() => new ForgotPasswordStore(), []);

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
            
            <div className="space-y-4">
                <div className="space-y-2">
                    <Label>{t("forgotPassword.unified.identifierLabel")}</Label>
                    <Input 
                        value={store.identifier}
                        onChange={(e) => store.setIdentifier(e.target.value)}
                        placeholder={t("forgotPassword.unified.identifierPlaceholder")}
                        autoFocus
                    />
                </div>
                <Button 
                    className="w-full" 
                    onClick={() => store.submitIdentifier()} 
                    loading={store.isLoading}
                    disabled={!store.identifier}
                >
                    Continue
                </Button>
            </div>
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
                description={t("forgotPassword.unified.otpDescription", { identifier: store.identifier })}
            />
            
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                <div className="space-y-2">
                    <Label>{t("forgotPassword.otp.label")}</Label>
                    <Input
                        value={store.otpValue}
                        onChange={(e) => store.setOtpValue(e.target.value)}
                        placeholder={t("forgotPassword.otp.placeholder")}
                        autoFocus
                    />
                    <div className="text-right">
                         <button 
                            className="text-sm text-muted-foreground hover:text-foreground"
                            onClick={() => store.sendCode()}
                            disabled={store.isLoading}
                        >
                            {t("forgotPassword.actions.resendOtp")}
                        </button>
                    </div>
                </div>
                <Button 
                    className="w-full" 
                    onClick={() => store.verifyOtp()} 
                    loading={store.isLoading}
                    disabled={!store.otpValue}
                >
                    {t("actions.verifyOtp")}
                </Button>
            </div>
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
            
            <div className="space-y-4">
                <div className="space-y-2">
                    <Label>{t("forgotPassword.unified.newPasswordLabel")}</Label>
                    <Input
                        type="password"
                        value={store.newPassword}
                        onChange={(e) => store.setNewPassword(e.target.value)}
                        placeholder={t("forgotPassword.unified.newPasswordPlaceholder")}
                    />
                </div>
                <div className="space-y-2">
                    <Label>{t("forgotPassword.unified.confirmPasswordLabel")}</Label>
                    <Input
                        type="password"
                        value={store.confirmPassword}
                        onChange={(e) => store.setConfirmPassword(e.target.value)}
                        placeholder={t("forgotPassword.unified.confirmPasswordPlaceholder")}
                    />
                </div>
                <Button 
                    className="w-full" 
                    onClick={() => store.submitNewPassword()} 
                    loading={store.isLoading}
                    disabled={!store.newPassword || !store.confirmPassword}
                >
                    {t("forgotPassword.unified.resetPasswordAction")}
                </Button>
            </div>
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
