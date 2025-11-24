import { DetailPanelCard, DetailPanelHeader, DetailPanelTitle, DetailPanelContent } from "@/features/shared/components/card/detail-panel-card";
import FormDataItem from "@/features/shared/components/form/form-data-item";
import { canEditFacilitySettings } from "@/features/shared/permission/facilitymgmt";
import { commonNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";
import { serverFileUrl } from "@/infra/api/server-file";
import { Button } from "@/ui/components/button/button";
import { Observer } from "mobx-react-lite";
import { SettingsViewMode, useFacilitySettingsStore } from "./store";

export default function FacilitySettingsReadView() {
    const store = useFacilitySettingsStore();

    return (
        <Observer>
            {() => (
                <DetailPanelCard>
                    <DetailPanelHeader>
                        <DetailPanelTitle>{store.t('facility_settings_page_title', { ns: facilityMgmtNamespace })}</DetailPanelTitle>
                    </DetailPanelHeader>
                    <DetailPanelContent className="p-6 lg:p-8">
                        <div className="flex justify-between mb-8 pb-6">
                                <div>
                                    {store.facilityDetails.logoUrl ? (
                                        <img
                                            src={serverFileUrl(store.facilityDetails.logoUrl)}
                                            alt="Facility Logo"
                                            className="size-24 rounded-lg border border-default object-cover shadow-sm"
                                        />
                                    ) : (
                                        <div className="size-24 rounded-lg border-2 border-dashed border-default bg-surface-secondary flex items-center justify-center">
                                            <span className="text-2xl font-semibold text-muted">
                                                {store.facilityDetails.name.charAt(0)}
                                            </span>
                                        </div>
                                    )}
                                </div>
                                {canEditFacilitySettings(store.sessionStore.adminUser) && (
                                    <Button variant="outline" size="sm" onClick={() => store.setViewMode(SettingsViewMode.EDIT)}>
                                        {store.t('action_edit', { ns: commonNamespace })}
                                    </Button>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                <FormDataItem
                                    label={store.t('field_facility_name_label', { ns: facilityMgmtNamespace })}
                                    value={store.facilityDetails.name}
                                />

                                <FormDataItem
                                    label={store.t('field_facility_type_label', { ns: facilityMgmtNamespace })}
                                    value={
                                        <span className="inline-flex px-2.5 py-0.5 rounded-md text-xs font-medium bg-primary-50 text-primary-700 border border-primary-200">
                                            {store.facilityDetails.type}
                                        </span>
                                    }
                                />

                                <FormDataItem
                                    label={store.t('field_phone_label', { ns: facilityMgmtNamespace })}
                                    value={store.facilityDetails.phone}
                                />

                                <FormDataItem
                                    label={store.t('field_email_label', { ns: facilityMgmtNamespace })}
                                    value={store.facilityDetails.email}
                                />

                                <FormDataItem
                                    className="md:col-span-2"
                                    label={store.t('field_website_label', { ns: facilityMgmtNamespace })}
                                    value={store.facilityDetails.website}
                                />

                                <FormDataItem
                                    className="md:col-span-2 lg:col-span-3"
                                    label={store.t('field_address_label', { ns: facilityMgmtNamespace })}
                                    value={
                                        <>
                                            {store.facilityDetails.addressLine1}
                                            {store.facilityDetails.addressLandmark && (
                                                <>, {store.facilityDetails.addressLandmark}</>
                                            )}
                                            <br />
                                            {store.facilityDetails.city}, {store.facilityDetails.state} {store.facilityDetails.pincode}
                                            <br />
                                            {store.facilityDetails.country}
                                        </>
                                    }
                                />
                            </div>
                    </DetailPanelContent>
                </DetailPanelCard>
            )}
        </Observer>
    );
}