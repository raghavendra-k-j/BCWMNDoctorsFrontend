import { AdminSubAppBar, AdminSubAppBarActions, AdminSubAppBarTitle } from "@/features/shared/components/admin-containers/admin-subappbar";
import { FormCard, FormCardSection, FormSectionContent, FormSectionHeader, FormSectionSeparator, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { Button } from "@/ui/components/button";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { useRef } from "react";
import { useNavigate } from "react-router";
import { usePatientDetailsStore } from "../details/context";
import { PatientProfileEditContext, PatientProfileEditStore, usePatientProfileEditStore } from "./store";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { PhoneFormField } from "@/ui/components/phone-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";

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
    return (<PatientProfileEditContext.Provider value={store}>

        {/* Header */}
        <AdminSubAppBar>
            <AdminSubAppBarTitle>Edit Profile</AdminSubAppBarTitle>
            <AdminSubAppBarActions>
                <Button variant={"outline"}>Cancel</Button>
                <Button onClick={() => store.savePatientDetails()}>Save</Button>
            </AdminSubAppBarActions>
        </AdminSubAppBar>

        {/* Main Form */}
        <AdminScrollableContainer className="p-6">
            <FormCard className="divide-y divide-default">
                <BasicInformation />
                <AddressInformation />
                <HusbandInformation />
                <MedicalInformation />
                <EmergencyContactInformation />
            </FormCard>
        </AdminScrollableContainer>


    </PatientProfileEditContext.Provider>);
}

function BasicInformation() {
    const store = usePatientProfileEditStore();
    return (<FormCardSection>
        <FormSectionHeader>
            <FormSectionTitle>Basic Information</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 p-4 lg:p-6">

            {/* Core Information */}
            <TextFormField
                id="input-hospital-no"
                label="Hospital No"
                placeholder="Enter Hospital No"
                field={store.hospitalNo}
                required
                className="lg:col-span-3"
            />
            <TextFormField
                id="input-name"
                label="Full Name"
                placeholder="Enter Full Name"
                field={store.name}
                required
                className="lg:col-span-6"
            />
            <DateFormField
                id="input-dob"
                label="Date of Birth"
                placeholder="Select Date of Birth"
                field={store.dob}
                required
                className="lg:col-span-3"
            />

            {/* Contact Information */}
            <PhoneFormField
                id="input-phone"
                label="Primary Phone"
                placeholder="Enter Primary Phone"
                field={store.phone}
                required
                className="lg:col-span-6 xl:col-span-3"
            />
            <PhoneFormField
                id="input-phone-secondary"
                label="Secondary Phone"
                placeholder="Enter Secondary Phone"
                field={store.phoneSecondary}
                className="lg:col-span-6 xl:col-span-3"
            />
            <PhoneFormField
                id="input-whatsapp-number"
                label="WhatsApp Number"
                placeholder="Enter WhatsApp Number"
                field={store.whatsappNumber}
                className="lg:col-span-6 xl:col-span-3"
            />
            <TextFormField
                id="input-email"
                label="Email"
                placeholder="Enter Email"
                field={store.email}
                className="lg:col-span-6 xl:col-span-3"
            />

            {/* Occupation */}
            <TextFormField
                id="input-occupation"
                label="Occupation"
                placeholder="Enter Occupation"
                field={store.occupation}
                className="lg:col-span-6 xl:col-span-3"
            />


        </FormSectionContent>

    </FormCardSection>);
}

function AddressInformation() {
    const store = usePatientProfileEditStore();
    return (<FormCardSection>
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
                className="lg:col-span-12"
            />
            <TextFormField
                id="input-address-line2"
                label="Address Line 2"
                placeholder="Enter Address Line 2"
                field={store.addressLine2}
                className="lg:col-span-12"
            />
            <TextFormField
                id="input-city"
                label="City"
                placeholder="Enter City"
                field={store.city}
                required
                className="lg:col-span-6 xl:col-span-3"
            />
            <TextFormField
                id="input-state"
                label="State"
                placeholder="Enter State"
                field={store.state}
                required
                className="lg:col-span-6 xl:col-span-3"
            />
            <TextFormField
                id="input-country"
                label="Country"
                placeholder="Enter Country"
                field={store.country}
                required
                className="lg:col-span-6 xl:col-span-3"
            />
            <TextFormField
                id="input-pincode"
                label="Pincode"
                placeholder="Enter Pincode"
                field={store.pincode}
                required
                className="lg:col-span-6 xl:col-span-3"
            />

        </FormSectionContent>
    </FormCardSection>);
}

function HusbandInformation() {
    const store = usePatientProfileEditStore();
    return (<FormCardSection>
        <FormSectionHeader>
            <FormSectionTitle>Husband Information</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
            <TextFormField
                id="input-husband-name"
                label="Husband Name"
                placeholder="Enter Husband Name"
                field={store.husbandName}
                className="lg:col-span-4"
            />
            <PhoneFormField
                id="input-husband-phone"
                label="Husband Phone"
                placeholder="Enter Husband Phone"
                field={store.husbandPhone}
                className="lg:col-span-4"
            />
            <TextFormField
                id="input-husband-email"
                label="Husband Email"
                placeholder="Enter Husband Email"
                field={store.husbandEmail}
                className="lg:col-span-4"
            />
        </FormSectionContent>
    </FormCardSection>);
}


function EmergencyContactInformation() {
    const store = usePatientProfileEditStore();
    return (<FormCardSection>
        <FormSectionHeader>
            <FormSectionTitle>Emergency Contact Information</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
            <TextFormField
                id="input-emergency-contact-name"
                label="Contact Name"
                placeholder="Enter Contact Name"
                field={store.emergencyContactName}
                className="lg:col-span-4"
            />
            <TextFormField
                id="input-emergency-contact-relationship"
                label="Relationship"
                placeholder="Enter Relationship"
                field={store.emergencyContactRelationship}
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
    </FormCardSection>);
}


function MedicalInformation() {
    const store = usePatientProfileEditStore();
    return (<FormCardSection>
        <FormSectionHeader>
            <FormSectionTitle>Medical Information</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
            <TextFormField
                id="input-blood-group"
                label="Blood Group"
                placeholder="Enter Blood Group"
                field={store.bloodGroup}
                className="lg:col-span-4"
            />
            <TextFormField
                id="input-blood-rh-factor"
                label="Blood Rh Factor"
                placeholder="Enter Blood Rh Factor"
                field={store.bloodRhFactor}
                className="lg:col-span-4"
            />
            <TextFormField
                id="input-menstrual-cycle"
                label="Menstrual Cycle"
                placeholder="Enter Menstrual Cycle"
                field={store.menstrualCycle}
                className="lg:col-span-4"
            />
            <TextareaFormField
                rows={2}
                id="input-risk-factors"
                label="Risk Factors"
                placeholder="Enter Risk Factors"
                field={store.riskFactors}
                className="lg:col-span-4"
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
    </FormCardSection>);
}