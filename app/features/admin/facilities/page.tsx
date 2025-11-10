// import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
// import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
// import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
// import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
// import { SaveButton } from "@/features/shared/components/button/save-button";
// import { TextField } from "@/ui/components/text-field";
// import { TextAreaField } from "@/ui/components/textarea-field/textarea-field";
// import { ImageCropperDialog } from "@/features/shared/components/image-cropper/image-cropper-dialog";
// import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
// import { UserRoundCog } from "lucide-react";
// import { Observer } from "mobx-react-lite";
// import { useEffect, useRef, useState } from "react";
// import { useBlocker } from "react-router-dom";
// import { FacilitiesContext, useFacilitiesStore } from "./context";
// import { FacilitiesStore } from "./store";
// import { SelectField } from "@/ui/components/select-field";
// import { FacilityType } from "@/domain/common/models/facilitytypes";
// import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
// import { Input } from "@/ui/components/input";
// import { Button } from "@/ui/components/button";
// import axios from "axios";

// export default function FacilitiesPage() {
//     const storeRef = useRef<FacilitiesStore | null>(null);
//     if (!storeRef.current) {
//         storeRef.current = new FacilitiesStore();
//     }
//     return (
//         <FacilitiesContext.Provider value={storeRef.current}>
//             <PageInner />
//         </FacilitiesContext.Provider>
//     );
// }

// function PageInner() {
//     const store = useFacilitiesStore();
//     const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);

//     const blocker = useBlocker(({ currentLocation, nextLocation }) =>
//         store.hasUnsavedChanges && currentLocation.pathname !== nextLocation.pathname
//     );

//     useEffect(() => {
//         if (blocker.state === "blocked") {
//             setShowUnsavedChangesDialog(true);
//         }
//     }, [blocker.state]);

//     const handleDiscardChanges = () => {
//         setShowUnsavedChangesDialog(false);
//         blocker.proceed?.();
//     };

//     const handleStayOnPage = () => {
//         setShowUnsavedChangesDialog(false);
//         blocker.reset?.();
//     };

//     const handleSubmit = (e: React.FormEvent) => {
//         e.preventDefault();
//         store.submitForm();
//     };

//     return (
//         <AdminFixedMain asChild>
//             <form onSubmit={handleSubmit} autoComplete="off">
//                 <AdminPageHeaderBar>
//                     <AdminTitleGroup>
//                         <AdminPageCrumb
//                             title="Facility Settings"
//                             variant="active"
//                             icon={UserRoundCog}
//                         />
//                     </AdminTitleGroup>
//                     <Observer>
//                         {() => (
//                             <SaveButton
//                                 text={store.submitState.isLoading ? "Saving..." : "Save Changes"}
//                                 type="submit"
//                                 loading={store.submitState.isLoading}
//                                 disabled={store.submitState.isLoading}
//                             />
//                         )}
//                     </Observer>
//                 </AdminPageHeaderBar>

//                 <AdminScrollableContainer className="px-6 py-6">
//                     <Observer>
//                         {() => <FacilityForm />}
//                     </Observer>
//                 </AdminScrollableContainer>

//                 <ConfirmationDialog
//                     open={showUnsavedChangesDialog}
//                     onOpenChange={setShowUnsavedChangesDialog}
//                     title="Unsaved Changes"
//                     description="You have unsaved changes. Are you sure you want to leave this page? Your changes will be lost."
//                     confirmLabel="Discard Changes"
//                     cancelLabel="Stay on Page"
//                     onConfirm={handleDiscardChanges}
//                     onCancel={handleStayOnPage}
//                     variant="destructive"
//                 />
//             </form>
//         </AdminFixedMain>
//     );
// }

// function FacilityForm() {
//     const store = useFacilitiesStore();
   

//     const [cropperOpen, setCropperOpen] = useState(false);
//     const [selectedFile, setSelectedFile] = useState<File | null>(null);
//     const [croppedImageUrl, setCroppedImageUrl] = useState<string | null>(null);
//     const [showRemoveLogoDialog, setShowRemoveLogoDialog] = useState(false);

//     const handleRemoveLogo = () => {
//         setCroppedImageUrl(null);
//         store.setFacilityLogo(null);
//         setShowRemoveLogoDialog(false);
//     };

//     // Check if logo exists
//     const hasLogo = croppedImageUrl !== null || store.facilityLogo !== null;
//     //   const handleUploadLogo = async () => {
//     //     if (!selectedFile) return;
//     //     const formData = new FormData();
//     //     formData.append("file", selectedFile);

