import { BloodType } from "@/domain/common/models/blood-type";
import { MenstrualCycle } from "@/domain/common/models/menstrual-cycle";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { FormCard, FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { UnsavedChangesGuard } from "@/features/shared/components/unsaved/unsaved-changes-guard";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { ActionableFieldLabel, FieldError } from "@/ui/components/field/field";
import { PhoneFormField } from "@/ui/components/phone-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { digitsOnlyFormatter } from "@/ui/input-formatters";
import { addressFormatter, emailFormatter, locationFormatter, personNameFormatter } from "@/ui/input-formatters/identity-formatters";
import { hospitalNumberFormatter } from "@/ui/input-formatters/patient-formatters";
import { Observer } from "mobx-react-lite";
import { useEffect } from "react";
import { ProfilePictureUpload } from "./profile-picture";
import { PatientUpsertContext, PatientUpsertStore, usePatientUpsertStore } from "./store";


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

                        {/* Main Content */}
                        <UnsavedChangesGuard hasUnsavedChanges={() => store.hasUnsavedChanges}>
                            <AdminScrollableContainer className="p-6">
                                <FormCard className="divide-y divide-default">
                                    <BasicInformation />
                                    <AddressInformation />
                                    <HusbandInformation />
                                    {store.isUpdate && <MedicalInformation />}
                                    <EmergencyContactInformation />
                                </FormCard>
                            </AdminScrollableContainer>
                        </UnsavedChangesGuard>
                    </PatientUpsertContext.Provider>);
                }
                return null;
            }}
        </Observer>
    );
}

function BasicInformation() {
    const store = usePatientUpsertStore();
    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>Basic Information</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="p-4 lg:p-6">
                <div className={`flex flex-col ${store.isUpdate ? 'lg:flex-row' : ''} gap-6`}>

                    {store.isUpdate && (
                        <div className="flex justify-center lg:justify-start lg:shrink-0">
                            <ProfilePictureUpload />
                        </div>
                    )}

                    <div className="flex-1 min-w-0">

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
                            <TextFormField
                                id="input-hospital-no"
                                label="Hospital No"
                                placeholder="Enter Hospital No"
                                field={store.formStore.hospitalNo}
                                inputFormatters={[hospitalNumberFormatter()]}
                                className="lg:col-span-6 xl:col-span-4"
                            />
                            <TextFormField
                                id="input-name"
                                label="Full Name"
                                placeholder="Enter Full Name"
                                field={store.formStore.name}
                                required
                                inputFormatters={[personNameFormatter()]}
                                className="lg:col-span-6 xl:col-span-4"
                            />
                            <DateFormField
                                id="input-dob"
                                label="Date of Birth"
                                placeholder="Select Date of Birth"
                                field={store.formStore.dob}
                                required
                                className="lg:col-span-6 xl:col-span-4"
                            />

                            <PhoneFormField
                                id="input-phone"
                                label="Primary Phone"
                                placeholder="Enter Primary Phone"
                                field={store.formStore.phone}
                                required
                                className="lg:col-span-6 xl:col-span-4"
                            />
                            <PhoneFormField
                                id="input-whatsapp-number"
                                label={
                                    <ActionableFieldLabel
                                        actionElement={
                                            <button
                                                onClick={() => store.formStore.onClickCopyPhoneToWhatsapp()}
                                                type="button"
                                                className="text-primary text-sm font-medium hover:underline"
                                            >
                                                Same as Phone
                                            </button>
                                        }
                                    >
                                        WhatsApp Number
                                    </ActionableFieldLabel>
                                }
                                placeholder="Enter WhatsApp Number"
                                field={store.formStore.whatsappNo}
                                className="lg:col-span-6 xl:col-span-4"
                            />
                            <PhoneFormField
                                id="input-phone-secondary"
                                label="Secondary Phone"
                                placeholder="Enter Secondary Phone"
                                field={store.formStore.phoneSecondary}
                                className="lg:col-span-6 xl:col-span-4"
                            />

                            <TextFormField
                                id="input-email"
                                label="Email"
                                placeholder="Enter Email"
                                field={store.formStore.email}
                                inputFormatters={[emailFormatter()]}
                                className="lg:col-span-6 xl:col-span-4"
                            />
                            <TextFormField
                                id="input-occupation"
                                label="Occupation"
                                placeholder="Enter Occupation"
                                field={store.formStore.occupation}
                                className="lg:col-span-6 xl:col-span-4"
                            />
                        </div>

                    </div>
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}

