import { FacilityType } from "@/domain/facilitymgmt/models/facility-type";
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
import { PasswordFormField } from "@/ui/components/password-field/password-form-field";
import { digitsOnlyFormatter, lengthLimitingFormatter } from "@/ui/input-formatters";
import { sentenceTextFormatter } from "@/ui/input-formatters/base-formatters";
import { addressFormatter, emailFormatter, locationFormatter, websiteFormatter } from "@/ui/input-formatters/identity-formatters";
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
                <div className="flex-1 overflow-y-auto">
                    <form id="facility-upsert-form" autoComplete="off" className={cn("@container/mc flex flex-col gap-6 p-6")}>
                        <GeneralSection />
                        <AddressSection />
                        <AdminSetupSection />
                    </form>
                </div>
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
            {/* General Info container */}
            <DetailPanelContent className="@container/gen p-6">
                {/* Logo - centered on small, left on larger screens */}
                <div className="flex justify-center @lg/gen:justify-start mb-6">
                    <FacilityLogoView />
                </div>

                {/* Form Fields Grid - 12 column grid, symmetric 4+4+4 per row on large screens */}
                <div className="grid grid-cols-12 gap-4 @md/gen:gap-5">
                    {/* Row 1: Name + Type + Brand */}
                    <TextFormField
                        id="input-name"
                        label={t("facilityFields.name.label", { ns: facilityMgmtNamespace })}
                        placeholder={t("facilityFields.name.placeholder", { ns: facilityMgmtNamespace })}
                        field={formStore.name}
                        required
                        maxLength={policy.nameMaxLength}
                        className="col-span-12 @md/gen:col-span-6 @2xl/gen:col-span-4"
                        inputFormatters={[sentenceTextFormatter(), lengthLimitingFormatter(policy.nameMaxLength)]}
                    />

                    <SelectFormField<FacilityType>
                        id="input-type"
                        label={t("facilityFields.type.label", { ns: facilityMgmtNamespace })}
                        field={formStore.type}
                        required
                        className="col-span-12 @md/gen:col-span-6 @2xl/gen:col-span-4"
                        options={FacilityType.list}
                        optionValue={(o) => o.value}
                        optionLabel={(o) => o.label}
                        clearable={false}
                    />

                    <TextFormField
                        id="input-brand-name"
                        label={t("facilityFields.brandName.label", { ns: facilityMgmtNamespace })}
                        placeholder={t("facilityFields.brandName.placeholder", { ns: facilityMgmtNamespace })}
                        tooltip={t("facilityFields.brandName.tooltip", { ns: facilityMgmtNamespace })}
                        field={formStore.brandName}
                        required
                        maxLength={policy.brandNameMaxLength}
                        className="col-span-12 @md/gen:col-span-6 @2xl/gen:col-span-4"
                        inputFormatters={[sentenceTextFormatter(), lengthLimitingFormatter(policy.brandNameMaxLength)]}
                    />

                    {/* Row 2: Abbrev + Printable + Phone */}
                    <TextFormField
                        id="input-abbrevation"
                        label={t("facilityFields.abbrevation.label", { ns: facilityMgmtNamespace })}
                        placeholder={t("facilityFields.abbrevation.placeholder", { ns: facilityMgmtNamespace })}
                        field={formStore.abbrevation}
                        maxLength={policy.abbrevationMaxLength}
                        className="col-span-12 @md/gen:col-span-6 @2xl/gen:col-span-4"
                        inputFormatters={[lengthLimitingFormatter(policy.abbrevationMaxLength)]}
                    />

                    <TextFormField
                        id="input-printable-name"
                        label={t("facilityFields.printableName.label", { ns: facilityMgmtNamespace })}
                        placeholder={t("facilityFields.printableName.placeholder", { ns: facilityMgmtNamespace })}
                        field={formStore.printableName}
                        required
                        maxLength={policy.printableNameMaxLength}
                        className="col-span-12 @md/gen:col-span-6 @2xl/gen:col-span-4"
                        inputFormatters={[lengthLimitingFormatter(policy.printableNameMaxLength)]}
                    />

                    <PhoneFormField
                        id="input-contact-number"
                        label={t("contactFields.phone.label", { ns: baseNamespace })}
                        placeholder={t("contactFields.phone.placeholder", { ns: baseNamespace })}
                        field={formStore.contactNumber}
                        required
                        className="col-span-12 @md/gen:col-span-6 @2xl/gen:col-span-4"
                    />

                    {/* Row 3: Email + Website + Teleconsult */}
                    <TextFormField
                        id="input-email"
                        label={t("contactFields.email.label", { ns: baseNamespace })}
                        placeholder={t("contactFields.email.placeholder", { ns: baseNamespace })}
                        field={formStore.email}
                        required
                        maxLength={policy.commonFormPolicy.contactDetailsPolicy.emailMaxLength}
                        className="col-span-12 @md/gen:col-span-6 @2xl/gen:col-span-4"
                        inputFormatters={[
                            emailFormatter(),
                            lengthLimitingFormatter(policy.commonFormPolicy.contactDetailsPolicy.emailMaxLength)
                        ]}
                    />

                    <TextFormField
                        id="input-website"
                        label={t("contactFields.website.label", { ns: baseNamespace })}
                        placeholder={t("contactFields.website.placeholder", { ns: baseNamespace })}
                        field={formStore.website}
                        maxLength={policy.commonFormPolicy.contactDetailsPolicy.websiteMaxLength}
                        className="col-span-12 @md/gen:col-span-6 @2xl/gen:col-span-4"
                        inputFormatters={[
                            websiteFormatter(),
                            lengthLimitingFormatter(policy.commonFormPolicy.contactDetailsPolicy.websiteMaxLength)
                        ]}
                    />

                    <PhoneFormField
                        id="input-teleconsultation-phone"
                        label={t("facilityFields.teleconsultationPhone.label", { ns: facilityMgmtNamespace })}
                        placeholder={t("facilityFields.teleconsultationPhone.placeholder", { ns: facilityMgmtNamespace })}
                        field={formStore.teleconsultationPhone}
                        required
                        className="col-span-12 @md/gen:col-span-6 @2xl/gen:col-span-4"
                    />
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

