import { formatDateSafe } from "@/core/utils/date-fmt";
import { formatPhoneSafe } from "@/core/utils/phone-fmt";
import { staffFullName } from "@/domain/usermgmt/models/staff-details";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { ActiveStatusBadge } from "@/features/shared/components/badges/active-status-badge";
import {
    DetailPanelCard,
    DetailPanelContent,
    DetailPanelHeader,
    DetailPanelItem,
    DetailPanelSeparator,
    DetailPanelTitle,
} from "@/features/shared/components/card/detail-panel-card";
import { canEditStaff } from "@/features/shared/permission/staffmgmt";
import { baseNamespace, staffMgmtNewNamespace } from "@/i18n/namespaces";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar/avatar";
import { Button } from "@/ui/components/button/button";
import { ReadMore } from "@/ui/components/readmore";
import { useStaffDetailsStore } from "../details/context";
import { useStaffProfileStore } from "./store";

export function StaffProfileReadView() {
    const store = useStaffDetailsStore();
    const staffDetails = store.staffDetails;
    return (
        <AdminScrollableContainer key={store.staffDetailsState.instanceId} className="space-y-4 lg:space-y-6 p-4 lg:p-6">
            <BasicInformationView />
            {staffDetails.doctorDetails && <ProfessionalInformationView />}
        </AdminScrollableContainer>
    );
}

//region Profile Picture
function ProfilePictureView() {
    const store = useStaffDetailsStore();
    const staffDetails = store.staffDetails;
    return (
        <Avatar
            id={staffDetails.staffId}
            name={staffFullName(staffDetails)}
            imageUrl={serverFileUrlSafe(staffDetails.profilePictureUrl)}
            className="size-56 rounded-lg border-2 border-default object-cover"
            textSizeClass="text-7xl"
        />
    );
}
//endregion


