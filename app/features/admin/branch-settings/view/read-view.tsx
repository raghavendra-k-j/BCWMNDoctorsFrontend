import { useTranslation } from "react-i18next";
import { facilityMgmtNamespace } from "@/i18n/namespaces";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { FormCard, FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { FormDataItem } from "@/features/shared/components/form/form-data-item";
import { useBranchViewStore } from "./store";
import { Avatar } from "@/ui/components/avatar/avatar";
import { Button } from "@/ui/components/button/button";
import { serverFileUrl } from "@/infra/api/server-file";
import type { FacilityListItem } from "@/domain/branch-management/models/facility-list-item";

export function BranchReadView() {
    const store = useBranchViewStore();

    if (!store.branchDetailsState.isLoaded) {
        return null;
    }
    const branch = store.branchDetailsState.value!;

    return (
        <AdminScrollableContainer key={store.branchDetailsState.instanceId} className="p-3">
            <FormCard className="h-full flex flex-col">
                <CombinedInformationView branch={branch} />
            </FormCard>
        </AdminScrollableContainer>
    );
}

function CombinedInformationView({ branch }: { branch: FacilityListItem }) {
    const { t } = useTranslation([facilityMgmtNamespace]);
    const store = useBranchViewStore();

    return (
        <FormCardSection className="flex-1 flex flex-col min-h-0">
            <FormSectionHeader className="justify-between px-3 py-2 flex-shrink-0">
                <FormSectionTitle className="text-base">Branch Information</FormSectionTitle>
                <Button variant="outline" size="sm" onClick={() => store.navigateToEdit()} className="h-7 px-2 text-xs">
                    Edit
                </Button>
            </FormSectionHeader>
            <FormSectionContent className="p-3 flex-1 overflow-auto">
                <div className="grid grid-cols-12 gap-3">
                    {/* Avatar Section */}
                    <div className="col-span-12 lg:col-span-3 flex justify-center lg:justify-start">
                        <Avatar
                            id={branch.branchId.toString()}
                            name={branch.branchName}
                            imageUrl={branch.branchLogo ? serverFileUrl(branch.branchLogo) : null}
                            className="size-24 rounded-lg border border-default object-cover"
                            textSizeClass="text-3xl"
                        />
                    </div>

                    {/* Basic Information */}
                    <div className="col-span-12 lg:col-span-9 grid grid-cols-12 gap-x-3 gap-y-2">
                        <FormDataItem
                            label={t('facilitySettings.fields.name.branchlabel', { ns: facilityMgmtNamespace })}
                            value={branch.branchName}
                            className="col-span-6 lg:col-span-4"
                        />
                        <FormDataItem
                            label={t('facilitySettings.fields.type.branchtype', { ns: facilityMgmtNamespace })}
                            value={branch.branchType}
                            className="col-span-6 lg:col-span-4"
                        />
                        <FormDataItem
                            label={t('facilitySettings.fields.phone.label', { ns: facilityMgmtNamespace })}
                            value={branch.branchContactNumber}
                            className="col-span-6 lg:col-span-4"
                        />
                        <FormDataItem
                            label={t('facilitySettings.fields.email.label', { ns: facilityMgmtNamespace })}
                            value={branch.branchEmail}
                            className="col-span-6 lg:col-span-4"
                        />
                        <FormDataItem
                            label={t('facilitySettings.fields.website.label', { ns: facilityMgmtNamespace })}
                            value={branch.branchWebsite}
                            className="col-span-6 lg:col-span-4"
                        />
                        <FormDataItem
                            label={t('facilitySettings.fields.status.label', { ns: facilityMgmtNamespace })}
                            value={branch.branchIsActive ? "Active" : "Inactive"}
                            className="col-span-6 lg:col-span-4"
                        />
                    </div>

                    {/* Divider */}
                    <div className="col-span-12 border-t border-default my-2" />

                    {/* Address Information */}
                    <div className="col-span-12 grid grid-cols-12 gap-x-3 gap-y-2">
                        <FormDataItem
                            label={t('facilitySettings.fields.address1.label', { ns: facilityMgmtNamespace })}
                            value={branch.branchAddressLine1}
                            className="col-span-12 lg:col-span-6"
                        />
                        <FormDataItem
                            label={t('facilitySettings.fields.address2.label', { ns: facilityMgmtNamespace })}
                            value={branch.branchAddressLandmark}
                            className="col-span-12 lg:col-span-6"
                        />
                        <FormDataItem
                            label={t('facilitySettings.fields.city.label', { ns: facilityMgmtNamespace })}
                            value={branch.branchCity}
                            className="col-span-6 lg:col-span-3"
                        />
                        <FormDataItem
                            label={t('facilitySettings.fields.state.label', { ns: facilityMgmtNamespace })}
                            value={branch.branchState}
                            className="col-span-6 lg:col-span-3"
                        />
                        <FormDataItem
                            label={t('facilitySettings.fields.country.label', { ns: facilityMgmtNamespace })}
                            value={branch.branchCountry}
                            className="col-span-6 lg:col-span-3"
                        />
                        <FormDataItem
                            label={t('facilitySettings.fields.pincode.label', { ns: facilityMgmtNamespace })}
                            value={branch.branchPincode}
                            className="col-span-6 lg:col-span-3"
                        />
                    </div>
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}