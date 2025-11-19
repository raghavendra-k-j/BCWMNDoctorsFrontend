import { BloodGroup } from "@/domain/common/models/blood-group";
import { MenstrualCycle } from "@/domain/common/models/menstrual-cycle";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminSubAppBar, AdminSubAppBarActions, AdminSubAppBarTitle } from "@/features/shared/components/admin-containers/admin-subappbar";
import { FormCard, FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { Button } from "@/ui/components/button";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { PhoneFormField } from "@/ui/components/phone-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { cn } from "@/ui/utils/cn";
import { User } from "lucide-react";
import { useRef } from "react";
import { useNavigate } from "react-router";
import { usePatientDetailsStore } from "../details/context";
import { PatientProfileEditContext, PatientProfileEditStore, usePatientProfileEditStore } from "./store";
import { FieldLabel, FieldReqMark } from "@/ui/components/field";
import { ActionableFieldLabel } from "@/ui/components/field/field";
import { addressFormatter, emailFormatter, locationFormatter, personNameFormatter } from "@/ui/input-formatters/identity-formatters";
import { digitsOnlyFormatter } from "@/ui/input-formatters";
import { hospitalNumberFormatter } from "@/ui/input-formatters/patient-formatters";


export default function PatientProfileEditView() {
    const patientDetailsStore = usePatientDetailsStore();
    const navigate = useNavigate();
    const storeRef = useRef<PatientProfileEditStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new PatientProfileEditStore({
            navigation: navigate,
            patientDetailsStore: patientDetailsStore,
        });
    }
    const store = storeRef.current;
    return (
        <PatientProfileEditContext.Provider value={store}>
            <AdminSubAppBar>
                <AdminSubAppBarTitle>Edit Profile</AdminSubAppBarTitle>
                <AdminSubAppBarActions>
                    <Button variant={"outline"}>Cancel</Button>
                    <Button onClick={() => store.savePatientDetails()}>Save</Button>
                </AdminSubAppBarActions>
            </AdminSubAppBar>

            <AdminScrollableContainer className="p-6">
                <FormCard className="divide-y divide-default">
                    <BasicInformation />
                    <AddressInformation />
                    <HusbandInformation />
                    <MedicalInformation />
                    <EmergencyContactInformation />
                </FormCard>
            </AdminScrollableContainer>
        </PatientProfileEditContext.Provider>
    );
}


