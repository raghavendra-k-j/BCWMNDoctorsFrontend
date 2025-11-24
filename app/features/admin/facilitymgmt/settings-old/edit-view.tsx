import {
    AdminFixedContainer,
    AdminScrollableContainer
} from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import {
    AdminSubAppBar,
    AdminSubAppBarActions,
    AdminSubAppBarTitle
} from "@/features/shared/components/admin-containers/admin-subappbar";
import {
    FormCardSection,
    FormSectionContent,
    FormSectionHeader,
    FormSectionTitle
} from "@/features/shared/components/card/form-card";
import { DetailPanelCard, DetailPanelHeader, DetailPanelTitle, DetailPanelContent } from '@/features/shared/components/card/detail-panel-card';
import {
    ImagePickerWithCropper,
    useImagePickerWithCropper
} from "@/features/shared/components/picture-upload";
import {
    ImageUploadPreview
} from "@/features/shared/components/picture-upload/picture-upload-preview";
import {
    commonNamespace,
    facilityMgmtNamespace
} from "@/i18n/namespaces";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import {
    DeleteConfirmationDialog
} from "@/ui/components/alert-dialog/delete-confirmation-dialog";
import { Button } from "@/ui/components/button/button";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { toast } from "@/ui/components/toast";
import { cn } from "@/ui/utils/cn";
import { UserCircle } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    FacilitySettingsEditContext,
    FacilitySettingsEditStore,
    type FacilitySettingsEditStoreProps
} from "./edit-store";
import {
    SettingsViewMode,
    useFacilitySettingsStore
} from "../settings/store";


export type FacilitySettingsEditViewProps = Partial<FacilitySettingsEditStoreProps> & { editStore?: FacilitySettingsEditStore }


export default function FacilitySettingsEditView(props: FacilitySettingsEditViewProps) {
    const parentStore = useFacilitySettingsStore();
    const { t } = useTranslation([facilityMgmtNamespace, commonNamespace]);
    
    const storeRef = useRef<FacilitySettingsEditStore | null>(props.editStore ?? null);
    
    if (!storeRef.current) {
        storeRef.current = new FacilitySettingsEditStore({ parentStore, t });
    }
    
    const store = storeRef.current;

    if (!parentStore._facilityDetails) {
        return (<AdminPageLoader />);
    }

    useEffect(() => {
        if (store.initDataLoadState.isInit) {
            store.loadInitData();
        }
    }, [store]);

    const handleCancelClick = () => {
        parentStore.setViewMode(SettingsViewMode.VIEW);
    };

    const handleSaveClick = () => {
        store.saveFacilitySettings();
    };

    return (
        <FacilitySettingsEditContext.Provider value={store}>
            <AdminFixedContainer>
                
                <AdminSubAppBar>
                    <AdminSubAppBarTitle>
                        {t('edit_facility_page_title', { ns: facilityMgmtNamespace })}
                    </AdminSubAppBarTitle>
                    
                    <AdminSubAppBarActions>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={handleCancelClick}
                        >
                            {t('action_cancel', { ns: commonNamespace })}
                        </Button>
                    </AdminSubAppBarActions>
                </AdminSubAppBar>

                <Observer>
                    {() => (
                        <DetailPanelCard>
                                <DetailPanelHeader>
                                    <DetailPanelTitle>{t('edit_facility_page_title', { ns: facilityMgmtNamespace })}</DetailPanelTitle>
                                </DetailPanelHeader>
                                <DetailPanelContent>
                                    <FormCardSection>
                                        <FormSectionContent className="p-6 lg:p-8">
                                        <div className="flex gap-6 items-start">
                                            
                                            <div>
                                                <ImagePickerWithCropper
                                                    onImageSelected={(file) => store.handleFileSelect(file)}
                                                    extensions={["jpg", "png", "jpeg"]}
                                                    maxFileSizeInBytes={5 * 1024 * 1024}
                                                >
                                                    <LogoUploadContent 
                                                        editStore={store} 
                                                        parentStore={parentStore} 
                                                    />
                                                </ImagePickerWithCropper>
                                            </div>
                                            
                                            <div className="flex-1">
                                                <BasicInfoFields store={store} t={t} />
                                            </div>
                                            
                                        </div>
                                    </FormSectionContent>
                                </FormCardSection>
                                
                                <FormCardSection>
                                    <FormSectionHeader>
                                        <FormSectionTitle>
                                            {t('field_address_label', { ns: facilityMgmtNamespace })}
                                        </FormSectionTitle>
                                    </FormSectionHeader>
                                    
                                    <FormSectionContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
                                        <AddressFields store={store} t={t} />
                                    </FormSectionContent>
                                </FormCardSection>
                        </DetailPanelContent>
                    </DetailPanelCard>
                        )}
                    </Observer>
                
            </AdminFixedContainer>
        </FacilitySettingsEditContext.Provider>
    );
}


