import { FacilityType } from "@/domain/facilitymgmt/models/facility-type";
import {
    DetailPanelCard,
    DetailPanelContent,
    DetailPanelHeader,
    DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { LogoUpload } from "@/features/shared/components/picture-upload";
import { UnsavedChangesGuard } from "@/features/shared/components/unsaved";
import { baseNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { digitsOnlyFormatter, lengthLimitingFormatter } from "@/ui/input-formatters";
import { sentenceTextFormatter } from "@/ui/input-formatters/base-formatters";
import { addressFormatter, emailFormatter, locationFormatter } from "@/ui/input-formatters/identity-formatters";
import { cn } from "@/ui/utils/cn";
import { Building } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { FacilityUpsertContext, useFacilityUpsertStore, type FacilityUpsertStore } from "./store";

//#region FacilityUpsertForm
// Code Review: COMPLETED
export function FacilityUpsertForm({ store }: { store: FacilityUpsertStore }) {
    return (
        <FacilityUpsertContext.Provider value={store}>
            <UnsavedChangesGuard hasUnsavedChanges={() => store.hasUnsavedChanges()}>
                <form id="facility-upsert-form" autoComplete="off" className={cn("@container/mc flex flex-col gap-6 p-6")}>
                    <GeneralSection />
                    <AddressSection />
                </form>
            </UnsavedChangesGuard>
        </FacilityUpsertContext.Provider>
    );
}
//#endregion

//#region GeneralSection
// Code Review: COMPLETED
function GeneralSection() {
    const store = useFacilityUpsertStore();
    const { t, formStore } = store;
    const policy = store.upsertPolicy;

    return (
        <DetailPanelCard>
            {/* Basic Info container - bi */}
            <DetailPanelContent className="@container/bi p-6">
                {/* Basic Info Form container - bif (contains logo + fields) */}
                <div className="@container/bif flex flex-col @xl/bi:flex-row gap-6">
                    {/* Logo Section */}
                    <div className="self-center @xl/bi:self-start">
                        <FacilityLogoView />
                    </div>

                    {/* Form Fields container */}
                    <div className="@container/fields flex-1 min-w-0">
                        <div className="grid grid-cols-1 gap-4 @2xl/fields:gap-6 @2xl/fields:grid-cols-12">
                            <TextFormField
                                id="input-name"
                                label={t("facilityFields.name.label", { ns: facilityMgmtNamespace })}
                                placeholder={t("facilityFields.name.placeholder", { ns: facilityMgmtNamespace })}
                                field={formStore.name}
                                required
                                className="@2xl/fields:col-span-6"
                                inputFormatters={[
                                    lengthLimitingFormatter(policy.nameMaxLength),
                                ]}
                            />

                            <TextFormField
                                id="input-brand-name"
                                label={t("facilityFields.brandName.label", { ns: facilityMgmtNamespace })}
                                placeholder={t("facilityFields.brandName.placeholder", { ns: facilityMgmtNamespace })}
                                field={formStore.brandName}
                                required
                                className="@2xl/fields:col-span-6"
                                inputFormatters={[
                                    lengthLimitingFormatter(policy.brandNameMaxLength),
                                ]}
                            />

                            <SelectFormField<FacilityType>
                                id="input-type"
                                label={t("facilityFields.type.label", { ns: facilityMgmtNamespace })}
                                field={formStore.type}
                                required
                                className="@2xl/fields:col-span-6"
                                options={FacilityType.list}
                                optionValue={(o) => o.value}
                                optionLabel={(o) => o.label}
                                clearable={false}
                            />

                            <TextFormField
                                id="input-abbrevation"
                                label={t("facilityFields.abbrevation.label", { ns: facilityMgmtNamespace })}
                                placeholder={t("facilityFields.abbrevation.placeholder", { ns: facilityMgmtNamespace })}
                                field={formStore.abbrevation}
                                className="@2xl/fields:col-span-6"
                                inputFormatters={[
                                    lengthLimitingFormatter(policy.abbrevationMaxLength),
                                ]}
                            />

                            <TextFormField
                                id="input-printable-name"
                                label={t("facilityFields.printableName.label", { ns: facilityMgmtNamespace })}
                                placeholder={t("facilityFields.printableName.placeholder", { ns: facilityMgmtNamespace })}
                                field={formStore.printableName}
                                className="@2xl/fields:col-span-6"
                                inputFormatters={[
                                    lengthLimitingFormatter(policy.printableNameMaxLength),
                                ]}
                            />

                            <TextFormField
                                id="input-contact-number"
                                label={t("contactFields.phone.label", { ns: baseNamespace })}
                                placeholder={t("contactFields.phone.placeholder", { ns: baseNamespace })}
                                field={formStore.contactNumber}
                                className="@2xl/fields:col-span-6"
                            />

                            <TextFormField
                                id="input-email"
                                label={t("contactFields.email.label", { ns: baseNamespace })}
                                placeholder={t("contactFields.email.placeholder", { ns: baseNamespace })}
                                field={formStore.email}
                                className="@2xl/fields:col-span-6"
                            />

                            <TextFormField
                                id="input-website"
                                label={t("contactFields.website.label", { ns: baseNamespace })}
                                placeholder={t("contactFields.website.placeholder", { ns: baseNamespace })}
                                field={formStore.website}
                                className="@2xl/fields:col-span-6"
                                inputFormatters={[
                                    lengthLimitingFormatter(policy.commonFormPolicy.contactDetailsPolicy.websiteMaxLength),
                                ]}
                            />

                            <TextFormField
                                id="input-teleconsultation-phone"
                                label={t("facilityFields.teleconsultationPhone.label", { ns: facilityMgmtNamespace })}
                                placeholder={t("facilityFields.teleconsultationPhone.placeholder", { ns: facilityMgmtNamespace })}
                                field={formStore.teleconsultationPhone}
                                className="@2xl/fields:col-span-6"
                            />
                        </div>
                    </div>
                </div>
            </DetailPanelContent>
        </DetailPanelCard>
    );
}
//#endregion

//#region AddressSection
// Code Review: COMPLETED
function AddressSection() {
    const store = useFacilityUpsertStore();
    const { t, formStore } = store;
    const policy = store.upsertPolicy;

    return (
        <DetailPanelCard>

            <DetailPanelHeader>
                <DetailPanelTitle>
                    {t("facilityUpsert.sectionAddress", { ns: facilityMgmtNamespace })}
                </DetailPanelTitle>
            </DetailPanelHeader>

            {/* Address container - addr */}
            <DetailPanelContent className="@container/addr p-6">
                <div className="grid grid-cols-1 gap-4 @2xl/addr:gap-6 @2xl/addr:grid-cols-12">
                    <TextFormField
                        id="input-address-line1"
                        label={t("addressFields.line1.label", { ns: baseNamespace })}
                        placeholder={t("addressFields.line1.placeholder", { ns: baseNamespace })}
                        field={formStore.addressLine1}
                        required
                        className="@2xl/addr:col-span-12 @5xl/addr:col-span-6"
                        inputFormatters={[
                            addressFormatter(),
                            lengthLimitingFormatter(policy.commonFormPolicy.addressPolicy.addressLine1MaxLength),
                        ]}
                    />

                    <TextFormField
                        id="input-address-landmark"
                        label={t("addressFields.line2.label", { ns: baseNamespace })}
                        placeholder={t("addressFields.line2.placeholder", { ns: baseNamespace })}
                        field={formStore.addressLandmark}
                        className="@2xl/addr:col-span-12 @5xl/addr:col-span-6"
                        inputFormatters={[
                            addressFormatter(),
                            lengthLimitingFormatter(policy.commonFormPolicy.addressPolicy.addressLandmarkMaxLength),
                        ]}
                    />

                    <TextFormField
                        id="input-city"
                        label={t("addressFields.city.label", { ns: baseNamespace })}
                        placeholder={t("addressFields.city.placeholder", { ns: baseNamespace })}
                        field={formStore.city}
                        required
                        className="@2xl/addr:col-span-6 @5xl/addr:col-span-3"
                        inputFormatters={[
                            locationFormatter(),
                            lengthLimitingFormatter(policy.commonFormPolicy.addressPolicy.cityMaxLength),
                        ]}
                    />

                    <TextFormField
                        id="input-state"
                        label={t("addressFields.state.label", { ns: baseNamespace })}
                        placeholder={t("addressFields.state.placeholder", { ns: baseNamespace })}
                        field={formStore.state}
                        required
                        className="@2xl/addr:col-span-6 @5xl/addr:col-span-3"
                        inputFormatters={[
                            locationFormatter(),
                            lengthLimitingFormatter(policy.commonFormPolicy.addressPolicy.stateMaxLength),
                        ]}
                    />

                    <TextFormField
                        id="input-country"
                        label={t("addressFields.country.label", { ns: baseNamespace })}
                        placeholder={t("addressFields.country.placeholder", { ns: baseNamespace })}
                        field={formStore.country}
                        required
                        className="@2xl/addr:col-span-6 @5xl/addr:col-span-3"
                        inputFormatters={[
                            locationFormatter(),
                            lengthLimitingFormatter(policy.commonFormPolicy.addressPolicy.countryMaxLength),
                        ]}
                    />

                    <TextFormField
                        id="input-pincode"
                        label={t("addressFields.pincode.label", { ns: baseNamespace })}
                        placeholder={t("addressFields.pincode.placeholder", { ns: baseNamespace })}
                        field={formStore.pincode}
                        required
                        className="@2xl/addr:col-span-6 @5xl/addr:col-span-3"
                        inputFormatters={[
                            lengthLimitingFormatter(policy.commonFormPolicy.addressPolicy.pincodeMaxLength),
                            digitsOnlyFormatter(),
                        ]}
                    />
                </div>
            </DetailPanelContent>
        </DetailPanelCard>
    );
}
//#endregion

//#region FacilityLogoView
// Code Review: COMPLETED
function FacilityLogoView() {
    const store = useFacilityUpsertStore();
    return (
        <Observer>
            {() => {
                return (
                    <LogoUpload
                        image={store.getCurrentLogoImage()}
                        isPending={!!store.formStore.pendingLogo}
                        onImageSelected={(file: File) => store.formStore.setLogo(file)}
                        onImageRemoved={() => store.formStore.removeLogo()}
                        maxFileSizeInBytes={store.logoUploadPolicy.maxFileSize}
                        extensions={store.logoUploadPolicy.supportedExtensions}
                        aspectRatio={store.logoUploadPolicy.aspectRatio}
                        translations={{
                            placeholder: "uploadLogo.placeholder",
                            supportedFormats: "uploadLogo.supportedFormats",
                            maxSize: "uploadLogo.maxSize",
                            change: "uploadLogo.change",
                            remove: "uploadLogo.remove",
                            pending: "uploadLogo.pending",
                            ns: facilityMgmtNamespace
                        }}
                        icon={<Building className="size-14 text-tertiary" />}
                    />
                );
            }}
        </Observer>
    );
}
//#endregion