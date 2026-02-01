import { formatFileSize } from "@/core/utils/file-size-fmt";
import { LOGO_PICTURE_ALLOWED_FILE_EXTENSIONS, LOGO_PICTURE_ALLOWED_TYPES, LOGO_PICTURE_MAX_SIZE_IN_BYTES } from "@/domain/common/const/facility-const";
import type { FacilityType } from "@/domain/facilitymgmt/models/facility-type";
import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
import { ImagePickerWithCropper, useImagePickerWithCropper } from "@/features/common/shared/components/image-picker-with-cropper";
import { ImageUploadPreview } from "@/features/common/shared/components/picture-upload-preview";
import { Button } from "@/ui/components/button";
import { PhoneFormField } from "@/ui/components/phone-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TooltipView } from "@/ui/components/tooltip";
import { digitsOnlyFormatter } from "@/ui/input-formatters";
import { addressFormatter, locationFormatter } from "@/ui/input-formatters/identity-formatters";
import { cn } from "@/ui/utils/cn";
import { Building, Building2, CircleUserRound, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useNavigate, useParams } from "react-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { baseNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";
import { FacilityCreateContext, FacilityCreateStore, useFacilityCreateStore } from "./store";
import { adminSuperAdminBranchListRoute } from "@/features/shared/routes/admin-routes";

export default function FacilityCreatePage() {
  const sessionStore = useSessionStore();
  const navigate = useNavigate();
  const { facilityId } = useParams<{ facilityId: string }>();
  const { t } = useTranslation([facilityMgmtNamespace, baseNamespace]);
  const storeRef = useRef<FacilityCreateStore | null>(null);

  if (!facilityId) {
    return <div>Missing Facility ID</div>;
  }

  if (!storeRef.current) {
    storeRef.current = new FacilityCreateStore(t, facilityId);
  }

  const store = storeRef.current;

  return (
    <FacilityCreateContext.Provider value={store}>
      <AdminFixedMain>
        {/* Header */}
        <AdminPageHeaderBar>
          <AdminTitleGroup>
            <AdminPageCrumb
              title={t('facilitySettings.branchTitle', { ns: facilityMgmtNamespace })}
              variant="inactive"
              to={adminSuperAdminBranchListRoute.replace(':facilityId', facilityId!)}
              icon={Building2}
            />
            <AdminPageCrumbSeparator />
            <AdminPageCrumb title="New Branch" variant="active"
              icon={Building} />
          </AdminTitleGroup>

          {/* Create Button */}
          <Observer>
            {() => (
              <Button
                onClick={async () => {
                  await store.create();
                  if (store.saveState.isLoaded) {
                    navigate(adminSuperAdminBranchListRoute.replace(':facilityId', facilityId!));
                  }
                }}
                loading={store.saveState.isLoading}
              >
                {t('actions.save', { ns: baseNamespace })}
              </Button>
            )}
          </Observer>
        </AdminPageHeaderBar>

        {/* Main Area */}
        <AdminScrollableContainer>
          <Observer>
            {() => <MainForm />}
          </Observer>
        </AdminScrollableContainer>
      </AdminFixedMain>
    </FacilityCreateContext.Provider>
  );
}

// Main Form
function MainForm() {
  return (
    <div className="flex flex-col gap-4 lg:gap-6 p-4 lg:p-6">
      <BasicInfoPanel />
      <AddressPanel />
    </div>
  );
}

