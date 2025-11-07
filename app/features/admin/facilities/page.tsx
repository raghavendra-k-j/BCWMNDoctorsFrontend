import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select/select";
import { TextField } from "@/ui/components/text-field";
import { TextAreaField } from "@/ui/components/textarea-field/textarea-field";
import { PanelCard } from "@/features/shared/components/card/panel-card";
import { ImageCropperDialog } from "@/features/shared/components/image-cropper/image-cropper-dialog";
import { UserRoundCog } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useRef, useState } from "react";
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
            <form onSubmit={handleSubmit} autoComplete="off">
                <AdminPageHeaderBar>
                    <AdminTitleGroup>
                        <AdminPageCrumb
                            title="Facility Settings"
                            variant="active"
                            icon={UserRoundCog}
                        />
                    </AdminTitleGroup>
                    <Observer>
                        {() => (
                            <SaveButton
                                text={store.submitState.isLoading ? "Saving..." : "Save Changes"}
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
    const [cropperOpen, setCropperOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [croppedImageUrl, setCroppedImageUrl] = useState<string | null>(null);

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

                    <hr className="border-gray-200" />

                    {/* Address Information */}
                    <div className="p-6 pt-6">
                        <h4 className="text-sm font-bold text-gray-700 mb-4">Address Information</h4>
                        <div className="space-y-4">
                            <TextAreaField
                                label="Address Line 1"
                                required
                                field={store.addressLine1}
                                placeholder="123 MG Road"
                                rows={2}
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
                </div>
            </FormSection>
        </div>
        </DetailPanelCard>
    );
}
