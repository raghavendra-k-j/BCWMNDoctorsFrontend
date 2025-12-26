import { PhoneOtpChannel } from "@/domain/common/models/phone-otp-channel";
import { Button } from "@/ui/components/button/button";
import { PhoneFormField } from "@/ui/components/phone-field/phone-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { ArrowRight, RefreshCw, CheckCircle } from "lucide-react";
import { FaSms, FaWhatsapp } from "react-icons/fa";
import { Observer } from "mobx-react-lite";
import { useMemo, useEffect } from "react";
import { OrDivider, SkipButton } from "../verification-shared";
import { PhoneVerificationContext, PhoneVerificationStore, usePhoneVerificationStore } from "./store";
import { useOnboardingStore } from "../store";

//#region PhoneVerificationView
export function PhoneVerificationView() {
    const parentStore = useOnboardingStore();
    const store = useMemo(() => new PhoneVerificationStore({ parentStore }), [parentStore]);

    return (
        <PhoneVerificationContext.Provider value={store}>
            <Observer>
                {() => {
                    if (store.step === "SUCCESS") {
                        return <SuccessView />;
                    }
                    return <MainView />;
                }}
            </Observer>
        </PhoneVerificationContext.Provider>
    );
}
//#endregion

//#region MainView - Single screen for phone + OTP
function MainView() {
    const store = usePhoneVerificationStore();

    // Update phone field disabled state based on current state
    useEffect(() => {
        const shouldDisable = store.step === "OTP_INPUT" || (store.hasExistingPhone && !store.isAddingNewPhone);
        store.phoneField.setDisabled(shouldDisable);
    }, [store.step, store.hasExistingPhone, store.isAddingNewPhone]);

    const handleVerify = (e: React.FormEvent) => {
        e.preventDefault();
        store.verifyOtp();
    };

    return (
        <div className="flex flex-col gap-4">
            {/* Phone Input */}
            <Observer>
                {() => (
                    <PhoneFormField
                        id="phone-input"
                        label="Phone Number"
                        placeholder="Enter your phone number"
                        field={store.phoneField}
                        defaultCountry="IN"
                    />
                )}
            </Observer>

            {/* Code sent indicator + action links */}
            <Observer>
                {() => (
                    <div className="flex items-center justify-between -mt-2">
                        {/* Left: Code sent indicator */}
                        {store.step === "OTP_INPUT" ? (
                            <div className="flex items-center gap-1.5 text-success text-sm">
                                <CheckCircle className="size-4" />
                                <span>Code sent</span>
                            </div>
                        ) : (
                            <div />
                        )}

                        {/* Right: Action link */}
                        {store.step === "OTP_INPUT" && (
                            <Button
                                type="button"
                                variant="link"
                                size="sm"
                                className="h-auto p-0"
                                onClick={() => store.goBack()}
                            >
                                Change phone
                            </Button>
                        )}
                        
                        {store.step === "INIT" && store.hasExistingPhone && (
                            <Button
                                type="button"
                                variant="link"
                                size="sm"
                                className="h-auto p-0"
                                onClick={() => store.setAddingNewPhone(!store.isAddingNewPhone)}
                            >
                                {store.isAddingNewPhone ? "Use existing phone" : "Use a different phone"}
                            </Button>
                        )}
                    </div>
                )}
            </Observer>

            {/* Send Code Section - only in INIT state */}
            <Observer>
                {() => {
                    if (store.step === "OTP_INPUT") return null;
                    return (
                        <div className="flex flex-col gap-3 pt-2">
                            <p className="text-sm text-secondary">Send code via:</p>
                            
                            <Button
                                variant="outline"
                                size="lg"
                                className="w-full gap-2"
                                onClick={() => store.sendCode(PhoneOtpChannel.WHATSAPP)}
                                loading={store.isLoading && store.selectedChannel === PhoneOtpChannel.WHATSAPP}
                                disabled={store.isLoading}
                            >
                                <FaWhatsapp className="size-4 text-success-600" />
                                Send via WhatsApp
                            </Button>

                            <Button
                                variant="outline"
                                size="lg"
                                className="w-full gap-2"
                                onClick={() => store.sendCode(PhoneOtpChannel.SMS)}
                                loading={store.isLoading && store.selectedChannel === PhoneOtpChannel.SMS}
                                disabled={store.isLoading}
                            >
                                <FaSms className="size-4 text-primary" />
                                Send via SMS
                            </Button>
                        </div>
                    );
                }}
            </Observer>

            {/* OTP Section - appears after code is sent */}
            <Observer>
                {() => {
                    if (store.step !== "OTP_INPUT") return null;
                    return (
                        <form onSubmit={handleVerify} className="flex flex-col gap-4 pt-4 border-t border-default">
                            <p className="text-sm text-secondary">
                                Enter the 6-digit code sent via {store.selectedChannel === PhoneOtpChannel.WHATSAPP ? "WhatsApp" : "SMS"}
                            </p>
                            
                            <TextFormField
                                id="phone-otp-input"
                                label="Verification Code"
                                placeholder="Enter 6-digit code"
                                field={store.otpField}
                                autoFocus
                            />

                            <div className="flex items-center justify-between -mt-2">
                                <span className="text-sm text-secondary">Resend via:</span>
                                <div className="flex items-center gap-2">
                                    <Button
                                        type="button"
                                        variant="link"
                                        size="sm"
                                        className="h-auto p-0 gap-1.5 text-success-600"
                                        onClick={() => store.resendOtp(PhoneOtpChannel.WHATSAPP)}
                                        disabled={store.isResending}
                                    >
                                        {store.isResending && store.selectedChannel === PhoneOtpChannel.WHATSAPP ? (
                                            <RefreshCw className="size-3.5 animate-spin" />
                                        ) : (
                                            <FaWhatsapp className="size-3.5" />
                                        )}
                                        WhatsApp
                                    </Button>

                                    <span className="text-tertiary">|</span>

                                    <Button
                                        type="button"
                                        variant="link"
                                        size="sm"
                                        className="h-auto p-0 gap-1.5"
                                        onClick={() => store.resendOtp(PhoneOtpChannel.SMS)}
                                        disabled={store.isResending}
                                    >
                                        {store.isResending && store.selectedChannel === PhoneOtpChannel.SMS ? (
                                            <RefreshCw className="size-3.5 animate-spin" />
                                        ) : (
                                            <FaSms className="size-3.5" />
                                        )}
                                        SMS
                                    </Button>
                                </div>
                            </div>

                            <Button
                                type="submit"
                                size="lg"
                                className="w-full mt-2"
                                loading={store.isLoading}
                            >
                                Verify Phone
                                <ArrowRight className="size-4 ml-1" />
                            </Button>
                        </form>
                    );
                }}
            </Observer>

            {/* Skip Option */}
            <Observer>
                {() => {
                    if (!store.canSkip) return null;
                    return (
                        <>
                            <OrDivider />
                            <SkipButton onClick={() => store.skip()} />
                        </>
                    );
                }}
            </Observer>
        </div>
    );
}
//#endregion

//#region SuccessView
function SuccessView() {
    return (
        <div className="flex flex-col items-center justify-center py-6 text-center">
            <div className="w-14 h-14 bg-success/10 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="size-7 text-success" />
            </div>
            <h3 className="text-lg font-semibold text-strong">Phone Verified!</h3>
            <p className="text-sm text-secondary mt-1">Proceeding to next step...</p>
        </div>
    );
}
//#endregion
