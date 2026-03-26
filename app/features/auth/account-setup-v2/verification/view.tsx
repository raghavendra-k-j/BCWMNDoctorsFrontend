import { useResendCountdown } from "@/features/auth/account-setup/hooks";
import { formatOtpTimer } from "@/features/shared/utils/time-format";
import { Button } from "@/ui/components/button";
import { OtpFormField } from "@/ui/components/otp-field/otp-field";
import { ArrowRight, Mail, Phone, ShieldCheck, SkipForward } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { motion } from "motion/react";
import { useAccountSetupV2Store } from "../context";
import {
    AuthFormCard,
    AuthFormHeader,
} from "../../components/auth-page-container";


//#region Verification Step View
export function VerificationStepView() {
    const store = useAccountSetupV2Store();

    return (
        <Observer>
            {() => {
                const hasOtpSession = store.hasOtpSession;

                if (hasOtpSession) {
                    return <OtpEntryView />;
                }

                return <VerificationInitView />;
            }}
        </Observer>
    );
}
//#endregion


//#region Verification Init View
function VerificationInitView() {
    const store = useAccountSetupV2Store();

    const isEmail = store.verificationMode === "EMAIL";
    const icon = isEmail ? <Mail className="size-6 text-primary-600" /> : <Phone className="size-6 text-primary-600" />;
    const stepLabel = store.currentStep === "PRIMARY_VERIFICATION" ? "Primary" : "Secondary";
    const modeLabel = isEmail ? "email" : "phone";

    const handleInitiate = async () => {
        await store.initiateVerification();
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
                        {icon}
                    </motion.div>
                }
                title={`${stepLabel} Verification`}
                description={`We'll send a verification code to your ${modeLabel}${store.maskedIdentifier ? ` (${store.maskedIdentifier})` : ""}.`}
            />

            <div className="flex flex-col gap-3 mt-6">
                <Observer>
                    {() => (
                        <Button
                            type="button"
                            size="lg"
                            className="w-full"
                            onClick={handleInitiate}
                            loading={store.isInitiatingVerification}
                            disabled={store.isInitiatingVerification}
                        >
                            Send Verification Code
                            {!store.isInitiatingVerification && <ArrowRight className="size-4 ml-1" />}
                        </Button>
                    )}
                </Observer>

                {store.canSkipVerification && (
                    <Observer>
                        {() => (
                            <Button
                                type="button"
                                variant="outline"
                                className="w-full"
                                onClick={() => store.skipVerification()}
                                loading={store.isSkippingVerification}
                                disabled={store.isSkippingVerification}
                            >
                                <SkipForward className="size-4 mr-1" />
                                Skip for now
                            </Button>
                        )}
                    </Observer>
                )}
            </div>
        </AuthFormCard>
    );
}
//#endregion


//#region OTP Entry View
function OtpEntryView() {
    const store = useAccountSetupV2Store();
    const countdown = useResendCountdown(store.nextResendAt);
    const canResend = countdown <= 0;

    const isEmail = store.verificationMode === "EMAIL";
    const modeLabel = isEmail ? "email" : "phone";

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
                description={`A verification code has been sent to your ${modeLabel}${store.maskedIdentifier ? ` (${store.maskedIdentifier})` : ""}.`}
            />

            {/* Masked Identifier Banner */}
            {store.maskedIdentifier && (
                <motion.div
                    className="mb-6 p-3 bg-primary-50 rounded-lg border border-primary-100"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <div className="flex items-center gap-2">
                        {isEmail
                            ? <Mail className="size-4 text-primary-600 shrink-0" />
                            : <Phone className="size-4 text-primary-600 shrink-0" />
                        }
                        <span className="text-sm font-medium text-primary-700 truncate">
                            {store.maskedIdentifier}
                        </span>
                    </div>
                </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                <Observer>
                    {() => (
                        <div className="space-y-3">
                            <OtpFormField
                                id="input-otp-v2"
                                label="Verification Code"
                                field={store.otpField}
                                maxLength={6}
                                onComplete={() => store.verifyOtp()}
                                required
                            />

                            {/* Resend / Countdown */}
                            <div className="flex justify-center">
                                {canResend ? (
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
                                        Resend in {formatOtpTimer(countdown)}
                                    </span>
                                )}
                            </div>

                            {store.otpExpiryMinutes && (
                                <p className="text-xs text-center text-muted-foreground">
                                    Code expires in {store.otpExpiryMinutes} minute{store.otpExpiryMinutes > 1 ? "s" : ""}
                                </p>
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
                                disabled={store.isVerifyingOtp}
                            >
                                Verify Code
                                {!store.isVerifyingOtp && <ArrowRight className="size-4 ml-1" />}
                            </Button>

                            {store.canSkipVerification && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full"
                                    onClick={() => store.skipVerification()}
                                    loading={store.isSkippingVerification}
                                    disabled={store.isSkippingVerification}
                                >
                                    <SkipForward className="size-4 mr-1" />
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
