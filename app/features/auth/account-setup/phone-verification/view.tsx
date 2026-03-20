import { formatOtpTimer } from "@/features/shared/utils/time-format";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { OtpFormField } from "@/ui/components/otp-field/otp-field";
import { PhoneFormField } from "@/ui/components/phone-field/phone-form-field";
import type { PhoneOtpChannel } from "@/domain/common/models/phone-otp-channel";
import { ArrowLeft, ArrowRight, Phone, ShieldCheck } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { motion } from "motion/react";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { AuthFormCard, AuthFormHeader } from "../../components/auth-page-container";
import { useAccountSetupStore } from "../context";
import { PhoneVerificationContext, PhoneVerificationStore, usePhoneVerificationStore } from "./store";


//#region Phone Verification Step View
export function PhoneVerificationStepView() {
    const accountSetupStore = useAccountSetupStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);

    const store = useMemo(() => new PhoneVerificationStore({
        accountSetupStore: accountSetupStore,
        t: t
    }), [accountSetupStore]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <PhoneVerificationContext.Provider value={store}>
            <Observer>
                {() => {
                    if (store.isOtpStep) {
                        return <OtpVerificationPage />;
                    }
                    return <PhoneEntryPage />;
                }}
            </Observer>
        </PhoneVerificationContext.Provider>
    );
}
//#endregion


//#region Phone Entry Page
function PhoneEntryPage() {
    const store = usePhoneVerificationStore();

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
                        transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    >
                        <Phone className="size-6 text-primary-600" />
                    </motion.div>
                }
                title="Verify Mobile Number"
                description="Enter your mobile number to receive a one-time verification code."
            />
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                    <PhoneFormField
                        id="input-phone"
                        label="Mobile Number"
                        field={store.phoneField}
                        required
                        defaultCountry="IN"
                    />

                    {/* Channel Selector */}
                    <Observer>
                        {() => {
                            const channels = store.policy.otpChannels;
                            if (channels.length <= 1) return null;
                            return (
                                <div className="space-y-1.5">
                                    <p className="text-sm font-medium text-secondary">Send OTP via</p>
                                    <div className="flex gap-2">
                                        {channels.map((channel: PhoneOtpChannel) => (
                                            <button
                                                key={channel.value}
                                                type="button"
                                                onClick={() => store.setChannel(channel)}
                                                className={`flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-colors ${store.selectedChannel?.value === channel.value
                                                    ? "border-primary-500 bg-primary-50 text-primary-700"
                                                    : "border-gray-200 text-secondary hover:border-gray-300"
                                                    }`}
                                            >
                                                {channel.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            );
                        }}
                    </Observer>
                </div>

                <Observer>
                    {() => store.sendOtpError ? (
                        <p className="text-sm text-destructive">{store.sendOtpError}</p>
                    ) : null}
                </Observer>

                <Observer>
                    {() => (
                        <div className="flex flex-col gap-3 pt-2">
                            <Button
                                type="submit"
                                size="lg"
                                className="w-full"
                                loading={store.isSendingOtp}
                            >
                                Send Code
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
                                    Skip for now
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
function OtpVerificationPage() {
    const store = usePhoneVerificationStore();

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
                        transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    >
                        <ShieldCheck className="size-6 text-primary-600" />
                    </motion.div>
                }
                title="Enter Verification Code"
                description="We've sent a code to your mobile number. Enter it below to verify."
            />

            {/* Phone Display Banner */}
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
                                <Phone className="size-4 text-primary-600 shrink-0" />
                                <span className="text-sm font-medium text-primary-700 truncate">
                                    {store.phoneField.value}
                                </span>
                                {store.selectedChannel && (
                                    <span className="text-xs text-primary-500 shrink-0">
                                        via {store.selectedChannel.label}
                                    </span>
                                )}
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-auto py-1 px-2 text-primary-600 hover:text-primary-700 hover:bg-primary-100 shrink-0"
                                onClick={() => store.goBackToPhone()}
                            >
                                <ArrowLeft className="size-3 mr-1" />
                                Change
                            </Button>
                        </div>
                    </motion.div>
                )}
            </Observer>

            <form onSubmit={handleSubmit} className="space-y-6">
                <Observer>
                    {() => (
                        <div className="space-y-3">
                            <OtpFormField
                                id="input-otp"
                                label="Verification Code"
                                field={store.otpField}
                                maxLength={store.policy.otpLength}
                                onComplete={() => store.verifyOtp()}
                                required
                                disabled={store.maxAttemptsReached}
                            />

                            {store.maxAttemptsReached ? (
                                <div className="flex flex-col items-center gap-2">
                                    <p className="text-center text-sm text-destructive font-medium">
                                        Too many incorrect attempts. Please request a new OTP.
                                    </p>
                                    {!store.maxResendAttemptsReached && (
                                        <Button
                                            type="button"
                                            variant="link"
                                            size="sm"
                                            className="h-auto p-0"
                                            onClick={() => store.resendOtp()}
                                            loading={store.isResendingOtp}
                                            disabled={store.isResendingOtp}
                                        >
                                            Resend OTP
                                        </Button>
                                    )}
                                </div>
                            ) : store.maxResendAttemptsReached ? (
                                <p className="text-center text-sm text-destructive font-medium">
                                    Maximum resend attempts reached. Please go back and try again.
                                </p>
                            ) : (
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
                                            Resend Code
                                        </Button>
                                    ) : (
                                        <span className="text-sm text-secondary">
                                            OTP expires in {formatOtpTimer(store.resendCountdown)}
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </Observer>

                <Observer>
                    {() => (
                        <div className="flex flex-col gap-3 pt-2">
                            <Button
                                type="submit"
                                size="lg"
                                className="w-full"
                                loading={store.isVerifyingOtp}
                                disabled={store.maxAttemptsReached || store.isVerifyingOtp}
                            >
                                Verify Code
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
                                    Skip for now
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
