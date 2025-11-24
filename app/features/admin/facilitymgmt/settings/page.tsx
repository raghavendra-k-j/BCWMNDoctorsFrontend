import { formatFileSize } from "@/core/utils/file-size-fmt";
import { LOGO_PICTURE_ALLOWED_FILE_EXTENSIONS, LOGO_PICTURE_ALLOWED_TYPES, LOGO_PICTURE_MAX_SIZE_IN_BYTES } from "@/domain/common/const/facility-const";
import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
import { ImagePickerWithCropper, useImagePickerWithCropper } from "@/features/shared/components/picture-upload";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { canEditFacilitySettings } from "@/features/shared/permission/facilitymgmt";
import { commonNamespace, facilityMgmtNamespace, staffManagementNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { PhoneFormField } from "@/ui/components/phone-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TooltipView } from "@/ui/components/tooltip";
import { digitsOnlyFormatter } from "@/ui/input-formatters";
import { addressFormatter, locationFormatter } from "@/ui/input-formatters/identity-formatters";
import { cn } from "@/ui/utils/cn";
import { Building, CircleUserRound, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { FacilitySettingsContext, FacilitySettingsStore, useFacilitySettingsStore } from "./store";
import { serverFileUrl } from "@/infra/api/server-file";

//region Main Page Component
export default function FacilitySettingsPage() {
    const sessionStore = useSessionStore();
    const { t } = useTranslation([facilityMgmtNamespace, commonNamespace]);
    const storeRef = useRef<FacilitySettingsStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new FacilitySettingsStore({
            sessionStore: sessionStore,
            t: t
        });
    }
    if (!canEditFacilitySettings(sessionStore.adminUser)) {
        return (<AdminPageForbidden />);
    }
    const store = storeRef.current;

    useEffect(() => {
        if (store.initDataState.isInit) {
            store.loadFacilityData();
        }
    }, []);

    return (
        <FacilitySettingsContext.Provider value={store}>

            <AdminFixedMain>

                {/* Header */}
                <AdminPageHeaderBar>

                    {/* Title Group */}
                    <AdminTitleGroup>
                        <AdminPageCrumb
                            title={store.t('facility_settings_page_title', { ns: facilityMgmtNamespace })}
                            icon={Building}
                        />
                    </AdminTitleGroup>

                    {/* Save Button */}
                    <Observer>
                        {() => store.initDataState.isLoaded ? (
                            <Button
                                onClick={async () => { await store.saveFacilityDetails(); }}
                                loading={store.saveState.isLoading}
                            >
                                {t('action_save', { ns: commonNamespace })}
                            </Button>
                        ) : null}
                    </Observer>

                </AdminPageHeaderBar>

                {/* Main Area */}
                <AdminScrollableContainer>
                    <Observer>
                        {() => {
                            if (store.initDataState.isLoading) {
                                return (<AdminPageLoader />);
                            }
                            else if (store.initDataState.isError) {
                                const appError = store.initDataState.error;
                                return (<AdminPageError
                                    appError={appError}
                                    onRetry={() => store.loadFacilityData()}
                                />);
                            }
                            else if (store.initDataState.isLoaded) {
                                return (<MainForm />);
                            }
                            return null;
                        }}
                    </Observer>
                </AdminScrollableContainer>


            </AdminFixedMain>

        </FacilitySettingsContext.Provider>
    );
}
//endregion



function MainForm() {
    const store = useFacilitySettingsStore();
    return (
        <div className="flex flex-col gap-4 lg:gap-6 p-4 lg:p-6">
            <BasicInfoPanel />
            <AddressPanel />
        </div>
    );
}


//region Panels (local to this file)
function BasicInfoPanel() {
    const store = useFacilitySettingsStore();
    const { t } = useTranslation([facilityMgmtNamespace, commonNamespace]);
    return (
        <DetailPanelCard>
            <DetailPanelContent className="p-4 lg:p-6">
                <div className="flex flex-col lg:flex-row gap-6 items-start">
                    <LogoUploadView />

                    <div className="flex-1">
                        <div className="grid grid-cols-12 gap-6">
                            <TextFormField
                                id="input-name"
                                label={store.t('field_facility_name_label', { ns: facilityMgmtNamespace })}
                                placeholder={store.t('field_facility_name_placeholder', { ns: facilityMgmtNamespace })}
                                field={store.name}
                                required
                                className="col-span-12 lg:col-span-6"
                            />

                            <SelectFormField
                                id="input-type"
                                label={store.t('field_facility_type_label', { ns: facilityMgmtNamespace })}
                                placeholder={store.t('field_facility_type_placeholder', { ns: facilityMgmtNamespace })}
                                field={store.type}
                                options={store.facilityTypes}
                                optionValue={(o: any) => o.value}
                                optionLabel={(o: any) => o.label}
                                clearable={false}
                                className="col-span-12 lg:col-span-6"
                            />

                            <PhoneFormField
                                id="input-phone"
                                label={store.t('field_phone_label', { ns: facilityMgmtNamespace })}
                                placeholder={store.t('field_phone_placeholder', { ns: facilityMgmtNamespace })}
                                field={store.phone}
                                required
                                className="col-span-12 lg:col-span-6"
                            />

                            <TextFormField
                                id="input-email"
                                label={store.t('field_email_label', { ns: facilityMgmtNamespace })}
                                placeholder={store.t('field_email_placeholder', { ns: facilityMgmtNamespace })}
                                field={store.email}
                                className="col-span-12 lg:col-span-6"
                            />

                            <TextFormField
                                id="input-website"
                                label={store.t('field_website_label', { ns: facilityMgmtNamespace })}
                                placeholder={store.t('field_website_placeholder', { ns: facilityMgmtNamespace })}
                                field={store.website}
                                className="col-span-12 lg:col-span-6"
                            />

                            <PhoneFormField
                                id="input-teleconsultation-phone"
                                label={store.t('field_teleconsultation_phone_label', { ns: facilityMgmtNamespace })}
                                placeholder={store.t('field_teleconsultation_phone_placeholder', { ns: facilityMgmtNamespace })}
                                field={store.teleconsultationPhone}
                                className="col-span-12 lg:col-span-6"
                            />

                        </div>
                    </div>
                </div>
            </DetailPanelContent>
        </DetailPanelCard>
    );
}

//region Address Panel
function AddressPanel() {
    const store = useFacilitySettingsStore();
    return (
        <DetailPanelCard>

            <DetailPanelHeader>
                <DetailPanelTitle>{store.t('section_title_address', { ns: facilityMgmtNamespace })}</DetailPanelTitle>
            </DetailPanelHeader>

            <DetailPanelContent className="p-4 lg:p-6 grid grid-cols-12 gap-6">

                <TextFormField
                    id="input-address-line1"
                    label={store.t('field_address_line1_label', { ns: facilityMgmtNamespace })}
                    placeholder={store.t('field_address_line1_placeholder', { ns: facilityMgmtNamespace })}
                    field={store.addressLine1}
                    required
                    className="col-span-12"
                    inputFormatters={[
                        addressFormatter()
                    ]}
                />

                <TextFormField
                    id="input-address-landmark"
                    label={store.t('field_address_line2_label', { ns: facilityMgmtNamespace })}
                    placeholder={store.t('field_address_line2_placeholder', { ns: facilityMgmtNamespace })}
                    field={store.addressLandmark}
                    className="col-span-12"
                    inputFormatters={[
                        addressFormatter()
                    ]}
                />

                <TextFormField
                    id="input-city"
                    label={store.t('field_city_label', { ns: facilityMgmtNamespace })}
                    placeholder={store.t('field_city_placeholder', { ns: facilityMgmtNamespace })}
                    field={store.city}
                    required
                    className="col-span-12 lg:col-span-4 xl:col-span-3"
                    inputFormatters={[
                        locationFormatter()
                    ]}
                />

                <TextFormField
                    id="input-state"
                    label={store.t('field_state_label', { ns: facilityMgmtNamespace })}
                    placeholder={store.t('field_state_placeholder', { ns: facilityMgmtNamespace })}
                    field={store.state}
                    required
                    className="col-span-12 lg:col-span-4 xl:col-span-3"
                    inputFormatters={[
                        locationFormatter()
                    ]}
                />

                <TextFormField
                    id="input-country"
                    label={store.t('field_country_label', { ns: facilityMgmtNamespace })}
                    placeholder={store.t('field_country_placeholder', { ns: facilityMgmtNamespace })}
                    field={store.country}
                    required
                    className="col-span-12 lg:col-span-4 xl:col-span-3"
                    inputFormatters={[
                        locationFormatter()
                    ]}
                />

                <TextFormField
                    id="input-pincode"
                    label={store.t('field_pincode_label', { ns: facilityMgmtNamespace })}
                    placeholder={store.t('field_pincode_placeholder', { ns: facilityMgmtNamespace })}
                    field={store.pincode}
                    required
                    className="col-span-12 lg:col-span-4 xl:col-span-3"
                    inputFormatters={[
                        digitsOnlyFormatter()
                    ]}
                />

            </DetailPanelContent>
        </DetailPanelCard>
    );
}
//endregion


//region Logo
function LogoUploadView() {
    const store = useFacilitySettingsStore();
    return (
        <ImagePickerWithCropper
            onImageSelected={file => store.updateFacilityLogo(file)}
            extensions={LOGO_PICTURE_ALLOWED_FILE_EXTENSIONS}
            maxFileSizeInBytes={LOGO_PICTURE_MAX_SIZE_IN_BYTES}
        >
            <StaffProfilePictureContent />
        </ImagePickerWithCropper>
    );
}

function StaffProfilePictureContent() {
    const { open: openFileDialog, getInputProps, getRootProps, isDragActive } = useImagePickerWithCropper();
    const store = useFacilitySettingsStore();
    return (
        <Observer>
            {() => {
                const facilityDetails = store.facilityDetails;
                const profilePictureUrl = facilityDetails.logoUrl;
                return (
                    <div className="flex flex-col">
                        <input {...getInputProps()} />

                        {/* Image Area */}
                        <div className="size-48 lg:size-56 shrink-0">
                            {profilePictureUrl ? (
                                <div className="size-full">
                                    <img
                                        className="object-cover rounded size-full"
                                        src={serverFileUrl(profilePictureUrl)}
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
                        {profilePictureUrl && (
                            <div className="flex gap-3 mt-3">
                                <TooltipView
                                    trigger={<Button
                                        type="button"
                                        variant="destructive-outline"
                                        size="icon"
                                        onClick={() => store.updateFacilityLogo(null)}
                                    >
                                        <Trash2 className="size-4" />
                                    </Button>}
                                    content={store.t('field_profile_picture_remove', { ns: facilityMgmtNamespace })}>
                                </TooltipView>
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="flex-1"
                                    onClick={openFileDialog}
                                >
                                    {store.t('field_profile_picture_choose_file', { ns: staffManagementNamespace })}
                                </Button>
                            </div>
                        )}

                    </div>
                );
            }}
        </Observer>
    );
}

function ProfilePicturePlaceholder({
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
    const store = useFacilitySettingsStore();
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
                {store.t('field_profile_picture_upload_placeholder', { ns: facilityMgmtNamespace })}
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
//endregion