//     //     try {
//     //         await axios.post(`http://localhost:8080/facilities/${store.facilityId}/logo`, formData, {
//     //             headers: { 'Content-Type': 'multipart/form-data' },
//     //         });
//     //         alert("Logo uploaded successfully!");
//     //     } catch (error) {
//     //         alert("Failed to upload logo.");
//     //     }
//     // };

//     const handleUploadLogo = () =>{
//         axios.post("http://localhost:8080/facilities/{id}/logo",croppedImageUrl);
//     }
//     return (
//         <>
//             <div className="grid grid-cols-12 gap-6 p-4">
//                 {/* LEFT SIDE - Logo */}
//                 <div className="col-span-12 md:col-span-3">
//                     <DetailPanelCard>
//                         <DetailPanelHeader>
//                             <DetailPanelTitle>Facility Logo</DetailPanelTitle>
//                         </DetailPanelHeader>

//                         <DetailPanelContent className="flex flex-col gap-4 items-center p-4">
//                             {/* Logo Preview */}
//                             <div className="w-32 h-32 bg-gray-100 border border-gray-300 rounded-md flex items-center justify-center overflow-hidden">
//                                 {croppedImageUrl ? (
//                                     <img src={croppedImageUrl} alt="Logo" className="w-full h-full object-cover" />
//                                 ) : (
//                                     <span className="text-gray-500 text-xs">Logo</span>
//                                 )}
//                             </div>

//                             {/* Upload Button */}
//                             <Button
//                                 type="button"
//                                 className="w-full"
//                                 onClick={() => document.getElementById('logo-input')?.click()}
//                                 disabled={hasLogo || store.submitState.isLoading}
//                             >
//                               Choose Logo
//                             </Button>

//                             {/* Change Button */}
//                             <Button
//                                 type="button"
//                                 className="w-full"
//                                 // onClick={() => document.getElementById('logo-input')?.click()}
//                                 onClick={handleUploadLogo}
//                                 disabled={!hasLogo || store.submitState.isLoading}
//                             >
//                                 Upload Logo
//                             </Button>




//                             {/* Remove Button */}
//                             <Button
//                                 type="button"
//                                 variant="destructive"
//                                 className="w-full"
//                                 onClick={() => setShowRemoveLogoDialog(true)}
//                                 disabled={!hasLogo || store.submitState.isLoading}
//                             >
//                                 Remove Logo
//                             </Button>

//                             {/* Hidden Input */}
//                             <Input
//                                 id="logo-input"
//                                 type="file"
//                                 accept="image/*"
//                                 className="hidden"


//                                 onChange={(e) => {
//                                     const file = e.target.files?.[0];
//                                     if (!file) return;

//                                     // Validate file size (5MB limit)
//                                     if (file.size > 5 * 1024 * 1024) {
//                                         store.submitState.setError("Logo file size should not exceed 5MB.");
//                                         // Reset input value
//                                         e.target.value = '';
//                                         return;
//                                     }

//                                     setSelectedFile(file);
//                                     setCropperOpen(true);
//                                     // Reset input value to allow selecting the same file again
//                                     e.target.value = '';
//                                 }}
//                             />

//                             {/* File Guidelines */}
//                             <p className="text-xs text-gray-500 text-center">
//                                 Max file size: <b>5MB</b><br />
//                                 Allowed formats: <b>JPG, PNG, GIF</b>
//                             </p>
//                         </DetailPanelContent>
//                     </DetailPanelCard>

//                     {/* Cropper Dialog */}
//                     <ImageCropperDialog
//                         open={cropperOpen}
//                         onOpenChange={setCropperOpen}
//                         image={selectedFile || ""}
//                         aspectRatio={1}
//                         onCropComplete={(blob) => {
//                             const file = new File([blob], "cropped-logo.jpg", { type: "image/jpeg" });
//                             const url = URL.createObjectURL(blob);
//                             setCroppedImageUrl(url);
//                             store.setFacilityLogo({ 0: file, length: 1 } as any);
//                         }}
//                     />
//                 </div>

