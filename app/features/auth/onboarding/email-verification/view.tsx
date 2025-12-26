import { Button } from "@/ui/components/button/button";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { ArrowRight, RefreshCw, CheckCircle } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMemo, useEffect } from "react";
import { OrDivider, SkipButton } from "../verification-shared";
import { EmailVerificationContext, EmailVerificationStore, useEmailVerificationStore } from "./store";
import { useOnboardingStore } from "../store";

//#region EmailVerificationView
export function EmailVerificationView() {
    const parentStore = useOnboardingStore();
    const store = useMemo(() => new EmailVerificationStore({ parentStore }), [parentStore]);

    return (
        <EmailVerificationContext.Provider value={store}>
            <Observer>
                {() => {
                    if (store.step === "SUCCESS") {
                        return <SuccessView />;
                    }
                    return <MainView />;
                }}
            </Observer>
        </EmailVerificationContext.Provider>
    );
}
//#endregion

//#region MainView - Single screen for email + OTP
function MainView() {
    const store = useEmailVerificationStore();

    // Update email field disabled state based on current state
    useEffect(() => {
        const shouldDisable = store.step === "OTP_INPUT" || (store.hasExistingEmail && !store.isAddingNewEmail);
        store.emailField.setDisabled(shouldDisable);
    }, [store.step, store.hasExistingEmail, store.isAddingNewEmail]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (store.step === "OTP_INPUT") {
            store.verifyOtp();
        } else {
            store.initializeVerification();
        }
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Email Input */}
            <Observer>
                {() => (
                    <TextFormField
                        id="email-input"
                        label="Email Address"
                        placeholder="Enter your email"
                        field={store.emailField}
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
                                Change email
                            </Button>
                        )}
                        
                        {store.step === "INIT" && store.hasExistingEmail && (
                            <Button
                                type="button"
                                variant="link"
                                size="sm"
                                className="h-auto p-0"
                                onClick={() => store.setAddingNewEmail(!store.isAddingNewEmail)}
                            >
                                {store.isAddingNewEmail ? "Use existing email" : "Use a different email"}
                            </Button>
                        )}
                    </div>
                )}
            </Observer>

            {/* OTP Section - appears after code is sent */}
            <Observer>
                {() => {
                    if (store.step !== "OTP_INPUT") return null;
                    return (
                        <div className="flex flex-col gap-4 pt-4 border-t border-default">
                            <p className="text-sm text-secondary">
                                Enter the 6-digit code sent to your email
                            </p>
                            
                            <TextFormField
                                id="email-otp-input"
                                label="Verification Code"
                                placeholder="Enter 6-digit code"
                                field={store.otpField}
                                autoFocus
                            />

                            <div className="flex items-center justify-end -mt-2">
                                <Button
                                    type="button"
                                    variant="link"
                                    size="sm"
                                    className="h-auto p-0 gap-1.5"
                                    onClick={() => store.resendOtp()}
                                    disabled={store.isResending}
                                >
                                    <RefreshCw className={`size-3.5 ${store.isResending ? "animate-spin" : ""}`} />
                                    {store.isResending ? "Resending..." : "Resend Code"}
                                </Button>
                            </div>
                        </div>
                    );
                }}
            </Observer>

            {/* Main Action Button */}
            <Observer>
                {() => (
                    <Button
                        type="submit"
                        size="lg"
                        className="w-full mt-2"
                        loading={store.isLoading || store.initState.isLoading}
                    >
                        {store.step === "OTP_INPUT" ? "Verify Email" : "Send Verification Code"}
                        <ArrowRight className="size-4 ml-1" />
                    </Button>
                )}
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
        </form>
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
            <h3 className="text-lg font-semibold text-strong">Email Verified!</h3>
            <p className="text-sm text-secondary mt-1">Proceeding to next step...</p>
        </div>
    );
}
//#endregion
