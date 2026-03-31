import { BranchType } from "@/domain/facilitymgmt/models/branch-type";
import {
    DetailPanelCard,
    DetailPanelContent,
    DetailPanelHeader,
    DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { LogoUpload } from "@/features/common/shared/components/logo-upload";
import { UnsavedChangesGuard } from "@/features/shared/components/unsaved";
import { baseNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";
import { PhoneFormField } from "@/ui/components/phone-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { digitsOnlyFormatter, lengthLimitingFormatter } from "@/ui/input-formatters";
import { sentenceTextFormatter } from "@/ui/input-formatters/base-formatters";
import { addressFormatter, emailFormatter, locationFormatter, websiteFormatter } from "@/ui/input-formatters/identity-formatters";
import { cn } from "@/ui/utils/cn";
import { Building } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { BranchUpsertContext, useBranchUpsertStore, type BranchUpsertStore } from "./store";

//#region BranchUpsertForm
// Code Review: COMPLETED
export function BranchUpsertForm({ store }: { store: BranchUpsertStore }) {
    return (
        <BranchUpsertContext.Provider value={store}>
            <UnsavedChangesGuard hasUnsavedChanges={() => store.hasUnsavedChanges()}>
                <div className="flex-1 overflow-y-auto">
                    <form id="branch-upsert-form" autoComplete="off" className={cn("@container/mc flex flex-col gap-6 p-6")}>
                        <GeneralSection />
                        <AddressSection />
                    </form>
                </div>
            </UnsavedChangesGuard>
        </BranchUpsertContext.Provider>
    );
}
//#endregion

//#region GeneralSection
// Code Review: COMPLETED
function GeneralSection() {
    const store = useBranchUpsertStore();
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
                        <BranchLogoView />
                    </div>

                    {/* Form Fields container */}
                    <div className="@container/fields flex-1 min-w-0">
                        <div className="grid grid-cols-1 gap-4 @2xl/fields:gap-6 @2xl/fields:grid-cols-12">
                            <TextFormField
                                id="input-branch-name"
                                label={t("branchFields.name.label", { ns: facilityMgmtNamespace })}
                                placeholder={t("branchFields.name.placeholder", { ns: facilityMgmtNamespace })}
                                field={formStore.name}
                                required
                                maxLength={policy.nameMaxLength}
                                className="@2xl/fields:col-span-8"
                                inputFormatters={[
                                    sentenceTextFormatter(),
                                    lengthLimitingFormatter(policy.nameMaxLength),
                                ]}
                            />

                            <SelectFormField
                                id="input-branch-type"
                                label={t("branchFields.type.label", { ns: facilityMgmtNamespace })}
                                placeholder={t("branchFields.type.placeholder", { ns: facilityMgmtNamespace })}
                                field={formStore.type}
                                options={BranchType.list}
                                optionValue={(type: any) => type.value}
                                optionLabel={(type: any) => type.label}
                                required
                                className="@2xl/fields:col-span-4"
                            />

                            <PhoneFormField
                                id="input-branch-phone"
                                label={t("contactFields.phone.label", { ns: baseNamespace })}
                                placeholder={t("contactFields.phone.placeholder", { ns: baseNamespace })}
                                field={formStore.contactNumber}
                                required
                                className="@2xl/fields:col-span-4"
                            />

                            <TextFormField
                                id="input-branch-email"
                                label={t("contactFields.email.label", { ns: baseNamespace })}
                                placeholder={t("contactFields.email.placeholder", { ns: baseNamespace })}
                                field={formStore.email}
                                maxLength={policy.commonFormPolicy.contactDetailsPolicy.emailMaxLength}
                                className="@2xl/fields:col-span-4"
                                inputFormatters={[
                                    emailFormatter(),
                                    lengthLimitingFormatter(policy.commonFormPolicy.contactDetailsPolicy.emailMaxLength),
                                ]}
                            />

                            <TextFormField
                                id="input-branch-website"
                                label={t("contactFields.website.label", { ns: baseNamespace })}
                                placeholder={t("contactFields.website.placeholder", { ns: baseNamespace })}
                                field={formStore.website}
                                maxLength={policy.commonFormPolicy.contactDetailsPolicy.websiteMaxLength}
                                className="@2xl/fields:col-span-4"
                                inputFormatters={[
                                    websiteFormatter(),
                                    lengthLimitingFormatter(policy.commonFormPolicy.contactDetailsPolicy.websiteMaxLength),
                                ]}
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
    const store = useBranchUpsertStore();
    const { t, formStore } = store;
    const policy = store.upsertPolicy;

    return (
        <DetailPanelCard>

            <DetailPanelHeader>
                <DetailPanelTitle>
                    {t("branchUpsert.sectionAddress", { ns: facilityMgmtNamespace })}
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
                        maxLength={policy.commonFormPolicy.addressPolicy.addressLine1MaxLength}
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
                        maxLength={policy.commonFormPolicy.addressPolicy.addressLandmarkMaxLength}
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
                        maxLength={policy.commonFormPolicy.addressPolicy.cityMaxLength}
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
                        maxLength={policy.commonFormPolicy.addressPolicy.stateMaxLength}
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
                        maxLength={policy.commonFormPolicy.addressPolicy.countryMaxLength}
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
                        maxLength={policy.commonFormPolicy.addressPolicy.pincodeMaxLength}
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

//#region BranchLogoView
// Code Review: COMPLETED
function BranchLogoView() {
    const store = useBranchUpsertStore();
    const { t } = store;
    return (
        <Observer>
            {() => {
                const hasLogo = !!store.getCurrentLogoImage();
                return (
                    <LogoUpload
                        image={store.getCurrentLogoImage()}
                        onImageSelected={(file) => store.formStore.setLogo(file)}
                        onImageRemoved={() => store.formStore.removeLogo()}
                        confirmRemove={hasLogo}
                        confirmRemoveTitle={t("branchUpsert.messages.confirmLogoDelete", { ns: facilityMgmtNamespace })}
                        maxFileSizeInBytes={store.logoUploadPolicy.maxFileSize}
                        extensions={store.logoUploadPolicy.supportedExtensions}
                        aspectRatio={store.logoUploadPolicy.aspectRatio}
                        translations={{
                            placeholder: "uploadLogo.placeholder",
                            supportedFormats: "uploadLogo.supportedFormats",
                            maxSize: "uploadLogo.maxSize",
                            change: "uploadLogo.change",
                            remove: "uploadLogo.remove",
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