//                 {/* RIGHT SIDE - Form Sections */}
//                 <div className="col-span-12 md:col-span-9 space-y-6">
//                     {/* BASIC INFO */}
//                     <DetailPanelCard>
//                         <DetailPanelHeader>
//                             <DetailPanelTitle>Facility Information</DetailPanelTitle>
//                         </DetailPanelHeader>
//                         <DetailPanelContent className="p-6">
//                             <div className="grid grid-cols-12 gap-6">
//                                 <TextField
//                                     label="Facility Name"
//                                     required
//                                     field={store.facilityName}
//                                     placeholder="Enter facility name"
//                                     className="col-span-6"
//                                 />

//                                 <SelectField
//                                     id="input-facility-type"
//                                     label="Facility Type"
//                                     required
//                                     className="col-span-6"
//                                     field={store.facilityType}
//                                     placeholder="Select facility type"
//                                     options={FacilityType.values}
//                                     valueGetter={(v) => v?.value || ""}
//                                     valueSetter={(value) => value === "" ? null : FacilityType.fromValue(value)}
//                                     optionValueGetter={(t) => t.value}
//                                     optionLabelGetter={(t) => t.label}
//                                     clearable
//                                 />
//                             </div>
//                         </DetailPanelContent>
//                     </DetailPanelCard>

//                     {/* CONTACT INFO */}
//                     <DetailPanelCard>
//                         <DetailPanelHeader>
//                             <DetailPanelTitle>Contact Information</DetailPanelTitle>
//                         </DetailPanelHeader>
//                         <DetailPanelContent className="p-6">
//                             <div className="grid grid-cols-12 gap-6">
//                                 <TextField 
//                                     label="Contact Number" 
//                                     field={store.contactNumber} 
//                                     placeholder="Enter contact number" 
//                                     className="col-span-4" 
//                                     type="number"
//                                 />

//                                 <TextField 
//                                     label="Email" 
//                                     field={store.email} 
//                                     type="email" 
//                                     placeholder="Enter email address" 
//                                     className="col-span-4" 
//                                 />

//                                 <TextField 
//                                     label="Website" 
//                                     field={store.website} 
//                                     placeholder="Enter website URL" 
//                                     className="col-span-4" 
//                                 />
//                             </div>
//                         </DetailPanelContent>
//                     </DetailPanelCard>

//                     {/* ADDRESS INFO */}
//                     <DetailPanelCard>
//                         <DetailPanelHeader>
//                             <DetailPanelTitle>Address Information</DetailPanelTitle>
//                         </DetailPanelHeader>
//                         <DetailPanelContent className="p-6 space-y-6">
//                             <TextAreaField
//                                 label="Address Line 1"
//                                 required
//                                 field={store.addressLine1}
//                                 rows={2}
//                                 placeholder="Enter full address (Door No, Street, Area)"
//                             />

//                             <TextField
//                                 label="Address Landmark"
//                                 field={store.addressLandmark}
//                                 placeholder="Near/by landmark (optional)"
//                             />

//                             <div className="grid grid-cols-12 gap-6">
//                                 <TextField 
//                                     label="City" 
//                                     required 
//                                     field={store.city} 
//                                     placeholder="Enter city" 
//                                     className="col-span-3" 
//                                 />

//                                 <TextField 
//                                     label="State" 
//                                     required 
//                                     field={store.state} 
//                                     placeholder="Enter state" 
//                                     className="col-span-3" 
//                                 />

//                                 <TextField 
//                                     label="Pincode" 
//                                     required 
//                                     field={store.pincode} 
//                                     placeholder="Enter pincode" 
//                                     className="col-span-3" 
//                                     type="number"
//                                 />

//                                 <TextField 
//                                     label="Country" 
//                                     required 
//                                     field={store.country} 
//                                     placeholder="Enter country" 
//                                     className="col-span-3" 
//                                 />
//                             </div>
//                         </DetailPanelContent>
//                     </DetailPanelCard>
//                 </div>
//             </div>

//             {/* Remove Logo Confirmation Dialog */}
//             <ConfirmationDialog
//                 open={showRemoveLogoDialog}
//                 onOpenChange={setShowRemoveLogoDialog}
//                 title="Remove Logo"
//                 description="Are you sure you want to remove the facility logo? This action cannot be undone."
//                 confirmLabel="Remove Logo"
//                 cancelLabel="Cancel"
//                 onConfirm={handleRemoveLogo}
//                 onCancel={() => setShowRemoveLogoDialog(false)}
//                 variant="destructive"
//             />
//         </>
//     );
// }