function BasicInformation() {
    const store = usePatientProfileEditStore();
    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>Basic Information</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="p-4 lg:p-6">
                <div className="flex flex-col lg:flex-row gap-6">

                    <div className="flex justify-center lg:justify-start lg:shrink-0">
                        <ProfilePictureUpload />
                    </div>

                    <div className="flex-1 min-w-0">

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
                            <TextFormField
                                id="input-hospital-no"
                                label="Hospital No"
                                placeholder="Enter Hospital No"
                                field={store.hospitalNo}
                                inputFormatters={[hospitalNumberFormatter()]}
                                className="lg:col-span-6 xl:col-span-4"
                            />
                            <TextFormField
                                id="input-name"
                                label="Full Name"
                                placeholder="Enter Full Name"
                                field={store.name}
                                required
                                inputFormatters={[personNameFormatter()]}
                                className="lg:col-span-6 xl:col-span-4"
                            />
                            <DateFormField
                                id="input-dob"
                                label="Date of Birth"
                                placeholder="Select Date of Birth"
                                field={store.dob}
                                required
                                className="lg:col-span-6 xl:col-span-4"
                            />

                            <PhoneFormField
                                id="input-phone"
                                label="Primary Phone"
                                placeholder="Enter Primary Phone"
                                field={store.phone}
                                required
                                className="lg:col-span-6 xl:col-span-4"
                            />
                            <PhoneFormField
                                id="input-whatsapp-number"
                                label={
                                    <ActionableFieldLabel
                                        actionElement={
                                            <button
                                                onClick={() => store.onClickCopyPhoneToWhatsapp()}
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
                                field={store.whatsappNumber}
                                className="lg:col-span-6 xl:col-span-4"
                            />
                            <PhoneFormField
                                id="input-phone-secondary"
                                label="Secondary Phone"
                                placeholder="Enter Secondary Phone"
                                field={store.phoneSecondary}
                                className="lg:col-span-6 xl:col-span-4"
                            />

                            <TextFormField
                                id="input-email"
                                label="Email"
                                placeholder="Enter Email"
                                field={store.email}
                                inputFormatters={[emailFormatter()]}
                                className="lg:col-span-6 xl:col-span-4"
                            />
                            <TextFormField
                                id="input-occupation"
                                label="Occupation"
                                placeholder="Enter Occupation"
                                field={store.occupation}
                                className="lg:col-span-6 xl:col-span-4"
                            />
                        </div>

                    </div>
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}

function ProfilePictureUpload({ className }: { className?: string }) {
    const store = usePatientProfileEditStore();
    return (
        <div className={cn(
            "flex items-center justify-center rounded-lg",
            "size-24 lg:size-32 xl:size-36",
            "border-2 border-default border-dashed",
            "hover:border-primary hover:bg-neutral-50",
            "transition-colors duration-200",
            className
        )}>
            <User className="size-12 lg:size-16 xl:size-18 text-tertiary" />
        </div>
    );
}

function AddressInformation() {
    const store = usePatientProfileEditStore();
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
                    field={store.addressLine1}
                    required
                    inputFormatters={[addressFormatter()]}
                    className="lg:col-span-12"
                />
                <TextFormField
                    id="input-address-line2"
                    label="Address Line 2"
                    placeholder="Enter Address Line 2"
                    field={store.addressLine2}
                    inputFormatters={[addressFormatter()]}
                    className="lg:col-span-12"
                />
                <TextFormField
                    id="input-city"
                    label="City"
                    placeholder="Enter City"
                    field={store.city}
                    required
                    inputFormatters={[locationFormatter()]}
                    className="lg:col-span-6 xl:col-span-3"
                />
                <TextFormField
                    id="input-state"
                    label="State"
                    placeholder="Enter State"
                    field={store.state}
                    required
                    inputFormatters={[locationFormatter()]}
                    className="lg:col-span-6 xl:col-span-3"
                />
                <TextFormField
                    id="input-country"
                    label="Country"
                    placeholder="Enter Country"
                    field={store.country}
                    required
                    inputFormatters={[locationFormatter()]}
                    className="lg:col-span-6 xl:col-span-3"
                />
                <TextFormField
                    id="input-pincode"
                    label="Pincode"
                    placeholder="Enter Pincode"
                    field={store.pincode}
                    required
                    inputFormatters={[digitsOnlyFormatter()]}
                    className="lg:col-span-6 xl:col-span-3"
                />
            </FormSectionContent>
        </FormCardSection>
    );
}

function HusbandInformation() {
    const store = usePatientProfileEditStore();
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
                    field={store.husbandName}
                    inputFormatters={[personNameFormatter()]}
                    className="lg:col-span-4 xl:col-span-3"
                />
                <TextFormField
                    id="input-husband-occupation"
                    label="Husband Occupation"
                    placeholder="Enter Husband Occupation"
                    field={store.husbandOccupation}
                    className="lg:col-span-4 xl:col-span-3"
                />
                <SelectFormField
                    id="input-husband-blood-group"
                    label="Husband Blood Group"
                    placeholder="Enter Husband Blood Group"
                    field={store.husbandBloodGroup}
                    className="lg:col-span-4 xl:col-span-3"
                    options={BloodGroup.values}
                    optionValue={(option: BloodGroup) => option.value}
                    optionLabel={(option: BloodGroup) => option.label}
                />
            </FormSectionContent>
        </FormCardSection>
    );
}

function EmergencyContactInformation() {
    const store = usePatientProfileEditStore();
    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>Emergency Contact Information</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
                <TextFormField
                    id="input-emergency-contact-name"
                    label="Contact Name"
                    placeholder="Enter Contact Name"
                    field={store.emergencyContactName}
                    inputFormatters={[personNameFormatter()]}
                    className="lg:col-span-4"
                />
                <TextFormField
                    id="input-emergency-contact-relationship"
                    label="Relationship"
                    placeholder="Enter Relationship"
                    field={store.emergencyContactRelationship}
                    inputFormatters={[personNameFormatter()]}
                    className="lg:col-span-4"
                />
                <PhoneFormField
                    id="input-emergency-contact-phone"
                    label="Contact Phone"
                    placeholder="Enter Contact Phone"
                    field={store.emergencyContactPhone}
                    className="lg:col-span-4"
                />
            </FormSectionContent>
        </FormCardSection>
    );
}

function MedicalInformation() {
    const store = usePatientProfileEditStore();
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
                    field={store.bloodGroup}
                    className="lg:col-span-4"
                    options={BloodGroup.values}
                    optionValue={(option: BloodGroup) => option.value}
                    optionLabel={(option: BloodGroup) => option.label}
                />
                <SelectFormField
                    id="input-menstrual-cycle"
                    label="Menstrual Cycle"
                    placeholder="Select Menstrual Cycle"
                    field={store.menstrualCycle}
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
                    field={store.riskFactors}
                    className="lg:col-span-4 xl:col-start-1"
                />

                <TextareaFormField
                    rows={2}
                    id="input-plan-of-management"
                    label="Plan of Management"
                    placeholder="Enter Plan of Management"
                    field={store.planOfManagement}
                    className="lg:col-span-4"
                />
                <TextareaFormField
                    rows={2}
                    id="input-basic-comments"
                    label="Basic Comments"
                    placeholder="Enter Basic Comments"
                    field={store.basicComments}
                    className="lg:col-span-4"
                />
                <TextFormField
                    id="input-consultant-incharge"
                    label="Consultant Incharge"
                    placeholder="Enter Consultant Incharge"
                    field={store.consultantIncharge}
                    className="lg:col-span-12"
                />
            </FormSectionContent>
        </FormCardSection>
    );
}