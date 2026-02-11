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
import { TimeFormField } from "@/ui/components/time-field/time-form-field";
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
import { facilityConfig } from "@/core/config/facility-config";
import type { BranchListItem } from "@/domain/facilitymgmt/models/branch-list-item";

//region Main Form
export default function PatientUpsertView({ store }: { store: PatientUpsertStore }) {
    useEffect(() => {
        if (store.initDataState.isInit) {
            store.loadInitData();
        }
    }, []);

    const facilityid = facilityConfig.facilityId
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
                            <FormCard className="divide-y divide-default @container w-full max-w-7xl mx-auto">
                                <BasicInformation />
                                <AddressInformation />
                                {(store.isUpdate || !store.isUpdate) && store.formStore.maritalStatus.value != "Single" && <HusbandInformation />}
                                {store.isUpdate && !store.isSelfRegistration && <MedicalInformation />}
                                <EmergencyContactInformation />
                                {store.isSelfRegistration && <ConsentInformation />}
                                {store.isSelfRegistration && (
                                    <div className="p-4 lg:p-6 flex justify-end gap-3 bg-gray-50 ">
                                        <Button
                                            onClick={() => store.savePatient()}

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
                <FormSectionTitle>
                    {t('upsert_section_basic_info', { ns: patientManagementNamespace })}
                </FormSectionTitle>
            </FormSectionHeader>

            <FormSectionContent className="p-4 lg:p-6 @container">
                <div className="grid grid-cols-1 gap-6 @2xl:grid-cols-12">

                    {/* ================= LEFT : PROFILE IMAGE ================= */}

                    <div className="
                            flex justify-center
                            @2xl:col-span-4
                            @4xl:col-span-3
                            
                        ">
                        <ProfilePictureUpload />
                    </div>


                    {/* ================= RIGHT : BASIC INFO ================= */}
                    <div className="
                        min-w-0
                        @2xl:col-span-8
                        @4xl:col-span-9
                        @container/bic">
                        <div className="grid grid-cols-1 gap-4 @2xl:gap-6 @md/bic:grid-cols-12">

                            {/* Branch - Hidden for self-registration */}
                            {!store.isSelfRegistration && (
                                <SelectFormField
                                    id="input-branch"
                                    label="Branch"
                                    placeholder="Select Branch"
                                    field={store.formStore.branch}
                                    options={store.branchOptions}
                                    optionValue={(option: BranchListItem) => option.branchId}
                                    optionLabel={(option: BranchListItem) => option.name}
                                    required
                                    disabled={store.isUpdate && store.sessionStore.isPatientLoggedIn}
                                    className="@md/bic:col-span-6 @3xl/bic:col-span-3"
                                />
                            )}

                            {/* Hospital No */}
                            <TextFormField
                                id="input-hospital-no"
                                label={t('field_hospital_number_label', { ns: patientManagementNamespace })}
                                placeholder={t('field_hospital_number_placeholder', { ns: patientManagementNamespace })}
                                field={store.formStore.hospitalNo}
                                inputFormatters={[hospitalNumberFormatter()]}
                                className="@md/bic:col-span-6 @3xl/bic:col-span-3"
                            />

                            {/* Registration Date */}

                            <DateFormField
                                id="input-registration-date"
                                label="Registration Date"
                                placeholder="Select registration date"
                                field={store.formStore.registrationDate}
                                required
                                className="@md/bic:col-span-6 @3xl/bic:col-span-3"
                            />


                            {/* Registration Time */}

                            <TimeFormField
                                id="input-registration-time"
                                label="Registration Time"
                                placeholder="HH:MM"
                                field={store.formStore.registrationTime}
                                required
                                className="@md/bic:col-span-6 @3xl/bic:col-span-3"
                            />


                            {/* Registration Mode */}
                            {!store.isSelfRegistration && (
                                <SelectFormField
                                    id="input-reg-mode"
                                    label="Registration Mode"
                                    placeholder="Select Mode"
                                    field={store.formStore.regMode}
                                    options={store.registrationModeOptions}
                                    optionValue={(option: string) => option}
                                    optionLabel={(option: string) => option}
                                    disabled={store.isUpdate && store.sessionStore.isPatientLoggedIn}
                                    className="@md/bic:col-span-6 @3xl/bic:col-span-3"
                                />
                            )}


                            {/* Account Created By */}
                            {store.isSelfRegistration && (
                                <SelectFormField
                                    id="input-account-created-by"
                                    label={t('field_account_created_by_label', { ns: patientManagementNamespace })}
                                    placeholder={t('field_account_created_by_placeholder', { ns: patientManagementNamespace })}
                                    field={store.formStore.accountCreatedBy}
                                    options={store.accountCreatedByOptions}
                                    optionValue={(option: string) => option}
                                    optionLabel={(option: string) => option}
                                    clearable
                                    className="@md/bic:col-span-6 @3xl/bic:col-span-3"
                                />
                            )}

                            {/* Name */}
                            <div className="@md/bic:col-span-6 @3xl/bic:col-span-6">
                                <Field>
                                    <FieldLabel htmlFor="input-name">
                                        {t('field_patient_name_label', { ns: patientManagementNamespace })}
                                        <FieldReqMark />
                                    </FieldLabel>

                                    <Observer>
                                        {() => (
                                            <InputGroup className="h-10">
                                                <InputGroupAddon className="p-0 w-auto px-3 border-r border-default">
                                                    <Select
                                                        value={store.formStore.salutation.value || undefined}
                                                        onValueChange={(val) => store.formStore.salutation.set(val)}
                                                    >
                                                        <SelectTrigger className="border-0 shadow-none rounded-none h-full">
                                                            <SelectValue placeholder="Mr/Ms" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {store.salutationOptions.map(opt => (
                                                                <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </InputGroupAddon>

                                                <InputGroupInput
                                                    id="input-name"
                                                    placeholder={t('field_patient_name_placeholder', { ns: patientManagementNamespace })}
                                                    className="border-l border-default"
                                                    value={store.formStore.name.value}
                                                    onChange={(e) => store.formStore.name.set(e.target.value)}
                                                    onBlur={() => store.formStore.name.touch()}
                                                    inputFormatters={[personNameFormatter()]}
                                                />
                                            </InputGroup>
                                        )}
                                    </Observer>
                                    <Observer>
                                        {() => (
                                            <FieldError errors={[{ message: store.formStore.name.errorMessage }]} />
                                        )}
                                    </Observer>
                                </Field>
                            </div>

                            {/* DOB */}
                            <DateFormField
                                id="input-dob"
                                label={t('field_dob_label', { ns: patientManagementNamespace })}
                                placeholder={t('field_dob_placeholder', { ns: patientManagementNamespace })}
                                field={store.formStore.dob}
                                className="@md/bic:col-span-6 @3xl/bic:col-span-3"
                            />

                            {/* Age */}
                            <TextFormField
                                id="input-age"
                                label={t('field_age_label', { ns: patientManagementNamespace })}
                                placeholder={t('field_age_placeholder', { ns: patientManagementNamespace })}
                                field={store.formStore.age}
                                inputFormatters={[digitsOnlyFormatter()]}
                                required
                                className="@md/bic:col-span-6 @3xl/bic:col-span-1"
                            />

                        </div>
                    </div>
                </div>

                {/* ================= GRID 2: Phone fields and remaining info ================= */}
                <div className="mt-6 @container/bic2">
                    <div className="grid grid-cols-1 gap-4 @2xl:gap-6 @md/bic2:grid-cols-12">

                        {/* Primary Phone */}
                        <PhoneFormField
                            id="input-phone"
                            label={t('field_primary_phone_label', { ns: patientManagementNamespace })}
                            placeholder={t('field_primary_phone_placeholder', { ns: patientManagementNamespace })}
                            field={store.formStore.phone}
                            required
                            className="@md/bic2:col-span-6 @6xl/bic2:col-span-4 @2xl/bic2:col-span-6"
                        />

                        {/* WhatsApp */}

                        <div className="@md/bic2:col-span-6 @6xl/bic2:col-span-4 @2xl/bic2:col-span-6">
                            <div className="flex items-start justify-between mb-1.5">
                                <label
                                    htmlFor="input-whatsapp-number"
                                    className="text-sm font-medium text-gray-700"
                                >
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
                                label="" // handled manually above
                                placeholder={t('field_whatsapp_placeholder', { ns: patientManagementNamespace })}
                                field={store.formStore.whatsappNo}
                            />
                        </div>


                        {/* Secondary Phone */}
                        <PhoneFormField
                            id="input-phone-secondary"
                            label={t('field_secondary_phone_label', { ns: patientManagementNamespace })}
                            placeholder={t('field_secondary_phone_placeholder', { ns: patientManagementNamespace })}
                            field={store.formStore.phoneSecondary}
                            //className="@2xl:col-span-6"
                            className="@md/bic2:col-span-6 @6xl/bic2:col-span-4 @2xl/bic2:col-span-6"
                        />

                        {/* Email */}
                        <TextFormField
                            id="input-email"
                            label={t('field_email_label', { ns: patientManagementNamespace })}
                            placeholder={t('field_email_placeholder', { ns: patientManagementNamespace })}
                            field={store.formStore.email}
                            inputFormatters={[emailFormatter()]}
                            //className="@2xl:col-span-6"
                            className="@md/bic2:col-span-6 @6xl/bic2:col-span-4 @2xl/bic2:col-span-6"
                        />

                        {/* Occupation */}
                        <TextFormField
                            id="input-occupation"
                            label={t('field_occupation_label', { ns: patientManagementNamespace })}
                            placeholder={t('field_occupation_placeholder', { ns: patientManagementNamespace })}
                            field={store.formStore.occupation}
                            inputFormatters={[sentenceTextFormatter()]}
                            //className="@2xl:col-span-3"
                            className="@md/bic2:col-span-6 @3xl/bic2:col-span-4"
                        />

                        {/* Marital Status */}
                        <SelectFormField
                            id="input-marital-status"
                            label="Marital Status"
                            placeholder="Select Marital Status"
                            field={store.formStore.maritalStatus}
                            options={store.maritalStatusOptions}
                            optionValue={(option: string) => option}
                            optionLabel={(option: string) => option}
                            clearable
                            className="@md/bic2:col-span-6 @3xl/bic2:col-span-4"
                        />

                        {/* Blood Group */}
                        <SelectFormField
                            id="input-blood-group"
                            label={t('field_blood_group_label', { ns: patientManagementNamespace })}
                            placeholder={t('field_blood_group_placeholder', { ns: patientManagementNamespace })}
                            field={store.formStore.bloodType}
                            options={BloodType.values}
                            optionValue={(option: BloodType) => option.value}
                            optionLabel={(option: BloodType) => option.label}
                            className="@md/bic2:col-span-6 @3xl/bic2:col-span-4 "
                        />

                        {/* Menstrual Cycle */}
                        {store.isUpdate && (<SelectFormField
                            id="input-menstrual-cycle"
                            label={t('field_menstrual_cycle_label', { ns: patientManagementNamespace })}
                            placeholder={t('field_menstrual_cycle_placeholder', { ns: patientManagementNamespace })}
                            field={store.formStore.menstrualCycle}
                            options={MenstrualCycle.values}
                            optionValue={(option: MenstrualCycle) => option.value}
                            optionLabel={(option: MenstrualCycle) => option.label}
                            className="@md/bic2:col-span-6 @3xl/bic2:col-span-4 "
                        />
                        )}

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
            <FormSectionContent className="p-4 lg:p-6 ">

                <div className="grid grid-cols-1 gap-4 @2xl:gap-6 @2xl:grid-cols-12">
                    <TextFormField
                        id="input-address-line1"
                        label={t('field_address_line1_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_address_line1_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.addressLine1}
                        required
                        inputFormatters={[addressFormatter()]}
                        className="@2xl:col-span-12 @5xl:col-span-6 @md:col-span-6"
                    />
                    <TextFormField
                        id="input-address-line2"
                        label={t('field_address_line2_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_address_line2_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.addressLine2}
                        inputFormatters={[addressFormatter()]}
                        className="@2xl:col-span-12 @5xl:col-span-6 @md:col-span-6"
                    />
                    <TextFormField
                        id="input-city"
                        label={t('field_city_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_city_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.city}
                        required
                        inputFormatters={[locationFormatter()]}
                        className="@2xl:col-span-6  @5xl:col-span-3 @md:col-span-6"
                    />
                    <TextFormField
                        id="input-state"
                        label={t('field_state_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_state_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.state}
                        required
                        inputFormatters={[locationFormatter()]}
                        className="@2xl:col-span-6 @5xl:col-span-3 @md:col-span-6"
                    />
                    <TextFormField
                        id="input-country"
                        label={t('field_country_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_country_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.country}
                        required
                        inputFormatters={[locationFormatter()]}
                        className="@2xl:col-span-6 @5xl:col-span-3 @md:col-span-6"
                    />
                    <TextFormField
                        id="input-pincode"
                        label={t('field_pincode_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_pincode_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.pincode}
                        required
                        inputFormatters={[digitsOnlyFormatter()]}
                        className="@2xl:col-span-6 @5xl:col-span-3 @md:col-span-6"
                    />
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
            <FormSectionContent className="p-4 lg:p-6">
                <div className="grid grid-cols-1 gap-4 @2xl:gap-6 @2xl:grid-cols-12">
                    <TextFormField
                        id="input-husband-name"
                        label="Enter Husband/Partner Name"
                        placeholder={t('field_husband_name_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.husbandName}
                        inputFormatters={[personNameFormatter()]}
                        className="@2xl:col-span-6 @4xl:col-span-4"
                    />
                    <TextFormField
                        id="input-husband-occupation"
                        label="Enter Husband/Partner Occupation"
                        placeholder={t('field_husband_occupation_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.husbandOccupation}
                        className="@2xl:col-span-6 @4xl:col-span-4"
                        inputFormatters={[
                            sentenceTextFormatter()
                        ]}
                    />
                    <SelectFormField
                        id="input-husband-blood-group"
                        label="Select Husband/Partner Blood Group"
                        placeholder={t('field_husband_blood_group_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.husbandBloodType}
                        className="@2xl:col-span-6 @4xl:col-span-4"
                        options={BloodType.values}
                        optionValue={(option: BloodType) => option.value}
                        optionLabel={(option: BloodType) => option.label}
                    />


                </div>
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
                <FormSectionTitle>{t('upsert_section_comments', { ns: patientManagementNamespace })}</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="p-4 lg:p-6">
                <div className="grid grid-cols-1 gap-4 @2xl:gap-6 @2xl:grid-cols-12">
                    {/* <SelectFormField
                        id="input-blood-group"
                        label={t('field_blood_group_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_blood_group_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.bloodType}
                        className="@2xl:col-span-6"
                        options={BloodType.values}
                        optionValue={(option: BloodType) => option.value}
                        optionLabel={(option: BloodType) => option.label}
                    />
                    <SelectFormField
                        id="input-menstrual-cycle"
                        label={t('field_menstrual_cycle_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_menstrual_cycle_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.menstrualCycle}
                        className="@2xl:col-span-6"
                        options={MenstrualCycle.values}
                        optionValue={(option: MenstrualCycle) => option.value}
                        optionLabel={(option: MenstrualCycle) => option.label}
                    /> */}


                    <TextareaFormField
                        rows={2}
                        id="input-basic-comments"
                        label={t('field_basic_comments_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_basic_comments_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.basicComments}
                        className="@2xl:col-span-12"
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
            <FormSectionContent className="p-4 lg:p-6 ">
                <Observer>
                    {() => {
                        if (!store.emergencyContactGroupError) {
                            return null;
                        }
                        return (<FieldError className="mb-2" errors={[{ message: store.emergencyContactGroupError }]} />);
                    }}
                </Observer>
                <div className="grid grid-cols-1 gap-4 @2xl:gap-6 @2xl:grid-cols-12">
                    <TextFormField
                        id="input-emergency-contact-name"
                        label={t('field_emergency_contact_name_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_emergency_contact_name_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.emergencyContactName}
                        inputFormatters={[personNameFormatter()]}
                        className="@2xl:col-span-6 @4xl:col-span-4"
                    />
                    <SelectFormField
                        id="input-emergency-contact-relationship"
                        label={t('field_emergency_contact_relation_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_emergency_contact_relation_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.emergencyContactRelationship}
                        options={store.emergencyContactRelationships}
                        optionValue={(option: string) => option}
                        optionLabel={(option: string) => option}
                        className="@2xl:col-span-6 @4xl:col-span-4"
                        clearable={true}
                    />
                    <PhoneFormField
                        id="input-emergency-contact-phone"
                        label={t('field_emergency_contact_phone_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_emergency_contact_phone_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.emergencyContactPhone}
                        className="@2xl:col-span-6 @4xl:col-span-4"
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
                                        id="consent-authorize"
                                        checked={store.formStore.authorize.value}
                                        onCheckedChange={(checked) => {
                                            store.formStore.authorize.set(!!checked);
                                            if (checked && !store.formStore.consentTimestamp.value) {
                                                store.formStore.consentTimestamp.set(new Date());
                                            }
                                        }}
                                    />
                                    <label
                                        htmlFor="consent-authorize"
                                        className="text-sm font-medium text-gray-700 cursor-pointer leading-relaxed"
                                    >
                                        {t('field_consent_data_processing_label', { ns: patientManagementNamespace, brandName: facilityConfig.brandName })}
                                    </label>
                                </div>
                                {store.formStore.authorize.errorMessage && (
                                    <FieldError className="mt-2" errors={[{ message: store.formStore.authorize.errorMessage }]} />
                                )}
                            </>
                        )}
                    </Observer>

                    <Observer>
                        {() => (
                            <>
                                <div className="flex items-center gap-3">
                                    <Checkbox
                                        id="consent-agree"
                                        checked={store.formStore.agree.value}
                                        onCheckedChange={(checked) => {
                                            store.formStore.agree.set(!!checked);
                                            if (checked && !store.formStore.consentTimestamp.value) {
                                                store.formStore.consentTimestamp.set(new Date());
                                            }
                                        }}
                                    />
                                    <label
                                        htmlFor="consent-agree"
                                        className="text-sm font-medium text-gray-700 cursor-pointer leading-relaxed"
                                    >
                                        {t('field_consent_communication_label', { ns: patientManagementNamespace, brandName: facilityConfig.brandName })}
                                    </label>
                                </div>
                                {store.formStore.agree.errorMessage && (
                                    <FieldError className="mt-2" errors={[{ message: store.formStore.agree.errorMessage }]} />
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
                <TimeFormField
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
