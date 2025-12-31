import { useTranslation } from "react-i18next";
import { facilityMgmtNamespace } from "@/i18n/namespaces";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { FormCard, FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { FormDataItem } from "@/features/shared/components/form/form-data-item";
import { useFacilityViewStore } from "./store";
import { Avatar } from "@/ui/components/avatar/avatar";
import { Button } from "@/ui/components/button/button";
import { serverFileUrl } from "@/infra/api/server-file";
import { canEditFacilitySettings } from "@/features/shared/permission/facilitymgmt";
import { useSessionStore } from "@/features/session/context";
import type { FacilityDetails } from "@/domain/facilitymgmt/models/facility-details";

export function FacilityReadView() {
    const store = useFacilityViewStore();

    if (!store.facilityDetailsState.isLoaded) {
        return null; // Handled by view.tsx
    }
    const facility = store.facilityDetailsState.value;

    return (
        <AdminScrollableContainer key={store.facilityDetailsState.instanceId} className="p-6">
            <FormCard className="divide-y divide-default">
                <BasicInformationView facility={facility} />
                <AddressInformationView facility={facility} />
            </FormCard>
        </AdminScrollableContainer>
    );
}

function BasicInformationView({ facility }: { facility: FacilityDetails }) {
    const { t } = useTranslation([facilityMgmtNamespace]);
    const store = useFacilityViewStore();
    const sessionStore = useSessionStore();

    return (
        <FormCardSection>
            <FormSectionHeader className="justify-between pe-3">
                <FormSectionTitle>{t('facilitySettings.sections.general', { ns: facilityMgmtNamespace })}</FormSectionTitle>
                {canEditFacilitySettings(sessionStore.adminUser) && (
                    <Button variant="outline" size="sm" onClick={() => store.navigateToEdit()}>
                        Edit
                    </Button>
                )}
            </FormSectionHeader>
            <FormSectionContent className="p-4 lg:p-6">
                <div className="flex flex-col lg:flex-row gap-6">
                    <div className="flex justify-center lg:justify-start lg:shrink-0">
                        <Avatar
                            id={facility.facilityId}
                            name={facility.name}
                            imageUrl={facility.logoUrl ? serverFileUrl(facility.logoUrl) : null}
                            className="size-48 rounded-lg border-2 border-default object-cover"
                            textSizeClass="text-7xl"
                        />
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex flex-col gap-3 mb-6">
                            <h1 className="text-xl font-semibold text-default truncate">
                                {facility.name}
                            </h1>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
                            <FormDataItem
                                label={t('facilitySettings.fields.name.label', { ns: facilityMgmtNamespace })}
                                value={facility.name}
                                className="lg:col-span-6 xl:col-span-4"
                            />
                            <FormDataItem
                                label="Facility Code"
                                value={facility.facilityCode}
                                className="lg:col-span-6 xl:col-span-4"
                            />
                            <FormDataItem
                                label={t('facilitySettings.fields.type.label', { ns: facilityMgmtNamespace })}
                                value={facility.type}
                                className="lg:col-span-6 xl:col-span-4"
                            />
                            <FormDataItem
                                label={t('facilitySettings.fields.phone.label', { ns: facilityMgmtNamespace })}
                                value={facility.phone}
                                className="lg:col-span-6 xl:col-span-4"
                            />
                            <FormDataItem
                                label={t('facilitySettings.fields.email.label', { ns: facilityMgmtNamespace })}
                                value={facility.email}
                                className="lg:col-span-6 xl:col-span-4"
                            />
                            <FormDataItem
                                label={t('facilitySettings.fields.website.label', { ns: facilityMgmtNamespace })}
                                value={facility.website}
                                className="lg:col-span-6 xl:col-span-4"
                            />
                            <FormDataItem
                                label={t('facilitySettings.fields.teleconsultation.label', { ns: facilityMgmtNamespace })}
                                value={facility.teleconsultationPhone}
                                className="lg:col-span-6 xl:col-span-4"
                            />
                        </div>
                    </div>
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}

function AddressInformationView({ facility }: { facility: FacilityDetails }) {
    const { t } = useTranslation([facilityMgmtNamespace]);

    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>{t('facilitySettings.sections.address', { ns: facilityMgmtNamespace })}</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
                <FormDataItem
                    label={t('facilitySettings.fields.address1.label', { ns: facilityMgmtNamespace })}
                    value={facility.addressLine1}
                    className="lg:col-span-12"
                />
                <FormDataItem
                    label={t('facilitySettings.fields.address2.label', { ns: facilityMgmtNamespace })}
                    value={facility.addressLandmark}
                    className="lg:col-span-12"
                />
                <FormDataItem
                    label={t('facilitySettings.fields.city.label', { ns: facilityMgmtNamespace })}
                    value={facility.city}
                    className="lg:col-span-6 xl:col-span-3"
                />
                <FormDataItem
                    label={t('facilitySettings.fields.state.label', { ns: facilityMgmtNamespace })}
                    value={facility.state}
                    className="lg:col-span-6 xl:col-span-3"
                />
                <FormDataItem
                    label={t('facilitySettings.fields.country.label', { ns: facilityMgmtNamespace })}
                    value={facility.country}
                    className="lg:col-span-6 xl:col-span-3"
                />
                <FormDataItem
                    label={t('facilitySettings.fields.pincode.label', { ns: facilityMgmtNamespace })}
                    value={facility.pincode}
                    className="lg:col-span-6 xl:col-span-3"
                />
            </FormSectionContent>
        </FormCardSection>
    );
}
