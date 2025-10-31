import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { adminHomeRoute } from "@/features/shared/routes/admin-routes";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select/select";
import { TextField } from "@/ui/components/text-field";
import { TextAreaField } from "@/ui/components/textarea-field/textarea-field";
import { UserRoundCog } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { FacilitiesContext, useFacilitiesStore } from "./context";
import { FacilitiesStore } from "./store";
import { DetailPanelCard } from "@/features/shared/components/card/detail-panel-card";

export default function FacilitiesPage() {
    const storeRef = useRef<FacilitiesStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new FacilitiesStore();
    }
    return (
        <FacilitiesContext.Provider value={storeRef.current}>
            <PageInner />
        </FacilitiesContext.Provider>
    );
}

function PageInner() {
    const store = useFacilitiesStore();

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
                            title="Facilities"
                            variant="inactive"
                            to={adminHomeRoute}
                            icon={UserRoundCog}
                        />
                        <AdminPageCrumbSeparator />
                        <AdminPageCrumb
                            title="New Facility"
                            variant="active"
                            icon={UserRoundCog}
                        />
                    </AdminTitleGroup>
                    <Observer>
                        {() => (
                            <SaveButton
                                text={store.submitState.isLoading ? "Saving..." : "Save Facility"}
                                type="submit"
                                loading={store.submitState.isLoading}
                                disabled={store.submitState.isLoading}
                            />
                        )}
                    </Observer>
                </AdminPageHeaderBar>

                <AdminScrollableContainer className="px-6 py-6">
                    <Observer>
                        {() => <FacilityForm />}
                    </Observer>
                </AdminScrollableContainer>
            </form>
        </AdminFixedMain>
    );
}

function FormSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
    return (
        <div className="">
            {children}
        </div>
    );
}

function FacilityForm() {
    const store = useFacilitiesStore();

    return (
        <DetailPanelCard>
        <div className="">
            <FormSection>
                <div className="p-6 space-y-6">
                    {/* Facility Information */}
                    <div>
                        <h3 className="text-base font-semibold mb-4">Facility Information</h3>
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <TextField
                                    label="Facility Name"
                                    required
                                    field={store.facilityName}
                                    placeholder="Rangadore Memorial Hospital"
                                />
                                <Observer>
                                    {() => (
                                        <div>
                                            <label className="text-sm font-medium text-gray-700">Facility Type</label>
                                            <Select
                                                value={store.facilityType.value}
                                                onValueChange={(value) => store.facilityType.set(value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select facility type" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Clinic">Clinic</SelectItem>
                                                    <SelectItem value="Hospital">Hospital</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <Observer>
                                                {() => store.facilityType.error ? (
                                                    <p className="text-xs text-red-600 mt-1">{store.facilityType.error}</p>
                                                ) : null}
                                            </Observer>
                                        </div>
                                    )}
                                </Observer>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-700">Facility Logo</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => store.setFacilityLogo(e.target.files)}
                                    className="mt-1 block w-full"
                                />
                            </div>
                        </div>
                      </div>

                    {/* Address Information */}
                    <div>
                        <h3 className="text-base font-semibold text-gray-900 mb-4">Address Information</h3>
                        <div className="space-y-4">
                            <TextAreaField
                                label="Address Line 1"
                                required
                                field={store.addressLine1}
                                placeholder="123 MG Road"
                            />
                            <TextField
                                label="Address Landmark"
                                field={store.addressLandmark}
                                placeholder="Opp. Metro Station"
                            />

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <TextField
                                    label="City"
                                    required
                                    field={store.city}
                                    placeholder="Bangalore"
                                />
                                <TextField
                                    label="State"
                                    required
                                    field={store.state}
                                    placeholder="Karnataka"
                                />
                                <TextField
                                    label="Pincode"
                                    required
                                    field={store.pincode}
                                    placeholder="560001"
                                />
                                <TextField
                                    label="Country"
                                    required
                                    field={store.country}
                                    placeholder="India"
                                />
                            </div>
                        </div>
                      </div>

                    {/* Contact Information */}
                    <div>
                        <h3 className="text-base font-semibold text-gray-900 mb-4">Contact Information</h3>
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <TextField
                                    label="Contact Number"
                                    field={store.contactNumber}
                                    placeholder="+91-9876543210"
                                />
                                <TextField
                                    label="Email"
                                    field={store.email}
                                    placeholder="abc@gmail.com"
                                    type="email"
                                />
                                <TextField
                                    label="Website"
                                    field={store.website}
                                    placeholder="https://rangadorememorialhospital.com"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Status */}
                    <div>
                        <h3 className="text-base font-semibold text-gray-900 mb-4">Status</h3>
                        <div className="space-y-4">
                            <Observer>
                                {() => (
                                    <div>
                                        <label className="text-sm font-medium text-gray-700">Status</label>
                                        <Select
                                            value={store.isActive.value}
                                            onValueChange={(value) => store.isActive.set(value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Active">Active</SelectItem>
                                                <SelectItem value="Inactive">Inactive</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <Observer>
                                            {() => store.isActive.error ? (
                                                <p className="text-xs text-red-600 mt-1">{store.isActive.error}</p>
                                            ) : null}
                                        </Observer>
                                    </div>
                                )}
                            </Observer>

                            <Observer>
                                {() => store.isActive.value === "Inactive" ? (
                                    <TextField
                                        label="Inactive Reason"
                                        required
                                        field={store.inactiveReason}
                                        placeholder="Reason for inactivation"
                                    />
                                ) : null}
                            </Observer>
                        </div>
                    </div>
                </div>
            </FormSection>
        </div>
        </DetailPanelCard>
    );
}
