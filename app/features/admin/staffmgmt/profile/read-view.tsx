import { formatDateSafe } from "@/core/utils/date-fmt";
import { formatPhoneSafe } from "@/core/utils/phone-fmt";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import type { StaffDetails } from "@/domain/usermgmt/models/staff-details";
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
import { baseNamespace, staffMgmtNamespace } from "@/i18n/namespaces";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar/avatar";
import { Button } from "@/ui/components/button/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { ReadMore } from "@/ui/components/readmore";
import { TruncatedText } from "@/ui/components/truncated-text";
import { TooltipView } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { BadgeCheck, Clock3, ExternalLink, Eye, FileText, Image, Info, MinusCircle } from "lucide-react";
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

    return (
        <DetailPanelCard>
            <DetailPanelContent className="@container/basic p-4 lg:p-6">
                <div className="flex flex-col @xl/basic:flex-row gap-4 lg:gap-6">

                    <div className="shrink-0 flex justify-center @xl/basic:justify-start">
                        <ProfilePictureView />
                    </div>

                    <div className="@container/basic_fields flex-1 min-w-0 flex flex-col gap-6">

                        <div className="grid grid-cols-1 @md/basic_fields:grid-cols-2 @xl/basic_fields:grid-cols-3 gap-4">
                            <DetailPanelItem
                                label={t('fields.id.label', { ns: staffMgmtNamespace })}
                                value={formatHashedId(staffDetails.staffId)}
                            />
                            <DetailPanelItem
                                label={t('fields.firstname.label', { ns: staffMgmtNamespace })}
                                value={<TruncatedText className="min-w-0 max-w-full" lines={2}>{staffDetails.firstName}</TruncatedText>}
                            />
                            <DetailPanelItem
                                label={t('fields.lastname.label', { ns: staffMgmtNamespace })}
                                value={<TruncatedText className="min-w-0 max-w-full" lines={2}>{staffDetails.lastName || "-"}</TruncatedText>}
                            />
                            <DetailPanelItem
                                label={t('fields.username.label', { ns: staffMgmtNamespace })}
                                value={<TruncatedText className="min-w-0 max-w-full" lines={2}>{staffDetails.username}</TruncatedText>}
                            />
                            <DetailPanelItem
                                label={t('fields.gender.label', { ns: staffMgmtNamespace })}
                                value={staffDetails.gender.label}
                            />
                            <DetailPanelItem
                                label={t('fields.phone.label', { ns: staffMgmtNamespace })}
                                value={
                                    <ContactVerificationValue
                                        value={formatPhoneSafe(staffDetails.phone)}
                                        isVerified={staffDetails.phoneVerification.isVerified}
                                        tooltip={t('verification.verifiedTooltip', { ns: staffMgmtNamespace })}
                                    />
                                }
                            />
                            <DetailPanelItem
                                label={t('fields.email.label', { ns: staffMgmtNamespace })}
                                value={
                                    <ContactVerificationValue
                                        value={staffDetails.email}
                                        isVerified={staffDetails.emailVerification.isVerified}
                                        tooltip={t('verification.verifiedTooltip', { ns: staffMgmtNamespace })}
                                    />
                                }
                            />
                            <DetailPanelItem
                                label={t('fields.role.label', { ns: staffMgmtNamespace })}
                                value={<TruncatedText className="min-w-0 max-w-full" lines={2}>{staffDetails.role.name}</TruncatedText>}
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
                                value={
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <button
                                                type="button"
                                                className="inline-flex cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                                            >
                                                <AccountSetupStatusBadge
                                                    isCompleted={staffDetails.accountSetupCompleted}
                                                    icon={<Info className="size-3.5 opacity-80" />}
                                                />
                                            </button>
                                        </PopoverTrigger>
                                        <PopoverContent align="start" className="w-80 p-0">
                                            <AccountSetupBreakdown staffDetails={staffDetails} />
                                        </PopoverContent>
                                    </Popover>
                                }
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

function ContactVerificationValue({
    value,
    isVerified,
    tooltip,
}: {
    value?: string | null;
    isVerified: boolean;
    tooltip: string;
}) {
    return (
        <div className="flex min-w-0 w-full items-center gap-2">
            <TruncatedText className="min-w-0 flex-1 max-w-full" lines={2}>{value || "-"}</TruncatedText>
            {isVerified ? (
                <TooltipView
                    trigger={
                        <span className="inline-flex shrink-0 cursor-pointer text-emerald-600">
                            <BadgeCheck className="size-4" />
                        </span>
                    }
                    content={tooltip}
                />
            ) : null}
        </div>
    );
}

function AccountSetupBreakdown({ staffDetails }: { staffDetails: StaffDetails }) {
    const { t } = useStaffProfileStore();
    const rows = [
        {
            label: t('verification.breakdown.email', { ns: staffMgmtNamespace }),
            value: getContactVerificationStatusLabel(staffDetails.emailVerification, t),
            state: getContactVerificationState(staffDetails.emailVerification),
        },
        {
            label: t('verification.breakdown.phone', { ns: staffMgmtNamespace }),
            value: getContactVerificationStatusLabel(staffDetails.phoneVerification, t),
            state: getContactVerificationState(staffDetails.phoneVerification),
        },
        ...(staffDetails.doctorProfileSetup ? [{
            label: t('verification.breakdown.doctorProfile', { ns: staffMgmtNamespace }),
            value: getDoctorProfileSetupStatusLabel(staffDetails.doctorProfileSetup, t),
            state: getDoctorProfileSetupState(staffDetails.doctorProfileSetup),
        }] : []),
    ];

    return (
        <div className="bg-surface">
            <div className="border-b border-default px-4 py-3">
                <div className="text-sm font-semibold tracking-tight text-default">
                    {t('verification.breakdown.title', { ns: staffMgmtNamespace })}
                </div>
            </div>
            <div>
                {rows.map((row, index) => (
                        <AccountSetupStatusRow
                            key={row.label}
                            label={row.label}
                            value={row.value}
                            state={row.state}
                            isLast={index === rows.length - 1}
                        />
                    ))}
            </div>
        </div>
    );
}

function AccountSetupStatusRow({
    label,
    value,
    state,
    isLast,
}: {
    label: string;
    value: string;
    state: "verified" | "pending" | "skipped";
    isLast?: boolean;
}) {
    const StateIcon = getAccountSetupStateIcon(state);

    return (
        <div className={cn("flex items-center justify-between gap-4 px-4 py-3", !isLast && "border-b border-default")}>
            <span className="text-sm text-secondary">{label}</span>
            <span className="inline-flex items-center gap-2 text-right text-sm font-medium text-default">
                <StateIcon className={cn("size-4 shrink-0", getAccountSetupStateIconClassName(state))} />
                <span>{value}</span>
            </span>
        </div>
    );
}

function getContactVerificationStatusLabel(
    status: StaffDetails["emailVerification"] | StaffDetails["phoneVerification"],
    t: typeof import("i18next").t,
) {
    if (status.isVerified) {
        return t('verification.status.verified', { ns: staffMgmtNamespace });
    }
    if (status.isSkipped) {
        return t('verification.status.skipped', { ns: staffMgmtNamespace });
    }
    return t('verification.status.pending', { ns: staffMgmtNamespace });
}

function getContactVerificationState(
    status: StaffDetails["emailVerification"] | StaffDetails["phoneVerification"],
): "verified" | "pending" | "skipped" {
    if (status.isVerified) {
        return "verified";
    }
    if (status.isSkipped) {
        return "skipped";
    }
    return "pending";
}

function getDoctorProfileSetupStatusLabel(
    status: NonNullable<StaffDetails["doctorProfileSetup"]>,
    t: typeof import("i18next").t,
) {
    if (status.isCompleted) {
        return t('verification.status.doctorProfileCompleted', { ns: staffMgmtNamespace });
    }
    if (status.isSkipped) {
        return t('verification.status.skipped', { ns: staffMgmtNamespace });
    }
    return t('verification.status.doctorProfilePending', { ns: staffMgmtNamespace });
}

function getDoctorProfileSetupState(
    status: NonNullable<StaffDetails["doctorProfileSetup"]>,
): "verified" | "pending" | "skipped" {
    if (status.isCompleted) {
        return "verified";
    }
    if (status.isSkipped) {
        return "skipped";
    }
    return "pending";
}

function getAccountSetupStateIcon(state: "verified" | "pending" | "skipped") {
    switch (state) {
        case "verified":
            return BadgeCheck;
        case "skipped":
            return MinusCircle;
        case "pending":
        default:
            return Clock3;
    }
}

function getAccountSetupStateIconClassName(state: "verified" | "pending" | "skipped") {
    switch (state) {
        case "verified":
            return "text-emerald-600";
        case "skipped":
            return "text-secondary";
        case "pending":
        default:
            return "text-amber-600";
    }
}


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
            <div className="border border-default rounded-lg p-2 min-h-[9rem] flex items-center justify-center bg-gray-50/50 relative overflow-hidden">
                <div className="flex flex-col items-center gap-2">
                    <Image className="size-8 text-primary/80" />
                    <img
                        src={fullUrl}
                        alt="Registration Certificate"
                        className="max-h-40 max-w-full object-contain"
                    />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/50 to-transparent flex justify-center gap-2">
                    <TooltipView
                        trigger={
                            <Button
                                variant="secondary"
                                size="icon"
                                className="size-8 rounded-full shadow-sm"
                                onClick={() => window.open(fullUrl, '_blank')}
                            >
                                <ExternalLink className="size-4" />
                            </Button>
                        }
                        content={t('staffUpsert.certUpload.view', { ns: staffMgmtNamespace })}
                    />
                </div>
            </div>
        );
    }

    return (
        <div className="border border-default rounded-lg p-4 min-h-[9rem] flex flex-col items-center justify-center gap-3 bg-gray-50/50">
            <FileText className="size-8 text-red-500" />
            <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => window.open(fullUrl || '', '_blank')}
            >
                <Eye className="size-3.5" />
                {t('actions.view', { ns: baseNamespace })}
            </Button>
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
        <div className="border border-default rounded-lg p-2 min-h-[9rem] flex items-center justify-center bg-gray-50/50 relative overflow-hidden">
            <img
                src={fullUrl || undefined}
                alt={t('staffUpsert.signUpload.label', { ns: staffMgmtNamespace })}
                className="max-h-32 max-w-full object-contain"
            />
            <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/50 to-transparent flex justify-center gap-2">
                <TooltipView
                    trigger={
                        <Button
                            variant="secondary"
                            size="icon"
                            className="size-8 rounded-full shadow-sm"
                            onClick={() => window.open(fullUrl || '', '_blank')}
                        >
                            <ExternalLink className="size-4" />
                        </Button>
                    }
                    content={t('staffUpsert.signUpload.view', { ns: staffMgmtNamespace })}
                />
            </div>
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