// Basic Info Panel
function BasicInfoPanel() {
  const store = useFacilityCreateStore();

  return (
    <DetailPanelCard>
      <DetailPanelContent className="p-4 lg:p-6">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          <LogoUploadView />

          <div className="flex-1">
            <div className="grid grid-cols-12 gap-6">
              <TextFormField id="input-name" label={store.t('facilitySettings.fields.name.branchlabel', { ns: facilityMgmtNamespace })} placeholder={store.t('facilitySettings.fields.name.branchplaceholder', { ns: facilityMgmtNamespace })} field={store.name} required className="col-span-12 lg:col-span-6" />
              <SelectFormField<FacilityType> id="input-type" label={store.t('facilitySettings.fields.type.branchtype', { ns: facilityMgmtNamespace })} placeholder={store.t('facilitySettings.fields.type.branchplaceholder', { ns: facilityMgmtNamespace })} field={store.type} options={store.facilityTypes} optionValue={(o: any) => o.value} optionLabel={(o: any) => o.label} clearable={false} required className="col-span-12 lg:col-span-6" />
              <PhoneFormField id="input-phone" label={store.t('facilitySettings.fields.phone.label', { ns: facilityMgmtNamespace })} placeholder={store.t('facilitySettings.fields.phone.placeholder', { ns: facilityMgmtNamespace })} field={store.phone} required className="col-span-12 lg:col-span-6" />
              <TextFormField id="input-email" label={store.t('facilitySettings.fields.email.label', { ns: facilityMgmtNamespace })} placeholder={store.t('facilitySettings.fields.email.placeholder', { ns: facilityMgmtNamespace })} field={store.email} className="col-span-12 lg:col-span-6" />
              <TextFormField id="input-website" label={store.t('facilitySettings.fields.website.label', { ns: facilityMgmtNamespace })} placeholder={store.t('facilitySettings.fields.website.placeholder', { ns: facilityMgmtNamespace })} field={store.website} className="col-span-12 lg:col-span-6" />
              {/* <PhoneFormField id="input-teleconsultation-phone" label={store.t('facilitySettings.fields.teleconsultation.label', { ns: facilityMgmtNamespace })} placeholder={store.t('facilitySettings.fields.teleconsultation.placeholder', { ns: facilityMgmtNamespace })} field={store.teleconsultationPhone} className="col-span-12 lg:col-span-6" /> */}
            </div>
          </div>
        </div>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Address Panel
function AddressPanel() {
  const store = useFacilityCreateStore();

  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>{store.t('facilitySettings.sections.address', { ns: facilityMgmtNamespace })}</DetailPanelTitle>
      </DetailPanelHeader>

      <DetailPanelContent className="p-4 lg:p-6 grid grid-cols-12 gap-6">
        <TextFormField id="input-address-line1" label={store.t('facilitySettings.fields.address1.label', { ns: facilityMgmtNamespace })} placeholder={store.t('facilitySettings.fields.address1.placeholder', { ns: facilityMgmtNamespace })} field={store.addressLine1} required className="col-span-12" inputFormatters={[addressFormatter()]} />
        <TextFormField id="input-address-landmark" label={store.t('facilitySettings.fields.address2.label', { ns: facilityMgmtNamespace })} placeholder={store.t('facilitySettings.fields.address2.placeholder', { ns: facilityMgmtNamespace })} field={store.addressLandmark} className="col-span-12" inputFormatters={[addressFormatter()]} />
        <TextFormField id="input-city" label={store.t('facilitySettings.fields.city.label', { ns: facilityMgmtNamespace })} placeholder={store.t('facilitySettings.fields.city.placeholder', { ns: facilityMgmtNamespace })} field={store.city} required className="col-span-12 lg:col-span-4 xl:col-span-3" inputFormatters={[locationFormatter()]} />
        <TextFormField id="input-state" label={store.t('facilitySettings.fields.state.label', { ns: facilityMgmtNamespace })} placeholder={store.t('facilitySettings.fields.state.placeholder', { ns: facilityMgmtNamespace })} field={store.state} required className="col-span-12 lg:col-span-4 xl:col-span-3" inputFormatters={[locationFormatter()]} />
        <TextFormField id="input-country" label={store.t('facilitySettings.fields.country.label', { ns: facilityMgmtNamespace })} placeholder={store.t('facilitySettings.fields.country.placeholder', { ns: facilityMgmtNamespace })} field={store.country} required className="col-span-12 lg:col-span-4 xl:col-span-3" inputFormatters={[locationFormatter()]} />
        <TextFormField id="input-pincode" label={store.t('facilitySettings.fields.pincode.label', { ns: facilityMgmtNamespace })} placeholder={store.t('facilitySettings.fields.pincode.placeholder', { ns: facilityMgmtNamespace })} field={store.pincode} required className="col-span-12 lg:col-span-4 xl:col-span-3" inputFormatters={[digitsOnlyFormatter()]} />
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Logo Upload
function LogoUploadView() {
  const store = useFacilityCreateStore();
  return (
    <ImagePickerWithCropper
      onImageSelected={file => store.updateFacilityLogo?.(file)}
      extensions={LOGO_PICTURE_ALLOWED_FILE_EXTENSIONS}
      maxFileSizeInBytes={LOGO_PICTURE_MAX_SIZE_IN_BYTES}
    >
      <StaffProfilePictureContent />
    </ImagePickerWithCropper>
  );
}

function StaffProfilePictureContent() {
  const { open: openFileDialog, getInputProps, getRootProps, isDragActive } = useImagePickerWithCropper();
  const store = useFacilityCreateStore();

  return (
    <Observer>
      {() => {
        return (
          <div className="flex flex-col">
            <input {...getInputProps()} />

            {/* Image Area */}
            <div className="size-48 lg:size-56 shrink-0">
              {store.branchLogo ? (
                <div className="size-full">
                  <ImageUploadPreview
                    src={store.branchLogo}
                    alt={store.t('facilitySettings.logo.alt', { ns: facilityMgmtNamespace })}
                    className="object-cover rounded size-full border border-default"
                  />
                </div>
              ) : (
                <ProfilePicturePlaceholder
                  openFileDialog={openFileDialog}
                  getRootProps={getRootProps}
                  getInputProps={getInputProps}
                  isDragActive={isDragActive}
                />
              )}
            </div>

            {/* Action Buttons */}
            {store.branchLogo && (
              <div className="flex gap-3 mt-3">
                <TooltipView
                  trigger={
                    <Button
                      type="button"
                      variant="destructive-outline"
                      size="icon"
                      onClick={() => store.updateFacilityLogo?.(null)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  }
                  content="Remove"
                />
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={openFileDialog}
                >
                  Change
                </Button>
              </div>
            )}
          </div>
        );
      }}
    </Observer>
  );
}

function ProfilePicturePlaceholder({ openFileDialog, getRootProps, getInputProps, isDragActive }: { openFileDialog: () => void; getRootProps: () => any; getInputProps: () => any; isDragActive: boolean }) {
  const store = useFacilityCreateStore();
  return (
    <div
      {...getRootProps()}
      className={cn(
        "size-full border-2 border-dashed border-default rounded flex flex-col items-center justify-center p-5 text-center cursor-pointer",
        isDragActive && "border-primary bg-primary-50"
      )}
      onClick={openFileDialog}
      tabIndex={0}
    >
      <CircleUserRound className="size-18 text-tertiary mb-4" />
      <div className="text-tertiary text-sm mt-1">
        {`Supports ${LOGO_PICTURE_ALLOWED_TYPES.join(", ")} `}
        <span className="whitespace-nowrap">{`up to ${formatFileSize(LOGO_PICTURE_MAX_SIZE_IN_BYTES)}`}</span>
      </div>
      <div className="text-tertiary text-sm font-semibold mt-4">
        {store.t('facilitySettings.logo.upload.placeholder', { ns: facilityMgmtNamespace })}
        <button
          type="button"
          className="underline text-primary cursor-pointer"
          tabIndex={-1}
          onClick={e => {
            e.stopPropagation();
            openFileDialog();
          }}
        >
          click here
        </button>{" "}
        to upload
      </div>
    </div>
  );
}