function AddressInformation() {
    const store = usePatientUpsertStore();
    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>Address Information</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
                <TextFormField
                    id="input-address-line1"
                    label="Address Line 1"
                    placeholder="Enter Address Line 1"
                    field={store.formStore.addressLine1}
                    required
                    inputFormatters={[addressFormatter()]}
                    className="lg:col-span-12"
                />
                <TextFormField
                    id="input-address-line2"
                    label="Address Line 2"
                    placeholder="Enter Address Line 2"
                    field={store.formStore.addressLine2}
                    inputFormatters={[addressFormatter()]}
                    className="lg:col-span-12"
                />
                <TextFormField
                    id="input-city"
                    label="City"
                    placeholder="Enter City"
                    field={store.formStore.city}
                    required
                    inputFormatters={[locationFormatter()]}
                    className="lg:col-span-6 xl:col-span-3"
                />
                <TextFormField
                    id="input-state"
                    label="State"
                    placeholder="Enter State"
                    field={store.formStore.state}
                    required
                    inputFormatters={[locationFormatter()]}
                    className="lg:col-span-6 xl:col-span-3"
                />
                <TextFormField
                    id="input-country"
                    label="Country"
                    placeholder="Enter Country"
                    field={store.formStore.country}
                    required
                    inputFormatters={[locationFormatter()]}
                    className="lg:col-span-6 xl:col-span-3"
                />
                <TextFormField
                    id="input-pincode"
                    label="Pincode"
                    placeholder="Enter Pincode"
                    field={store.formStore.pincode}
                    required
                    inputFormatters={[digitsOnlyFormatter()]}
                    className="lg:col-span-6 xl:col-span-3"
                />
            </FormSectionContent>
        </FormCardSection>
    );
}

function HusbandInformation() {
    const store = usePatientUpsertStore();
    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>Husband Information</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
                <TextFormField
                    id="input-husband-name"
                    label="Husband Name"
                    placeholder="Enter Husband Name"
                    field={store.formStore.husbandName}
                    inputFormatters={[personNameFormatter()]}
                    className="lg:col-span-4 xl:col-span-3"
                />
                <TextFormField
                    id="input-husband-occupation"
                    label="Husband Occupation"
                    placeholder="Enter Husband Occupation"
                    field={store.formStore.husbandOccupation}
                    className="lg:col-span-4 xl:col-span-3"
                />
                <SelectFormField
                    id="input-husband-blood-group"
                    label="Husband Blood Group"
                    placeholder="Enter Husband Blood Group"
                    field={store.formStore.husbandBloodGroup}
                    className="lg:col-span-4 xl:col-span-3"
                    options={BloodType.values}
                    optionValue={(option: BloodType) => option.value}
                    optionLabel={(option: BloodType) => option.label}
                />
            </FormSectionContent>
        </FormCardSection>
    );
}

function MedicalInformation() {
    const store = usePatientUpsertStore();
    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>Medical Information</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
                <SelectFormField
                    id="input-blood-group"
                    label="Blood Group"
                    placeholder="Enter Blood Group"
                    field={store.formStore.bloodGroup}
                    className="lg:col-span-4"
                    options={BloodType.values}
                    optionValue={(option: BloodType) => option.value}
                    optionLabel={(option: BloodType) => option.label}
                />
                <SelectFormField
                    id="input-menstrual-cycle"
                    label="Menstrual Cycle"
                    placeholder="Select Menstrual Cycle"
                    field={store.formStore.menstrualCycle}
                    className="lg:col-span-4"
                    options={MenstrualCycle.values}
                    optionValue={(option: MenstrualCycle) => option.value}
                    optionLabel={(option: MenstrualCycle) => option.label}
                />

                <TextareaFormField
                    rows={2}
                    id="input-risk-factors"
                    label="Risk Factors"
                    placeholder="Enter Risk Factors"
                    field={store.formStore.riskFactors}
                    className="lg:col-span-4 xl:col-start-1"
                />

                <TextareaFormField
                    rows={2}
                    id="input-plan-of-management"
                    label="Plan of Management"
                    placeholder="Enter Plan of Management"
                    field={store.formStore.planOfManagement}
                    className="lg:col-span-4"
                />
                <TextareaFormField
                    rows={2}
                    id="input-basic-comments"
                    label="Basic Comments"
                    placeholder="Enter Basic Comments"
                    field={store.formStore.basicComments}
                    className="lg:col-span-4"
                />
                <TextFormField
                    id="input-consultant-incharge"
                    label="Consultant Incharge"
                    placeholder="Enter Consultant Incharge"
                    field={store.formStore.consultantIncharge}
                    className="lg:col-span-12"
                />
            </FormSectionContent>
        </FormCardSection>
    );
}

function EmergencyContactInformation() {
    const store = usePatientUpsertStore();
    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>Emergency Contact Information</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="p-4 lg:p-6">
                <Observer>
                    {() => {
                        if (!store.emergencyContactGroupError) {
                            return null;
                        }
                        return (<FieldError className="mb-2" errors={[{ message: store.emergencyContactGroupError }]} />);
                    }}
                </Observer>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <TextFormField
                        id="input-emergency-contact-name"
                        label="Contact Name"
                        placeholder="Enter Contact Name"
                        field={store.formStore.emergencyContactName}
                        inputFormatters={[personNameFormatter()]}
                        className="lg:col-span-4"
                    />
                    <SelectFormField
                        id="input-emergency-contact-relationship"
                        label="Relationship"
                        placeholder="Select Relationship"
                        field={store.formStore.emergencyContactRelationship}
                        options={store.emergencyContactRelationships}
                        optionValue={(option: string) => option}
                        optionLabel={(option: string) => option}
                        className="lg:col-span-4"
                    />
                    <PhoneFormField
                        id="input-emergency-contact-phone"
                        label="Contact Phone"
                        placeholder="Enter Contact Phone"
                        field={store.formStore.emergencyContactPhone}
                        className="lg:col-span-4"
                    />
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}