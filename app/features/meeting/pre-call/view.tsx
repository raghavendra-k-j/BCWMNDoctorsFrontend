import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { Settings2, Video } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { MeetingButton } from "../components/button";
import { MeetingPageAppBar, MeetingPageRoot } from "../components/page-components";
import { useMeetingStore } from "../context";
import { type LocalParticipant } from "../models";
import { formatApptDateTime, getBadgeKeyForRole } from "../ui-utils";
import { CallPreview } from "./call-preview";
import { DeviceSettings } from "./device-settings";
import { TestCallSetup } from "../test-call-setup/view";
import { PreCallContext, PreCallStore, usePreCallStore } from "./store";
import { Input } from "@/ui/components/input/input";
import { Field, FieldError, FieldLabel } from "@/ui/components/field/field";
import { Badge } from "@/ui/components/badge";
import { personNameFormatter } from "@/ui/input-formatters/identity-formatters";
import { useMeetingZone } from "../zone-store";

export function PreCallView() {
    const meetingZone = useMeetingZone();
    const meetingStore = useMeetingStore();
    const preCallStoreRef = useRef<PreCallStore | null>(null);
    if (!preCallStoreRef.current) {
        preCallStoreRef.current = new PreCallStore({
            meetingStore: meetingStore,
            meetingZone: meetingZone,
        });
    }
    const preCallStore = preCallStoreRef.current;
    return (
        <PreCallContext.Provider value={preCallStore}>
            <MeetingPageRoot>
                <MeetingPageAppBar />

                {/* Main Scrollable Content */}
                <div className="flex-1 flex flex-col h-full overflow-y-auto">
                    {/* Responsive Layout Grid */}
                    <div className="container px-4 sm:px-6 py-6 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-16">
                        <CallPreview className="lg:col-span-7" />
                        <Observer>
                            {() => {
                                if (preCallStore.isTestCallSetupOpen) {
                                    return (
                                        <div className="lg:col-span-5 shadow lg:shadow-lg bg-surface flex flex-col overflow-hidden border border-default rounded-2xl h-fit">
                                            <TestCallSetup
                                                onClose={() => preCallStore.closeTestCallSetup()}
                                                onJoin={() => preCallStore.joinMeeting()}
                                            />
                                        </div>
                                    );
                                }
                                if (preCallStore.isSettingsOpen) {
                                    return <DeviceSettings className="lg:col-span-5 shadow lg:shadow-lg" />;
                                }
                                return <MeetingInfoView className="lg:col-span-5 shadow lg:shadow-lg" />;
                            }}
                        </Observer>
                    </div>
                </div>

                {/* Mobile Sticky Footer */}
                <MeetingActionButtons
                    className="flex flex-col sm:flex-row sm:justify-end lg:hidden border-t border-default shadow-[0_-4px_20px_rgba(0,0,0,0.05)]"
                    joinClassName="order-first sm:order-last"
                />

            </MeetingPageRoot>
        </PreCallContext.Provider>
    );
}

type ParticipantInfo = {
    id: string;
    name: string;
    profilePictureUrl?: string | null;
    badgeKey: string;
}

function MeetingInfoView({ className }: { className?: string }) {
    const meetingStore = useMeetingStore();
    const { doctorParticipant, patientParticipant, optLocalParticipant } = meetingStore;

    const toParticipantInfo = (participant: LocalParticipant): ParticipantInfo => ({
        id: participant.id,
        name: participant.name,
        profilePictureUrl: serverFileUrlSafe(participant.profilePictureUrl),
        badgeKey: getBadgeKeyForRole(participant.role),
    });

    const doctorParticipantInfo: ParticipantInfo = toParticipantInfo(doctorParticipant);
    const patientParticipantInfo: ParticipantInfo = toParticipantInfo(patientParticipant);

    // Determine the order of participants to display
    const getParticipantsToDisplay = () => {
        // Case 1: Local participant is NULL (guest user), show doctor first, then patient
        if (!optLocalParticipant) {
            return [
                { participant: doctorParticipantInfo, isYou: false },
                { participant: patientParticipantInfo, isYou: false }
            ];
        }

        // Case 2: Local participant is NOT NULL
        let youParticipant: ParticipantInfo;
        let otherParticipant: ParticipantInfo;
        if (optLocalParticipant.id === doctorParticipant.id) {
            youParticipant = doctorParticipantInfo;
            otherParticipant = patientParticipantInfo;
        }
        else {
            youParticipant = patientParticipantInfo;
            otherParticipant = doctorParticipantInfo;
        }
        return [
            { participant: youParticipant, isYou: true },
            { participant: otherParticipant, isYou: false }
        ];
    };

    const participantsToDisplay = getParticipantsToDisplay();

    return (
        <div className={cn("bg-surface flex flex-col overflow-hidden border border-default rounded-2xl", className)}>

            {/* Appointment Date and Time */}
            <AppointmentDateTime />

            {/* Participants Info */}
            <div className="flex flex-col divide-y divide-default">
                {/* Show Guest Name Input if local participant is null */}
                {!optLocalParticipant && <GuestNameInput />}

                {/* Display participants in the correct order */}
                {participantsToDisplay.map(({ participant, isYou }) => (
                    <PersonInfoView
                        key={participant.id}
                        person={participant}
                        isYou={isYou}
                    />
                ))}
            </div>

            {/* Action Buttons */}
            <MeetingActionButtons
                className="hidden lg:flex flex-row justify-end border-t border-default"
                joinClassName="order-last flex-1"
                testCallSetupClassName="flex-1"
            />
        </div>
    );
}


