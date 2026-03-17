import { formatDateSafe } from "@/core/utils/date-fmt";
import { formatPhoneSafe } from "@/core/utils/phone-fmt";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { staffFullName } from "@/domain/usermgmt/models/staff-details";
import { AdminContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AccountSetupStatusBadge } from "@/features/shared/components/badges/account-setup-status-badge";
import { ActiveStatusBadge } from "@/features/shared/components/badges/active-status-badge";
import {
    DetailPanelCard,
    DetailPanelContent,
    DetailPanelHeader,
    DetailPanelItem,
    DetailPanelSeparator,
    DetailPanelTitle,
} from "@/features/shared/components/card/detail-panel-card";
import { canEditStaff } from "@/features/shared/permissions";
import { baseNamespace, staffMgmtNamespace } from "@/i18n/namespaces";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar/avatar";
import { Button } from "@/ui/components/button/button";
import { ReadMore } from "@/ui/components/readmore";
import { Download, ExternalLink, Eye, FileText } from "lucide-react";
import { useStaffDetailsStore } from "../details/context";
import { useStaffProfileStore } from "./store";

export function StaffProfileReadView() {
    const store = useStaffDetailsStore();
    const staffDetails = store.staffDetails;
    return (
        <AdminContainer scrollable={true} key={store.staffDetailsState.instanceId} className="space-y-4 lg:space-y-6 p-4 lg:p-6">
            <BasicInformationView />
            {staffDetails.doctorDetails && <ProfessionalInformationView />}
        </AdminContainer>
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
    const isOwnProfile = staffDetailsStore.staffId === staffDetailsStore.actor.staffId;

    return (
        <DetailPanelCard>
            <DetailPanelContent className="@container/basic p-4 lg:p-6">
                <div className="flex flex-col @xl/basic:flex-row gap-4 lg:gap-6">

                    <div className="shrink-0 flex justify-center @xl/basic:justify-start">
                        <ProfilePictureView />
                    </div>

                    <div className="@container/basic_fields flex-1 min-w-0 flex flex-col gap-6">

                        <div className="flex justify-end">
                            {(canEditStaff(staffDetailsStore.actor.sessionRole) || isOwnProfile) && (
                                <Button variant="outline" size="sm" onClick={() => store.enterEditMode()}>
                                    {t('staffUpsert.actions.editProfile', { ns: staffMgmtNamespace })}
                                </Button>
                            )}
                        </div>

                        <div className="grid grid-cols-1 @md/basic_fields:grid-cols-2 @xl/basic_fields:grid-cols-3 gap-4">
                            <DetailPanelItem
                                label={t('fields.id.label', { ns: staffMgmtNamespace })}
                                value={formatHashedId(staffDetails.staffId)}
                            />
                            <DetailPanelItem
                                label={t('fields.firstname.label', { ns: staffMgmtNamespace })}
                                value={staffDetails.firstName}
                            />
                            <DetailPanelItem
                                label={t('fields.lastname.label', { ns: staffMgmtNamespace })}
                                value={staffDetails.lastName}
                            />
                            <DetailPanelItem
                                label={t('fields.username.label', { ns: staffMgmtNamespace })}
                                value={staffDetails.username}
                            />
                            <DetailPanelItem
                                label={t('fields.gender.label', { ns: staffMgmtNamespace })}
                                value={staffDetails.gender.label}
                            />
                            <DetailPanelItem
                                label={t('fields.phone.label', { ns: staffMgmtNamespace })}
                                value={formatPhoneSafe(staffDetails.phone)}
                            />
                            <DetailPanelItem
                                label={t('fields.email.label', { ns: staffMgmtNamespace })}
                                value={staffDetails.email}
                            />
                            <DetailPanelItem
                                label={t('fields.role.label', { ns: staffMgmtNamespace })}
                                value={staffDetails.role.name}
                            />
                            {staffDetails.profilePictureUrl && (<DetailPanelItem
                                label={t('profile.photo.visibility', { ns: staffMgmtNamespace })}
                                value={staffDetails.showProfilePicture ? t('profile.photo.visible', { ns: staffMgmtNamespace }) : t('profile.photo.hidden', { ns: staffMgmtNamespace })}
                            />)}
                            <DetailPanelItem
                                label={t('fields.status.label', { ns: staffMgmtNamespace })}
                                value={<ActiveStatusBadge isActive={staffDetails.isActive} />}
                            />
                            <DetailPanelItem
                                label={t('fields.accountSetup.label', { ns: staffMgmtNamespace })}
                                value={<AccountSetupStatusBadge isCompleted={staffDetails.accountSetupCompleted} />}
                            />
                            {staffDetails.inactivatedReason && (
                                <DetailPanelItem
                                    className="col-span-1 @md/basic_fields:col-span-2 @xl/basic_fields:col-span-3"
                                    label={t('fields.inactivereason.label', { ns: staffMgmtNamespace })}
                                    value={<ReadMore
                                    >
                                        {staffDetails.inactivatedReason}
                                    </ReadMore>}
                                />
                            )}
                        </div>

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
                <DetailPanelTitle>{t('staffUpsert.sections.professional', { ns: staffMgmtNamespace })}</DetailPanelTitle>
            </DetailPanelHeader>
            <DetailPanelContent className="@container/pro p-4 lg:p-6">
                <div className="grid grid-cols-1 @xl/pro:grid-cols-2 @3xl/pro:grid-cols-3 gap-4 lg:gap-6">
                    <DetailPanelItem
                        label={t('fields.qualification.label', { ns: staffMgmtNamespace })}
                        value={doctorDetails.qualification}
                    />
                    <DetailPanelItem
                        label={t('fields.speciality.label', { ns: staffMgmtNamespace })}
                        value={doctorDetails.speciality}
                    />
                    <DetailPanelItem
                        label={t('fields.registration.label', { ns: staffMgmtNamespace })}
                        value={doctorDetails.registrationNo}
                    />
                    <DetailPanelItem
                        label={t('fields.careerstart.label', { ns: staffMgmtNamespace })}
                        value={formatDateSafe(doctorDetails.careerStartDate)}
                    />
                    <DetailPanelItem
                        label={t('fields.experience.label', { ns: staffMgmtNamespace })}
                        value={doctorDetails.yearsOfExperience != null ? t('units.year', { count: doctorDetails.yearsOfExperience, ns: baseNamespace }) : undefined}
                    />
                </div>
            </DetailPanelContent>
            <DetailPanelSeparator />
            <ProfessionalDocumentsView />
        </DetailPanelCard>
    );
}
//endregion


//region Professional Documents

function RegistrationCertificateView({ url, t }: { url?: string | null, t: typeof import("i18next").t }) {
    if (!url) {
        return (
            <div className="border border-dashed border-default text-tertiary rounded-lg p-4 flex items-center justify-center min-h-[9rem] bg-gray-50/50">
                <span className="text-sm">{t('staffUpsert.certUpload.empty', { ns: staffMgmtNamespace })}</span>
            </div>
        );
    }

    const fullUrl = serverFileUrlSafe(url);
    const isImage = /\.(jpg|jpeg|png|webp)$/i.test(url);

    if (isImage && fullUrl) {
        return (
            <div className="border border-default rounded-lg p-2 min-h-[9rem] flex items-center justify-center bg-gray-50/50 relative group overflow-hidden">
                <img
                    src={fullUrl}
                    alt="Registration Certificate"
                    className="max-h-40 max-w-full object-contain"
                />
                <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex justify-center gap-2">
                    <Button
                        variant="secondary"
                        size="icon"
                        className="size-8 rounded-full shadow-sm"
                        onClick={() => window.open(fullUrl, '_blank')}
                        title={t('staffUpsert.certUpload.view', { ns: staffMgmtNamespace })}
                    >
                        <ExternalLink className="size-4" />
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="border border-default rounded-lg p-4 min-h-[9rem] flex flex-col items-center justify-center gap-3 bg-gray-50/50">
            <FileText className="size-8 text-primary/80" />
            <div className="flex gap-2">
                <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() => window.open(fullUrl || '', '_blank')}
                >
                    <Eye className="size-3.5" />
                    {t('actions.view', { ns: baseNamespace })}
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() => {
                        const link = document.createElement('a');
                        link.href = fullUrl || '';
                        link.download = url.split('/').pop() || 'document';
                        link.click();
                    }}
                >
                    <Download className="size-3.5" />
                    {t('actions.download', { ns: baseNamespace })}
                </Button>
            </div>
        </div>
    );
}

