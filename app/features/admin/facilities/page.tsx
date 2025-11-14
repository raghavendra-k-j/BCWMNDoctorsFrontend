// import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
// import {
//   AdminPageHeaderBar,
//   AdminTitleGroup
// } from "@/features/shared/components/admin-containers/admin-page-header-container";
// import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
// import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
// import { SaveButton } from "@/features/shared/components/button/save-button";
// import { TextField } from "@/ui/components/text-field";
// import { TextAreaField } from "@/ui/components/textarea-field/textarea-field";
// import { ImageCropperDialog } from "@/features/shared/components/image-cropper/image-cropper-dialog";
// import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
// import { UserRoundCog, ImageIcon } from "lucide-react";
// import { Observer } from "mobx-react-lite";
// import { useEffect, useRef, useState } from "react";
// import { useBlocker } from "react-router-dom";
// import { FacilitiesContext, useFacilitiesStore } from "./context";
// import { FacilitiesStore } from "./store";
// import { SelectField } from "@/ui/components/select-field";
// import { FacilityType } from "@/domain/common/models/facilitytypes";
// import {
//   DetailPanelCard,
//   DetailPanelContent,
//   DetailPanelHeader,
//   DetailPanelTitle
// } from "@/features/shared/components/card/detail-panel-card";
// import { Input } from "@/ui/components/input";
// import { Button } from "@/ui/components/button";
// import { PhoneField } from "@/ui/components/phone-field";
// import {
//   emailFormatter,
//   personNameFormatter
// } from "@/ui/input-formatters/identity-formatters";
// import { digitsOnlyFormatter, lengthLimitingFormatter, lettersOnlyFormatter } from "@/ui/input-formatters";
// import { formatFileSize } from "@/core/utils/file-size-fmt";
// import { ImageUploadPreview } from "./picture-upload";
// import { toast } from "sonner";

// export default function FacilitiesPage() {
//   const storeRef = useRef<FacilitiesStore | null>(null);
//   if (!storeRef.current) {
//     storeRef.current = new FacilitiesStore();
//   }
//   return (
//     <FacilitiesContext.Provider value={storeRef.current}>
//       <PageInner />
//     </FacilitiesContext.Provider>
//   );
// }

// function PageInner() {
//   const store = useFacilitiesStore();
//   const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] =
//     useState(false);

//   const blocker = useBlocker(
//     ({ currentLocation, nextLocation }) =>
//       store.hasUnsavedChanges &&
//       currentLocation.pathname !== nextLocation.pathname
//   );

//   useEffect(() => {
//     if (blocker.state === "blocked") {
//       setShowUnsavedChangesDialog(true);
//     }
//   }, [blocker.state]);

//   const handleDiscardChanges = () => {
//     setShowUnsavedChangesDialog(false);
//     blocker.proceed?.();
//   };

//   const handleStayOnPage = () => {
//     setShowUnsavedChangesDialog(false);
//     blocker.reset?.();
//   };

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     store.submitForm();
//   };

//   return (
//     <AdminFixedMain asChild>
//       <form onSubmit={handleSubmit} autoComplete="off">
//         <AdminPageHeaderBar>
//           <AdminTitleGroup>
//             <AdminPageCrumb
//               title="Facility Settings"
//               variant="active"
//               icon={UserRoundCog}
//             />
//           </AdminTitleGroup>
//           <Observer>
//             {() => (
//               <SaveButton
//                 text={
//                   store.submitState.isLoading ? "Saving..." : "Save Changes"
//                 }
//                 type="submit"
//                 loading={store.submitState.isLoading}
//                 disabled={store.submitState.isLoading}
//               />
//             )}
//           </Observer>
//         </AdminPageHeaderBar>

//         <AdminScrollableContainer className="px-6 py-6">
//           <Observer>{() => <FacilityForm />}</Observer>
//         </AdminScrollableContainer>

//         <ConfirmationDialog
//           open={showUnsavedChangesDialog}
//           onOpenChange={setShowUnsavedChangesDialog}
//           title="Unsaved Changes"
//           description="You have unsaved changes. Are you sure you want to leave this page? Your changes will be lost."
//           confirmLabel="Discard Changes"
//           cancelLabel="Stay on Page"
//           onConfirm={handleDiscardChanges}
//           onCancel={handleStayOnPage}
//           variant="destructive"
//         />
//       </form>
//     </AdminFixedMain>
//   );
// }

// function FormSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
//     return (
//         <div className="">
//             {children}
//         </div>
//     );
// }

