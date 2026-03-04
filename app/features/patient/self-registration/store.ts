import { makeAutoObservable, reaction, runInAction } from "mobx";
import { type NavigateFunction } from "react-router";
import { type TFunction } from "i18next";
import { createContext, useContext } from "react";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { FieldState } from "@/ui/forms/field-state";
import { calculateAge } from "@/domain/common/utils/calender-util";
import { buildFullNameValidator, buildEmailValidator, buildPhoneValidator } from "@/domain/validation/common-validations";
import { buildAgeValidator, buildPatientDobValidator } from "@/domain/validation/patient-validators";
import { patientManagementNamespace } from "@/i18n/namespaces";

export enum RegistrationStep {
    BasicInfo = 1,
    PhoneVerification = 2,
    EmailVerification = 3
}

export class SelfRegistrationStore {
    currentStep: RegistrationStep = RegistrationStep.BasicInfo;
    navigate: NavigateFunction;
    t: TFunction;
    formStore: RegistrationFormStore;

    // OTP Timer (Mobile)
    otpTimer: number = 0;
    private timerInterval: NodeJS.Timeout | null = null;

    // Email OTP
    emailOtpInput: string = "";
    isEmailOtpSent: boolean = false;
    isEmailVerified: boolean = false;
    emailOtpTimer: number = 0;
    private emailTimerInterval: NodeJS.Timeout | null = null;

    constructor(params: { navigate: NavigateFunction; t: TFunction }) {
        this.navigate = params.navigate;
        this.t = params.t;
        this.formStore = new RegistrationFormStore({ t: params.t });
        makeAutoObservable(this);
    }

    nextStep() {
        if (this.currentStep === RegistrationStep.BasicInfo) {
            const isValid = this.formStore.form.validateForm();
            if (!isValid) {
                return; // Don't proceed if validation fails
            }
            // Start mobile timer when moving to step 2
            this.startOtpTimer();
            this.currentStep++;
        } else if (this.currentStep === RegistrationStep.PhoneVerification) {
            // Check if email is present
            if (this.formStore.email.value) {
                this.startEmailOtpTimer();
                this.currentStep++;
            } else {
                // Skip email verification if no email provided
                this.submit();
            }
        } else if (this.currentStep < RegistrationStep.EmailVerification) {
            this.currentStep++;
        }
    }

    prevStep() {
        if (this.currentStep > RegistrationStep.BasicInfo) {
            // Clear timer if going back from phone verification
            if (this.currentStep === RegistrationStep.PhoneVerification) {
                this.clearOtpTimer();
            }
            // Clear email timer if going back from email verification
            if (this.currentStep === RegistrationStep.EmailVerification) {
                this.clearEmailOtpTimer();
            }
            this.currentStep--;
        }
    }

    startOtpTimer() {
        this.otpTimer = 60; // 60 seconds countdown
        this.clearOtpTimer(); // Clear any existing timer

        this.timerInterval = setInterval(() => {
            runInAction(() => {
                if (this.otpTimer > 0) {
                    this.otpTimer--;
                } else {
                    this.clearOtpTimer();
                }
            });
        }, 1000);
    }

    clearOtpTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    resendOtp() {
        console.log("Resending OTP to", this.formStore.phone.value);
        // In a real app, this would call an API to resend OTP
        this.startOtpTimer();
    }

    // Email OTP Actions
    startEmailOtpTimer() {
        this.isEmailOtpSent = true;
        this.emailOtpTimer = 30;
        this.clearEmailOtpTimer();

        this.emailTimerInterval = setInterval(() => {
            runInAction(() => {
                if (this.emailOtpTimer > 0) {
                    this.emailOtpTimer--;
                } else {
                    this.clearEmailOtpTimer();
                }
            });
        }, 1000);
    }

    clearEmailOtpTimer() {
        if (this.emailTimerInterval) {
            clearInterval(this.emailTimerInterval);
            this.emailTimerInterval = null;
        }
    }

    setEmailOtpInput(value: string) {
        this.emailOtpInput = value;
    }

    verifyEmailOtp() {
        // Simple verification for demo
        if (this.emailOtpInput.length === 6) {
            this.isEmailVerified = true;
            this.clearEmailOtpTimer();
        }
    }

    resendEmailOtp() {
        console.log("Resending Email OTP to", this.formStore.email.value);
        this.startEmailOtpTimer();
    }

    submit() {
        console.log("Submitting registration", this.formStore);
        this.clearOtpTimer();
        this.clearEmailOtpTimer();
        // In a real app, this would call an API
        this.navigate("/patient-login");
    }

    get isBasicInfoValid(): boolean {
        return this.formStore.form.isValid;
    }
}

export class RegistrationFormStore {
    form = new FieldsController();
    t: TFunction;

    // Step 1: Basic Info (includes phone and email)
    name: FieldState<string>;
    dob: FieldState<Date | null>;
    age: FieldState<string>;
    occupation: FieldState<string>;

