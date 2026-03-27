import { useMemo } from "react";
import { formatOtpTimer } from "@/features/shared/utils/time-format";
import { useNavigate, useLocation } from "react-router";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { ShieldCheck, MessageSquare, Mail } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { authNamespace } from "@/i18n/namespaces";
import { AuthPageContainer, AuthCardHeader, AuthHeroContent } from "../components/auth-container";
import { Button } from "@/ui/components/button/button";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { cn } from "@/ui/utils/cn";
import { useSessionStore } from "@/features/session/context";
import { patientLoginRoute } from "@/features/shared/routes/auth-routes";
import { TwoFaContext, TwoFaStore } from "./store";
import { useTwoFaStore } from "./store";
import type { TwoFaChannel } from "@/domain/auth/models/two-fa-models";

export default function TwoFaPage() {
    const { t } = useTranslation(authNamespace);
    const navigate = useNavigate();
    const location = useLocation();
    const sessionStore = useSessionStore();
    const state = location.state as any;

    // If navigated here without proper state, redirect to login
    if (!state?.otpSessionId || !state?.currentUser || !state?.authToken) {
        navigate(patientLoginRoute, { replace: true });
        return null;
    }

    const store = useMemo(() => new TwoFaStore({
        sessionStore,
        navigate,
        t,
        currentUser: state.currentUser,
        authToken: state.authToken,
        userType: state.userType,
        rememberMe: state.rememberMe ?? false,
        redirectPath: state.redirectPath,
        otpSessionId: state.otpSessionId,
        recipient: state.recipient ?? "",
    }), []);

    return (
        <TwoFaContext.Provider value={store}>
            <AuthPageContainer
                hero={
                    <AuthHeroContent
                        title="Two-Factor Authentication"
                        subtitle="Verify your identity to continue"
                        icon={ShieldCheck}
                    />
                }
            >
                <TwoFaContent />
            </AuthPageContainer>
        </TwoFaContext.Provider>
    );
}

function TwoFaContent() {
    const store = useTwoFaStore();
    const navigate = useNavigate();

    return (
        <Observer>
            {() => (
                <div className="space-y-6">
                    <AuthCardHeader
                        title="Enter Verification Code"
                        description={`An OTP has been sent via ${store.selectedChannel.toUpperCase()} to your registered contact.`}
                    />

                    {/* OTP Input */}
                    <TextFormField
                        field={store.otpField}
                        label="OTP Code"
                        placeholder="Enter OTP"
                        inputMode="numeric"
                    />

                    {/* Verify Button */}
                    <Button
                        className="w-full"
                        onClick={() => store.verifyOtp()}
                        disabled={store.isVerifying || store.isResending}
                        loading={store.isVerifying}
                    >
                        Verify OTP
                    </Button>

                    {/* Channel switcher */}
                    <div className="space-y-2">
                        <p className="text-xs text-center text-slate-500 font-medium uppercase tracking-wide">
                            Verify via another method
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                            <ChannelButton
                                channel="sms"
                                label="SMS"
                                icon={<MessageSquare className="w-4 h-4" />}
                                active={store.selectedChannel === "sms"}
                                loading={store.isResending && store.selectedChannel === "sms"}
                                disabled={store.isVerifying || store.isResending}
                                onClick={() => store.switchChannel("sms")}
                            />
                            <ChannelButton
                                channel="whatsapp"
                                label="WhatsApp"
                                icon={<FaWhatsapp className="w-4 h-4" />}
                                active={store.selectedChannel === "whatsapp"}
                                loading={store.isResending && store.selectedChannel === "whatsapp"}
                                disabled={store.isVerifying || store.isResending}
                                onClick={() => store.switchChannel("whatsapp")}
                            />
                            <ChannelButton
                                channel="email"
                                label="Email"
                                icon={<Mail className="w-4 h-4" />}
                                active={store.selectedChannel === "email"}
                                loading={store.isResending && store.selectedChannel === "email"}
                                disabled={store.isVerifying || store.isResending}
                                onClick={() => store.switchChannel("email")}
                            />
                        </div>
                    </div>

                    {/* Resend same channel */}
                    <div className="text-center">
                        <span className="text-sm text-slate-500">Didn't receive the code? </span>
                        {store.otpCountdown > 0 ? (
                            <span className="text-sm font-semibold text-slate-400">
                                OTP expires in {formatOtpTimer(store.otpCountdown)}
                            </span>
                        ) : (
                            <button
                                type="button"
                                className="text-sm font-semibold text-primary hover:underline disabled:opacity-50"
                                disabled={store.isResending || store.isVerifying}
                                onClick={() => store.resendOtp()}
                            >
                                Resend OTP
                            </button>
                        )}
                    </div>

                    {/* Back to login */}
                    <div className="text-center">
                        <button
                            type="button"
                            className="text-sm text-slate-500 hover:text-slate-700"
                            onClick={() => navigate(-1)}
                        >
                            ← Back to Login
                        </button>
                    </div>
                </div>
            )}
        </Observer>
    );
}

function ChannelButton({
    label,
    icon,
    active,
    loading,
    disabled,
    onClick,
}: {
    channel: TwoFaChannel;
    label: string;
    icon: React.ReactNode;
    active: boolean;
    loading: boolean;
    disabled: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            disabled={disabled}
            onClick={onClick}
            className={cn(
                "flex flex-col items-center gap-1 py-2 px-3 rounded-lg border text-xs font-medium transition-colors",
                active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-slate-200 text-slate-600 hover:border-primary/50 hover:text-primary",
                disabled && "opacity-50 pointer-events-none"
            )}
        >
            {loading ? (
                <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : icon}
            {label}
        </button>
    );
}