import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { TextField } from "@/ui/components/text-field";
import { TextAreaField } from "@/ui/components/textarea-field/textarea-field";
import { ImageCropperDialog } from "@/features/shared/components/image-cropper/image-cropper-dialog";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { UserRoundCog } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import { useBlocker } from "react-router-dom";
import { FacilitiesContext, useFacilitiesStore } from "./context";
import { FacilitiesStore } from "./store";
import { SelectField } from "@/ui/components/select-field";
import { FacilityType } from "@/domain/common/models/facilitytypes";
import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
import { Input } from "@/ui/components/input";
import { Button } from "@/ui/components/button";
import axios from "axios";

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
    const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);

    const blocker = useBlocker(({ currentLocation, nextLocation }) =>
        store.hasUnsavedChanges && currentLocation.pathname !== nextLocation.pathname
    );

    useEffect(() => {
        if (blocker.state === "blocked") {
            setShowUnsavedChangesDialog(true);
        }
    }, [blocker.state]);

    const handleDiscardChanges = () => {
        setShowUnsavedChangesDialog(false);
        blocker.proceed?.();
    };

    const handleStayOnPage = () => {
        setShowUnsavedChangesDialog(false);
        blocker.reset?.();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await store.submitForm();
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
                    <Observer>{() => <FacilityForm />}</Observer>
                </AdminScrollableContainer>

                <ConfirmationDialog
                    open={showUnsavedChangesDialog}
                    onOpenChange={setShowUnsavedChangesDialog}
                    title="Unsaved Changes"
                    description="You have unsaved changes. Are you sure you want to leave this page? Your changes will be lost."
                    confirmLabel="Discard Changes"
                    cancelLabel="Stay on Page"
                    onConfirm={handleDiscardChanges}
                    onCancel={handleStayOnPage}
                    variant="destructive"
                />
            </form>
        </AdminFixedMain>
    );
}

