import { formatDate } from "@/core/utils/date-fmt";
import { formatPhone } from "@/core/utils/phone-fmt";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { ActiveStatusBadge } from "@/features/shared/components/badges/active-status-badge";
import {
    DetailPanelCard,
    DetailPanelContent,
    DetailPanelHeader,
    DetailPanelItem,
    DetailPanelTitle,
} from "@/features/shared/components/card/detail-panel-card";
import { staffMgmtNamespace } from "@/i18n/namespaces";
import { Avatar } from "@/ui/components/avatar/avatar";
import { Button } from "@/ui/components/button/button";
import { ReadMore } from "@/ui/components/readmore";
import { useTranslation } from "react-i18next";
import { useStaffDetailsStore } from "../details/context";
import { serverFileUrl } from "@/infra/api/server-file";
import { logger } from "@/core/utils/logger";
import { canEditStaff } from "@/features/shared/permission/staffmgmt";
import { formatFullName } from "@/core/utils/name";
import { staffFullName } from "@/domain/usermgmt/models/staff-details";

export function StaffProfileReadView() {
    const store = useStaffDetailsStore();
    const userDetails = store.staffDetails;
    return (
        <AdminScrollableContainer key={store.staffDetailsState.instanceId}>
            <div className="space-y-4 p-4">
                <ProfileHeaderView />
                {userDetails.doctorDetails && <ProfessionalInformationView />}
            </div>
        </AdminScrollableContainer>
    );
}


function ProfilePictureView() {
    const store = useStaffDetailsStore();
    const staffDetails = store.staffDetails;
    logger.info(staffDetails);
    return (
        <Avatar
            id={staffDetails.staffId}
            name={staffFullName(staffDetails)}
            imageUrl={staffDetails.profilePictureUrl ? serverFileUrl(staffDetails.profilePictureUrl) : null}
            className="size-60 rounded-lg border-2 border-default object-cover"
            textSizeClass="text-7xl"
        />
    );
}

function ProfileHeaderView() {
    const staffDetailsStore = useStaffDetailsStore();
    const staffDetails = staffDetailsStore.staffDetails;
    const { t } = useTranslation([staffMgmtNamespace]);

    return (
        <DetailPanelCard>
            <DetailPanelContent className="p-6 flex flex-col md:flex-row gap-6">
                <div className="shrink-0 flex justify-center md:justify-start">
                    <ProfilePictureView />
                </div>
                <div className="flex-1 min-w-0 flex flex-col gap-6">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div className="flex flex-col">
                            <h1 className="text-xl font-semibold text-default truncate">
                                {staffFullName(staffDetails)}
                            </h1>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2 md:mt-0">
                            {canEditStaff(staffDetailsStore.currentActor) && (
                                <Button variant="outline" size="sm" onClick={() => staffDetailsStore.enterEditMode()}>
                                    {t('staff_details_btn_edit_profile')}
                                </Button>
                            )}
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <DetailPanelItem label="First Name" value={staffDetails.firstName} />
                        <DetailPanelItem label="Last Name" value={staffDetails.lastName} />
                        <DetailPanelItem label="Username" value={staffDetails.username} />
                        <DetailPanelItem label="Gender" value={staffDetails.gender.label} />
                        <DetailPanelItem label="Phone" value={staffDetails.phone && formatPhone(staffDetails.phone)} />
                        <DetailPanelItem label="Email" value={staffDetails.email} />
                        <DetailPanelItem label="Role" value={staffDetails.role.name} />
                        {staffDetails.profilePictureUrl && (<DetailPanelItem
                            label="Show Profile Photo to Patients"
                            value={staffDetails.showProfilePicture ? "Visible" : "Hidden"}
                        />)}
                        <DetailPanelItem
                            label="Status"
                            value={<ActiveStatusBadge isActive={staffDetails.isActive} />}
                        />
                        {staffDetails.inactivatedReason && (
                            <DetailPanelItem
                                className="col-span-1 md:col-span-2 lg:col-span-3"
                                label="Inactivation Reason"
                                value={<ReadMore
                                >
                                    {staffDetails.inactivatedReason}
                                </ReadMore>}
                            />
                        )}
                    </div>
                </div>
            </DetailPanelContent>
        </DetailPanelCard>
    );
}

function ProfessionalInformationView({ className }: { className?: string }) {
    const store = useStaffDetailsStore();
    const staffDetails = store.staffDetails;
    const doctorDetails = staffDetails.doctorDetails!;
    return (
        <DetailPanelCard className={className}>
            <DetailPanelHeader>
                <DetailPanelTitle>Professional Information</DetailPanelTitle>
            </DetailPanelHeader>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-4">
                <DetailPanelItem
                    label="Qualification"
                    value={doctorDetails.qualification}
                />
                <DetailPanelItem
                    label="Speciality"
                    value={doctorDetails.speciality}
                />
                <DetailPanelItem
                    label="Registration Number"
                    value={doctorDetails.registrationNo}
                />
                <DetailPanelItem
                    label="Career Start Date"
                    value={doctorDetails.careerStartDate && formatDate(doctorDetails.careerStartDate)}
                />
                <DetailPanelItem
                    label="Experience"
                    value={doctorDetails.yearsOfExperience && `${doctorDetails.yearsOfExperience} years`}
                />
            </div>
        </DetailPanelCard>
    );
}