function BasicInfoFields({ store, t }: { store: FacilitySettingsEditStore; t: any }) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <TextFormField 
                id="input-name" 
                label={t('field_facility_name_label', { ns: facilityMgmtNamespace })} 
                field={store.name} 
                required 
            />
            
            <SelectFormField
                id="input-type"
                label={t('field_facility_type_label', { ns: facilityMgmtNamespace })}
                placeholder={t('field_facility_type_label', { ns: facilityMgmtNamespace })}
                field={store.type}
                options={store.facilityTypeOptions}
                optionValue={(o: { value: string; label: string }) => o.value}
                optionLabel={(o: { value: string; label: string }) => o.label}
                clearable={false}
            />
            
            <TextFormField 
                id="input-phone" 
                label={t('field_phone_label', { ns: facilityMgmtNamespace })} 
                field={store.phone} 
                required 
            />
            
            <TextFormField 
                id="input-email" 
                label={t('field_email_label', { ns: facilityMgmtNamespace })} 
                field={store.email} 
            />
            
            <TextFormField 
                id="input-website" 
                label={t('field_website_label', { ns: facilityMgmtNamespace })} 
                field={store.website} 
            />
        </div>
    );
}


function AddressFields({ store, t }: { store: FacilitySettingsEditStore; t: any }) {
    return (
        <>
            <TextFormField 
                id="input-address1" 
                label={t('field_address_line1_label', { ns: facilityMgmtNamespace })} 
                field={store.addressLine1} 
                required 
                className="md:col-span-2 lg:col-span-4" 
            />
            
            <TextFormField 
                id="input-address2" 
                label={t('field_address_line2_label', { ns: facilityMgmtNamespace })} 
                field={store.addressLine2} 
                className="md:col-span-2 lg:col-span-4" 
            />
            
            <TextFormField 
                id="input-city" 
                label={t('field_city_label', { ns: facilityMgmtNamespace })} 
                field={store.city} 
                className="lg:col-span-1" 
            />
            
            <TextFormField 
                id="input-state" 
                label={t('field_state_label', { ns: facilityMgmtNamespace })} 
                field={store.state} 
                className="lg:col-span-1" 
            />
            
            <TextFormField 
                id="input-pincode" 
                label={t('field_pincode_label', { ns: facilityMgmtNamespace })} 
                field={store.pincode} 
                className="lg:col-span-1" 
            />
            
            <TextFormField 
                id="input-country" 
                label={t('field_country_label', { ns: facilityMgmtNamespace })} 
                field={store.country} 
                className="lg:col-span-1" 
            />
        </>
    );
}


function LogoUploadContent({ 
    editStore, 
    parentStore 
}: { 
    editStore: FacilitySettingsEditStore; 
    parentStore: any;
}) {
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [openPicker, setOpenPicker] = useState<() => void>(() => () => {});
    const t = editStore.t;
    const { open, getInputProps, getRootProps, isDragActive } = useImagePickerWithCropper();

    useEffect(() => {
        if (open) {
            setOpenPicker(() => open);
        }
    }, [open]);

    const logoUrl = serverFileUrlSafe(parentStore._facilityDetails?.logoUrl || "");
    const facilityName = parentStore._facilityDetails?.name || "Facility Logo";
    const hasLogo = !!parentStore._facilityDetails?.logoUrl;

    const handleClick = () => {
        openPicker();
    };

    const handleRemove = () => {
        setIsDeleteDialogOpen(true);
    };

    const handleConfirmRemove = async () => {
        setIsDeleteDialogOpen(false);
        await editStore.updateLogo(null);
    };

    return (
        <>
            <input {...getInputProps()} />
            <div {...getRootProps()}>
                <Observer>
                    {() => {
                        if (hasLogo) {
                            return (
                                <div className="flex flex-col items-start gap-3">
                                    <ImageUploadPreview
                                        src={logoUrl || ""}
                                        alt={facilityName}
                                        className="h-32 w-32 rounded-lg border-2 border-default object-cover cursor-pointer"
                                        onClick={handleClick}
                                    />
                                    <div className="flex gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="flex-1"
                                            onClick={handleClick}
                                            loading={editStore.uploadLogoState.isLoading}
                                        >
                                            {t('change_logo', { ns: facilityMgmtNamespace })}
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="destructive-outline"
                                            size="sm"
                                            className="flex-1"
                                            onClick={handleRemove}
                                            loading={editStore.uploadLogoState.isLoading}
                                        >
                                            {t('remove_logo', { ns: facilityMgmtNamespace })}
                                        </Button>
                                    </div>
                                </div>
                            );
                        } else {
                            return <NoLogoView onClick={handleClick} isDragActive={isDragActive} t={t} />;
                        }
                    }}
                </Observer>
            </div>
            <DeleteConfirmationDialog
                open={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
                itemName={facilityName}
                onConfirm={handleConfirmRemove}
            />
        </>
    );
}


function NoLogoView({ onClick, isDragActive, t }: { onClick: () => void; isDragActive: boolean; t: any }) {
    return (
        <div
            className={cn(
                "flex h-32 w-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-default p-6 text-center transition-colors",
                isDragActive && "border-primary bg-primary/5"
            )}
            onClick={onClick}
        >
            <UserCircle className="mb-1 size-16 text-tertiary" />
            <div className="mb-0.5 text-sm font-semibold text-secondary">
                {t('upload_logo_title', { ns: facilityMgmtNamespace })}
            </div>
            <div className="mb-0.5 text-xs text-tertiary">
                {t('upload_logo_placeholder', { ns: facilityMgmtNamespace })}
            </div>
            <div className="text-xs uppercase text-tertiary">
                {t('logo_extensions', { ns: facilityMgmtNamespace })} • {t('max_logo_size', { ns: facilityMgmtNamespace })}
            </div>
        </div>
    );
}