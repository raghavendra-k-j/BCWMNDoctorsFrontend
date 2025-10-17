import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { TextField } from "@/ui/components/text-field";
import { TextAreaField } from "@/ui/components/textarea-field/textarea-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select/select";
import { AlertCircle, UserPlus, Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useRef, useState } from "react";
import { AdminNewPatientContext, useAdminNewPatientStore } from "./context";
import { AdminNewPatientStore } from "./store";
import { adminPatientsListRoute } from "@/features/shared/routes/admin-routes";

export default function AdminNewPatientPage() {
    const storeRef = useRef<AdminNewPatientStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AdminNewPatientStore();
    }
    return (
        <AdminNewPatientContext.Provider value={storeRef.current}>
            <PageInner />
        </AdminNewPatientContext.Provider>
    );
}

function PageInner() {
    const store = useAdminNewPatientStore();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        store.submitForm();
    };

    return (
        <AdminFixedMain asChild>
            <form onSubmit={handleSubmit}>
                <AdminPageHeaderBar>
                    <AdminTitleGroup>
                        <AdminPageCrumb
                            title="Patients"
                            variant="inactive"
                            to={adminPatientsListRoute}
                            icon={Users}
                        />
                        <AdminPageCrumbSeparator />
                        <AdminPageCrumb
                            title="New Patient"
                            variant="active"
                            icon={UserPlus}
                        />
                    </AdminTitleGroup>
                    <Observer>
                        {() => (
                            <SaveButton
                                text={store.submitState.isLoading ? "Saving..." : "Save Patient"}
                                type="submit"
                                loading={store.submitState.isLoading}
                                disabled={store.submitState.isLoading}
                            />
                        )}
                    </Observer>
                </AdminPageHeaderBar>

                <AdminScrollableContainer className="px-6 py-6">
                    <Observer>
                        {() => <NewPatientForm />}
                    </Observer>
                </AdminScrollableContainer>
            </form>
        </AdminFixedMain>
    );
}

function FormSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={`bg-white rounded-xl border border-gray-200 shadow-sm ${className}`}>
            {children}
        </div>
    );
}

function NewPatientForm() {
    const store = useAdminNewPatientStore();
    const [copied, setCopied] = useState(false);

    return (
        <div className="">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Content */}
                <div className="lg:col-span-2">
                    <FormSection>
                        <div className="p-6 space-y-6">
                            {/* Patient Information */}
                            <div>
                                <h3 className="text-base font-semibold text-gray-900 mb-4">Patient Information</h3>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                                        <div className="md:col-span-2">
                                            <TextField
                                                label="Hospital ID"
                                                required
                                                field={store.hospitalId}
                                                placeholder="Enter hospital ID"
                                            />
                                        </div>
                                        <div className="md:col-span-4">
                                            <TextField
                                                label="Full Name"
                                                required
                                                field={store.fullName}
                                                placeholder="Enter patient's full name"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <TextField
                                            label="Date of Birth"
                                            required
                                            field={store.dateOfBirth}
                                            type="date"
                                        />
                                        <TextField
                                            label="Mobile Number"
                                            required
                                            field={store.phone}
                                            placeholder="Enter mobile number"
                                        />
                                        <TextField
                                            label="WhatsApp (optional)"
                                            field={store.whatsappNumber}
                                            placeholder="Enter WhatsApp number"
                                        />
                                    </div>
                                    <TextField
                                        label="Email Address"
                                        field={store.emailAddress}
                                        placeholder="Enter patient email address"
                                        type="email"
                                    />

                                    <TextAreaField
                                        label="Address"
                                        required
                                        field={store.address}
                                        placeholder="House/Flat No., Street, Area, City, State, PIN Code"
                                    />

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <TextField
                                            label="City"
                                            required
                                            field={store.city}
                                            placeholder="Enter city"
                                        />
                                        <TextField
                                            label="State"
                                            required
                                            field={store.state}
                                            placeholder="Enter state"
                                        />
                                        <TextField
                                            label="Country"
                                            required
                                            field={store.country}
                                            placeholder="Enter country"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </FormSection>
                </div>

                {/* Emergency Contact Sidebar */}
                <div className="lg:col-span-1">
                    <FormSection>
                        <div className="p-6 space-y-4">
                            <div>
                                <h3 className="text-base font-semibold text-gray-900 mb-4">Emergency Contact</h3>
                                <div className="space-y-4">
                                    <TextField
                                        label="Phone Number"
                                        field={store.emergencyContactPhone}
                                        placeholder="Enter emergency contact number"
                                    />
                                    <TextField
                                        label="Contact Name"
                                        field={store.emergencyContactName}
                                        placeholder="Enter full name"
                                    />
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700">Relationship</label>
                                        <Observer>
                                            {() => (
                                                <Select
                                                    value={store.emergencyContactRelationship.value}
                                                    onValueChange={(value) => store.emergencyContactRelationship.set(value)}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select relationship" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="parent">Parent</SelectItem>
                                                        <SelectItem value="spouse">Spouse</SelectItem>
                                                        <SelectItem value="sibling">Sibling</SelectItem>
                                                        <SelectItem value="child">Child</SelectItem>
                                                        <SelectItem value="other">Other</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            )}
                                        </Observer>
                                        <Observer>
                                            {() => store.emergencyContactRelationship.error ? (
                                                <p className="text-xs text-red-600 mt-1">{store.emergencyContactRelationship.error}</p>
                                            ) : null}
                                        </Observer>
                                        <Observer>
                                            {() => store.emergencyContactRelationship.value === "other" ? (
                                                <div className="mt-2">
                                                    <TextField
                                                        label="Specify Relationship"
                                                        field={store.emergencyContactRelationship}
                                                        placeholder="Enter custom relationship"
                                                        required
                                                    />
                                                </div>
                                            ) : null}
                                        </Observer>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </FormSection>
                </div>
            </div>
        </div>
    );
}