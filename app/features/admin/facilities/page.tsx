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
import { SelectField } from "@/ui/components/select-field";
import { FacilityType } from "@/domain/common/models/facilitytypes";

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

function FacilityForm() {
    const store = useFacilitiesStore();
    const [cropperOpen, setCropperOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [croppedImageUrl, setCroppedImageUrl] = useState<string | null>(null);

    return (
        <>
            <PanelCard>
                <div className="space-y-0">
                    {/* Facility Logo */}
                    <div className="px-6 pt-6 pb-0">
                        <label className="text-sm font-medium text-gray-700 mb-2 block">Facility Logo</label>
                        <div className="flex items-center space-x-4">
                            <div className="w-20 h-20 bg-gray-100 border border-gray-300 rounded flex items-center justify-center overflow-hidden">
                                {croppedImageUrl ? (
                                    <img src={croppedImageUrl} alt="Logo" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-gray-500 text-xs">Logo</span>
                                )}
                            </div>
                            <div className="flex flex-col space-y-2">
                                <button
                                    type="button"
                                    className="px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
                                    onClick={() => document.getElementById('logo-input')?.click()}
                                >
                                    Change Logo
                                </button>
                                <button
                                    type="button"
                                    className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
                                    onClick={() => {
                                        setCroppedImageUrl(null);
                                        store.setFacilityLogo(null);
                                    }}
                                >
                                    Remove Logo
                                </button>
                            </div>
                        </div>
                        <input
                            id="logo-input"
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                    setSelectedFile(file);
                                    setCropperOpen(true);
                                }
                            }}
                            className="hidden"
                        />
                        <p className="text-xs text-gray-500 mt-2">Max file size: 5MB. Allowed formats: JPG, PNG, GIF</p>
                    </div>

                    <hr className="border-gray-200" />

                    {/* Facility Name and Type */}
                    <div className="p-6 py-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <TextField
                                label="Facility Name"
                                required
                                field={store.facilityName}
                                placeholder="Enter facility name"
                            />
  <SelectField
    id="input-facility-type"
    label="Facility Type"
    required
    // className="col-span-4"
       className=""
    field={store.facilityType} // this should hold FacilityType | null
    placeholder="Select facility type"
    options={FacilityType.values}
    valueGetter={(v: FacilityType | null) => v?.value || ""}
    valueSetter={(value: string) => value === "" ? null : FacilityType.fromValue(value)}
    optionValueGetter={(t: FacilityType) => t.value}
    optionLabelGetter={(t: FacilityType) => t.label}
    clearable={true}
/>

                            {/* <Observer>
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
                            </Observer> */}

     
                        </div>
                    </div>

                    <hr className="border-gray-200" />

                    {/* Contact Information */}
                    <div className="p-6 py-6">
                        <h4 className="text-sm font-bold text-gray-700 mb-4">Contact Information</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <TextField
                                label="Contact Number"
                                field={store.contactNumber}
                                placeholder="Enter contact number"
                            />
                            <TextField
                                label="Email"
                                field={store.email}
                                placeholder=" Enter email address"
                                type="email"
                            />
                            <TextField
                                label="Website"
                                field={store.website}
                                placeholder="Enter website URL"
                            />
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
                                placeholder="Enter address line 1"
                                rows={2}
                            />
                            <TextField
                                label="Address Landmark"
                                field={store.addressLandmark}
                                placeholder="Enter landmark (optional)"
                            />

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
                                    label="Pincode"
                                    required
                                    field={store.pincode}
                                    placeholder="Enter pincode"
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
            </PanelCard>



            <ImageCropperDialog
                open={cropperOpen}
                onOpenChange={setCropperOpen}
                image={selectedFile || ""}
                aspectRatio={1}
                onCropComplete={(blob) => {
                    const file = new File([blob], 'cropped-logo.jpg', { type: 'image/jpeg' });
                    const url = URL.createObjectURL(blob);
                    setCroppedImageUrl(url);
                    store.setFacilityLogo({ 0: file, length: 1 } as any); // fake FileList
                }}
            />
        </>
    );
}
