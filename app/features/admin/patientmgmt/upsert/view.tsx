import { facilityConfig } from "@/core/config/facility-config";
import { BloodType } from "@/domain/common/models/blood-type";
import { MenstrualCycle } from "@/domain/common/models/menstrual-cycle";
import type { BranchListItem } from "@/domain/facilitymgmt/models/branch-list-item";
import { FormCard, FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { PageError } from "@/features/common/shared/components/page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { UnsavedChangesGuard } from "@/features/shared/components/unsaved/unsaved-changes-guard";
import { patientManagementNamespace } from '@/i18n/namespaces';
import { Checkbox } from "@/ui/components/checkbox";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { Field, FieldError, FieldLabel, FieldReqMark, FieldWarning } from "@/ui/components/field/field";
import { InputGroupAddon, InputGroupFormField, InputGroupInput } from "@/ui/components/input-group";
import { PhoneFormField } from "@/ui/components/phone-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select/select";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { TimeFormField } from "@/ui/components/time-field/time-form-field";
import { digitsOnlyFormatter, lengthLimitingFormatter } from "@/ui/input-formatters";
import { sentenceTextFormatter } from "@/ui/input-formatters/base-formatters";
import { addressFormatter, emailFormatter, locationFormatter, personNameFormatter } from "@/ui/input-formatters/identity-formatters";
import { hospitalNumberFormatter } from "@/ui/input-formatters/patient-formatters";
import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { ProfilePictureUpload } from "./profile-picture";
import {
    ADDRESS_LINE_MAX_LENGTH,
    CITY_MAX_LENGTH,
    COUNTRY_MAX_LENGTH,
    PINCODE_MAX_LENGTH,
    STATE_MAX_LENGTH
} from "@/domain/common/const/common-entity-const";
import { PatientUpsertContext, PatientUpsertStore, usePatientUpsertStore } from "./store";
import {
    EMERGENCY_CONTACT_NAME_MAX_LENGTH,
    PATIENT_BASIC_COMMENTS_MAX_LENGTH,
    PATIENT_EMAIL_MAX_LENGTH,
    PATIENT_FULL_NAME_MAX_LENGTH,
    PATIENT_HOSPITAL_NO_MAX_LENGTH,
    PATIENT_HOSPITAL_NO_MIN_LENGTH,
    PATIENT_OCCUPATION_MAX_LENGTH
} from "@/domain/common/const/patient-const";

//region Main Form
/**
 * PatientUpsertView — create / update patient.
 *
 * - Guarded init-data load to avoid duplicate requests (store.initDataState.isInit).
 * - Renders loader / error / form from a single source of truth (initDataState).
 * - Protects unsaved edits with `UnsavedChangesGuard` to prevent accidental navigation.
 */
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
                    return (<PageError
                        error={appError}
                        onRetry={() => store.loadInitData()}
                    />);
                }
                else if (store.initDataState.isLoaded) {
                    return (<PatientUpsertContext.Provider value={store}>
                        <UnsavedChangesGuard hasUnsavedChanges={() => store.hasUnsavedChanges}>
                            <FormCard className="divide-y divide-default @container w-full max-w-7xl mx-auto">
                                <BasicInformation />
                                <AddressInformation />
                                <HusbandInformation />
                                {store.isUpdate && !store.isSelfRegistration && <MedicalInformation />}
                                <EmergencyContactInformation />
                                {store.isSelfRegistration && <ConsentInformation />}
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

/**
 * BasicInformation — patient identity & primary contact fields.
 *
 * Rationale:
 * - Profile picture is separated for layout/accessibility.
 * - Fields that can cause inconsistent state are hidden/disabled for self-registration
 *   or while updating a logged-in patient.
 */
function BasicInformation() {
    const store = usePatientUpsertStore();
    const t = store.t;
    const NAME_MAX_LENGTH = PATIENT_FULL_NAME_MAX_LENGTH;

    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>
                    {t('upsert_section_basic_info', { ns: patientManagementNamespace })}
                </FormSectionTitle>
            </FormSectionHeader>

            <FormSectionContent className="p-4 lg:p-6 @container">
                <div className="grid grid-cols-1 gap-6 @2xl:grid-cols-12">


                    <div className="
                            flex justify-center
                            @2xl:col-span-4
                            @4xl:col-span-3
                            
                        ">
                        <ProfilePictureUpload />
                    </div>


                    <div className="
                        min-w-0
                        @2xl:col-span-8
                        @4xl:col-span-9
                        @container/bic">
                        <div className="grid grid-cols-1 gap-4 @2xl:gap-6 @md/bic:grid-cols-12">

                            {/* Branch hidden during self-registration to avoid exposing internal branch choices */}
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
                                    /* Prevent branch changes when updating a patient who is currently logged in */
                                    disabled={store.isUpdate && store.sessionStore.isPatientLoggedIn}
                                    className="@md/bic:col-span-6 @3xl/bic:col-span-3"
                                />
                            )}

                            <TextFormField
                                id="input-hospital-no"
                                label={t('field_hospital_number_label', { ns: patientManagementNamespace })}
                                placeholder={t('field_hospital_number_placeholder', { ns: patientManagementNamespace })}
                                field={store.formStore.hospitalNo}
                                inputFormatters={[hospitalNumberFormatter()]}
                                maxLength={PATIENT_HOSPITAL_NO_MAX_LENGTH}
                                minLength={PATIENT_HOSPITAL_NO_MIN_LENGTH}
                                disabled={store.isSelfRegistration}
                                className="@md/bic:col-span-6 @3xl/bic:col-span-3"
                            />


                            <DateFormField
                                id="input-registration-date"
                                label="Registration Date"
                                placeholder="Select registration date"
                                field={store.formStore.registrationDate}
                                required
                                clearable={!(store.sessionStore.isPatientLoggedIn || store.isSelfRegistration)}
                                disabled={store.sessionStore.isPatientLoggedIn || store.isSelfRegistration}
                                className="@md/bic:col-span-6 @3xl/bic:col-span-3"
                            />


                            <TimeFormField
                                id="input-registration-time"
                                label="Registration Time"
                                placeholder="HH:MM"
                                field={store.formStore.registrationTime}
                                required
                                disabled={store.sessionStore.isPatientLoggedIn || store.isSelfRegistration}
                                className="@md/bic:col-span-6 @3xl/bic:col-span-3"
                            />


                            {!store.isSelfRegistration && (
                                <SelectFormField
                                    id="input-reg-mode"
                                    label="Registration Mode"
                                    placeholder="Select Mode"
                                    field={store.formStore.regMode}
                                    options={store.registrationModeOptions}
                                    optionValue={(option: string) => option}
                                    optionLabel={(option: string) => option}
                                    /* Disable when updating a logged-in patient to avoid client-driven state drift */
                                    disabled={store.isUpdate && store.sessionStore.isPatientLoggedIn}
                                    className="@md/bic:col-span-6 @3xl/bic:col-span-3"
                                />
                            )}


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

                            <div className="@md/bic:col-span-6 @3xl/bic:col-span-5">
                                <InputGroupFormField
                                    id="input-name"
                                    label={t('field_patient_name_label', { ns: patientManagementNamespace })}
                                    field={store.formStore.name}
                                    required
                                    maxLength={NAME_MAX_LENGTH}
                                >
                                    <InputGroupAddon className="p-0 w-auto px-3 border-r border-default">
                                        {/* Salutation stored separately to keep name parsing/formatting simple */}
                                        <Observer>
                                            {() => (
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
                                            )}
                                        </Observer>
                                    </InputGroupAddon>

                                    <InputGroupInput
                                        placeholder={t('field_patient_name_placeholder', { ns: patientManagementNamespace })}
                                        className="border-l border-default"
                                        inputFormatters={[personNameFormatter()]}
                                    />
                                </InputGroupFormField>
                            </div>

                            <div className="@md/bic:col-span-6 @3xl/bic:col-span-3 flex flex-col gap-1">
                                <DateFormField
                                    id="input-dob"
                                    label={t('field_dob_label', { ns: patientManagementNamespace })}
                                    placeholder={t('field_dob_placeholder', { ns: patientManagementNamespace })}
                                    field={store.formStore.dob}
                                    clearable
                                />
                            </div>

                            <div className="@md/bic:col-span-6 @3xl/bic:col-span-4 flex flex-col gap-1">
                                <div className="grid grid-cols-2 gap-4">
                                    <TextFormField
                                        id="input-age-years"
                                        label={t('field_age_years_label', { ns: patientManagementNamespace })}
                                        placeholder={t('field_age_placeholder', { ns: patientManagementNamespace })}
                                        field={store.formStore.age}
                                        inputFormatters={[
                                            digitsOnlyFormatter(),
                                            lengthLimitingFormatter(3)
                                        ]}
                                        required
                                    />
                                    <TextFormField
                                        id="input-age-months"
                                        label={t('field_age_months_label', { ns: patientManagementNamespace })}
                                        placeholder={t('field_age_months_placeholder', { ns: patientManagementNamespace })}
                                        field={store.formStore.ageMonths}
                                        inputFormatters={[
                                            digitsOnlyFormatter(),
                                            lengthLimitingFormatter(2)
                                        ]}
                                    />
                                </div>
                                <Observer>
                                    {() => store.formStore.dobWarning ? (
                                        <FieldWarning>{store.formStore.dobWarning}</FieldWarning>
                                    ) : null}
                                </Observer>
                            </div>

                        </div>
                    </div>
                </div>

                <div className="mt-6 @container/bic2">
                    <div className="grid grid-cols-1 gap-4 @2xl:gap-6 @md/bic2:grid-cols-12">

                        <PhoneFormField
                            id="input-phone"
                            label={t('field_primary_phone_label', { ns: patientManagementNamespace })}
                            placeholder={t('field_primary_phone_placeholder', { ns: patientManagementNamespace })}
                            field={store.formStore.phone}
                            required
                            disabled={store.isUpdate}
                            className="@md/bic2:col-span-6 @6xl/bic2:col-span-4 @2xl/bic2:col-span-6"

                        />

                        <div className="@md/bic2:col-span-6 @6xl/bic2:col-span-4 @2xl/bic2:col-span-6">
                            <div className="flex items-start justify-between">
                                <label
                                    htmlFor="input-whatsapp-number"
                                    className="text-sm font-medium text-secondary"
                                >
                                    {t('field_whatsapp_label', { ns: patientManagementNamespace })}
                                </label>

                                <Observer>
                                    {() => (
                                        <div className="flex items-center gap-2">
                                            {/* Copy primary phone into WhatsApp when selected */}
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
                                label="" // intentionally blank — label rendered above (checkbox + label)
                                placeholder={t('field_whatsapp_placeholder', { ns: patientManagementNamespace })}
                                field={store.formStore.whatsappNo}
                            />
                        </div>


                        <PhoneFormField
                            id="input-phone-secondary"
                            label={t('field_secondary_phone_label', { ns: patientManagementNamespace })}
                            placeholder={t('field_secondary_phone_placeholder', { ns: patientManagementNamespace })}
                            field={store.formStore.phoneSecondary}
                            className="@md/bic2:col-span-6 @6xl/bic2:col-span-4 @2xl/bic2:col-span-6"
                        />

                        <TextFormField
                            id="input-email"
                            label={t('field_email_label', { ns: patientManagementNamespace })}
                            placeholder={t('field_email_placeholder', { ns: patientManagementNamespace })}
                            field={store.formStore.email}
                            inputFormatters={[emailFormatter()]}
                            maxLength={PATIENT_EMAIL_MAX_LENGTH}
                            className="@md/bic2:col-span-6 @6xl/bic2:col-span-4 @2xl/bic2:col-span-6"
                        />

                        <TextFormField
                            id="input-occupation"
                            label={t('field_occupation_label', { ns: patientManagementNamespace })}
                            placeholder={t('field_occupation_placeholder', { ns: patientManagementNamespace })}
                            field={store.formStore.occupation}
                            inputFormatters={[sentenceTextFormatter()]}
                            maxLength={PATIENT_OCCUPATION_MAX_LENGTH}
                            className="@md/bic2:col-span-6 @3xl/bic2:col-span-4"
                        />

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
                <Observer>
                    {() => {
                        const { locationState, locationErrorMsg, locationAccuracy } = store;

                        // Don't show anything if idle
                        if (locationState === "idle") return null;

                        let type = "info";
                        let title = "";
                        let sub = "";
                        let icon = null;
                        let showAllowBtn = false;

                        if (locationState === "checking") {
                            type = "info";
                            title = "Checking location permission…";
                            sub = "Verifying your browser's location access.";
                            icon = <div className="h-4.5 w-4.5 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />;
                        } else if (locationState === "loading") {
                            type = "info";
                            title = "Fetching your location…";
                            sub = "Hang on — we're retrieving your current coordinates.";
                            icon = <div className="h-4.5 w-4.5 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />;
                        } else if (locationState === "prompt") {
                            type = "warning";
                            title = "Location access needed";
                            sub = "Auto-fill works with your GPS. Allow access below to prefill your address instantly.";
                            showAllowBtn = true;
                            icon = (
                                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                    <circle cx="10" cy="10" r="8.5" stroke="#d97706" strokeWidth="1.4" />
                                    <path d="M10 6v4.5" stroke="#d97706" strokeWidth="1.6" strokeLinecap="round" />
                                    <circle cx="10" cy="13.75" r="0.85" fill="#d97706" />
                                </svg>
                            );
                        } else if (locationState === "success") {
                            type = "success";
                            title = "Address auto-filled from your location";
                            sub = "Fields have been pre-filled using your GPS position. You can edit them anytime.";
                            icon = (
                                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                    <circle cx="10" cy="10" r="8.5" stroke="#16a34a" strokeWidth="1.4" />
                                    <path d="M6.5 10.5l2.5 2.5 4.5-5" stroke="#16a34a" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            );
                        } else if (locationState === "denied") {
                            type = "danger";
                            title = "Location access is blocked";
                            sub = "Location permission is blocked for this page. Please enable it in your browser settings and refresh the page to use address auto-fill.";
                            icon = (
                                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                    <circle cx="10" cy="10" r="8.5" stroke="#dc2626" strokeWidth="1.4" />
                                    <path d="M7 7l6 6M13 7l-6 6" stroke="#dc2626" strokeWidth="1.6" strokeLinecap="round" />
                                </svg>
                            );
                        } else if (locationState === "error") {
                            type = "warning";
                            title = "Could not detect location";
                            sub = locationErrorMsg || "Something went wrong. Please fill in the form manually.";
                            icon = (
                                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                    <circle cx="10" cy="10" r="8.5" stroke="#d97706" strokeWidth="1.4" />
                                    <path d="M10 6v4.5" stroke="#d97706" strokeWidth="1.6" strokeLinecap="round" />
                                    <circle cx="10" cy="13.75" r="0.85" fill="#d97706" />
                                </svg>
                            );
                        }

                        const bannerClasses = {
                            info: "bg-[#eef5ff] border-[#b3d1fb] text-[#1a5fcc]",
                            success: "bg-[#edfaf3] border-[#a3e4bc] text-[#156e3a]",
                            warning: "bg-[#fff9ed] border-[#fcd18a] text-[#92540b]",
                            danger: "bg-[#fff1f1] border-[#fca5a5] text-[#991b1b]"
                        };

                        const titleColors = {
                            info: "text-[#1a5fcc]",
                            success: "text-[#156e3a]",
                            warning: "text-[#92540b]",
                            danger: "text-[#991b1b]"
                        };

                        return (
                            <div className={`mb-4 flex items-start gap-3 rounded-xl border p-3.5 transition-colors duration-300 ${bannerClasses[type as keyof typeof bannerClasses]}`}>
                                <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
                                    {icon}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className={`mb-0.5 text-sm font-semibold ${titleColors[type as keyof typeof titleColors]}`}>{title}</p>
                                    <p className="text-[13px] leading-relaxed text-gray-600 dark:text-gray-400">{sub}</p>
                                    {showAllowBtn && (
                                        <button
                                            type="button"
                                            onClick={() => store.requestLocation()}
                                            className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border-[1.5px] border-[#d97706] bg-transparent px-3.5 py-1.5 text-[13px] font-medium text-[#92540b] transition-colors hover:bg-[#d97706]/10 active:scale-[0.98]"
                                        >
                                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                                <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.3" />
                                                <path d="M7 4.5v3l1.5 1" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                                            </svg>
                                            Allow location access
                                        </button>
                                    )}
                                </div>
                                {locationAccuracy !== undefined && locationState === "success" && (
                                    <span className="self-center whitespace-nowrap rounded-full bg-[#a3e4bc] px-2.5 py-0.5 text-[11px] font-medium text-[#156e3a]">
                                        ±{Math.round(locationAccuracy)} m
                                    </span>
                                )}
                            </div>
                        );
                    }}
                </Observer>
                <div className="grid grid-cols-1 gap-4 @2xl:gap-6 @2xl:grid-cols-12">
                    <TextFormField
                        id="input-address-line1"
                        label={t('field_address_line1_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_address_line1_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.addressLine1}
                        required
                        maxLength={ADDRESS_LINE_MAX_LENGTH}
                        inputFormatters={[
                            addressFormatter(),
                            lengthLimitingFormatter(ADDRESS_LINE_MAX_LENGTH)
                        ]}
                        className="@2xl:col-span-12 @5xl:col-span-12 @md:col-span-12"
                    />
                    {/* <TextFormField
                        id="input-address-line2"
                        label={t('field_address_line2_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_address_line2_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.addressLine2}
                        maxLength={MAX_200}
                        inputFormatters={[addressFormatter()]}
                        className="@2xl:col-span-12 @5xl:col-span-6 @md:col-span-6"
                    /> */}
                    <TextFormField
                        id="input-city"
                        label={t('field_city_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_city_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.city}
                        required
                        maxLength={CITY_MAX_LENGTH}
                        inputFormatters={[
                            locationFormatter(),
                            lengthLimitingFormatter(CITY_MAX_LENGTH)
                        ]}
                        className="@2xl:col-span-6  @5xl:col-span-3 @md:col-span-6"
                    />
                    <TextFormField
                        id="input-state"
                        label={t('field_state_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_state_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.state}
                        maxLength={STATE_MAX_LENGTH}
                        inputFormatters={[
                            locationFormatter(),
                            lengthLimitingFormatter(STATE_MAX_LENGTH)
                        ]}
                        className="@2xl:col-span-6 @5xl:col-span-3 @md:col-span-6"
                    />
                    <TextFormField
                        id="input-country"
                        label={t('field_country_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_country_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.country}
                        maxLength={COUNTRY_MAX_LENGTH}
                        inputFormatters={[
                            locationFormatter(),
                            lengthLimitingFormatter(COUNTRY_MAX_LENGTH)
                        ]}
                        className="@2xl:col-span-6 @5xl:col-span-3 @md:col-span-6"
                    />
                    <TextFormField
                        id="input-pincode"
                        label={t('field_pincode_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_pincode_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.pincode}
                        maxLength={PINCODE_MAX_LENGTH}
                        inputFormatters={[
                            digitsOnlyFormatter(),
                            lengthLimitingFormatter(PINCODE_MAX_LENGTH)
                        ]}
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
                        maxLength={PATIENT_FULL_NAME_MAX_LENGTH}
                        inputFormatters={[personNameFormatter()]}
                        className="@2xl:col-span-6 @4xl:col-span-4"
                    />
                    <TextFormField
                        id="input-husband-occupation"
                        label="Enter Husband/Partner Occupation"
                        placeholder={t('field_husband_occupation_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.husbandOccupation}
                        maxLength={PATIENT_OCCUPATION_MAX_LENGTH}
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
/**
 * MedicalInformation — clinical/comments section shown only during updates.
 *
 * Rationale: keep sensitive/clinical inputs out of self-registration flows to reduce exposure and UX friction.
 */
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

                    <TextareaFormField
                        rows={2}
                        id="input-basic-comments"
                        label={t('field_basic_comments_label', { ns: patientManagementNamespace })}
                        placeholder={t('field_basic_comments_placeholder', { ns: patientManagementNamespace })}
                        field={store.formStore.basicComments}
                        maxLength={PATIENT_BASIC_COMMENTS_MAX_LENGTH}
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
                {/* Group-level validation for emergency contact (e.g. relation required when phone provided) */}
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
                        maxLength={EMERGENCY_CONTACT_NAME_MAX_LENGTH}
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
/**
 * ConsentInformation — data-processing and communication consent controls.
 *
 * Note: `consentTimestamp` is captured when consent is first granted and preserved.
 */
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
                                            // Preserve timestamp when consent is granted for the first time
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
                                            // Preserve timestamp when consent is granted for the first time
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