// function FacilityForm() {
//   const store = useFacilitiesStore();

//   const [cropperOpen, setCropperOpen] = useState(false);
//   const [selectedFile, setSelectedFile] = useState<File | null>(null);
//   const [showRemoveLogoDialog, setShowRemoveLogoDialog] = useState(false);
//   const [isDragActive, setIsDragActive] = useState(false);

//   const handleRemoveLogo = () => {
//     store.removeFacilityLogo();
//     setShowRemoveLogoDialog(false);
//   };

//   const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (!file) return;

//     if (file.size > store.maxLogoSize) {
//       // alert(`Logo file size should not exceed ${formatFileSize(store.maxLogoSize)}.`);
//       toast.error(`Logo file size should not exceed ${formatFileSize(store.maxLogoSize)}.`);
//       e.target.value = "";
//       return;
//     }

//     setSelectedFile(file);
//     setCropperOpen(true);
//     e.target.value = "";
//   };

//   const handleLogoClick = () => {
//     document.getElementById("logo-input")?.click();
//   };

//   const handleDragOver = (e: React.DragEvent) => {
//     e.preventDefault();
//     setIsDragActive(true);
//   };

//   const handleDragLeave = (e: React.DragEvent) => {
//     e.preventDefault();
//     setIsDragActive(false);
//   };

//   const handleDrop = (e: React.DragEvent) => {
//     e.preventDefault();
//     setIsDragActive(false);

//     const file = e.dataTransfer.files?.[0];
//     if (!file) return;

//     if (!file.type.startsWith("image/")) {
//       alert("Please upload an image file.");
//       return;
//     }

//     if (file.size > store.maxLogoSize) {
//       alert(`Logo file size should not exceed ${formatFileSize(store.maxLogoSize)}.`);
//       return;
//     }

//     setSelectedFile(file);
//     setCropperOpen(true);
//   };

//   return (
//     <>
//       <div className="grid grid-cols-12 gap-6 p-4">
//         {/* LEFT SIDE - Logo */}
//         <div className="col-span-12 md:col-span-3">
//           <DetailPanelCard>
//             <DetailPanelHeader>
//               <DetailPanelTitle>Facility Logo</DetailPanelTitle>
//             </DetailPanelHeader>

//             <DetailPanelContent 
//               className={`flex flex-col gap-4 justify-center items-center p-4 ${isDragActive ? 'border-primary' : ''}`}
//               onDragOver={handleDragOver}
//               onDragLeave={handleDragLeave}
//               onDrop={handleDrop}
//             >
//               <Observer>
//                 {() => {
//                   if (store.hasLogo) {
//                     return (
//                       <div className="flex flex-col size-full gap-4 items-center">
//                         <ImageUploadPreview
//                           src={store.currentFacilityLogo}
//                           alt="Facility Logo"
//                           className="h-64 w-full object-cover rounded-lg cursor-pointer"
//                           onClick={handleLogoClick}
//                         />
//                         <div className="flex flex-row gap-2 ">
//                           <Button
//                             type="button"
//                             variant="destructive-outline"
//                             onClick={() => setShowRemoveLogoDialog(true)}
//                             disabled={store.submitState.isLoading}
//                           >
//                             Remove Logo
//                           </Button>
//                           <Button
//                             type="button"
//                             variant="outline"
//                             onClick={handleLogoClick}
//                             disabled={store.submitState.isLoading}
//                           >
//                             Change logo
//                           </Button>
//                         </div>
//                       </div>
//                     );
//                   } else {
//                     return (
//                       <div 
//                         className="cursor-pointer size-full flex flex-col gap-2 items-center justify-center border-2 border-dashed border-default rounded-lg text-center p-5"
//                         onClick={handleLogoClick}
//                       >
//                         <ImageIcon className="text-tertiary size-12 mb-1" />
//                         <div className="text-sm font-semibold text-secondary mb-0.5">
//                           Upload facility logo
//                         </div>
//                         <div className="text-xs text-tertiary mb-0.5">
//                           Drag and drop or click to browse
//                         </div>
//                         <div className="text-xs text-tertiary uppercase">
//                           {store.allowedLogoExtensions.join(", ")} • Max {formatFileSize(store.maxLogoSize)}
//                         </div>
//                       </div>
//                     );
//                   }
//                 }}
//               </Observer>

//               <Input
//                 id="logo-input"
//                 type="file"
//                 accept="image/*"
//                 className="hidden"
//                 onChange={handleFileInputChange}
//               />
//             </DetailPanelContent>
//           </DetailPanelCard>

