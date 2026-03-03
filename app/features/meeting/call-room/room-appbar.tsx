import { AttendeeRole } from "@/domain/appt/models/meeting-details";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { cn } from "@/ui/utils/cn";
import { Info } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { MeetingAction } from "../components/action-button";
import { AppBarDivider, AppBarInfoTile, AppBarParticipantTile } from "../components/appbar-components";
import { formatApptDateTimeRange } from "../ui-utils";
import { MeetingTimer } from "./meeting-timer";
import { OpenedCallPanel } from "./models";
import { useCallRoomStore } from "./store";

/**
 * Main appbar for the call room interface.
 * Code Review: COMPLETED
 */
export function CallRoomAppBar({ className }: { className?: string }) {
    const callRoomStore = useCallRoomStore();
    const { t } = callRoomStore;
    const { meetingDetails } = callRoomStore;
    const { doctorParticipant, patientParticipant } = callRoomStore.meetingStore;

    const isDoctor = callRoomStore.localParticipant.role === AttendeeRole.DOCTOR;
    const apptDateText = formatApptDateTimeRange(meetingDetails.startsAt, meetingDetails.endsAt, isDoctor);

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
                <BrandLogo
                    imageClassName="h-10"
                    showImage={true}
                    hideText={true}
                    inverted={false}
                />
                <AppBarDivider />
                <AppBarParticipantTile
                    label={t("roles.doctor")}
                    hashedId={formatHashedId(meetingDetails.doctorInfo.doctorId)}
                    participant={doctorParticipant}
                    tileDataClassName="max-w-[120px]"
                    className="hidden @3xl:flex"
                />
                <AppBarDivider className="hidden @3xl:flex" />
                <AppBarParticipantTile
                    label={t("roles.patient")}
                    hashedId={formatHashedId(meetingDetails.patientInfo.patientId)}
                    participant={patientParticipant}
                    tileDataClassName="max-w-[120px]"
                    className="hidden @3xl:flex"
                />
                <AppBarDivider className="hidden @3xl:flex" />
                <AppBarInfoTile
                    label={t("labels.apptId")}
                    value={formatHashedId(meetingDetails.apptId)}
                    valueClassName="font-mono"
                    className="hidden @3xl:flex"
                />
                <AppBarDivider className="hidden @3xl:flex" />
                {/* <AppBarInfoTile
                    label={t("labels.apptDateTime")}
                    value={apptDateText}
                    className="hidden @5xl:flex"
                /> */}
            </div>

            {/* Trailing Content */}
            <div className="flex gap-4 items-center">

                {/* Meeting Info Icon */}
                <Observer>
                    {() => (<MeetingAction
                        icon={Info}
                        label={t("labels.meetingInfo")}
                        onClick={() => callRoomStore.togglePanel(OpenedCallPanel.INFO)}
                        size="sm"
                        variant={callRoomStore.openedPanel === OpenedCallPanel.INFO ? "default-active" : "default"}
                    />)}
                </Observer>

                {/* Timer */}
                <MeetingTimer />
            </div>

        </header>
    );
}