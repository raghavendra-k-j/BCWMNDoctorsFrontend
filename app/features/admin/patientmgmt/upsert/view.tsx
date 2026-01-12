import { BloodType } from "@/domain/common/models/blood-type";
import { formatCountdown } from "@/features/shared/utils/time-format";
import { MenstrualCycle } from "@/domain/common/models/menstrual-cycle";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { FormCard, FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { UnsavedChangesGuard } from "@/features/shared/components/unsaved/unsaved-changes-guard";
import { patientManagementNamespace } from '@/i18n/namespaces';
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { ActionableFieldLabel, Field, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field";
import { PhoneFormField } from "@/ui/components/phone-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { OtpFormField } from "@/ui/components/otp-field/otp-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/ui/components/input-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select/select";
import { Input } from "@/ui/components/input/input";
import { digitsOnlyFormatter } from "@/ui/input-formatters";
import { sentenceTextFormatter } from "@/ui/input-formatters/base-formatters";
import { addressFormatter, emailFormatter, locationFormatter, personNameFormatter } from "@/ui/input-formatters/identity-formatters";
import { hospitalNumberFormatter } from "@/ui/input-formatters/patient-formatters";
import { Observer } from "mobx-react-lite";
import { useEffect } from "react";
import { ProfilePictureUpload } from "./profile-picture";
import { PatientUpsertContext, PatientUpsertStore, usePatientUpsertStore } from "./store";
import { Checkbox } from "@/ui/components/checkbox";
import { Button } from "@/ui/components/button";
import { CheckCircle } from "lucide-react";

//region Main Form
export default function PatientUpsertView({ store }: { store: PatientUpsertStore }) {
    useEffect(() => {
        if (store.initDataState.isInit) {
            store.loadInitData();
        }
    }, []);


    return (
        <Observer>
            {() => {
                if (store.initDataState.isLoading) {
                    return (<AdminPageLoader />);
                }
                else if (store.initDataState.isError) {
                    const appError = store.initDataState.error;
                    return (<AdminPageError
                        appError={appError}
                        onRetry={() => store.loadInitData()}
                    />);
                }
                else if (store.initDataState.isLoaded) {
                    return (<PatientUpsertContext.Provider value={store}>
                        <UnsavedChangesGuard hasUnsavedChanges={() => store.hasUnsavedChanges}>
                            <FormCard className="divide-y divide-default">
                                <BasicInformation />
                                <AddressInformation />
                                {(store.isUpdate || !store.isUpdate) && store.formStore.maritalStatus.value === "Married" && <HusbandInformation />}
                                {(store.isUpdate || store.isSelfRegistration) && <MedicalInformation />}
                                <EmergencyContactInformation />
                                {store.isSelfRegistration && <ConsentInformation />}
                                {store.isSelfRegistration && (
                                    <div className="p-4 lg:p-6 flex justify-end gap-3 bg-gray-50 ">
                                        <Button
                                            onClick={() => store.savePatient()}
                                            disabled={!store.isMobileVerified || (!!store.formStore.email.value && !store.isEmailVerified)}
                                        >
                                            Complete Registration
                                        </Button>
                                    </div>
                                )}
                            </FormCard>
                        </UnsavedChangesGuard>
                    </PatientUpsertContext.Provider>);
                }
                return null;
            }}
        </Observer>
    );
}
//endregion

function BasicInformation() {
    const store = usePatientUpsertStore();
    const t = store.t;
    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>{t('upsert_section_basic_info', { ns: patientManagementNamespace })}</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="p-4 lg:p-6">
                <div className="flex flex-col gap-6">

                    {(store.isUpdate || store.isSelfRegistration) && (
                        <div className="flex justify-center w-full">
                            <ProfilePictureUpload />
                        </div>
                    )}

                    <div className="flex-1 min-w-0 @container">

                        <div className="grid grid-cols-1 @[600px]:grid-cols-2 @[1024px]:grid-cols-12 gap-4 lg:gap-6">
                            <SelectFormField
                                id="input-branch"
                                label="Branch"
                                placeholder="Select Branch"
                                field={store.formStore.branch}
                                options={store.branchOptions}
                                optionValue={(option: string) => option}
                                optionLabel={(option: string) => option}
                                className="@[1024px]:col-span-3"
                                required
                            />

                            <TextFormField
                                id="input-hospital-no"
                                label={t('field_hospital_number_label', { ns: patientManagementNamespace })}
                                placeholder={t('field_hospital_number_placeholder', { ns: patientManagementNamespace })}
                                field={store.formStore.hospitalNo}
                                inputFormatters={[hospitalNumberFormatter()]}
                                className="@[1024px]:col-span-3"
                            />

                            {!store.isUpdate && (
                                <>
                                    <DateFormField
                                        id="input-registration-date"
                                        label="Registration Date"
                                        placeholder="Select registration date"
                                        field={store.formStore.registrationDate}
                                        className="@[1024px]:col-span-3"
                                        required
                                    />
                                    <TextFormField
                                        id="input-registration-time"
                                        label="Registration Time"
                                        placeholder="HH:MM"
                                        field={store.formStore.registrationTime}
                                        className="@[1024px]:col-span-3"
                                        required
                                    />
                                </>
                            )}


                            <div className="@[600px]:col-span-2 @[1024px]:col-span-12 grid grid-cols-1 @[600px]:grid-cols-2 @[1024px]:grid-cols-12 gap-4 lg:gap-6">
                                {store.isSelfRegistration && (
                                    <SelectFormField
                                        id="input-account-created-by"
                                        label={t('field_account_created_by_label', { ns: patientManagementNamespace })}
                                        placeholder={t('field_account_created_by_placeholder', { ns: patientManagementNamespace })}
                                        field={store.formStore.accountCreatedBy}
                                        options={store.accountCreatedByOptions}
                                        optionValue={(option: string) => option}
                                        optionLabel={(option: string) => option}
                                        className="@[1024px]:col-span-3"
                                        clearable={true}
                                    />
                                )}

                                <Field className={store.isSelfRegistration ? "@[1024px]:col-span-3" : "@[1024px]:col-span-4"}>
                                    <FieldLabel htmlFor="input-name">
                                        {t('field_patient_name_label', { ns: patientManagementNamespace })}
                                        <FieldReqMark />
                                    </FieldLabel>
                                    <InputGroup className="h-10">
                                        <InputGroupAddon className="p-0 overflow-hidden w-[100px] border-r border-default">
                                            <Observer>
                                                {() => (
                                                    <Select
                                                        value={store.formStore.salutation.value || undefined}
                                                        onValueChange={(val) => store.formStore.salutation.set(val)}
                                                        disabled={store.formStore.salutation.isDisabled}
                                                    >
                                                        <SelectTrigger className="border-0 shadow-none focus:ring-0 rounded-none h-full bg-transparent px-3">
                                                            <SelectValue placeholder={t('field_salutation_placeholder', { ns: patientManagementNamespace })} />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {store.salutationOptions.map(opt => (
                                                                <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                )}
                                            </Observer>
                                        </InputGroupAddon>
                                        <Observer>
                                            {() => (
                                                <InputGroupInput
                                                    id="input-name"
                                                    placeholder={t('field_patient_name_placeholder', { ns: patientManagementNamespace })}
                                                    value={store.formStore.name.value}
                                                    onChange={(e) => store.formStore.name.set(e.target.value)}
                                                    onBlur={() => store.formStore.name.touch()}
                                                    disabled={store.formStore.name.isDisabled}
                                                    className="h-full"
                                                // inputFormatters={[personNameFormatter()]}
                                                />
                                            )}
                                        </Observer>
                                    </InputGroup>
                                    <Observer>
                                        {() => (
                                            <div className="flex flex-col gap-1">
                                                {store.formStore.salutation.errorMessage && <FieldError errors={[{ message: store.formStore.salutation.errorMessage }]} />}
                                                {store.formStore.name.errorMessage && <FieldError errors={[{ message: store.formStore.name.errorMessage }]} />}
                                            </div>
                                        )}
                                    </Observer>
                                </Field>

                                <DateFormField
                                    id="input-dob"
                                    label={t('field_dob_label', { ns: patientManagementNamespace })}
                                    placeholder={t('field_dob_placeholder', { ns: patientManagementNamespace })}
                                    field={store.formStore.dob}
                                    className={store.isSelfRegistration ? "@[1024px]:col-span-3" : "@[1024px]:col-span-4"}
                                />

                                <TextFormField
                                    id="input-age"
                                    label={t('field_age_label', { ns: patientManagementNamespace })}
                                    placeholder={t('field_age_placeholder', { ns: patientManagementNamespace })}
                                    field={store.formStore.age}
                                    inputFormatters={[digitsOnlyFormatter()]}
                                    className={store.isSelfRegistration ? "@[1024px]:col-span-3" : "@[1024px]:col-span-4"}
                                    required
                                />
                            </div>


                            <div className="@[600px]:col-span-2 @[1024px]:col-span-6">
                                <Observer>
                                    {() => (
                                        <div className="space-y-2">
                                            <div className="flex gap-2 items-start">
                                                <div className="flex-1">
                                                    <PhoneFormField
                                                        id="input-phone"
                                                        label={t('field_primary_phone_label', { ns: patientManagementNamespace })}
                                                        placeholder={t('field_primary_phone_placeholder', { ns: patientManagementNamespace })}
                                                        field={store.formStore.phone}
                                                        required
                                                    />
                                                </div>
                                                {store.isSelfRegistration && !store.isMobileVerified && (
                                                    <div className="mt-6">
                                                        {!store.isMobileOtpSent ? (
                                                            <Button
                                                                onClick={() => store.startOtpTimer()}
                                                                disabled={!store.formStore.phone.value}
                                                                type="button"
                                                                variant="outline"
                                                                className="shrink-0"
                                                            >
                                                                Send OTP
                                                            </Button>
                                                        ) : (
                                                            !store.canResendMobile ? (
                                                                <span className="text-xs font-medium text-secondary-500 whitespace-nowrap">
                                                                    Resend in {formatCountdown(store.otpTimer, { isShort: true })}
                                                                </span>
                                                            ) : (
                                                                <Button
                                                                    onClick={() => store.resendOtp()}
                                                                    type="button"
                                                                    variant="link"
                                                                    size="sm"
                                                                    className="h-auto p-0 text-primary-600 hover:text-primary-700 font-medium"
                                                                >
                                                                    Resend Code
                                                                </Button>
                                                            )
                                                        )}
                                                    </div>
                                                )}
                                                {store.isSelfRegistration && store.isMobileVerified && (
                                                    <div className="mt-8">
                                                        <CheckCircle className="size-6 text-green-600" />
                                                    </div>
                                                )}
                                            </div>

                                            {store.isSelfRegistration && store.isMobileOtpSent && !store.isMobileVerified && (
                                                <div className="animate-in fade-in slide-in-from-top-2 flex flex-col gap-2">
                                                    <OtpFormField
                                                        id="input-mobile-otp"
                                                        label="Mobile OTP"
                                                        field={store.formStore.mobileOtp}
                                                        onComplete={() => store.verifyMobileOtp()}
                                                        required
                                                    />
                                                    <div className="flex justify-end mt-1">
                                                        <Button
                                                            onClick={(e) => { e.preventDefault(); store.verifyMobileOtp(); }}
                                                            disabled={store.formStore.mobileOtp.value.length !== 6}
                                                            size="sm"
                                                            className="bg-green-600 hover:bg-green-700 text-white"
                                                        >
                                                            Verify
                                                        </Button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </Observer>
                            </div>
                            <div className="@[600px]:col-span-2 @[1024px]:col-span-6">
                                <div className="flex items-start justify-between mb-1.5">
                                    <label htmlFor="input-whatsapp-number" className="text-sm font-medium text-gray-700">
                                        {t('field_whatsapp_label', { ns: patientManagementNamespace })}
                                    </label>
                                    <Observer>
                                        {() => (
                                            <div className="flex items-center gap-2">
                                                <Checkbox
                                                    id="same-as-phone"
                                                    checked={store.formStore.sameAsPhone.value}
                                                    onCheckedChange={(checked) =>
                                                        store.formStore.onSameAsPhoneChange(!!checked)
                                                    }
                                                />
                                                <label
                                                    htmlFor="same-as-phone"
                                                    className="text-sm font-medium text-primary hover:underline cursor-pointer select-none whitespace-nowrap"
                                                >
                                                    {t('field_whatsapp_action_same_as_phone', { ns: patientManagementNamespace })}
                                                </label>
                                            </div>
                                        )}
                                    </Observer>
                                </div>
                                <PhoneFormField
                                    id="input-whatsapp-number"
                                    label="" // Empty label since we're handling it above
                                    placeholder={t('field_whatsapp_placeholder', { ns: patientManagementNamespace })}
                                    field={store.formStore.whatsappNo}
                                />
                            </div>

                            <PhoneFormField
                                id="input-phone-secondary"
                                label={t('field_secondary_phone_label', { ns: patientManagementNamespace })}
                                placeholder={t('field_secondary_phone_placeholder', { ns: patientManagementNamespace })}
                                field={store.formStore.phoneSecondary}
                                className="@[600px]:col-span-2 @[1024px]:col-span-6"
                            />

                            <div className="@[600px]:col-span-2 @[1024px]:col-span-6">
                                <Observer>
                                    {() => (
                                        <div className="space-y-2">
                                            <div className="flex gap-2 items-start">
                                                <div className="flex-1">
                                                    <TextFormField
                                                        id="input-email"
                                                        label={t('field_email_label', { ns: patientManagementNamespace })}
                                                        placeholder={t('field_email_placeholder', { ns: patientManagementNamespace })}
                                                        field={store.formStore.email}
                                                        inputFormatters={[emailFormatter()]}
                                                        disabled={store.isSelfRegistration && store.isEmailVerified}
                                                    />
                                                </div>
                                                {store.isSelfRegistration && store.formStore.email.value && !store.isEmailVerified && (
                                                    <div className="mt-8">
                                                        {!store.isEmailOtpSent ? (
                                                            <Button
                                                                onClick={() => store.startEmailOtpTimer()}
                                                                disabled={!!store.formStore.email.error}
                                                                type="button"
                                                                variant="outline"
                                                                className="shrink-0"
                                                            >
                                                                Send OTP
                                                            </Button>
                                                        ) : (
                                                            !store.canResendEmail ? (
                                                                <span className="text-xs font-medium text-secondary-500 whitespace-nowrap">
                                                                    Resend in {formatCountdown(store.emailOtpTimer, { isShort: true })}
                                                                </span>
                                                            ) : (
                                                                <Button
                                                                    onClick={() => store.resendEmailOtp()}
                                                                    type="button"
                                                                    variant="link"
                                                                    size="sm"
                                                                    className="h-auto p-0 text-primary-600 hover:text-primary-700 font-medium"
                                                                >
                                                                    Resend Code
                                                                </Button>
                                                            )
                                                        )}
                                                    </div>
                                                )}
                                                {store.isSelfRegistration && store.isEmailVerified && (
                                                    <div className="mt-8">
                                                        <CheckCircle className="size-6 text-green-600" />
                                                    </div>
                                                )}
                                            </div>

                                            {store.isSelfRegistration && store.isEmailOtpSent && !store.isEmailVerified && (
                                                <div className="animate-in fade-in slide-in-from-top-2 flex flex-col gap-2">
                                                    <OtpFormField
                                                        id="input-email-otp"
                                                        label="Email OTP"
                                                        field={store.formStore.emailOtp}
                                                        onComplete={() => store.verifyEmailOtp()}
                                                        required
                                                    />
                                                    <div className="flex justify-end mt-1">
                                                        <Button
                                                            onClick={(e) => { e.preventDefault(); store.verifyEmailOtp(); }}
                                                            disabled={store.formStore.emailOtp.value.length !== 6}
                                                            size="sm"
                                                            className="bg-green-600 hover:bg-green-700 text-white"
                                                        >
                                                            Verify
                                                        </Button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </Observer>
                            </div>
                            <div className="@[600px]:col-span-2 @[1024px]:col-span-12 grid grid-cols-1 @[600px]:grid-cols-2 @[1024px]:grid-cols-12 gap-4 lg:gap-6">
                                <TextFormField
                                    id="input-occupation"
                                    label={t('field_occupation_label', { ns: patientManagementNamespace })}
                                    placeholder={t('field_occupation_placeholder', { ns: patientManagementNamespace })}
                                    field={store.formStore.occupation}
                                    className="@[1024px]:col-span-6"
                                    inputFormatters={[
                                        sentenceTextFormatter()
                                    ]}
                                />
                                <SelectFormField
                                    id="input-marital-status"
                                    label="Marital Status"
                                    placeholder="Select Marital Status"
                                    field={store.formStore.maritalStatus}
                                    options={store.maritalStatusOptions}
                                    optionValue={(option: string) => option}
                                    optionLabel={(option: string) => option}
                                    className="@[1024px]:col-span-6"
                                    clearable={true}
                                />
                            </div>
                        </div>

                    </div>
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}

//region Address Information
function AddressInformation() {
    const store = usePatientUpsertStore();
    const t = store.t;
    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>{t('upsert_section_address', { ns: patientManagementNamespace })}</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="p-4 lg:p-6">
                <div className="flex-1 min-w-0 @container">
                    <div className="grid grid-cols-1 @[600px]:grid-cols-2 @[1024px]:grid-cols-12 gap-4 lg:gap-6">
                        <TextFormField
                            id="input-address-line1"
                            label={t('field_address_line1_label', { ns: patientManagementNamespace })}
                            placeholder={t('field_address_line1_placeholder', { ns: patientManagementNamespace })}
                            field={store.formStore.addressLine1}
                            required
                            inputFormatters={[addressFormatter()]}
                            className="@[600px]:col-span-2 @[1024px]:col-span-12"
                        />
                        <TextFormField
                            id="input-address-line2"
                            label={t('field_address_line2_label', { ns: patientManagementNamespace })}
                            placeholder={t('field_address_line2_placeholder', { ns: patientManagementNamespace })}
                            field={store.formStore.addressLine2}
                            inputFormatters={[addressFormatter()]}
                            className="@[600px]:col-span-2 @[1024px]:col-span-12"
                        />
                        <TextFormField
                            id="input-city"
                            label={t('field_city_label', { ns: patientManagementNamespace })}
                            placeholder={t('field_city_placeholder', { ns: patientManagementNamespace })}
                            field={store.formStore.city}
                            required
                            inputFormatters={[locationFormatter()]}
                            className="@[600px]:col-span-1 @[1024px]:col-span-6"
                        />
                        <TextFormField
                            id="input-state"
                            label={t('field_state_label', { ns: patientManagementNamespace })}
                            placeholder={t('field_state_placeholder', { ns: patientManagementNamespace })}
                            field={store.formStore.state}
                            required
                            inputFormatters={[locationFormatter()]}
                            className="@[600px]:col-span-1 @[1024px]:col-span-6"
                        />
                        <TextFormField
                            id="input-country"
                            label={t('field_country_label', { ns: patientManagementNamespace })}
                            placeholder={t('field_country_placeholder', { ns: patientManagementNamespace })}
                            field={store.formStore.country}
                            required
                            inputFormatters={[locationFormatter()]}
                            className="@[600px]:col-span-1 @[1024px]:col-span-6"
                        />
                        <TextFormField
                            id="input-pincode"
                            label={t('field_pincode_label', { ns: patientManagementNamespace })}
                            placeholder={t('field_pincode_placeholder', { ns: patientManagementNamespace })}
                            field={store.formStore.pincode}
                            required
                            inputFormatters={[digitsOnlyFormatter()]}
                            className="@[600px]:col-span-1 @[1024px]:col-span-6"
                        />
                    </div>
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}
//endregion



//region Husband Information
function HusbandInformation() {
    const store = usePatientUpsertStore();
    const t = store.t;
    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>Husband/Partner Information</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="grid grid-cols-1 @[600px]:grid-cols-2 @[1024px]:grid-cols-12 gap-4 p-4 lg:p-6 @container">
                <TextFormField
                    id="input-husband-name"
                    label="Enter Husband/Partner Name"
                    placeholder={t('field_husband_name_placeholder', { ns: patientManagementNamespace })}
                    field={store.formStore.husbandName}
                    inputFormatters={[personNameFormatter()]}
                    className="@[600px]:col-span-2 @[1024px]:col-span-6"
                />
                <TextFormField
                    id="input-husband-occupation"
                    label="Enter Husband/Partner Occupation"
                    placeholder={t('field_husband_occupation_placeholder', { ns: patientManagementNamespace })}
                    field={store.formStore.husbandOccupation}
                    className="@[600px]:col-span-2 @[1024px]:col-span-6"
                    inputFormatters={[
                        sentenceTextFormatter()
                    ]}
                />
                <SelectFormField
                    id="input-husband-blood-group"
                    label="Select Husband/Partner Blood Group"
                    placeholder={t('field_husband_blood_group_placeholder', { ns: patientManagementNamespace })}
                    field={store.formStore.husbandBloodType}
                    className="@[600px]:col-span-2 @[1024px]:col-span-6"
                    options={BloodType.values}
                    optionValue={(option: BloodType) => option.value}
                    optionLabel={(option: BloodType) => option.label}
                    clearable={true}
                />
            </FormSectionContent>
        </FormCardSection>
    );
}
//endregion

//region Medical Information
//region Medical Information
function MedicalInformation() {
    const store = usePatientUpsertStore();
    const t = store.t;
    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>{t('upsert_section_medical_info', { ns: patientManagementNamespace })}</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="p-4 lg:p-6 @container">
                <div className="grid grid-cols-1 @[600px]:grid-cols-2 @[1024px]:grid-cols-12 gap-4 lg:gap-6">
                    <SelectFormField
                        id="input-blood-group"
                        label={t('field_blood_group_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_blood_group_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.bloodType}
                        className="@[1024px]:col-span-6"
                        options={BloodType.values}
                        optionValue={(option: BloodType) => option.value}
                        optionLabel={(option: BloodType) => option.label}
                    />
                    <SelectFormField
                        id="input-menstrual-cycle"
                        label={t('field_menstrual_cycle_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_menstrual_cycle_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.menstrualCycle}
                        className="@[1024px]:col-span-6"
                        options={MenstrualCycle.values}
                        optionValue={(option: MenstrualCycle) => option.value}
                        optionLabel={(option: MenstrualCycle) => option.label}
                    />

                    <TextareaFormField
                        rows={2}
                        id="input-basic-comments"
                        label={t('field_basic_comments_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_basic_comments_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.basicComments}
                        className="@[600px]:col-span-2 @[1024px]:col-span-12"
                        inputFormatters={[
                            sentenceTextFormatter()
                        ]}
                    />
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}
//endregion
//endregion

//region Emergency Contact Information
function EmergencyContactInformation() {
    const store = usePatientUpsertStore();
    const t = store.t;
    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>{t('upsert_section_emergency_contact', { ns: patientManagementNamespace })}</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="p-4 lg:p-6 @container">
                <Observer>
                    {() => {
                        if (!store.emergencyContactGroupError) {
                            return null;
                        }
                        return (<FieldError className="mb-2" errors={[{ message: store.emergencyContactGroupError }]} />);
                    }}
                </Observer>
                <div className="grid grid-cols-1 @[600px]:grid-cols-2 @[1024px]:grid-cols-12 gap-4">
                    <TextFormField
                        id="input-emergency-contact-name"
                        label={t('field_emergency_contact_name_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_emergency_contact_name_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.emergencyContactName}
                        inputFormatters={[personNameFormatter()]}
                        className="@[1024px]:col-span-4"
                    />
                    <SelectFormField
                        id="input-emergency-contact-relationship"
                        label={t('field_emergency_contact_relation_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_emergency_contact_relation_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.emergencyContactRelationship}
                        options={store.emergencyContactRelationships}
                        optionValue={(option: string) => option}
                        optionLabel={(option: string) => option}
                        className="@[1024px]:col-span-4"
                        clearable={true}
                    />
                    <PhoneFormField
                        id="input-emergency-contact-phone"
                        label={t('field_emergency_contact_phone_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_emergency_contact_phone_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.emergencyContactPhone}
                        className="@[600px]:col-span-2 @[1024px]:col-span-4"
                    />
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}
//endregion

//region Consent Information
function ConsentInformation() {
    const store = usePatientUpsertStore();
    const t = store.t;
    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>{t('upsert_section_consent', { ns: patientManagementNamespace })}</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="p-4 lg:p-6">
                <div className="space-y-4">
                    <Observer>
                        {() => (
                            <>
                                <div className="flex items-center gap-3">
                                    <Checkbox
                                        id="consent-data-processing"
                                        checked={store.formStore.consentDataProcessing.value}
                                        onCheckedChange={(checked) => {
                                            store.formStore.consentDataProcessing.set(!!checked);
                                            if (checked && !store.formStore.consentTimestamp.value) {
                                                store.formStore.consentTimestamp.set(new Date());
                                            }
                                        }}
                                    />
                                    <label
                                        htmlFor="consent-data-processing"
                                        className="text-sm font-medium text-gray-700 cursor-pointer leading-relaxed"
                                    >
                                        {t('field_consent_data_processing_label', { ns: patientManagementNamespace })}
                                    </label>
                                </div>
                                {store.formStore.consentDataProcessing.errorMessage && (
                                    <FieldError className="mt-2" errors={[{ message: store.formStore.consentDataProcessing.errorMessage }]} />
                                )}
                            </>
                        )}
                    </Observer>

                    <Observer>
                        {() => (
                            <>
                                <div className="flex items-center gap-3">
                                    <Checkbox
                                        id="consent-communication"
                                        checked={store.formStore.consentCommunication.value}
                                        onCheckedChange={(checked) => {
                                            store.formStore.consentCommunication.set(!!checked);
                                            if (checked && !store.formStore.consentTimestamp.value) {
                                                store.formStore.consentTimestamp.set(new Date());
                                            }
                                        }}
                                    />
                                    <label
                                        htmlFor="consent-communication"
                                        className="text-sm font-medium text-gray-700 cursor-pointer leading-relaxed"
                                    >
                                        {t('field_consent_communication_label', { ns: patientManagementNamespace })}
                                    </label>
                                </div>
                                {store.formStore.consentCommunication.errorMessage && (
                                    <FieldError className="mt-2" errors={[{ message: store.formStore.consentCommunication.errorMessage }]} />
                                )}
                            </>
                        )}
                    </Observer>
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}
//endregion

//region Collection Registration Information
function CollectionRegistrationInformation() {
    const store = usePatientUpsertStore();
    const t = store.t;
    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>Registration Date and Time</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="grid grid-cols-1 @[600px]:grid-cols-2 @[1024px]:grid-cols-12 gap-4 p-4 lg:p-6 @container">
                <DateFormField
                    id="input-registration-date"
                    label="Registration Date"
                    placeholder="Select registration date"
                    field={store.formStore.registrationDate}
                    className="@[1024px]:col-span-6 xl:@[1024px]:col-span-4"
                    required
                />
                <TextFormField
                    id="input-registration-time"
                    label="Registration Time"
                    placeholder="HH:MM"
                    field={store.formStore.registrationTime}
                    className="@[1024px]:col-span-6 xl:@[1024px]:col-span-4"
                    required
                />
            </FormSectionContent>
        </FormCardSection>
    );
}
//endregion
