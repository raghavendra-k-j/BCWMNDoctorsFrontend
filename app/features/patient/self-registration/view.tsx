import { Observer } from "mobx-react-lite";
import { useSelfRegistrationStore, RegistrationStep } from "./store";
import {
    AuthCenteredContent,
    AuthFormCard,
    AuthPage,
    AuthFormHeader
} from "@/features/auth/components/auth-page-container";
import { Button } from "@/ui/components/button";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { PhoneFormField } from "@/ui/components/phone-field";
import { ArrowRight, ArrowLeft, Check, UserRound } from "lucide-react";
import { AuthLegalFooter } from "@/features/auth/components/auth-page-components";
import { Link } from "react-router";

export default function SelfRegistrationView() {
    return (
        <AuthPage contentClassName="flex flex-col">
            <AuthCenteredContent className="max-w-xl">
                <RegistrationCard />
                <AuthLegalFooter />
            </AuthCenteredContent>
        </AuthPage>
    );
}

function RegistrationCard() {
    const store = useSelfRegistrationStore();

    return (
        <AuthFormCard>
            <Observer>
                {() => (
                    <>
                        <div className="mb-6">
                            <AuthFormHeader
                                icon={<UserRound className="size-6 text-primary-600" />}
                                title={"Patient Registration"}
                                description={"Register to access the patient portal"}
                            />
                        </div>

                        <div className="min-h-[300px] flex flex-col">
                            {store.currentStep === RegistrationStep.BasicInfo && <Step1BasicInfo />}
                            {store.currentStep === RegistrationStep.PhoneVerification && <Step2Phone />}
                            {store.currentStep === RegistrationStep.EmailVerification && <Step3Email />}

                            <div className="mt-4 flex items-center justify-between pt-2">
                                {store.currentStep > 1 ? (
                                    <Button variant="ghost" onClick={() => store.prevStep()}>
                                        <ArrowLeft className="mr-2 size-4" />
                                        Back
                                    </Button>
                                ) : (
                                    <div />
                                )}

                                {store.currentStep < 3 ? (
                                    <Button onClick={() => store.nextStep()} disabled={store.currentStep === RegistrationStep.BasicInfo && !store.isBasicInfoValid}>
                                        Next
                                        <ArrowRight className="ml-2 size-4" />
                                    </Button>
                                ) : (
                                    <Button onClick={() => store.submit()}>
                                        Complete Registration
                                        <Check className="ml-2 size-4" />
                                    </Button>
                                )}
                            </div>

                            <div className="mt-4 flex justify-center gap-1 text-sm text-secondary">
                                <span>Already have an account?</span>
                                <Link
                                    to="/patient-login"
                                    className="font-semibold text-primary hover:underline"
                                >
                                    Sign in
                                </Link>
                            </div>
                        </div>
                    </>
                )}
            </Observer>
        </AuthFormCard>
    );
}

/* ===================== STEP 1 ===================== */

function Step1BasicInfo() {
    const store = useSelfRegistrationStore();

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
            <div>

                <p className="text-sm text-secondary">
                    Please enter your personal details
                </p>
            </div>

            <TextFormField
                id="reg-name"
                label="Full Name"
                placeholder="Enter your full name"
                field={store.formStore.name}
                required
            />

            <div className="grid grid-cols-12 gap-4">
                <div className="col-span-8 flex flex-col gap-1">
                    <DateFormField
                        id="reg-dob"
                        label="Date of Birth"
                        field={store.formStore.dob}
                    />
                    <Observer>
                        {() => store.formStore.dobWarning ? (
                            <p className="text-sm text-orange-500">{store.formStore.dobWarning}</p>
                        ) : null}
                    </Observer>
                </div>
                <div className="col-span-4">
                    <TextFormField
                        id="reg-age"
                        label="Age (in years)"
                        placeholder="Age"
                        field={store.formStore.age}
                        required
                    />
                </div>
            </div>

            {/* PHONE + EMAIL SAME LINE */}
            <div className=" mt-2 ">
                <div className="grid grid-cols-12 gap-4">
                    <div className="col-span-12 md:col-span-6">
                        <PhoneFormField
                            id="reg-phone"
                            label="Primary Phone Number"
                            placeholder="Enter mobile number"
                            field={store.formStore.phone}
                            required
                        />
                    </div>

                    <div className="col-span-12 md:col-span-6">
                        <TextFormField
                            id="reg-email"
                            label="Email Address"
                            placeholder="Enter email address"
                            field={store.formStore.email}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ===================== STEP 2 ===================== */

function Step2Phone() {
    const store = useSelfRegistrationStore();

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
            <div>

                <p className="text-sm text-secondary">
                    Enter the OTP sent to your phone
                </p>
            </div>

            <div className="p-4 bg-neutral-50 rounded-lg border">
                <p className="text-sm text-secondary text-center mb-4">
                    OTP sent to {store.formStore.phone.value || "your phone"}
                </p>

                <div className="flex justify-center gap-2 mb-4">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <input
                            key={i}
                            type="text"
                            maxLength={1}
                            className="w-12 h-12 text-center text-lg font-semibold border rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                        />
                    ))}
                </div>

                <Observer>
                    {() => (
                        <div className="text-center">
                            {store.otpTimer > 0 ? (
                                <p className="text-sm text-secondary">
                                    Resend OTP in{" "}
                                    <span className="font-semibold text-primary">
                                        {store.otpTimer}s
                                    </span>
                                </p>
                            ) : (
                                <button
                                    onClick={() => store.resendOtp()}
                                    className="text-sm font-medium text-primary hover:underline"
                                >
                                    Resend OTP
                                </button>
                            )}
                        </div>
                    )}
                </Observer>
            </div>
        </div>
    );
}

/* ===================== STEP 3 ===================== */

function Step3Email() {
    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
            <h3 className="text-lg font-semibold text-default">
                Email Verification
            </h3>
            <p className="text-sm text-secondary">
                Verifying your email address
            </p>
        </div>
    );
}
