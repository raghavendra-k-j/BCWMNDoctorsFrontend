import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { Info } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { MeetingAction } from "../components/action-button";
import { formatScheduleForParticipant } from "../ui-utils";
import { OpenedCallPanel } from "./models";
import { MeetingTimer } from "./meeting-timer";
import { useCallRoomStore } from "./store";


export function CallRoomAppBar({ className }: { className?: string }) {
    const callRoomStore = useCallRoomStore();
    const { t } = callRoomStore;
    const { meetingDetails } = callRoomStore;
    const { doctorParticipant, patientParticipant } = callRoomStore.meetingStore;

    const { dateText, timeText } = formatScheduleForParticipant(meetingDetails.startsAt);

    return (
        <header className={cn(
            `meeting-appbar-bg
            flex items-center justify-between shrink-0 gap-6
            border-b border-(--meeting-appbar-border)
            px-4 @sm:px-6 py-2 h-14`,
            className
        )}>

            <div className="flex items-center gap-4 @7xl:gap-6 shrink-0">
                <BrandLogo
                    imageClassName="h-10"
                    showImage={true}
                    hideText={true}
                    inverted={false}
                />

                <AppBarDivider showAt="@md" />

                <AppBarInfoTile
                    label={t("labels.apptId")}
                    value={formatHashedId(meetingDetails.apptId)}
                    valueClassName="font-mono"
                    showAt="@md"
                />

                <AppBarDivider showAt="@7xl" />

                <AppBarParticipantTile
                    label={t("roles.doctor")}
                    participant={doctorParticipant}
                    showAt="@7xl"
                    maxWidthClass="max-w-[120px]"
                />

                <AppBarDivider showAt="@7xl" />

                <AppBarParticipantTile
                    label={t("roles.patient")}
                    participant={patientParticipant}
                    showAt="@7xl"
                    maxWidthClass="max-w-[120px]"
                />

                <AppBarDivider showAt="@7xl" />

                <AppBarInfoTile
                    label={t("labels.date")}
                    value={dateText}
                    showAt="@7xl"
                />

                <AppBarDivider showAt="@7xl" />

                <AppBarInfoTile
                    label={t("labels.time")}
                    value={timeText}
                    showAt="@7xl"
                />
            </div>

            <div className="flex gap-4 items-center">

                <Observer>
                    {() => (<MeetingAction
                        icon={Info}
                        label={t("labels.meetingInfo")}
                        onClick={() => callRoomStore.togglePanel(OpenedCallPanel.INFO)}
                        size="sm"
                        variant={callRoomStore.openedPanel === OpenedCallPanel.INFO ? "default-active" : "default"}
                    />)}
                </Observer>

                <MeetingTimer />
            </div>
        </header>
    );
}

//#region Reusable Components

/**
 * Vertical divider line for separating appbar sections.
 */
function AppBarDivider({ showAt }: { showAt: string }) {
    return <div className={`hidden ${showAt}:block h-10 w-px bg-(--meeting-appbar-border)`} />;
}

/**
 * Info tile displaying a label and value.
 * Used for Appointment ID, Date, Time.
 */
function AppBarInfoTile({
    label,
    value,
    valueClassName,
    showAt,
}: {
    label: string;
    value: string;
    valueClassName?: string;
    showAt: string;
}) {
    return (
        <div className={`hidden ${showAt}:flex flex-col gap-0.5`}>
            <div className="text-[10px] uppercase tracking-wider text-(--meeting-text-secondary) font-semibold">
                {label}
            </div>
            <div className={cn("text-xs font-medium text-(--meeting-text-default) leading-none", valueClassName)}>
                {value}
            </div>
        </div>
    );
}

/**
 * Participant tile displaying avatar with label and name.
 * Used for Doctor and Patient info.
 */
function AppBarParticipantTile({
    label,
    participant,
    showAt,
    maxWidthClass,
}: {
    label: string;
    participant: { id: string; name: string; profilePictureUrl?: string | null };
    showAt: string;
    maxWidthClass: string;
}) {
    return (
        <div className={`hidden ${showAt}:flex items-center gap-2`}>
            <Avatar
                id={participant.id}
                name={participant.name}
                imageUrl={serverFileUrlSafe(participant.profilePictureUrl)}
                sizeClass="size-8"
                className="rounded-lg shrink-0"
                textSizeClass="text-[10px]"
            />
            <div className={cn("flex flex-col gap-0.5 min-w-0", maxWidthClass)}>
                <div className="text-[10px] uppercase tracking-wider text-(--meeting-text-secondary) font-semibold">
                    {label}
                </div>
                <div className="text-xs font-medium text-(--meeting-text-default) leading-none truncate">
                    {participant.name}
                </div>
            </div>
        </div>
    );
}

//#endregion
