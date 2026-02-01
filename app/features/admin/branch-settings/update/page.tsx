'use client';

import { formatFileSize } from "@/core/utils/file-size-fmt";
import { LOGO_PICTURE_ALLOWED_FILE_EXTENSIONS, LOGO_PICTURE_ALLOWED_TYPES, LOGO_PICTURE_MAX_SIZE_IN_BYTES } from "@/domain/common/const/facility-const";
import type { FacilityType } from "@/domain/facilitymgmt/models/facility-type";
import { ImagePickerWithCropper, useImagePickerWithCropper } from "@/features/common/shared/components/image-picker-with-cropper";
import { ImageUploadPreview } from "@/features/common/shared/components/picture-upload-preview";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
import { branchList, branchView } from "@/features/shared/routes/admin-routes";
import { baseNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog/delete-confirmation-dialog";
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
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { BranchUpdateContext, BranchUpdateStore, useBranchUpdateStore } from "./store";

export default function BranchUpdatePage() {
    const { t } = useTranslation([facilityMgmtNamespace, baseNamespace]);
    const navigate = useNavigate();
    const params = useParams<{ facilityId: string; branchId: string }>();
    const storeRef = useRef<BranchUpdateStore | null>(null);

    if (!storeRef.current && params.facilityId && params.branchId) {
        storeRef.current = new BranchUpdateStore(t, params.facilityId, params.branchId);
    }

    const store = storeRef.current;

    if (!store) {
        return <div>Invalid parameters</div>;
    }

    return (
        <BranchUpdateContext.Provider value={store}>
            <AdminFixedMain>
                {/* Header */}
                <AdminPageHeaderBar>
                    <AdminTitleGroup>
                        <AdminPageCrumb
                            title={t('facilitySettings.branchTitle', { ns: facilityMgmtNamespace })}
                            variant="inactive"
                            to={branchList(params.facilityId!)}
                            icon={Building2}
                        />
                        <AdminPageCrumbSeparator />
                        <AdminPageCrumb title="Edit Branch" variant="active" icon={Building} />
                    </AdminTitleGroup>

                    {/* Update Button */}
                    <Observer>
                        {() => (
                            <AdminActionsGroup>
                                <Button
                                    variant="outline"
                                    onClick={() => navigate(branchView(params.facilityId!, params.branchId!))}
                                >
                                    {t("actions.cancel", { ns: baseNamespace })}
                                </Button>
                                <Button
                                    onClick={async () => {
                                        await store.update();
                                        if (store.saveState.isLoaded) {
                                            navigate(branchView(params.facilityId!, params.branchId!));
                                        }
                                    }}
                                    loading={store.saveState.isLoading}
                                >
                                    {t("actions.save", { ns: baseNamespace })}
                                </Button>
                            </AdminActionsGroup>
                        )}
                    </Observer>
                </AdminPageHeaderBar>

                {/* Main Area */}
                <AdminScrollableContainer>
                    <Observer>
                        {() => {
                            if (store.loadState.isLoading) {
                                return <div className="p-6">Loading...</div>;
                            }
                            if (store.loadState.isError) {
                                return <div className="p-6 text-red-500">Error loading branch details</div>;
                            }
                            if (store.loadState.isLoaded) {
                                return <MainForm />;
                            }
                            return null;
                        }}
                    </Observer>
                </AdminScrollableContainer>
            </AdminFixedMain>
        </BranchUpdateContext.Provider>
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
    const store = useBranchUpdateStore();

    return (
        <DetailPanelCard>
            <DetailPanelContent className="p-4 lg:p-6">
                <div className="flex flex-col lg:flex-row gap-6 items-start">
                    <LogoUploadView />

                    <div className="flex-1">
                        <div className="grid grid-cols-12 gap-6">
                            <TextFormField
                                id="input-name"
                                label={store.t('facilitySettings.fields.name.branchlabel', { ns: facilityMgmtNamespace })}
                                placeholder={store.t('facilitySettings.fields.name.branchplaceholder', { ns: facilityMgmtNamespace })}
                                field={store.name}
                                required
                                className="col-span-12 lg:col-span-6"
                            />
                            <SelectFormField<FacilityType>
                                id="input-type"
                                label={store.t('facilitySettings.fields.type.branchtype', { ns: facilityMgmtNamespace })}
                                placeholder={store.t('facilitySettings.fields.type.branchplaceholder', { ns: facilityMgmtNamespace })}
                                field={store.type}
                                options={store.facilityTypes}
                                optionValue={(o: any) => o.value}
                                optionLabel={(o: any) => o.label}
                                clearable={false}
                                required
                                className="col-span-12 lg:col-span-6"
                            />
                            <PhoneFormField
                                id="input-phone"
                                label={store.t('facilitySettings.fields.phone.label', { ns: facilityMgmtNamespace })}
                                placeholder={store.t('facilitySettings.fields.phone.placeholder', { ns: facilityMgmtNamespace })}
                                field={store.phone}
                                required
                                className="col-span-12 lg:col-span-6"
                            />
                            <TextFormField
                                id="input-email"
                                label={store.t('facilitySettings.fields.email.label', { ns: facilityMgmtNamespace })}
                                placeholder={store.t('facilitySettings.fields.email.placeholder', { ns: facilityMgmtNamespace })}
                                field={store.email}
                                className="col-span-12 lg:col-span-6"
                            />
                            <TextFormField
                                id="input-website"
                                label={store.t('facilitySettings.fields.website.label', { ns: facilityMgmtNamespace })}
                                placeholder={store.t('facilitySettings.fields.website.placeholder', { ns: facilityMgmtNamespace })}
                                field={store.website}
                                className="col-span-12 lg:col-span-6"
                            />
                        </div>
                    </div>
                </div>
            </DetailPanelContent>
        </DetailPanelCard>
    );
}

// Address Panel
function AddressPanel() {
    const store = useBranchUpdateStore();

    return (
        <DetailPanelCard>
            <DetailPanelHeader>
                <DetailPanelTitle>{store.t('facilitySettings.sections.address', { ns: facilityMgmtNamespace })}</DetailPanelTitle>
            </DetailPanelHeader>

            <DetailPanelContent className="p-4 lg:p-6 grid grid-cols-12 gap-6">
                <TextFormField
                    id="input-address-line1"
                    label={store.t('facilitySettings.fields.address1.label', { ns: facilityMgmtNamespace })}
                    placeholder={store.t('facilitySettings.fields.address1.placeholder', { ns: facilityMgmtNamespace })}
                    field={store.addressLine1}
                    required
                    className="col-span-12"
                    inputFormatters={[addressFormatter()]}
                />
                <TextFormField
                    id="input-address-landmark"
                    label={store.t('facilitySettings.fields.address2.label', { ns: facilityMgmtNamespace })}
                    placeholder={store.t('facilitySettings.fields.address2.placeholder', { ns: facilityMgmtNamespace })}
                    field={store.addressLandmark}
                    className="col-span-12"
                    inputFormatters={[addressFormatter()]}
                />
                <TextFormField
                    id="input-city"
                    label={store.t('facilitySettings.fields.city.label', { ns: facilityMgmtNamespace })}
                    placeholder={store.t('facilitySettings.fields.city.placeholder', { ns: facilityMgmtNamespace })}
                    field={store.city}
                    required
                    className="col-span-12 lg:col-span-4 xl:col-span-3"
                    inputFormatters={[locationFormatter()]}
                />
                <TextFormField
                    id="input-state"
                    label={store.t('facilitySettings.fields.state.label', { ns: facilityMgmtNamespace })}
                    placeholder={store.t('facilitySettings.fields.state.placeholder', { ns: facilityMgmtNamespace })}
                    field={store.state}
                    required
                    className="col-span-12 lg:col-span-4 xl:col-span-3"
                    inputFormatters={[locationFormatter()]}
                />
                <TextFormField
                    id="input-country"
                    label={store.t('facilitySettings.fields.country.label', { ns: facilityMgmtNamespace })}
                    placeholder={store.t('facilitySettings.fields.country.placeholder', { ns: facilityMgmtNamespace })}
                    field={store.country}
                    required
                    className="col-span-12 lg:col-span-4 xl:col-span-3"
                    inputFormatters={[locationFormatter()]}
                />
                <TextFormField
                    id="input-pincode"
                    label={store.t('facilitySettings.fields.pincode.label', { ns: facilityMgmtNamespace })}
                    placeholder={store.t('facilitySettings.fields.pincode.placeholder', { ns: facilityMgmtNamespace })}
                    field={store.pincode}
                    required
                    className="col-span-12 lg:col-span-4 xl:col-span-3"
                    inputFormatters={[digitsOnlyFormatter()]}
                />
            </DetailPanelContent>
        </DetailPanelCard>
    );
}

// Logo Upload
function LogoUploadView() {
    const store = useBranchUpdateStore();
    return (
        <ImagePickerWithCropper
            onImageSelected={(file) => store.updateBranchLogo?.(file)}
            extensions={LOGO_PICTURE_ALLOWED_FILE_EXTENSIONS}
            maxFileSizeInBytes={LOGO_PICTURE_MAX_SIZE_IN_BYTES}
        >
            <BranchLogoContent />
        </ImagePickerWithCropper>
    );
}

function BranchLogoContent() {
    const { open: openFileDialog, getInputProps, getRootProps, isDragActive } = useImagePickerWithCropper();
    const store = useBranchUpdateStore();
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

    return (
        <Observer>
            {() => {
                const hasLogo = store.selectedFile || store.branchLogo;
                return (
                    <div className="flex flex-col">
                        <input {...getInputProps()} />

                        {/* Image Area */}
                        <div className="size-48 lg:size-56 shrink-0">
                            {hasLogo ? (
                                <div className="size-full">
                                    <ImageUploadPreview
                                        src={store.selectedFile || serverFileUrlSafe(store.branchLogo)}
                                        alt="Branch Logo"
                                        className="object-cover rounded size-full border border-default"
                                    />
                                </div>
                            ) : (
                                <LogoPlaceholder
                                    openFileDialog={openFileDialog}
                                    getRootProps={getRootProps}
                                    getInputProps={getInputProps}
                                    isDragActive={isDragActive}
                                />
                            )}
                        </div>

                        {/* Action Buttons */}
                        {hasLogo && (
                            <div className="flex gap-3 mt-3">
                                <TooltipView
                                    trigger={
                                        <Button
                                            type="button"
                                            variant="destructive-outline"
                                            size="icon"
                                            onClick={() => setIsDeleteDialogOpen(true)}
                                            loading={store.logoUploadState.isLoading}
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
                                    disabled={store.logoUploadState.isLoading}
                                >
                                    Change
                                </Button>
                            </div>
                        )}

                        <DeleteConfirmationDialog
                            open={isDeleteDialogOpen}
                            onOpenChange={setIsDeleteDialogOpen}
                            itemName="Branch Logo"
                            onConfirm={async () => {
                                await store.updateBranchLogo(null);
                                setIsDeleteDialogOpen(false);
                            }}
                        />
                    </div>
                );
            }}
        </Observer>
    );
}

function LogoPlaceholder({
    openFileDialog,
    getRootProps,
    getInputProps,
    isDragActive,
}: {
    openFileDialog: () => void;
    getRootProps: () => any;
    getInputProps: () => any;
    isDragActive: boolean;
}) {
    const store = useBranchUpdateStore();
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
                    onClick={(e) => {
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
