import { formatCountdown } from "@/features/shared/utils/time-format";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { OtpFormField } from "@/ui/components/otp-field/otp-field";
import { PhoneFormField } from "@/ui/components/phone-field/phone-form-field";
import { ArrowLeft, ArrowRight, Phone, ShieldCheck } from "lucide-react";
import { FaWhatsapp, FaSms } from "react-icons/fa";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { AuthFormCard, AuthFormHeader } from "../../components/auth-page-container";
import { useForgotPassStore } from "../context";
import { PhoneOtpChannel } from "@/domain/common/models/phone-otp-channel";
import { cn } from "@/ui/utils/cn";


//#region Phone Reset View
/**
 * Phone reset flow view - handles phone entry, channel selection, and OTP verification.
 */
export function PhoneResetView() {
    const store = useForgotPassStore();

    return (
        <Observer>
            {() => {
                if (store.currentStep === "OTP_INPUT") {
                    return <PhoneOtpPage />;
                }
                return <PhoneEntryPage />;
            }}
        </Observer>
    );
}
//#endregion


//#region Phone Entry Page
/**
 * Page 1: Phone entry form with OTP channel selection.
 */
function PhoneEntryPage() {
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
                        <Phone className="size-6 text-primary-600" />
                    </motion.div>
                }
                title={t("forgotPass.phone.title", { ns: authNamespace })}
                description={t("forgotPass.phone.description", { ns: authNamespace })}
            />
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                    <PhoneFormField
                        id="input-phone"
                        label={t("fields.phone.label", { ns: authNamespace })}
                        placeholder={t("fields.phone.placeholder", { ns: authNamespace })}
                        field={store.phoneField}
                        required
                    />

                    {/* OTP Channel Selection */}
                    <Observer>
                        {() => (
                            <div className="space-y-2">
                                <label className="text-sm font-medium">
                                    {t("forgotPass.phone.channelLabel", { ns: authNamespace })}
                                </label>
                                <div className="grid grid-cols-2 gap-3">
                                    {store.policy.otpChannels?.map((channel: PhoneOtpChannel) => (
                                        <ChannelButton
                                            key={channel.value}
                                            channel={channel}
                                            selected={store.selectedOtpChannel.value === channel.value}
                                            onClick={() => store.selectOtpChannel(channel)}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </Observer>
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


//#region Channel Button
interface ChannelButtonProps {
    channel: PhoneOtpChannel;
    selected: boolean;
    onClick: () => void;
}

function ChannelButton({ channel, selected, onClick }: ChannelButtonProps) {
    const isWhatsApp = channel.value === "WHATSAPP";

    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                "flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-all",
                selected
                    ? isWhatsApp
                        ? "border-success-500 bg-success-50 text-success-700"
                        : "border-primary-500 bg-primary-50 text-primary-700"
                    : "border-default bg-surface text-secondary hover:border-strong"
            )}
        >
            {isWhatsApp ? (
                <FaWhatsapp className="size-5" />
            ) : (
                <FaSms className="size-5" />
            )}
            <span className="font-medium">{channel.label}</span>
        </button>
    );
}
//#endregion


//#region Phone OTP Page
/**
 * Page 2: OTP entry form for phone verification.
 */
function PhoneOtpPage() {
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

            {/* Phone Display Banner */}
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
                                <Phone className="size-4 text-primary-600" />
                                <span className="text-sm font-medium text-primary-700">
                                    {store.maskedIdentifier || store.phoneField.value}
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
                                {t("forgotPass.actions.changePhone", { ns: authNamespace })}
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