    // Phone numbers
    phone: FieldState<string>;
    whatsappNo: FieldState<string>;
    sameAsPhone: FieldState<boolean>;
    phoneSecondary: FieldState<string>;

    // Email
    email: FieldState<string>;

    // Internal state for age/dob logic
    manualAge: string = "";

    constructor(params?: { t?: TFunction }) {
        this.t = params?.t!;

        // Initialize fields with validators - Step 1 only
        this.name = this.form.field<string>("name", "", {
            validator: buildFullNameValidator({
                label: this.t('field_patient_name_label', { ns: patientManagementNamespace })
            }),
        });
        this.dob = this.form.field<Date | null>("dob", null, {
            validator: (value: Date | null) => {
                // DOB is optional - only validate if a value is provided
                if (!value) {
                    return null; // No error if DOB is not provided
                }
                // If DOB is provided, validate it using the same validator as patient creation
                return buildPatientDobValidator({
                    required: () => false,
                    minAgeYears: 0,
                    label: this.t('field_dob_label', { ns: patientManagementNamespace })
                })(value);
            },
        });
        this.age = this.form.field<string>("age", "", {
            validator: (value: string) => {
                // Age is always required
                return buildAgeValidator({
                    label: this.t('field_age_label', { ns: patientManagementNamespace })
                })(value);
            },
        });
        this.occupation = this.form.field<string>("occupation", "");

        this.phone = this.form.field<string>("phone", "", {
            validator: buildPhoneValidator({
                label: this.t('field_primary_phone_label', { ns: patientManagementNamespace })
            }),
        });
        this.whatsappNo = this.form.field<string>("whatsappNo", "", {
            validator: buildPhoneValidator({
                label: this.t('field_whatsapp_label', { ns: patientManagementNamespace }),
                required: () => false
            }),
        });
        this.sameAsPhone = this.form.field<boolean>("sameAsPhone", false);
        this.phoneSecondary = this.form.field<string>("phoneSecondary", "", {
            validator: (value: string) => {
                const phoneError = buildPhoneValidator({
                    label: this.t('field_secondary_phone_label', { ns: patientManagementNamespace }),
                    required: () => false
                })(value);
                if (phoneError) return phoneError;
                if (value && value.trim() === this.phone.value?.trim()) {
                    return this.t('field_secondary_phone_errror_same_as_primary', { ns: patientManagementNamespace });
                }
                return null;
            },
        });

        this.email = this.form.field<string>("email", "", {
            validator: buildEmailValidator({
                label: this.t('field_email_label', { ns: patientManagementNamespace }),
                required: () => false
            }),
        });

        makeAutoObservable(this);
        this.setupReactions();
    }

    private setupReactions() {
        // Auto-sync WhatsApp number with phone when checkbox is checked
        reaction(
            () => this.phone.value,
            (phoneValue) => {
                if (this.sameAsPhone.value) {
                    this.whatsappNo.set(phoneValue || "");
                }
            }
        );

        // Calculate age when DOB changes
        reaction(
            () => this.dob.value,
            (dob) => {
                runInAction(() => {
                    if (dob) {
                        const computedAge = calculateAge(dob).toString();
                        this.age.value = computedAge;
                        this.age.setDisabled(true);
                        this.age.error = undefined; // Clear validation error when auto-calculating
                    } else {
                        this.age.value = this.manualAge;
                        this.age.setDisabled(false);
                        this.age.error = undefined; // Clear error when switching to manual entry
                    }
                });
            }
        );

        // Keep manualAge in sync
        reaction(
            () => this.age.value,
            (ageValue) => {
                if (!this.dob.value) {
                    this.manualAge = ageValue;
                }
            }
        );
    }

    onSameAsPhoneChange(checked: boolean): void {
        this.sameAsPhone.set(checked);
        if (checked) {
            this.whatsappNo.set(this.phone.value || "");
        }
    }

    get dobWarning(): string | null {
        const dob = this.dob.value;
        const ageStr = this.age.value;

        // Don't show warning if DOB is today or in the future
        if (dob) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const dobDate = new Date(dob);
            dobDate.setHours(0, 0, 0, 0);
            if (dobDate >= today) return null;
        }

        const age = parseInt(ageStr);
        if (isNaN(age) || age < 0) return null;

        if (age < 5) {
            return "Age is below 5 years. Please verify. OB-GYN registration may not be applicable for this age group.";
        }
        if (age < 10) {
            return "Age is below 10 years. Please verify before proceeding.";
        }
        return null;
    }
}

export const SelfRegistrationContext = createContext<SelfRegistrationStore | null>(null);

export const useSelfRegistrationStore = () => {
    const store = useContext(SelfRegistrationContext);
    if (!store) {
        throw new Error("useSelfRegistrationStore must be used within a SelfRegistrationContext.Provider");
    }
    return store;
};