//region Basic Information
//region Basic Information
function BasicInformationView() {
    const staffDetailsStore = useStaffDetailsStore();
    const staffDetails = staffDetailsStore.staffDetails;
    const store = useStaffProfileStore();
    const t = store.t;

    return (
        <DetailPanelCard>
            <DetailPanelContent className="p-4 lg:p-6 flex flex-col md:flex-row gap-4 lg:gap-6">

                <div className="shrink-0 flex justify-center md:justify-start">
                    <ProfilePictureView />
                </div>

                <div className="flex-1 min-w-0 flex flex-col gap-6">

                    <div className="flex justify-end">
                        {canEditStaff(staffDetailsStore.actor) && (
                            <Button variant="outline" size="sm" onClick={() => store.enterEditMode()}>
                                {t('actions.editProfile', { ns: staffMgmtNewNamespace })}
                            </Button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <DetailPanelItem
                            label={t('fields.firstname.label', { ns: staffMgmtNewNamespace })}
                            value={staffDetails.firstName}
                        />
                        <DetailPanelItem
                            label={t('fields.lastname.label', { ns: staffMgmtNewNamespace })}
                            value={staffDetails.lastName}
                        />
                        <DetailPanelItem
                            label={t('fields.username.label', { ns: staffMgmtNewNamespace })}
                            value={staffDetails.username}
                        />
                        <DetailPanelItem
                            label={t('fields.gender.label', { ns: staffMgmtNewNamespace })}
                            value={staffDetails.gender.label}
                        />
                        <DetailPanelItem
                            label={t('fields.phone.label', { ns: staffMgmtNewNamespace })}
                            value={formatPhoneSafe(staffDetails.phone)}
                        />
                        <DetailPanelItem
                            label={t('fields.email.label', { ns: staffMgmtNewNamespace })}
                            value={staffDetails.email}
                        />
                        <DetailPanelItem
                            label={t('fields.role.label', { ns: staffMgmtNewNamespace })}
                            value={staffDetails.role.name}
                        />
                        {staffDetails.profilePictureUrl && (<DetailPanelItem
                            label={t('profile.photo.visibility', { ns: staffMgmtNewNamespace })}
                            value={staffDetails.showProfilePicture ? t('profile.photo.visible', { ns: staffMgmtNewNamespace }) : t('profile.photo.hidden', { ns: staffMgmtNewNamespace })}
                        />)}
                        <DetailPanelItem
                            label={t('fields.status.label', { ns: staffMgmtNewNamespace })}
                            value={<ActiveStatusBadge isActive={staffDetails.isActive} />}
                        />
                        {staffDetails.inactivatedReason && (
                            <DetailPanelItem
                                className="col-span-1 md:col-span-2 lg:col-span-3"
                                label={t('fields.inactivereason.label', { ns: staffMgmtNewNamespace })}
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
//endregion


//region Professional Information
function ProfessionalInformationView() {
    const store = useStaffProfileStore();
    const staffDetailsStore = useStaffDetailsStore();
    const staffDetails = staffDetailsStore.staffDetails;
    const doctorDetails = staffDetails.doctorDetails!;
    const t = store.t;
    return (
        <DetailPanelCard>
            <DetailPanelHeader>
                <DetailPanelTitle>{t('upsert.sections.professional', { ns: staffMgmtNewNamespace })}</DetailPanelTitle>
            </DetailPanelHeader>
            <DetailPanelContent className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6 p-4 lg:p-6">
                <DetailPanelItem
                    label={t('fields.qualification.label', { ns: staffMgmtNewNamespace })}
                    value={doctorDetails.qualification}
                />
                <DetailPanelItem
                    label={t('fields.speciality.label', { ns: staffMgmtNewNamespace })}
                    value={doctorDetails.speciality}
                />
                <DetailPanelItem
                    label={t('fields.registration.label', { ns: staffMgmtNewNamespace })}
                    value={doctorDetails.registrationNo}
                />
                <DetailPanelItem
                    label={t('fields.careerstart.label', { ns: staffMgmtNewNamespace })}
                    value={formatDateSafe(doctorDetails.careerStartDate)}
                />
                <DetailPanelItem
                    label={t('fields.experience.label', { ns: staffMgmtNewNamespace })}
                    value={doctorDetails.yearsOfExperience != null ? t('unit_year', { count: doctorDetails.yearsOfExperience, ns: baseNamespace }) : undefined}
                />
            </DetailPanelContent>
            <DetailPanelSeparator />
            <ProfessionalDocumentsView />
        </DetailPanelCard>
    );
}
//endregion


//region Professional Documents
function RegistrationCertificateView() {
    const store = useStaffProfileStore();
    const staffDetailsStore = useStaffDetailsStore();
    const doctorDetails = staffDetailsStore.staffDetails.doctorDetails!;
    const t = store.t;
    return (
        <DetailPanelItem
            label={t('upsert.media.certificate.label', { ns: staffMgmtNewNamespace })}
            value={doctorDetails.registrationCertificateUrl ? (
                <div className="flex items-center gap-2">
                    <i className="fa-solid fa-file-pdf text-xl text-destructive"></i>
                    <span className="text-sm">{t('upsert.media.certificate.uploaded', { ns: staffMgmtNewNamespace })}</span>
                    <Button variant="ghost" size="sm" onClick={() => window.open(serverFileUrlSafe(doctorDetails.registrationCertificateUrl!) as string, '_blank')}>
                        <i className="fa-regular fa-eye"></i>
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => {
                        const link = document.createElement('a');
                        link.href = serverFileUrlSafe(doctorDetails.registrationCertificateUrl!) as string;
                        link.download = 'Medical_Certificate.pdf';
                        link.click();
                    }}>
                        <i className="fa-solid fa-download"></i>
                    </Button>
                </div>
            ) : (
                <div className="border border-default text-tertiary rounded-lg px-4 py-2 mt-2 min-h-24">
                    {t('upsert.media.certificate.empty', { ns: staffMgmtNewNamespace })}
                </div>
            )}
        />
    );
}



function ProfessionalDocumentsView() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6 p-4 lg:p-6">
            <RegistrationCertificateView />
            <DigitalSignatureView />
        </div>
    );
}

function DigitalSignatureView() {
    const store = useStaffProfileStore();
    const staffDetailsStore = useStaffDetailsStore();
    const staffDetails = staffDetailsStore.staffDetails;
    const doctorDetails = staffDetails.doctorDetails!;
    const digitalSignatureURL = doctorDetails.digitalSignatureUrl;
    const t = store.t;

    return (<DetailPanelItem
        label={t('upsert.media.signature.label', { ns: staffMgmtNewNamespace })}
        value={digitalSignatureURL ? <img
            src={serverFileUrlSafe(digitalSignatureURL!) || undefined}
            alt={t('upsert.media.signature.label', { ns: staffMgmtNewNamespace })}
        /> : <div className="border border-default text-tertiary rounded-lg px-4 py-2 mt-2 min-h-24">
            {t('upsert.media.signature.empty', { ns: staffMgmtNewNamespace })}
        </div>}
    />);
}

//endregion