function FacilityForm() {
    const store = useFacilitiesStore();
    const [cropperOpen, setCropperOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [croppedImageUrl, setCroppedImageUrl] = useState<string | null>(null);
    const [croppedFile, setCroppedFile] = useState<File | null>(null);
    const [showRemoveLogoDialog, setShowRemoveLogoDialog] = useState(false);

    const handleRemoveLogo = () => {
        setCroppedImageUrl(null);
        setCroppedFile(null);
        setShowRemoveLogoDialog(false);
    };

    const hasLogo = !!croppedImageUrl;

    const handleUploadLogo = async () => {
        if (!store.facilityId || !croppedFile) {
            alert("Please select a logo before uploading.");
            return;
        }
        const formData = new FormData();
        formData.append("file", croppedFile);
        try {
            await axios.post(
                `http://localhost:8080/facilities/${store.facilityId}/logo`,
                formData,
                { headers: { "Content-Type": "multipart/form-data" } }
            );
            alert("Logo uploaded successfully!");
        } catch (error) {
            alert("Failed to upload logo.");
        }
    };

    return (
        <>
            <div className="grid grid-cols-12 gap-6 p-4">
                <div className="col-span-12 md:col-span-3">
                    <DetailPanelCard>
                        <DetailPanelHeader>
                            <DetailPanelTitle>Facility Logo</DetailPanelTitle>
                        </DetailPanelHeader>
                        <DetailPanelContent className="flex flex-col gap-4 items-center p-4">
                            <div className="w-32 h-32 bg-gray-100 border border-gray-300 rounded-md flex items-center justify-center overflow-hidden">
                                {croppedImageUrl ? (
                                    <img src={croppedImageUrl} alt="Logo" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-gray-500 text-xs">Logo</span>
                                )}
                            </div>

                            <Button
                                type="button"
                                className="w-full"
                                onClick={() => document.getElementById("logo-input")?.click()}
                                disabled={store.submitState.isLoading}
                            >
                                Choose Logo
                            </Button>

                            <Button
                                type="button"
                                className="w-full"
                                onClick={handleUploadLogo}
                                disabled={!hasLogo || store.submitState.isLoading}
                            >
                                Upload Logo
                            </Button>

                            <Button
                                type="button"
                                variant="destructive"
                                className="w-full"
                                onClick={() => setShowRemoveLogoDialog(true)}
                                disabled={!hasLogo || store.submitState.isLoading}
                            >
                                Remove Logo
                            </Button>

                            <Input
                                id="logo-input"
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    if (file.size > 5 * 1024 * 1024) {
                                        store.submitState.setError("Logo file size should not exceed 5MB.");
                                        e.target.value = "";
                                        return;
                                    }
                                    setSelectedFile(file);
                                    setCropperOpen(true);
                                    e.target.value = "";
                                }}
                            />

                            <p className="text-xs text-gray-500 text-center">
                                Max file size: 5MB<br />
                                Allowed formats: JPG, PNG, GIF
                            </p>
                        </DetailPanelContent>
                    </DetailPanelCard>

                    <ImageCropperDialog
                        open={cropperOpen}
                        onOpenChange={setCropperOpen}
                        image={selectedFile || ""}
                        aspectRatio={1}
                        onCropComplete={(blob) => {
                            const file = new File([blob], "cropped-logo.jpg", { type: "image/jpeg" });
                            const url = URL.createObjectURL(blob);
                            setCroppedImageUrl(url);
                            setCroppedFile(file);
                        }}
                    />
                </div>

                <div className="col-span-12 md:col-span-9 space-y-6">
                    <DetailPanelCard>
                        <DetailPanelHeader>
                            <DetailPanelTitle>Facility Information</DetailPanelTitle>
                        </DetailPanelHeader>
                        <DetailPanelContent className="p-6">
                            <div className="grid grid-cols-12 gap-6">
                                <TextField
                                    label="Facility Name"
                                    required
                                    field={store.facilityName}
                                    placeholder="Enter facility name"
                                    className="col-span-6"
                                />
                                <SelectField
                                    id="input-facility-type"
                                    label="Facility Type"
                                    required
                                    className="col-span-6"
                                    field={store.facilityType}
                                    placeholder="Select facility type"
                                    options={FacilityType.values}
                                    valueGetter={(v) => v?.value || ""}
                                    valueSetter={(value) =>
                                        value === "" ? null : FacilityType.fromValue(value)
                                    }
                                    optionValueGetter={(t) => t.value}
                                    optionLabelGetter={(t) => t.label}
                                    clearable
                                />
                            </div>
                        </DetailPanelContent>
                    </DetailPanelCard>

                    <DetailPanelCard>
                        <DetailPanelHeader>
                            <DetailPanelTitle>Contact Information</DetailPanelTitle>
                        </DetailPanelHeader>
                        <DetailPanelContent className="p-6">
                            <div className="grid grid-cols-12 gap-6">
                                <TextField
                                    label="Contact Number"
                                    field={store.contactNumber}
                                    placeholder="Enter contact number"
                                    className="col-span-4"
                                    type="number"
                                />
                                <TextField
                                    label="Email"
                                    field={store.email}
                                    type="email"
                                    placeholder="Enter email address"
                                    className="col-span-4"
                                />
                                <TextField
                                    label="Website"
                                    field={store.website}
                                    placeholder="Enter website URL"
                                    className="col-span-4"
                                />
                            </div>
                        </DetailPanelContent>
                    </DetailPanelCard>

                    <DetailPanelCard>
                        <DetailPanelHeader>
                            <DetailPanelTitle>Address Information</DetailPanelTitle>
                        </DetailPanelHeader>
                        <DetailPanelContent className="p-6 space-y-6">
                            <TextAreaField
                                label="Address Line 1"
                                required
                                field={store.addressLine1}
                                rows={2}
                                placeholder="Enter full address (Door No, Street, Area)"
                            />
                            <TextField
                                label="Address Landmark"
                                field={store.addressLandmark}
                                placeholder="Near/by landmark (optional)"
                            />
                            <div className="grid grid-cols-12 gap-6">
                                <TextField label="City" required field={store.city} placeholder="Enter city" className="col-span-3" />
                                <TextField label="State" required field={store.state} placeholder="Enter state" className="col-span-3" />
                                <TextField label="Pincode" required field={store.pincode} placeholder="Enter pincode" className="col-span-3" type="number" />
                                <TextField label="Country" required field={store.country} placeholder="Enter country" className="col-span-3" />
                            </div>
                        </DetailPanelContent>
                    </DetailPanelCard>
                </div>
            </div>

            <ConfirmationDialog
                open={showRemoveLogoDialog}
                onOpenChange={setShowRemoveLogoDialog}
                title="Remove Logo"
                description="Are you sure you want to remove the facility logo? This action cannot be undone."
                confirmLabel="Remove Logo"
                cancelLabel="Cancel"
                onConfirm={handleRemoveLogo}
                onCancel={() => setShowRemoveLogoDialog(false)}
                variant="destructive"
            />
        </>
    );
}