function PersonInfoView({ person, isYou }: { person: ParticipantInfo, isYou: boolean }) {
    const preCallStore = usePreCallStore();
    const { t } = preCallStore;
    const badgeLabel = isYou ? t("participant_badge_you") : t(person.badgeKey);
    return (
        <div className="flex items-center gap-4 px-6 py-4">

            <Avatar
                id={person.id}
                name={person.name}
                imageUrl={person.profilePictureUrl}
                sizeClass="size-14"
                className="rounded-2xl shadow-sm"
                textSizeClass="text-xl"
            />

            <div className="flex flex-col justify-center gap-1.5">
                <div className="text-base font-bold text-default truncate leading-none">
                    {person.name}
                </div>
                <div className="flex items-center">
                    <span className={cn(
                        "inline-flex items-center px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider border select-none",
                        isYou
                            ? "bg-primary-50 text-primary-700 border-primary-100"
                            : "bg-neutral-100 text-secondary border-default"
                    )}>
                        {badgeLabel}
                    </span>
                </div>
            </div>

        </div>
    );
}



//#region Appointment Date and Time
function AppointmentDateTime() {
    const meetingStore = useMeetingStore();
    const preCallStore = usePreCallStore();
    const { t } = preCallStore;
    const { startsAt } = meetingStore.meetingDetails;
    const { formattedDate, formattedTime } = formatApptDateTime(startsAt);
    return (<div className="flex items-center px-6 py-5 border-b border-default">
        <div className="flex flex-col">
            <span className="text-sm font-bold text-tertiary tracking-wider mb-2">
                {t("pre_call_appointment_datetime_label")}
            </span>
            <span className="text-xl font-bold leading-none tracking-tight">
                {formattedTime}
            </span>
            <span className="text-base font-semibold mt-0.5 tracking-wide text-secondary">
                {formattedDate}
            </span>
        </div>
    </div>);
}


//#region Guest Name Input
function GuestNameInput() {
    const meetingStore = useMeetingStore();
    const preCallStore = usePreCallStore();
    const { t } = preCallStore;
    return (<Observer>
        {() => {
            return (<Field className="gap-2 px-6 py-4">
                <FieldLabel htmlFor="guest-name-input">
                    {t("guest_name_label")}
                    <Badge variant={"secondary"}>{t(getBadgeKeyForRole(meetingStore.meetingDetails.attendeeRole))}</Badge>
                </FieldLabel>
                <Input
                    id="guest-name-input"
                    type="text"
                    inputFormatters={[personNameFormatter()]}
                    placeholder={t("guest_name_placeholder")}
                    value={preCallStore.guestName}
                    onChange={(e) => preCallStore.setGuestName(e.target.value)}
                />
                {preCallStore.guestNameError && (<FieldError>{preCallStore.guestNameError}</FieldError>)}
            </Field>);
        }}
    </Observer>);
}
//#endregion

//#region Meeting Action Buttons
function MeetingActionButtons({
    className,
    joinClassName,
    testCallSetupClassName,
}: {
    className?: string,
    joinClassName?: string,
    testCallSetupClassName?: string,
}) {
    const preCallStore = usePreCallStore();
    const { t } = preCallStore;
    return (
        <div className={cn("gap-3 px-6 py-4", className)}>

            {/* Join Meeting */}
            <Observer>
                {() => (<MeetingButton
                    onClick={() => preCallStore.joinMeeting()}
                    size="lg"
                    className={cn("shadow-3xl font-bold", joinClassName)}
                    loading={preCallStore.prepareJoinState.isLoading}
                >
                    <Video className="size-5" />
                    {t("join_meeting_btn")}
                </MeetingButton>)}
            </Observer>

            {/* Test Call Setup */}
            <Observer>
                {() => (
                    <MeetingButton
                        variant={preCallStore.isTestCallSetupOpen ? "secondary" : "outline"}
                        size="lg"
                        className={testCallSetupClassName}
                        onClick={() => preCallStore.startDeviceCheck()}
                    >
                        <Settings2 className="size-5 text-secondary" />
                        {t("test_call_setup_btn")}
                    </MeetingButton>
                )}
            </Observer>

        </div>
    );
}
//#endregion