//#region AdminSetupSection
// Create mode only - administrator setup fields
function AdminSetupSection() {
    const store = useFacilityUpsertStore();
    const { t, formStore } = store;
    const policy = store.upsertPolicy;

    return (
        <DetailPanelCard>
            <DetailPanelHeader>
                <DetailPanelTitle>
                    {t("facilityCreate.sectionAdminSetup", { ns: facilityMgmtNamespace })}
                </DetailPanelTitle>
            </DetailPanelHeader>

            <DetailPanelContent className="@container/admin p-6">
                <div className="grid grid-cols-1 gap-4 @2xl/admin:gap-6 @2xl/admin:grid-cols-12">
                    <TextFormField
                        id="input-admin-email"
                        label={t("facilityCreate.adminEmail.label", { ns: facilityMgmtNamespace })}
                        placeholder={t("facilityCreate.adminEmail.placeholder", { ns: facilityMgmtNamespace })}
                        field={formStore.adminEmail}
                        required
                        disabled={!store.isCreateMode}
                        maxLength={policy.commonFormPolicy.contactDetailsPolicy.emailMaxLength}
                        className={cn(store.isCreateMode ? "@2xl/admin:col-span-4" : "@2xl/admin:col-span-6")}
                        inputFormatters={[
                            emailFormatter(),
                            lengthLimitingFormatter(policy.commonFormPolicy.contactDetailsPolicy.emailMaxLength)
                        ]}
                    />

                    <PhoneFormField
                        id="input-admin-phone"
                        label={t("facilityCreate.adminPhone.label", { ns: facilityMgmtNamespace })}
                        placeholder={t("facilityCreate.adminPhone.placeholder", { ns: facilityMgmtNamespace })}
                        field={formStore.adminPhone}
                        required
                        disabled={!store.isCreateMode}
                        //maxLength={policy.commonFormPolicy.contactDetailsPolicy.contactNumberMaxLength}
                        className={cn(store.isCreateMode ? "@2xl/admin:col-span-4" : "@2xl/admin:col-span-6")}
                    />

                    {store.isCreateMode && (
                        <PasswordFormField
                            id="input-admin-password"
                            label={t("facilityCreate.adminPassword.label", { ns: facilityMgmtNamespace })}
                            placeholder={t("facilityCreate.adminPassword.placeholder", { ns: facilityMgmtNamespace })}
                            field={formStore.adminPassword}
                            required
                            maxLength={20}
                            className="@2xl/admin:col-span-4"
                        />
                    )}
                </div>
            </DetailPanelContent>
        </DetailPanelCard>
    );
}

//#region FacilityLogoView
// Code Review: COMPLETED
function FacilityLogoView() {
    const store = useFacilityUpsertStore();
    const { t } = store;
    return (
        <Observer>
            {() => {
                const hasLogo = !!store.getCurrentLogoImage();
                return (
                    <LogoUpload
                        image={store.getCurrentLogoImage()}
                        onImageSelected={(file: File) => store.formStore.setLogo(file)}
                        onImageRemoved={() => store.formStore.removeLogo()}
                        confirmRemove={hasLogo}
                        confirmRemoveTitle={t("facilityUpsert.messages.confirmLogoDelete", { ns: facilityMgmtNamespace })}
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