//           <ImageCropperDialog
//             open={cropperOpen}
//             onOpenChange={setCropperOpen}
//             image={selectedFile || ""}
//             aspectRatio={1}
//             onCropComplete={(blob) => {
//               const file = new File([blob], "cropped-logo.jpg", {
//                 type: "image/jpeg"
//               });
//               store.handleFileSelect(file);
//             }}
//           />
//         </div>

//         {/* RIGHT SIDE - Form Sections */}
//         <div className="col-span-12 md:col-span-9 space-y-6">
//           {/* BASIC INFO */}
//           <DetailPanelCard>
//             <DetailPanelHeader>
//               <DetailPanelTitle>Facility Information</DetailPanelTitle>
//             </DetailPanelHeader>
//             <DetailPanelContent className="p-6">
//               <div className="grid grid-cols-12 gap-6">
//                 <TextField
//                   label="Facility Name"
//                   required
//                   field={store.facilityName}
//                   placeholder="Enter facility name"
//                   inputFormatters={[personNameFormatter()]}
//                   className="col-span-6"
//                 />

//                 <SelectField
//                   id="input-facility-type"
//                   label="Facility Type"
//                   required
//                   className="col-span-6"
//                   field={store.facilityType}
//                   placeholder="Select facility type"
//                   options={FacilityType.values}
//                   valueGetter={(v) => v?.value || ""}
//                   valueSetter={(value) =>
//                     value === "" ? null : FacilityType.fromValue(value)
//                   }
//                   optionValueGetter={(t) => t.value}
//                   optionLabelGetter={(t) => t.label}
//                   clearable
//                 />
//               </div>
//             </DetailPanelContent>
//           </DetailPanelCard>

//           {/* CONTACT INFO */}
//           <DetailPanelCard>
//             <DetailPanelHeader>
//               <DetailPanelTitle>Contact Information</DetailPanelTitle>
//             </DetailPanelHeader>
//             <DetailPanelContent className="p-6">
//               <div className="grid grid-cols-12 gap-6">
//                 <PhoneField
//                   id="input-phone"
//                   placeholder="Enter mobile number"
//                   className="col-span-4"
//                   required={true}
//                   label="Contact Number"
//                   field={store.contactNumber}
//                   inputFormatters={[lengthLimitingFormatter(10)]}
//                 />

//                 <TextField
//                   id="input-email"
//                   label="Email"
//                   field={store.email}
//                   type="text"
//                   placeholder="Enter email address"
//                   className="col-span-4"
//                   autoComplete="new-email"
//                   inputFormatters={[emailFormatter()]}
//                 />

//                 <TextField
//                   label="Website"
//                   field={store.website}
//                   placeholder="Enter website URL"
//                   className="col-span-4"
//                 />
//               </div>
//             </DetailPanelContent>
//           </DetailPanelCard>

//           {/* ADDRESS INFO */}
//           <DetailPanelCard>
//             <DetailPanelHeader>
//               <DetailPanelTitle>Address Information</DetailPanelTitle>
//             </DetailPanelHeader>
//             <DetailPanelContent className="p-6 space-y-6">
//               <TextAreaField
//                 label="Address Line 1"
//                 required
//                 field={store.addressLine1}
//                 rows={2}
//                 placeholder="Enter full address (Door No, Street, Area)"
//               />

//               <TextField
//                 label="Address Landmark"
//                 field={store.addressLandmark}
//                 placeholder="Near/by landmark (optional)"
//               />

//               <div className="grid grid-cols-12 gap-6">
//                 <TextField
//                   label="City"
//                   required
//                   field={store.city}
//                   placeholder="Enter city"
//                   className="col-span-3"
//                   inputFormatters={[lettersOnlyFormatter()]}
//                 />

//                 <TextField
//                   label="State"
//                   required
//                   field={store.state}
//                   placeholder="Enter state"
//                   className="col-span-3"
//                   inputFormatters={[lettersOnlyFormatter()]}
//                 />

//                 <TextField
//                   label="Pincode"
//                   required
//                   field={store.pincode}
//                   placeholder="Enter pincode"
//                   className="col-span-3"
//                   inputFormatters={[digitsOnlyFormatter(), lengthLimitingFormatter(6)]}
//                 />

