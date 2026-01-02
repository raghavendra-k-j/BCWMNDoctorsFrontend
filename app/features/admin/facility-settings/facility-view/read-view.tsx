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
        return null;
    }
    const facility = store.facilityDetailsState.value;

    return (
        <AdminScrollableContainer key={store.facilityDetailsState.instanceId} className="p-3 h-screen overflow-hidden">
            <FormCard className="h-full flex flex-col">
                <CombinedInformationView facility={facility} />
            </FormCard>
        </AdminScrollableContainer>
    );
}

function CombinedInformationView({ facility }: { facility: FacilityDetails }) {
    const { t } = useTranslation([facilityMgmtNamespace]);
    const store = useFacilityViewStore();
    const sessionStore = useSessionStore();

    return (
        <FormCardSection className="flex-1 flex flex-col min-h-0">
            <FormSectionHeader className="justify-between px-3 py-2 flex-shrink-0">
                <FormSectionTitle className="text-base">Facility Information</FormSectionTitle>
                {canEditFacilitySettings(sessionStore.adminUser) && (
                    <Button variant="outline" size="sm" onClick={() => store.navigateToEdit()} className="h-7 px-2 text-xs">
                        Edit
                    </Button>
                )}
            </FormSectionHeader>
            <FormSectionContent className="p-3 flex-1 overflow-auto">
                <div className="grid grid-cols-12 gap-3">
                    {/* Avatar Section */}
                    <div className="col-span-12 lg:col-span-3 flex justify-center lg:justify-start">
                        <Avatar
                            id={facility.facilityId}
                            name={facility.name}
                            imageUrl={facility.logoUrl ? serverFileUrl(facility.logoUrl) : null}
                            className="size-24 rounded-lg border border-default object-cover"
                            textSizeClass="text-3xl"
                        />
                    </div>

                    {/* Basic Information - Compact Grid */}
                    <div className="col-span-12 lg:col-span-9 grid grid-cols-12 gap-x-3 gap-y-2">
                        <FormDataItem
                            label={t('facilitySettings.fields.name.label', { ns: facilityMgmtNamespace })}
                            value={facility.name}
                            className="col-span-6 lg:col-span-4"
                        />
                        <FormDataItem
                            label="Facility Code"
                            value={facility.facilityCode}
                            className="col-span-6 lg:col-span-4"
                        />
                        <FormDataItem
                            label={t('facilitySettings.fields.type.label', { ns: facilityMgmtNamespace })}
                            value={facility.type}
                            className="col-span-6 lg:col-span-4"
                        />
                        <FormDataItem
                            label={t('facilitySettings.fields.phone.label', { ns: facilityMgmtNamespace })}
                            value={facility.phone}
                            className="col-span-6 lg:col-span-4"
                        />
                        <FormDataItem
                            label={t('facilitySettings.fields.email.label', { ns: facilityMgmtNamespace })}
                            value={facility.email}
                            className="col-span-6 lg:col-span-4"
                        />
                        <FormDataItem
                            label={t('facilitySettings.fields.website.label', { ns: facilityMgmtNamespace })}
                            value={facility.website}
                            className="col-span-6 lg:col-span-4"
                        />
                        <FormDataItem
                            label={t('facilitySettings.fields.teleconsultation.label', { ns: facilityMgmtNamespace })}
                            value={facility.teleconsultationPhone}
                            className="col-span-6 lg:col-span-4"
                        />
                    </div>

                    {/* Divider */}
                    <div className="col-span-12 border-t border-default my-2" />

                    {/* Address Information - Compact Grid */}
                    <div className="col-span-12 grid grid-cols-12 gap-x-3 gap-y-2">
                        <FormDataItem
                            label={t('facilitySettings.fields.address1.label', { ns: facilityMgmtNamespace })}
                            value={facility.addressLine1}
                            className="col-span-12 lg:col-span-6"
                        />
                        <FormDataItem
                            label={t('facilitySettings.fields.address2.label', { ns: facilityMgmtNamespace })}
                            value={facility.addressLandmark}
                            className="col-span-12 lg:col-span-6"
                        />
                        <FormDataItem
                            label={t('facilitySettings.fields.city.label', { ns: facilityMgmtNamespace })}
                            value={facility.city}
                            className="col-span-6 lg:col-span-3"
                        />
                        <FormDataItem
                            label={t('facilitySettings.fields.state.label', { ns: facilityMgmtNamespace })}
                            value={facility.state}
                            className="col-span-6 lg:col-span-3"
                        />
                        <FormDataItem
                            label={t('facilitySettings.fields.country.label', { ns: facilityMgmtNamespace })}
                            value={facility.country}
                            className="col-span-6 lg:col-span-3"
                        />
                        <FormDataItem
                            label={t('facilitySettings.fields.pincode.label', { ns: facilityMgmtNamespace })}
                            value={facility.pincode}
                            className="col-span-6 lg:col-span-3"
                        />
                    </div>
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}