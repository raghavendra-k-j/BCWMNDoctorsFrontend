import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import {
    DetailPanelCard,
    DetailPanelContent,
    DetailPanelHeader,
    DetailPanelTitle,
} from "@/features/shared/components/card/detail-panel-card";
import { UnsavedChangesGuard } from "@/features/shared/components/unsaved";
import { Button } from "@/ui/components/button";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { PhoneFormField } from "@/ui/components/phone-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { cn } from "@/ui/utils/cn";
import { Save, X, Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { useNavigate } from "react-router";
import { NewPatientContext, NewPatientStore, useNewPatientStore } from "./store";

export default function NewPatientPage() {
    const storeRef = useRef<NewPatientStore | null>(null);
    const navigate = useNavigate();

    if (!storeRef.current) {
        storeRef.current = new NewPatientStore({
            navigate: navigate,
        });
    }

    return (
        <NewPatientContext.Provider value={storeRef.current}>
            <PageInner />
        </NewPatientContext.Provider>
    );
}

function PageInner() {
    const store = useNewPatientStore();

    return (
        <Observer>
            {() => (
                <AdminFixedMain>
                    <Header />
                    <AdminScrollableContainer>
                        <UnsavedChangesGuard hasUnsavedChanges={() => store.hasUnsavedChanges}>
                            <form autoComplete="off" className="h-full">
                                <div className={cn("grid grid-cols-12 gap-6 h-full p-6")}>
                                    <div className="col-span-8 space-y-6">
                                        <BasicInformationView />
                                        <AddressInformationView />
                                    </div>
                                    <div className="col-span-4">
                                        <EmergencyContactView />
                                    </div>
                                </div>
                            </form>
                        </UnsavedChangesGuard>
                    </AdminScrollableContainer>
                </AdminFixedMain>
            )}
        </Observer>
    );
}

function Header() {
    const store = useNewPatientStore();
    const navigate = useNavigate();

    const handleSave = async () => {
        await store.savePatient();
    };

    const handleCancel = () => {
        navigate("/admin/patients");
    };

    return (
        <Observer>
            {() => (
                <AdminPageHeaderBar>
                    <AdminTitleGroup>
                        <AdminPageCrumb
                            title="New Patient"
                            icon={Users}
                        />
                    </AdminTitleGroup>
                    <div className="flex items-center gap-2 ml-auto">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleCancel}
                        >
                            <X className="w-4 h-4 mr-2" />
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            onClick={handleSave}
                            disabled={store.saveState.isLoading}
                        >
                            <Save className="w-4 h-4 mr-2" />
                            {store.saveState.isLoading ? "Saving..." : "Save Patient"}
                        </Button>
                    </div>
                </AdminPageHeaderBar>
            )}
        </Observer>
    );
}

function BasicInformationView() {
    const store = useNewPatientStore();
    return (
        <DetailPanelCard>
            <DetailPanelHeader>
                <DetailPanelTitle>Basic Information</DetailPanelTitle>
            </DetailPanelHeader>
            <DetailPanelContent className="p-4">
                <div className="grid grid-cols-12 gap-6">
                    <TextFormField
                        id="input-hospital-no"
                        label="Hospital Number"
                        placeholder="Enter hospital number"
                        field={store.hospitalNo}
                        className="col-span-4"
                    />

                    <TextFormField
                        id="input-name"
                        label="Name"
                        placeholder="Enter patient name"
                        field={store.name}
                        required
                        className="col-span-8"
                    />

                    <DateFormField
                        id="input-dob"
                        label="Date of Birth"
                        placeholder="Select date of birth"
                        field={store.dob}
                        required
                        className="col-span-4"
                    />

                    <PhoneFormField
                        id="input-phone"
                        label="Phone"
                        placeholder="Enter phone number"
                        field={store.phone}
                        required
                        className="col-span-4"
                    />

                    <TextFormField
                        id="input-email"
                        label="Email"
                        placeholder="Enter email address"
                        field={store.email}
                        className="col-span-4"
                    />

                    <PhoneFormField
                        id="input-whatsapp"
                        label="WhatsApp Number"
                        placeholder="Enter WhatsApp number"
                        field={store.whatsappNumber}
                        className="col-span-4"
                    />
                </div>
            </DetailPanelContent>
        </DetailPanelCard>
    );
}

function AddressInformationView() {
    const store = useNewPatientStore();
    return (
        <DetailPanelCard>
            <DetailPanelHeader>
                <DetailPanelTitle>Address Information</DetailPanelTitle>
            </DetailPanelHeader>
            <DetailPanelContent className="p-4">
                <div className="grid grid-cols-12 gap-6">
                    <TextFormField
                        id="input-address-line1"
                        label="Address Line 1"
                        placeholder="Enter address line 1"
                        field={store.addressLine1}
                        required
                        className="col-span-12"
                    />

                    <TextFormField
                        id="input-address-line2"
                        label="Address Line 2"
                        placeholder="Enter address line 2"
                        field={store.addressLine2}
                        className="col-span-12"
                    />

                    <TextFormField
                        id="input-city"
                        label="City"
                        placeholder="Enter city"
                        field={store.city}
                        required
                        className="col-span-4"
                    />

                    <TextFormField
                        id="input-state"
                        label="State"
                        placeholder="Enter state"
                        field={store.state}
                        required
                        className="col-span-4"
                    />

                    <TextFormField
                        id="input-country"
                        label="Country"
                        placeholder="Enter country"
                        field={store.country}
                        required
                        className="col-span-4"
                    />
                </div>
            </DetailPanelContent>
        </DetailPanelCard>
    );
}

function EmergencyContactView() {
    const store = useNewPatientStore();
    return (
        <DetailPanelCard>
            <DetailPanelHeader>
                <DetailPanelTitle>Emergency Contact</DetailPanelTitle>
            </DetailPanelHeader>
            <DetailPanelContent className="p-4">
                <div className="space-y-6">
                    <TextFormField
                        id="input-emergency-contact-name"
                        label="Contact Name"
                        placeholder="Enter emergency contact name"
                        field={store.emergencyContactName}
                    />

                    <TextFormField
                        id="input-emergency-contact-relationship"
                        label="Relationship"
                        placeholder="Enter relationship"
                        field={store.emergencyContactRelationship}
                    />

                    <PhoneFormField
                        id="input-emergency-contact-phone"
                        label="Contact Phone"
                        placeholder="Enter emergency contact phone"
                        field={store.emergencyContactPhone}
                    />
                </div>
            </DetailPanelContent>
        </DetailPanelCard>
    );
}