//                 <TextField
//                   label="Country"
//                   required
//                   field={store.country}
//                   placeholder="Enter country"
//                   className="col-span-3"
//                 />
//               </div>
//             </DetailPanelContent>
//           </DetailPanelCard>
//         </div>
//       </div>

//       {/* Remove Logo Confirmation Dialog */}
//       <ConfirmationDialog
//         open={showRemoveLogoDialog}
//         onOpenChange={setShowRemoveLogoDialog}
//         title="Remove Logo"
//         description="Are you sure you want to remove the facility logo? This action cannot be undone."
//         confirmLabel="Remove Logo"
//         cancelLabel="Cancel"
//         onConfirm={handleRemoveLogo}
//         onCancel={() => setShowRemoveLogoDialog(false)}
//         variant="destructive"
//       />
//     </>
//   );
// }

import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import {
  AdminPageHeaderBar,
  AdminTitleGroup
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { TextField } from "@/ui/components/text-field";
import { TextAreaField } from "@/ui/components/textarea-field/textarea-field";
import { ImageCropperDialog } from "@/features/shared/components/image-cropper/image-cropper-dialog";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { UserRoundCog, ImageIcon } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import { useBlocker } from "react-router-dom";
import { FacilitiesContext, useFacilitiesStore } from "./context";
import { FacilitiesStore } from "./store";
import { SelectField } from "@/ui/components/select-field";
import { FacilityType } from "@/domain/common/models/facilitytypes";
import {
  DetailPanelCard,
  DetailPanelContent,
  DetailPanelHeader,
  DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { Input } from "@/ui/components/input";
import { Button } from "@/ui/components/button";
import { PhoneField } from "@/ui/components/phone-field";
import {
  emailFormatter,
  personNameFormatter
} from "@/ui/input-formatters/identity-formatters";
import { digitsOnlyFormatter, lengthLimitingFormatter } from "@/ui/input-formatters";
import { formatFileSize } from "@/core/utils/file-size-fmt";
import { ImageUploadPreview } from "./picture-upload";
import { toast } from "sonner";
import { CountrySelect, StateSelect, CitySelect, PhonecodeSelect } from "react-country-state-city";
import "react-country-state-city/dist/react-country-state-city.css";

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

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      store.hasUnsavedChanges &&
      currentLocation.pathname !== nextLocation.pathname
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
                text={
                  store.submitState.isLoading ? "Saving..." : "Save Changes"
                }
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
  const [showRemoveLogoDialog, setShowRemoveLogoDialog] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);

  const handleRemoveLogo = () => {
    store.removeFacilityLogo();
    setShowRemoveLogoDialog(false);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > store.maxLogoSize) {
      toast.error(`Logo file size should not exceed ${formatFileSize(store.maxLogoSize)}.`);
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
    setCropperOpen(true);
    e.target.value = "";
  };

  const handleLogoClick = () => {
    document.getElementById("logo-input")?.click();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file.");
      return;
    }

    if (file.size > store.maxLogoSize) {
      toast.error(`Logo file size should not exceed ${formatFileSize(store.maxLogoSize)}.`);
      return;
    }

    setSelectedFile(file);
    setCropperOpen(true);
  };

  return (
    <>
      <div className="grid grid-cols-12 gap-6 p-4">
        {/* LEFT SIDE - Logo */}
        <div className="col-span-12 md:col-span-3">
          <DetailPanelCard>
            <DetailPanelHeader>
              <DetailPanelTitle>Facility Logo</DetailPanelTitle>
            </DetailPanelHeader>

            <DetailPanelContent 
              className={`flex flex-col gap-4 justify-center items-center p-4 ${isDragActive ? 'border-primary' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <Observer>
                {() => {
                  if (store.hasLogo) {
                    return (
                      <div className="flex flex-col size-full gap-4 items-center">
                        <ImageUploadPreview
                          src={store.currentFacilityLogo}
                          alt="Facility Logo"
                          className="h-64 w-full object-cover rounded-lg cursor-pointer"
                          onClick={handleLogoClick}
                        />
                        <div className="flex flex-row gap-2 ">
                          <Button
                            type="button"
                            variant="destructive-outline"
                            onClick={() => setShowRemoveLogoDialog(true)}
                            disabled={store.submitState.isLoading}
                          >
                            Remove Logo
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={handleLogoClick}
                            disabled={store.submitState.isLoading}
                          >
                            Change logo
                          </Button>
                        </div>
                      </div>
                    );
                  } else {
                    return (
                      <div 
                        className="cursor-pointer size-full flex flex-col gap-2 items-center justify-center border-2 border-dashed border-default rounded-lg text-center p-5"
                        onClick={handleLogoClick}
                      >
                        <ImageIcon className="text-tertiary size-12 mb-1" />
                        <div className="text-sm font-semibold text-secondary mb-0.5">
                          Upload facility logo
                        </div>
                        <div className="text-xs text-tertiary mb-0.5">
                          Drag and drop or click to browse
                        </div>
                        <div className="text-xs text-tertiary uppercase">
                          {store.allowedLogoExtensions.join(", ")} • Max {formatFileSize(store.maxLogoSize)}
                        </div>
                      </div>
                    );
                  }
                }}
              </Observer>

              <Input
                id="logo-input"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileInputChange}
              />
            </DetailPanelContent>
          </DetailPanelCard>

          <ImageCropperDialog
            open={cropperOpen}
            onOpenChange={setCropperOpen}
            image={selectedFile || ""}
            aspectRatio={1}
            onCropComplete={(blob) => {
              const file = new File([blob], "cropped-logo.jpg", {
                type: "image/jpeg"
              });
              store.handleFileSelect(file);
            }}
          />
        </div>

        {/* RIGHT SIDE - Form Sections */}
        <div className="col-span-12 md:col-span-9 space-y-6">
          {/* BASIC INFO */}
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
                  inputFormatters={[personNameFormatter()]}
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

          {/* CONTACT INFO */}
          <DetailPanelCard>
            <DetailPanelHeader>
              <DetailPanelTitle>Contact Information</DetailPanelTitle>
            </DetailPanelHeader>
            <DetailPanelContent className="p-6">
              <div className="grid grid-cols-12 gap-6">
                <PhoneField
                  id="input-phone"
                  placeholder="Enter mobile number"
                  className="col-span-4"
                  required={true}
                  label="Contact Number"
                  field={store.contactNumber}
                  inputFormatters={[lengthLimitingFormatter(10)]}
                />

                <TextField
                  id="input-email"
                  label="Email"
                  field={store.email}
                  type="text"
                  placeholder="Enter email address"
                  className="col-span-4"
                  autoComplete="new-email"
                  inputFormatters={[emailFormatter()]}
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

          {/* ADDRESS INFO */}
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
                <div className="col-span-4">
                  <label className="block text-sm font-medium mb-2">
                    Country <span className="text-destructive">*</span>
                  </label>
                  <Observer>
                    {() => (
                      <CountrySelect
                        onChange={(e: any) => {
                          store.countryId.value = e.id;
                          store.country.value = e.name;
                          // Reset state and city when country changes
                          store.stateId.value = 0;
                          store.state.value = "";
                          store.cityId.value = 0;
                          store.city.value = "";
                        }}
                        placeHolder="Select Country"
                        containerClassName="w-full"
                        inputClassName="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    )}
                  </Observer>
                </div>

                <div className="col-span-4">
                  <label className="block text-sm font-medium mb-2">
                    State <span className="text-destructive">*</span>
                  </label>
                  <Observer>
                    {() => (
                      <StateSelect
                        countryid={store.countryId.value}
                        onChange={(e: any) => {
                          store.stateId.value = e.id;
                          store.state.value = e.name;
                          // Reset city when state changes
                          store.cityId.value = 0;
                          store.city.value = "";
                        }}
                        placeHolder="Select State"
                        containerClassName="w-full"
                        inputClassName="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    )}
                  </Observer>
                </div>
                <div className="col-span-4">
                  < PhonecodeSelect
                  
                  placeHolder="phone"/>
                </div>

                <div className="col-span-4">
                  <label className="block text-sm font-medium mb-2">
                    City <span className="text-destructive">*</span>
                  </label>
                  <Observer>
                    {() => (
                      <CitySelect
                        countryid={store.countryId.value}
                        stateid={store.stateId.value}
                        onChange={(e: any) => {
                          store.cityId.value = e.id;
                          store.city.value = e.name;
                        }}
                        placeHolder="Select City"
                        containerClassName="w-full"
                        inputClassName="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    )}
                  </Observer>
                </div>

                <TextField
                  label="Pincode"
                  required
                  field={store.pincode}
                  placeholder="Enter pincode"
                  className="col-span-12"
                  inputFormatters={[digitsOnlyFormatter(), lengthLimitingFormatter(6)]}
                />
              </div>
            </DetailPanelContent>
          </DetailPanelCard>
        </div>
      </div>

      {/* Remove Logo Confirmation Dialog */}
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