import { facilityConfig } from "@/core/config/facility-config";
import { formatLocalDateIso, formatTimeIso } from "@/core/utils/date-fmt";
import type { TimeValue } from "@/core/utils/date-input-format";
import { PATIENT_MAX_AGE, PATIENT_MIN_AGE, PATIENT_RISK_FACTORS_MAX_LENGTH } from "@/domain/common/const/patient-const";
import { BloodType } from "@/domain/common/models/blood-type";
import type { MenstrualCycle } from "@/domain/common/models/menstrual-cycle";
import { calculateAge, calculateAgeWithMonths } from "@/domain/common/utils/calender-util";
import type { BranchListItem } from "@/domain/facilitymgmt/models/branch-list-item";
import { PatientUpsertReqSchema, type PatientUpsertReq } from "@/domain/patientmgmt/models/patient-upsert-models";
import { buildAddressLine1Validator, buildAddressLine2Validator, buildCityValidator, buildCountryValidator, buildEmailValidator, buildFullNameValidator, buildPhoneValidator, buildPincodeValidator, buildStateValidator, buildStringValidator } from "@/domain/validation/common-validations";
import { buildAgeValidator, buildHospitalNoValidator, buildOccupationValidator, buildPatientDobValidator } from "@/domain/validation/patient-validators";
import { addYears, differenceInMonths, differenceInYears, subMonths, subYears } from 'date-fns';
import { patientManagementNamespace } from '@/i18n/namespaces';
import { toast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { makeAutoObservable, reaction, runInAction } from "mobx";
import type { PatientUpsertStore } from "./store";

//region Types
export type PatientFormStoreProps = {
    parentStore: PatientUpsertStore;
}
//endregion

//region Store
export class PatientFormStore {

    parentStore: PatientUpsertStore;

    form = new FieldsController();

    // Basic Info
    hospitalNo!: FieldState<string>;
    branch!: FieldState<BranchListItem | null>;
    registrationDate!: FieldState<Date | null>;
    registrationTime!: FieldState<TimeValue | null>;
    patientId!: FieldState<string>;
    name!: FieldState<string>;
    dob!: FieldState<Date | null>;
    age!: FieldState<string>;
    ageMonths!: FieldState<string>;
    useDobField!: FieldState<boolean>;
    manualAge: string = "";
    manualAgeMonths: string = "";

    // Contact Info
    phone!: FieldState<string>;
    whatsappNo!: FieldState<string>;
    sameAsPhone!: FieldState<boolean>;
    phoneSecondary!: FieldState<string>;
    email!: FieldState<string>;
    occupation!: FieldState<string>;
    maritalStatus!: FieldState<string | null>;

    // Address
    addressLine1!: FieldState<string>;
    addressLine2!: FieldState<string>;
    city!: FieldState<string>;
    state!: FieldState<string>;
    country!: FieldState<string>;
    pincode!: FieldState<string>;

    // Husband Details
    husbandName!: FieldState<string>;
    husbandOccupation!: FieldState<string>;
    husbandBloodType!: FieldState<BloodType | null>;

    // Medical Details
    bloodType!: FieldState<BloodType | null>;
    menstrualCycle!: FieldState<MenstrualCycle | null>;
    riskFactors!: FieldState<string>;
    planOfManagement!: FieldState<string>;
    basicComments!: FieldState<string>;
    pregnancyStatus!: FieldState<string | null>;
    hasRisks!: FieldState<boolean>;
    consultantIncharge!: FieldState<string>;

    // Emergency Contact
    emergencyContactName!: FieldState<string>
    emergencyContactRelationship!: FieldState<string | null>
    emergencyContactPhone!: FieldState<string>

    // Account and Salutation
    accountCreatedBy!: FieldState<string | null>
    salutation!: FieldState<string | null>
    regMode!: FieldState<string | null>

    // Consent
    authorize!: FieldState<boolean>
    agree!: FieldState<boolean>
    consentTimestamp!: FieldState<Date | null>

    // OTP
    mobileOtp!: FieldState<string>;
    emailOtp!: FieldState<string>;


    constructor(props: PatientFormStoreProps) {
        this.parentStore = props.parentStore;
        this.initFormFields();
        this.setupReactions();
        makeAutoObservable(this);
    }

    get t() {
        return this.parentStore.t;
    }

    //region Form Initialization
    private initFormFields(): void {
        // Basic Info
        this.hospitalNo = this.form.field<string>("hospitalNo", "", {
            validator: (val) => {
                if (this.parentStore.isSelfRegistration) return null;
                return buildHospitalNoValidator({})(val);
            },
        });
        this.branch = this.form.field<BranchListItem | null>("branch", null, {
            validator: (val) => {
                // Skip validation for self-registration as branch is auto-set to "Online"
                if (this.parentStore.isSelfRegistration) return null;
                return !val ? this.t('field_branch_validation_required', { ns: patientManagementNamespace, defaultValue: "Branch is Required" }) : null;
            }
        });
        this.registrationDate = this.form.field<Date | null>("registrationDate", new Date(), {
            validator: (val) => {
                if (!val) {
                    return this.t('field_registration_date_validation_required', { ns: patientManagementNamespace, defaultValue: "Date is Required" });
                }

                const selectedDate = new Date(val);
                selectedDate.setHours(0, 0, 0, 0);

                // Restriction 1: Registration year must be after 2000
                if (selectedDate.getFullYear() <= 2000) {
                    return this.t('field_registration_date_validation_min_year', { ns: patientManagementNamespace, defaultValue: "Registration year must be after 2000" });
                }

                // Restriction 2: Registration date cannot be before they were born
                let birthDate: Date | null = null;
                if (this.dob.value) {
                    birthDate = new Date(this.dob.value);
                } else if (this.age.value) {
                    const ageYears = parseInt(this.age.value) || 0;
                    const ageMonths = parseInt(this.ageMonths.value) || 0;
                    // birthDate = subMonths(subYears(new Date(), ageYears), ageMonths)
                    birthDate = subYears(new Date(), ageYears);
                    birthDate = subMonths(birthDate, ageMonths);
                }

                if (birthDate) {
                    birthDate.setHours(0, 0, 0, 0);
                    if (selectedDate < birthDate) {
                        return this.t('field_registration_date_validation_before_birth', { ns: patientManagementNamespace, defaultValue: "Registration date cannot be before patient's birth date" });
                    }
                }

                // Check if date is in the future
                const today = new Date();
                today.setHours(0, 0, 0, 0);

                if (selectedDate > today) {
                    return this.t('field_registration_date_validation_future', { ns: patientManagementNamespace, defaultValue: "Registration date cannot be in the future" });
                }

                return null;
            }
        });

        const now = new Date();
        const initialTimeValue: TimeValue = { hours: now.getHours(), minutes: now.getMinutes() };
        this.registrationTime = this.form.field<TimeValue | null>("registrationTime", initialTimeValue, {
            validator: (val) => {
                if (!val) return this.t('field_registration_time_validation_required', { ns: patientManagementNamespace, defaultValue: "Time is Required" });

                // If registration date is today, time cannot be in the future
                const regDate = this.registrationDate.value;
                if (regDate) {
                    const now = new Date();
                    const selectedDate = new Date(regDate);
                    const isToday =
                        selectedDate.getFullYear() === now.getFullYear() &&
                        selectedDate.getMonth() === now.getMonth() &&
                        selectedDate.getDate() === now.getDate();

                    if (isToday) {
                        const selectedMinutes = val.hours * 60 + val.minutes;
                        const currentMinutes = now.getHours() * 60 + now.getMinutes();
                        if (selectedMinutes > currentMinutes) {
                            return this.t('field_registration_time_validation_future', { ns: patientManagementNamespace, defaultValue: "Registration time cannot be in the future" });
                        }
                    }
                }

                return null;
            }
        });

        this.patientId = this.form.field<string>("patientId", "");
        this.name = this.form.field<string>("name", "", {
            validator: buildFullNameValidator({
                label: this.t('field_patient_name_label', { ns: patientManagementNamespace })
            }),
        });
        this.useDobField = this.form.field<boolean>("useDobField", true);
        this.dob = this.form.field<Date | null>("dob", null, {
            validator: (value: Date | null) => {
                // DOB is optional - only validate if a value is provided
                if (!value) {
                    return null; // No error if DOB is not provided
                }
                // If DOB is provided, validate it
                return buildPatientDobValidator({
                    isUpdate: this.parentStore.isUpdate,
                    minAgeYears: 0,
                    //createdAt: this.parentStore.isUpdate ? this.parentStore.patientDetails?.createdAt : undefined
                })(value);
            },
        });
        this.age = this.form.field<string>("age", "", {
            validator: (value: string) => {
                // Age (years) is always required
                return buildAgeValidator({
                    label: "Age (Years)",
                    minAge: PATIENT_MIN_AGE,
                    maxAge: PATIENT_MAX_AGE,
                })(value);
            },
        });
        this.ageMonths = this.form.field<string>("ageMonths", "", {
            validator: (value: string) => {
                if (!value) return null;
                const months = parseInt(value);
                if (isNaN(months) || months < 0 || months > 11) {
                    return "Months must be between 0 and 11";
                }
                return null;
            },
        });

        // Contact Info
        this.sameAsPhone = this.form.field<boolean>("sameAsPhone", false);
        this.phone = this.form.field<string>("phone", "", {
            validator: buildPhoneValidator({ label: this.t('field_primary_phone_label', { ns: patientManagementNamespace }) }),
        });
        this.whatsappNo = this.form.field<string>("whatsappNo", "", {
            validator: buildPhoneValidator({
                label: this.t('field_whatsapp_label', { ns: patientManagementNamespace }),
                required: () => false
            }),
        });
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
        this.occupation = this.form.field<string>("occupation", "", {
            validator: buildOccupationValidator({
                label: this.t('field_occupation_label', { ns: patientManagementNamespace }),
            }),
        });
        this.maritalStatus = this.form.field<string | null>("maritalStatus", null);

        // Address
        this.addressLine1 = this.form.field<string>("addressLine1", "", {
            validator: buildAddressLine1Validator({
                label: this.t('field_address_line1_label', { ns: patientManagementNamespace }),
            }),
            // REMOVE: validateOn: 'blur'
        });
        this.addressLine2 = this.form.field<string>("addressLine2", "", {
            validator: buildAddressLine2Validator({
                label: this.t('field_address_line2_label', { ns: patientManagementNamespace }),
            }),
        });
        this.city = this.form.field<string>("city", "", {
            validator: buildCityValidator({}),
        });
        this.state = this.form.field<string>("state", "", {
            validator: buildStateValidator({ required: () => false }),
        });
        this.country = this.form.field<string>("country", "India", {
            validator: buildCountryValidator({ required: () => false }),
        });
        this.pincode = this.form.field<string>("pincode", "", {
            validator: buildPincodeValidator({ required: () => false }),
        });

        // Husband Details
        this.husbandOccupation = this.form.field<string>("husbandOccupation", "", {
            validator: buildOccupationValidator({
                label: this.t('field_husband_occupation_label', { ns: patientManagementNamespace }),
            }),
        });
        this.husbandBloodType = this.form.field<BloodType | null>("husbandBloodGroup", null);

        this.husbandName = this.form.field<string>("husbandName", "", {
            validator: (val) => {
                const isMandatory = !!this.husbandOccupation.value?.trim() || !!this.husbandBloodType.value;
                return buildFullNameValidator({
                    label: this.t('field_husband_name_label', { ns: patientManagementNamespace }),
                    required: () => isMandatory
                })(val);
            },
        });

        // Medical Fields
        this.bloodType = this.form.field<BloodType | null>("bloodGroup", null);
        this.menstrualCycle = this.form.field<MenstrualCycle | null>("menstrualCycle", null);
        this.riskFactors = this.form.field<string>("riskFactors", "", {
            validator: buildStringValidator({
                required: () => false,
                label: this.t('field_risk_factors_label', { ns: patientManagementNamespace }),
                maxLength: PATIENT_RISK_FACTORS_MAX_LENGTH,
            }),
        });
        this.planOfManagement = this.form.field<string>("planOfManagement", "", {
            validator: buildStringValidator({
                required: () => false,
                label: this.t('field_plan_of_management_label', { ns: patientManagementNamespace }),
                maxLength: PATIENT_RISK_FACTORS_MAX_LENGTH,
            }),
        });
        this.basicComments = this.form.field<string>("basicComments", "", {
            validator: buildStringValidator({
                required: () => false,
                label: this.t('field_basic_comments_label', { ns: patientManagementNamespace }),
                maxLength: PATIENT_RISK_FACTORS_MAX_LENGTH,
            }),
        });
        this.pregnancyStatus = this.form.field<string | null>("pregnancyStatus", null);
        this.hasRisks = this.form.field<boolean>("hasRisks", false);
        this.consultantIncharge = this.form.field<string>("consultantIncharge", "", {
            validator: buildFullNameValidator({
                label: this.t('field_consultant_incharge_label', { ns: patientManagementNamespace }),
                required: () => false
            }),
        });

        this.emergencyContactName = this.form.field<string>("emergencyContactName", "", {
            validator: buildFullNameValidator({
                label: this.t('field_emergency_contact_name_label', { ns: patientManagementNamespace }),
                required: () => false
            }),
        });
        this.emergencyContactRelationship = this.form.field<string | null>("emergencyContactRelationship", null);
        this.emergencyContactPhone = this.form.field<string>("emergencyContactPhone", "", {
            validator: buildPhoneValidator({
                label: this.t('field_emergency_contact_phone_label', { ns: patientManagementNamespace }),
                required: () => false
            }),
        });

        this.accountCreatedBy = this.form.field<string | null>("accountCreatedBy", this.parentStore.isSelfRegistration ? "Self" : null);
        this.salutation = this.form.field<string | null>("salutation", "Ms");
        this.regMode = this.form.field<string | null>("regMode", this.parentStore.isSelfRegistration ? "Online" : null);

        this.authorize = this.form.field<boolean>("authorize", false, {
            validator: (val) => {
                if (this.parentStore.isSelfRegistration && !val) {
                    return this.t('field_consent_required', { ns: patientManagementNamespace, defaultValue: 'Please accept the consent' });
                }
                return null;
            }
        });
        this.agree = this.form.field<boolean>("agree", false, {
            validator: (val) => {
                if (this.parentStore.isSelfRegistration && !val) {
                    return this.t('field_consent_required', { ns: patientManagementNamespace, defaultValue: 'Please accept the consent for notification' });
                }
                return null;
            }
        });
        this.consentTimestamp = this.form.field<Date | null>("consentTimestamp", null);

        // OTP
        this.mobileOtp = this.form.field<string>("mobileOtp", "");
        this.emailOtp = this.form.field<string>("emailOtp", "");

    }
    //endregion

    //region Reactions
    private setupReactions(): void {
        // Auto-sync WhatsApp number with phone when checkbox is checked
        reaction(
            () => this.phone.value,
            (phoneValue) => {
                if (this.sameAsPhone.value) {
                    this.whatsappNo.set(phoneValue || "");
                }
            }
        );

        // Auto-check 'sameAsPhone' if WhatsApp matches Phone, uncheck otherwise
        reaction(
            () => this.whatsappNo.value,
            (whatsappValue) => {
                const phoneValue = (this.phone.value || "").trim();
                const currentWhatsapp = (whatsappValue || "").trim();

                if (currentWhatsapp && currentWhatsapp === phoneValue) {
                    if (!this.sameAsPhone.value) {
                        this.sameAsPhone.set(true);
                    }
                } else {
                    if (this.sameAsPhone.value) {
                        this.sameAsPhone.set(false);
                    }
                }
            }
        );

        // Auto-calculate age and handle disabled state when DOB changes
        reaction(
            () => this.dob.value,
            (dob) => {
                runInAction(() => {
                    if (dob) {
                        const { years, months } = calculateAgeWithMonths(dob);
                        this.age.value = years.toString();
                        this.ageMonths.value = months.toString();
                        this.age.setDisabled(true);
                        this.ageMonths.setDisabled(true);
                        this.age.error = undefined;
                        this.ageMonths.error = undefined;
                    } else {
                        this.age.value = this.manualAge;
                        this.ageMonths.value = this.manualAgeMonths;
                        this.age.setDisabled(false);
                        this.ageMonths.setDisabled(false);
                        this.age.error = undefined;
                        this.ageMonths.error = undefined;
                    }
                });
            },
            { fireImmediately: false } // Avoid immediate validation during store init
        );

        // Keep manualAge and manualAgeMonths in sync when Age is editable (DOB is null)
        reaction(
            () => ({ age: this.age.value, months: this.ageMonths.value }),
            ({ age, months }) => {
                if (!this.dob.value) {
                    this.manualAge = age;
                    this.manualAgeMonths = months;
                }
            }
        );

        // Re-validate registrationTime when registrationDate changes
        // (time validator checks if date is today — error must clear for past dates)
        reaction(
            () => this.registrationDate.value,
            () => {
                this.registrationTime.validate();
            }
        );

        // Re-validate registrationDate when DOB or Age changes
        reaction(
            () => ({
                dob: this.dob.value,
                age: this.age.value,
                ageMonths: this.ageMonths.value
            }),
            () => {
                this.registrationDate.validate();
            }
        );

        // Auto-set salutation to "Mrs" when marital status is anything other than "Single"
        reaction(
            () => this.maritalStatus.value,
            (maritalStatus) => {
                if (this.parentStore.initDataState.isLoading) return;

                if (maritalStatus) {
                    if (maritalStatus.toLowerCase() === "single") {
                        this.salutation.set("Ms");
                    } else {
                        this.salutation.set("Mrs");
                    }
                }
            }
        );

        // Re-validate husbandName when occupation or blood group changes
        reaction(
            () => ({
                occupation: this.husbandOccupation.value,
                bloodType: this.husbandBloodType.value
            }),
            () => {
                this.husbandName.validate();
            }
        );

        // Re-validate emergency contact group when any of its fields change
        reaction(
            () => ({
                name: this.emergencyContactName.value,
                relationship: this.emergencyContactRelationship.value,
                phone: this.emergencyContactPhone.value
            }),
            () => {
                this.parentStore.validateEmergencyContactGroup();
            }
        );
    }
    //endregion

    //region Age Warning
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

        if (age < 5 && age >= 0) {
            return "Age is below 5 years. Please verify. OB-GYN registration may not be applicable for this age group.";
        }
        if (age < 10 && age >= 5) {
            return "Age is below 10 years. Please verify before proceeding.";
        }
        if (age > 90 && age <= 100) {
            return "Age is above 90 years. Please verify before proceeding.";
        }
        return null;
    }
    //endregion

    //region Upsert Request
    getUpsertRequest(): PatientUpsertReq {
        // Helper function to convert empty strings to null
        const toOptionalString = (value: string): string | null => {
            const trimmed = value?.trim() || '';
            return trimmed === '' ? null : trimmed;
        };

        // Only send DOB if the user explicitly entered it — never compute from age
        const dobValue: Date | null = this.dob.value;
        const ageYearsValue = this.age.value ? parseInt(this.age.value) : null;
        const ageMonthsValue = this.ageMonths.value ? parseInt(this.ageMonths.value) : 0;

        const rawData = {
            // Basic Info
            hospitalNo: this.hospitalNo.value?.trim() || undefined,
            branch: this.branch.value?.name || "",
            branchId: this.branch.value?.branchId,
            regDate: formatLocalDateIso(this.registrationDate.value || new Date()),
            regTime: formatTimeIso(this.registrationTime.value) || "00:00",
            name: this.name.value,
            dob: dobValue ? formatLocalDateIso(dobValue) : null,
            ageInYears: ageYearsValue,
            ageInMonths: ageMonthsValue,

            // Contact Info
            phone: this.phone.value,
            whatsappNo: toOptionalString(this.whatsappNo.value),
            phoneSecondary: toOptionalString(this.phoneSecondary.value),
            email: toOptionalString(this.email.value),
            occupation: toOptionalString(this.occupation.value),
            maritalStatus: this.maritalStatus.value,

            // Address
            addressLine1: this.addressLine1.value,
            addressLine2: toOptionalString(this.addressLine2.value),
            city: this.city.value,
            state: this.state.value,
            country: toOptionalString(this.country.value),
            pincode: toOptionalString(this.pincode.value || ""),

            // Husband Details
            husbandName: toOptionalString(this.husbandName.value),
            husbandOccupation: toOptionalString(this.husbandOccupation.value),
            husbandBloodGroup: this.husbandBloodType.value?.group?.value,
            husbandBloodRhFactor: this.husbandBloodType.value?.rhFactor?.value,

            // Medical Details
            bloodGroup: this.bloodType.value?.group?.value,
            bloodRhFactor: this.bloodType.value?.rhFactor?.value,
            menstrualCycle: this.menstrualCycle.value?.value,
            hasRisks: this.hasRisks.value,
            riskFactors: toOptionalString(this.riskFactors.value),
            planOfManagement: toOptionalString(this.planOfManagement.value),
            basicComments: toOptionalString(this.basicComments.value),
            pregnancyStatus: this.pregnancyStatus.value,
            consultantIncharge: toOptionalString(this.consultantIncharge.value),

            // Emergency Contact
            emergencyContactName: toOptionalString(this.emergencyContactName.value),
            emergencyContactRelationship: this.emergencyContactRelationship.value,
            emergencyContactPhone: toOptionalString(this.emergencyContactPhone.value),

            // Account and Salutation
            accountCreatedBy: this.accountCreatedBy.value,
            salutation: this.salutation.value,
            regMode: this.regMode.value,
            authorize: this.authorize.value,
            agree: this.agree.value,
            profilePictureUrl: toOptionalString(this.parentStore.patientDetails?.profilePictureUrl || ""),
            isActive: this.parentStore.patientDetails?.isActive ?? true,
            inactivatedAt: this.parentStore.patientDetails?.inactivatedAt,
            inactivatedReason: toOptionalString(this.parentStore.patientDetails?.inactivatedReason || ""),
            facilityId: facilityConfig.facilityId,
        };
        return PatientUpsertReqSchema.parse(rawData);
    }
    //endregion

    //region Form Actions
    onSameAsPhoneChange(checked: boolean): void {
        this.sameAsPhone.set(checked);
        if (checked) {
            const phoneValue = (this.phone.value || "").trim();
            if (!phoneValue) {
                const msg = this.parentStore.t('field_whatsapp_action_error_enter_phone_first', { ns: patientManagementNamespace });
                toast.error(msg);
                this.sameAsPhone.set(false);
                return;
            }
            this.whatsappNo.set(phoneValue);
        } else {
            this.whatsappNo.set("");
        }
    }



    onToggleDobAgeField(): void {
        this.useDobField.set(!this.useDobField.value);
    }
    //endregion

    //region Populate Form
    //region Validation Helpers
    getEmptyMandatoryFields(): string[] {
        const emptyFields: string[] = [];
        const t = this.t;

        // Basic Info

        if (!this.parentStore.isSelfRegistration && !this.branch.value) {
            emptyFields.push("Branch");
        }
        if (!this.registrationDate.value) {
            emptyFields.push("Registration Date");
        }
        if (!this.registrationTime.value) {
            emptyFields.push("Registration Time");
        }
        if (!this.name.value?.trim()) {
            emptyFields.push(t('field_patient_name_label', { ns: patientManagementNamespace, defaultValue: 'Patient Name' }));
        }
        if (!this.age.value?.trim()) {
            emptyFields.push(t('field_age_years_label', { ns: patientManagementNamespace, defaultValue: 'Age (Years)' }));
        }
        if (!this.phone.value?.trim()) {
            emptyFields.push(t('field_primary_phone_label', { ns: patientManagementNamespace, defaultValue: 'Phone Number' }));
        }

        const isHusbandNameMandatory = !!this.husbandOccupation.value?.trim() || !!this.husbandBloodType.value;
        if (isHusbandNameMandatory && !this.husbandName.value?.trim()) {
            emptyFields.push(t('field_husband_name_label', { ns: patientManagementNamespace, defaultValue: 'Husband/Partner Name' }));
        }

        // Address
        if (!this.addressLine1.value?.trim()) {
            emptyFields.push(t('field_address_line1_label', { ns: patientManagementNamespace, defaultValue: 'Address Line 1' }));
        }
        if (!this.city.value?.trim()) {
            emptyFields.push(t('field_city_label', { ns: patientManagementNamespace, defaultValue: 'City' }));
        }

        // Consent (Self-registration only)
        if (this.parentStore.isSelfRegistration) {
            if (!this.authorize.value) {
                emptyFields.push("Data Processing Consent");
            }
            if (!this.agree.value) {
                emptyFields.push("Communication Consent");
            }
        }

        return emptyFields;
    }
    //endregion

    populateForm(): void {
        if (!this.parentStore.patientDetails) {
            this.form.captureInitialState();
            return;
        }
        const patientDetails = this.parentStore.patientDetails;

        // Basic Info
        this.hospitalNo.set(patientDetails.hospitalNo || "");

        const selectedBranch = this.parentStore.branchOptions.find(b =>
            (patientDetails.branchId && b.branchId === patientDetails.branchId) ||
            (patientDetails.branchName && b.name === patientDetails.branchName)
        );
        this.branch.set(selectedBranch || null);

        // Set Registration Date from regDate
        if (patientDetails.regDate) {
            this.registrationDate.set(new Date(patientDetails.regDate));
        } else if (patientDetails.createdAt) {
            // Fallback to createdAt if regDate is not available
            this.registrationDate.set(patientDetails.createdAt);
        }

        // Set Registration Time from regTime
        if (patientDetails.regTime) {
            const [hours, minutes] = patientDetails.regTime.split(':').map(Number);
            this.registrationTime.set({
                hours: hours,
                minutes: minutes
            });
        } else if (patientDetails.createdAt) {
            // Fallback to createdAt if regTime is not available
            this.registrationTime.set({
                hours: patientDetails.createdAt.getHours(),
                minutes: patientDetails.createdAt.getMinutes()
            });
        }

        // patientId is readonly when updating; keep value empty so placeholder shows
        if (patientDetails.patientId) {
            this.patientId.set("");
            this.patientId.setDisabled(true);
        } else {
            this.patientId.setDisabled(false);
        }
        this.name.set(patientDetails.name);

        // Set DOB and Age
        if (patientDetails.dob) {
            this.dob.set(patientDetails.dob);
            // Reaction will handle age.set and disabling
        } else if (patientDetails.ageInYears != null) {
            this.dob.set(null);
            this.manualAge = patientDetails.ageInYears?.toString() ?? "";
            this.manualAgeMonths = patientDetails.ageInMonths?.toString() ?? "";
            this.age.set(this.manualAge);
            this.ageMonths.set(this.manualAgeMonths);
            this.age.setDisabled(false);
            this.ageMonths.setDisabled(false);
        }

        this.phone.set(patientDetails.phone);

        // Check if WhatsApp is same as phone
        const isSameAsPhone = patientDetails.whatsappNo === patientDetails.phone;
        this.sameAsPhone.set(isSameAsPhone);
        this.whatsappNo.set(patientDetails.whatsappNo || "");

        this.phoneSecondary.set(patientDetails.phoneSecondary || "");
        this.email.set(patientDetails.email || "");
        this.occupation.set(patientDetails.occupation || "");

        // Address
        this.addressLine1.set(patientDetails.addressLine1);
        this.addressLine2.set(patientDetails.addressLine2 || "");
        this.city.set(patientDetails.city);
        this.state.set(patientDetails.state || "");
        this.country.set(patientDetails.country || "");
        this.pincode.set(patientDetails.pincode || "");

        // Husband Details
        this.husbandName.set(patientDetails.husbandName || "");
        this.husbandOccupation.set(patientDetails.husbandOccupation || "");
        if (patientDetails.husbandBloodGroup && patientDetails.husbandBloodRhFactor) {
            const husbandBloodGroup: BloodType | null = BloodType.fromGroupAndRh(
                patientDetails.husbandBloodGroup,
                patientDetails.husbandBloodRhFactor
            );
            this.husbandBloodType.set(husbandBloodGroup);
        }

        // Medical Details
        if (patientDetails.bloodGroup && patientDetails.bloodRhFactor) {
            const bloodGroup: BloodType | null = BloodType.fromGroupAndRh(
                patientDetails.bloodGroup,
                patientDetails.bloodRhFactor
            );
            this.bloodType.set(bloodGroup);
        }
        this.menstrualCycle.set(patientDetails.menstrualCycle);
        this.hasRisks.set(patientDetails.hasRisks ?? false);
        this.riskFactors.set(patientDetails.riskFactors || "");
        this.planOfManagement.set(patientDetails.planOfManagement || "");
        this.basicComments.set(patientDetails.basicComments || "");
        this.pregnancyStatus.set(patientDetails.pregnancyStatus?.value || (patientDetails.pregnancyStatus as unknown as string) || null);
        this.consultantIncharge.set(patientDetails.consultantIncharge || "");

        // Emergency Contact
        this.emergencyContactName.set(patientDetails.emergencyContactName || "");
        this.emergencyContactRelationship.set(patientDetails.emergencyContactRelationship);
        this.emergencyContactPhone.set(patientDetails.emergencyContactPhone || "");

        // Marital Status, Account Created By, and Salutation
        this.maritalStatus.set(patientDetails.maritalStatus || null);
        // this.accountCreatedBy.set(patientDetails.accountCreatedBy || null);
        this.salutation.set(patientDetails.salutation || null);
        this.regMode.set(patientDetails.regMode || null);

        this.form.captureInitialState();
    }
}