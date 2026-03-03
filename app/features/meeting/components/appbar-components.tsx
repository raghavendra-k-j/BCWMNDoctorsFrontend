import { AttendeeRole } from "@/domain/appt/models/meeting-details";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import type { MeetingStore } from "../store";
import { formatApptDateTimeRange } from "../ui-utils";

//#region Reusable Components

/**
 * Vertical divider line used to separate different sections within the app bar.
 */
export function AppBarDivider({ className }: { className?: string }) {
    return <div className={cn("h-10 w-px bg-(--meeting-appbar-border)", className)} />;
}

/**
 * Display tile for simple text-based status information components.
 * Used for displaying details such as Appointment ID, Date, and Time.
 */
export function AppBarInfoTile({
    label,
    value,
    valueClassName,
    className,
    labelClassName
}: {
    label: string;
    value: string;
    valueClassName?: string;
    className?: string;
    labelClassName?: string;
}) {
    return (
        <div className={cn("flex flex-col gap-0.5", className)}>
            <div className={cn("text-[10px] uppercase tracking-wider text-(--meeting-text-secondary) font-semibold", labelClassName)}>
                {label}
            </div>
            <div className={cn("text-xs font-medium text-(--meeting-text-default) leading-none", valueClassName)}>
                {value}
            </div>
        </div>
    );
}

/**
 * Rich tile for displaying a meeting participant's details.
 */
export function AppBarParticipantTile({
    label,
    hashedId,
    participant,
    tileDataClassName,
    className,
    labelClassName,
    valueClassName
}: {
    label: string;
    hashedId?: string;
    participant: { id: string; name: string; profilePictureUrl?: string | null };
    tileDataClassName: string;
    className?: string;
    labelClassName?: string;
    valueClassName?: string;
}) {
    return (
        <div className={cn("flex items-center gap-2", className)}>
            <Avatar
                id={participant.id}
                name={participant.name}
                imageUrl={serverFileUrlSafe(participant.profilePictureUrl)}
                sizeClass="size-8"
                className="rounded-lg shrink-0"
                textSizeClass="text-[10px]"
            />
            <div className={cn("flex flex-col gap-0.5 min-w-0", tileDataClassName)}>
                <div className={cn("text-[10px] uppercase tracking-wider text-(--meeting-text-secondary) font-semibold", labelClassName)}>
                    {label}{hashedId ? ` | ${hashedId}` : ""}
                </div>
                <div className={cn("text-xs font-medium text-(--meeting-text-default) leading-none truncate", valueClassName)}>
                    {participant.name}
                </div>
            </div>
        </div>
    );
}

//#endregion

//#region Meeting Info AppBar

interface MeetingInfoAppBarProps {
    meetingStore: MeetingStore;
    t: TFunction;
    leading?: React.ReactNode;
    trailing?: React.ReactNode;
    className?: string;
}

/**
 * A reusable app bar that displays meeting information (doctor, patient, appointment details).
 * Used in pre-call device setup phase and post-call views.
 */
export function MeetingInfoAppBar({ meetingStore, t, leading, trailing, className }: MeetingInfoAppBarProps) {
    const { meetingDetails, doctorParticipant, patientParticipant } = meetingStore;

    const isDoctor = meetingStore.localParticipant?.role === AttendeeRole.DOCTOR;
    const apptDateText = formatApptDateTimeRange(meetingDetails.startsAt, meetingDetails.endsAt, isDoctor);

    const doctorHashedId = formatHashedId(meetingDetails.doctorInfo.doctorId);
    const patientHashedId = formatHashedId(meetingDetails.patientInfo.patientId);

    return (
        <header className={cn(
            `@container/meeting-appbar meeting-appbar-bg
            flex items-center justify-between shrink-0 gap-6
            border-b border-(--meeting-appbar-border)
            px-4 @sm:px-6 py-2 h-14`,
            className
        )}>
            {/* Leading Content */}
            <div className="flex items-center gap-4 shrink-0">
                {leading || (
                    <BrandLogo
                        imageClassName="h-10"
                        showImage={true}
                        hideText={true}
                        inverted={false}
                    />
                )}
                <AppBarDivider />
                <AppBarParticipantTile
                    label={t("roles.doctor")}
                    hashedId={doctorHashedId}
                    participant={doctorParticipant}
                    tileDataClassName="max-w-[160px]"
                    className="hidden @3xl:flex"
                />
                <AppBarDivider className="hidden @3xl:flex" />
                <AppBarParticipantTile
                    label={t("roles.patient")}
                    hashedId={patientHashedId}
                    participant={patientParticipant}
                    tileDataClassName="max-w-[160px]"
                    className="hidden @3xl:flex"
                />
                <AppBarDivider className="hidden @3xl:flex" />
                <AppBarInfoTile
                    label={t("labels.apptId")}
                    value={formatHashedId(meetingDetails.apptId)}
                    valueClassName="font-mono"
                    className="hidden @3xl:flex"
                />
                {/* <AppBarDivider className="hidden @7xl:flex" />
                <AppBarInfoTile
                    label={t("labels.apptDateTime")}
                    value={apptDateText}
                    className="hidden @7xl:flex"
                /> */}
            </div>

            {/* Trailing Content */}
            {trailing && (
                <div className="flex gap-4 items-center">
                    {trailing}
                </div>
            )}
        </header>
    );
}

//#endregion
