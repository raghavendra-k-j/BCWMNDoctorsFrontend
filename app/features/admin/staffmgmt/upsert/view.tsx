import { Gender } from "@/domain/common/models/gender";
import type { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import {
  DetailPanelCard,
  DetailPanelContent,
  DetailPanelHeader,
  DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { UnsavedChangesGuard } from "@/features/shared/components/unsaved";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { PhoneFormField } from "@/ui/components/phone-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";
import {
  StaffUpsertContext,
  useStaffUpsertStore,
  type StaffUpsertStore
} from "./store";
import { ImageCropperDialog } from "@/features/shared/components/image-cropper";
import { Button } from "@/ui/components/button";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  CheckCircle,
  FileText,
  Upload,
  UserCircle,
  X,
  Image
} from "lucide-react";
import { ImageUploadPreview } from "@/features/shared/components/picture-upload/picture-upload-preview";
import {
  ImagePickerWithCropper,
  useImagePickerWithCropper
} from "@/features/shared/components/picture-upload";
import { formatFileSize } from "@/core/utils/file-size-fmt";

//region Main
export function StaffUpsertForm({ store }: { store: StaffUpsertStore }) {
  return (
    <StaffUpsertContext.Provider value={store}>
      <FormContent />
    </StaffUpsertContext.Provider>
  );
}

function FormContent() {
  const store = useStaffUpsertStore();

  return (
    <UnsavedChangesGuard hasUnsavedChanges={() => store.hasUnsavedChanges}>
      <form autoComplete="off">
        <div className={cn("grid grid-cols-12 gap-4 p-4")}>
          <div className="col-span-12 lg:col-span-3">
            <ProfilePictureView />
          </div>
          <div className="col-span-12 lg:col-span-9 space-y-6">
            <BasicInformationView />
            <Observer>
              {() =>
                store.isDoctorRoleSelected ? (
                  <ProfessionalInformationView />
                ) : null
              }
            </Observer>
          </div>
        </div>
      </form>
    </UnsavedChangesGuard>
  );
}
//endregion

//region Basic Information
function BasicInformationView() {
  const store = useStaffUpsertStore();
  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Basic Information</DetailPanelTitle>
      </DetailPanelHeader>

      <DetailPanelContent className="p-4">
        <div className="grid grid-cols-12 gap-6">
          <TextFormField
            id="input-first-name"
            label="First name"
            placeholder="Enter first name"
            field={store.firstName}
            required
            className="col-span-4"
          />

          <TextFormField
            id="input-last-name"
            label="Last name"
            placeholder="Enter last name"
            field={store.lastName}
            className="col-span-4"
          />

          <TextFormField
            id="input-username"
            label="Username"
            placeholder="Enter username"
            field={store.username}
            required
            className="col-span-4"
          />

          <SelectFormField
            id="input-gender"
            label="Gender"
            placeholder="Select gender"
            field={store.gender}
            options={Gender.values}
            optionValue={(g: Gender) => g.value}
            optionLabel={(g: Gender) => g.label}
            required
            className="col-span-4"
          />

          <TextFormField
            id="input-email"
            label="Email"
            placeholder="Enter email address"
            field={store.email}
            className="col-span-4"
            required={true}
          />

          <PhoneFormField
            id="input-phone"
            label="Phone"
            placeholder="Enter phone number"
            field={store.phone}
            className="col-span-4"
            required={true}
          />

          <SelectFormField
            id="input-role"
            label="Role"
            required
            className="col-span-4"
            field={store.role}
            placeholder="Select role"
            options={store.roles}
            optionValue={(r: StaffRoleBase) => r.id}
            optionLabel={(r: StaffRoleBase) => r.name}
          />

          {!store.isUpdate && (
            <TextFormField
              id="input-password"
              placeholder="Create password"
              className="col-span-4"
              required={true}
              label="Password"
              autoComplete="new-password"
              field={store.password}
              type="password"
            />
          )}
        </div>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

//endregion

//region Professional Information
function ProfessionalInformationView() {
  const store = useStaffUpsertStore();
  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Professional Information</DetailPanelTitle>
      </DetailPanelHeader>

      <DetailPanelContent className="px-6 py-6">
        <div className="grid grid-cols-12 gap-6">
          <TextFormField
            id="input-qualification"
            label="Qualification"
            placeholder="Enter qualification"
            field={store.doctorQualification}
            className="col-span-4"
          />

          <TextFormField
            id="input-speciality"
            label="Speciality"
            placeholder="Enter speciality"
            field={store.doctorSpeciality}
            className="col-span-4"
          />

          <TextFormField
            id="input-registration-number"
            label="Registration Number"
            placeholder="Enter registration number"
            field={store.doctorRegistrationNo}
            className="col-span-4"
          />

          <DateFormField
            id="input-career-start-date"
            label="Career Start Date"
            placeholder="Select career start date"
            field={store.doctorCareerStartDate}
            className="col-span-4"
          />

          <TextFormField
            id="input-experience"
            label="Experience"
            placeholder="Experience"
            field={store.doctorYearsOfExperience}
            disabled
            className="col-span-4"
          />
        </div>
        {/* Document Uploads Section */}
        <div className="grid grid-cols-12 gap-6 pt-6 mt-6 ">
          <div className="col-span-6">
            <MedicalCertificateUpload />
          </div>
          <div className="col-span-6">
            <DigitalSignatureUpload />
          </div>
        </div>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// /region Document Uploads
function MedicalCertificateUpload() {
  const store = useStaffUpsertStore();
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null); // 👈 for triggering input programmatically

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    store.handleMedicalCertificateSelect(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0] || null;
    store.handleMedicalCertificateSelect(file);
  };

  const handleClick = () => {
    fileInputRef.current?.click(); // 👈 open file dialog on “Change” click
  };

  return (
    <div>
      <label className="block text-sm font-medium mb-2">
        Medical Certificate <span className="text-destructive">*</span>
      </label>

      <Observer>
        {() => {
          const currentCert = store.currentMedicalCertificate;

          if (!currentCert) {
            return (
              <label
                className={cn(
                  "border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-colors",
                  isDragging
                    ? "border-primary/40 bg-primary/10"
                    : "border-gray-300 hover:border-primary/40 hover:bg-primary/10"
                )}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={store.medicalCertAllowedExtensions.join(",")}
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Upload className="w-8 h-8 text-primary mb-2" />
                <div className="text-sm font-medium text-foreground mb-1">
                  Upload Medical Certificate
                </div>
                <div className="text-xs text-muted-foreground mb-1">
                  Click to browse or drag and drop
                </div>
                <div className="text-xs text-muted-foreground uppercase">
                  {store.medicalCertAllowedExtensions.join(", ")} • MAX{" "}
                  {formatFileSize(store.maxMedicalCertSize)}
                </div>
              </label>
            );
          }

          const fileName =
            currentCert instanceof File
              ? currentCert.name
              : "Medical Certificate";
          const fileSize =
            currentCert instanceof File ? formatFileSize(currentCert.size) : "";

          return (
            <div className="border border-success/30 bg-success/5 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-success" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">
                      {fileName}
                    </div>
                    {fileSize && (
                      <div className="text-xs text-muted-foreground">
                        {fileSize}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {/* ✅ Change button added */}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleClick}
                  >
                    Change
                  </Button>

                  {/* ❌ Remove button */}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:bg-destructive/10"
                    onClick={() => store.removeMedicalCertificate()}
                  >
                    <X className="w-4 h-4" />
                  </Button>

                  {/* ✅ Hidden input for re-upload */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={store.medicalCertAllowedExtensions.join(",")}
                    onChange={handleFileChange}
                    className="hidden"
                    aria-label="Upload Medical Certificate" // ✅ adds accessible name
                  />
                </div>
              </div>
            </div>
          );
        }}
      </Observer>
    </div>
  );
}

function DigitalSignatureUpload() {
  const store = useStaffUpsertStore();

  const handleFileSelect = (file: File) => {
    store.handleDigitalSignatureSelect(file);
   
  };
  
  return (
    <div>
      <label className="block text-sm font-medium mb-2">
        Digital Signature{" "}
        <span className="text-xs text-muted-foreground">(Optional)</span>
      </label>
      <ImagePickerWithCropper
        onImageSelected={handleFileSelect}
           
        aspectRatio={16 / 9} // Optional: Set aspect ratio for signature
      >
        <DigitalSignatureContent />
      </ImagePickerWithCropper>
    </div>
  );
}

function DigitalSignatureContent() {
  const store = useStaffUpsertStore();
  const { open, getInputProps, getRootProps, isDragActive } =
    useImagePickerWithCropper();

  const handleClick = () => {
    open();
  };

  return (
    <>
      <input
        {...getInputProps()}
        accept={store.signatureAllowedExtensions.join(",")}
      />
      <div {...getRootProps()}>
        <Observer>
          {() => {
            const currentSign = store.currentDigitalSignature;

            if (!currentSign) {
              // 🟢 When no file is selected
              return (
                <label
                  className={cn(
                    "border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-colors",
                    isDragActive
                      ? "border-primary/40 bg-primary/10"
                      : "border-gray-300 hover:border-primary/40 hover:bg-primary/5"
                  )}
                  onClick={handleClick}
                >
                  <Upload className="w-8 h-8 text-primary mb-2" />
                  <div className="text-sm font-medium text-foreground mb-1">
                    Upload Digital Signature
                  </div>
                  <div className="text-xs text-muted-foreground mb-1">
                    Click to browse or drag and drop
                  </div>
                  <div className="text-xs text-muted-foreground uppercase">
                    {store.signatureAllowedExtensions.join(", ")} • MAX{" "}
                    {formatFileSize(store.maxSignatureSize)}
                  </div>
                </label>
              );
            }

            // 🟡 When a file is selected — show image preview with circular thumbnail
            return (
              <div className="border border-primary/20 bg-primary/5 rounded-lg p-4 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {/* Circular image preview */}
                    <div className="relative w-12 h-12 rounded-full overflow-hidden bg-primary/10 flex-shrink-0">
                      <ImageUploadPreview
                        src={currentSign}
                        alt="Digital Signature"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-foreground">
                        {currentSign instanceof File
                          ? currentSign.name
                          : "Digital Signature"}
                      </div>
                      {currentSign instanceof File && (
                        <div className="text-xs text-muted-foreground">
                          {formatFileSize(currentSign.size)}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleClick}
                    >
                      Change
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:bg-destructive/10"
                      onClick={() => store.removeDigitalSignature()}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          }}
        </Observer>
      </div>
    </>
  );
}

function ProfilePictureView() {
  const store = useStaffUpsertStore();
  const handleFileSelect = (file: File) => {
    store.handleFileSelect(file);
  };
  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Profile Picture</DetailPanelTitle>
      </DetailPanelHeader>
      <ImagePickerWithCropper onImageSelected={handleFileSelect}>
        <ProfilePictureContent />
      </ImagePickerWithCropper>
    </DetailPanelCard>
  );
}

function ProfilePictureContent() {
  const store = useStaffUpsertStore();
  const { open, getInputProps, getRootProps, isDragActive } =
    useImagePickerWithCropper();

  const handleClick = () => {
    open();
  };

  return (
    <>
      <input {...getInputProps()} />
      <div {...getRootProps()}>
        <DetailPanelContent
          className={`flex flex-col gap-4 justify-center items-center p-4 ${isDragActive ? "border-primary" : ""}`}
        >
          <Observer>
            {() => {
              if (store.currentProfilePicture) {
                return (
                  <div className="flex flex-col size-full gap-4 items-center">
                    <ImageUploadPreview
                      src={store.currentProfilePicture}
                      alt="Profile Picture"
                      className="h-64 w-full object-cover rounded-lg cursor-pointer"
                      onClick={handleClick}
                    />
                    <div className="flex flex-row gap-2">
                      <Button
                        type="button"
                        variant={"destructive-outline"}
                        onClick={() => store.removeProfilePicture()}
                      >
                        Remove Picture
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleClick}
                      >
                        Change Picture
                      </Button>
                    </div>
                  </div>
                );
              } else {
                return <NoPictureView onClick={handleClick} />;
              }
            }}
          </Observer>
        </DetailPanelContent>
      </div>
    </>
  );
}

function NoPictureView({ onClick }: { onClick: () => void }) {
  const store = useStaffUpsertStore();
  return (
    <div
      className="cursor-pointer size-full flex flex-col gap-2 items-center justify-center border-2 border-dashed border-default rounded-lg text-center p-5"
      onClick={onClick}
    >
      <UserCircle className="text-tertiary size-12 mb-1" />
      <div className="text-sm font-semibold text-secondary mb-0.5">
        Upload profile picture
      </div>
      <div className="text-xs text-tertiary mb-0.5">
        Drag and drop or click to browse
      </div>
      <div className="text-xs text-tertiary uppercase">
        {store.profilePictureAllowedExtensions.join(", ")} • Max{" "}
        {formatFileSize(store.maxProfilePictureSize)}
      </div>
    </div>
  );
}