function DigitalSignatureView({ url, t }: { url?: string | null, t: typeof import("i18next").t }) {
    if (!url) {
        return (
            <div className="border border-dashed border-default text-tertiary rounded-lg p-4 flex items-center justify-center min-h-[9rem] bg-gray-50/50">
                <span className="text-sm">{t('staffUpsert.signUpload.empty', { ns: staffMgmtNamespace })}</span>
            </div>
        );
    }

    const fullUrl = serverFileUrlSafe(url);

    return (
        <div className="border border-default rounded-lg p-2 min-h-[9rem] flex items-center justify-center bg-white relative group">
            <img
                src={fullUrl || undefined}
                alt={t('staffUpsert.signUpload.label', { ns: staffMgmtNamespace })}
                className="max-h-32 max-w-full object-contain"
            />
        </div>
    );
}

function ProfessionalDocumentsView() {
    const store = useStaffProfileStore();
    const staffDetailsStore = useStaffDetailsStore();
    const doctorDetails = staffDetailsStore.staffDetails.doctorDetails!;
    const t = store.t;

    return (
        <DetailPanelContent className="@container/docs p-4 lg:p-6">
            <div className="grid grid-cols-1 @lg/docs:grid-cols-2 gap-4 lg:gap-6">
                <DetailPanelItem
                    label={t('staffUpsert.certUpload.label', { ns: staffMgmtNamespace })}
                    value={<RegistrationCertificateView url={doctorDetails.registrationCertificateUrl} t={t} />}
                />

                <DetailPanelItem
                    label={t('staffUpsert.signUpload.label', { ns: staffMgmtNamespace })}
                    value={<DigitalSignatureView url={doctorDetails.digitalSignatureUrl} t={t} />}
                />
            </div>
        </DetailPanelContent>
    );
}
//endregion
