import { AttendeeRole } from "@/domain/appt/models/meeting-details";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { Settings2, Video } from "lucide-react";
import { useRef, useState } from "react";
import { MeetingButton } from "../components/button";
import { MeetingPageRoot } from "../components/page-components";
import { useMeetingStore } from "../context";
import { type LocalParticipant } from "../models";
import { PreCallContext, PreCallStore, usePreCallStore } from "./store";

export function PreCallView() {
    const meetingStore = useMeetingStore();
    const preCallStoreRef = useRef<PreCallStore | null>(null);
    if (!preCallStoreRef.current) {
        preCallStoreRef.current = new PreCallStore({
            t: meetingStore.t,
        });
    }
    const preCallStore = preCallStoreRef.current;
    return (
        <PreCallContext.Provider value={preCallStore}>
            <MeetingPageRoot>
                {/* Main Scrollable Content */}
                <div className="flex-1 flex flex-col h-full overflow-y-auto">

                    {/* Responsive Layout Grid */}
                    <div className="container px-4 sm:px-6 py-6 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-16">
                        <VideoPreviewCard className="lg:col-span-7" />
                        <MeetingInfoView className="lg:col-span-5 lg:shadow-lg" />
                    </div>

                </div>

                {/* Mobile Sticky Footer */}
                <MeetingActionButtons
                    className="flex flex-col sm:flex-row sm:justify-end lg:hidden border-t border-default shadow-[0_-4px_20px_rgba(0,0,0,0.05)]"
                    joinClassName="order-first sm:order-last"
                    testCallSetupClassName=""
                    guestName={preCallStore.guestName}
                    isGuestNameRequired={!meetingStore.optLocalParticipant}
                />
            </MeetingPageRoot>
        </PreCallContext.Provider>
    );
}

type ParticipantInfo = {
    id: string;
    name: string;
    imageUrl?: string | null;
    badgeKey: string;
}

function MeetingInfoView({ className }: { className?: string }) {
    const meetingStore = useMeetingStore();
    const { t } = usePreCallStore();
    const { startsAt } = meetingStore.meetingDetails;
    const { localParticipant, doctorParticipant, patientParticipant } = meetingStore;
    const [guestName, setGuestName] = useState("");

    const toParticipantInfo = (participant: LocalParticipant): ParticipantInfo => ({
        id: participant.id,
        name: participant.name,
        imageUrl: serverFileUrlSafe(participant.profilePictureUrl),
        badgeKey: participant.role === AttendeeRole.DOCTOR
            ? "participant_badge_doctor"
            : participant.role === AttendeeRole.PATIENT
                ? "participant_badge_patient"
                : participant.role === AttendeeRole.CO_HOST
                    ? "participant_badge_co_host"
                    : "participant_badge_co_participant",
    });

    const localBadgeKey = localParticipant ? toParticipantInfo(localParticipant).badgeKey : null;

    const formatDateTime = (date: Date) => {
        const formattedDate = new Intl.DateTimeFormat("en-US", {
            weekday: "short",
            year: "numeric",
            month: "short",
            day: "numeric"
        }).format(date);
        const formattedTime = new Intl.DateTimeFormat("en-US", {
            hour: "numeric",
            minute: "numeric",
            hour12: true
        }).format(date);
        return { formattedDate, formattedTime };
    };

    const { formattedDate, formattedTime } = formatDateTime(startsAt);

    return (
        <div className={cn("bg-surface flex flex-col overflow-hidden border border-default rounded-2xl", className)}>
            <div className="flex items-center px-6 py-5 border-b border-default">
                <div className="flex flex-col">
                    <span className="text-sm font-bold text-tertiary tracking-wider mb-2">
                        {t("pre_session_appointment_time_label")}
                    </span>
                    <span className="text-xl font-bold leading-none tracking-tight">
                        {formattedTime}
                    </span>
                    <span className="text-base font-semibold mt-0.5 tracking-wide text-secondary">
                        {formattedDate}
                    </span>
                </div>
            </div>

            <div className="flex flex-col divide-y divide-default">
                <PersonInfoView person={toParticipantInfo(doctorParticipant)} isYou={false} />
                <PersonInfoView person={toParticipantInfo(patientParticipant)} isYou={false} />

                {localParticipant && (
                    <div className="px-6 py-4 bg-primary-50 border-l-4 border-primary-500">
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-primary-700">
                                {t("you_are_joining_as")}: {localParticipant.name}
                            </span>
                            {localBadgeKey && (
                                <span className={cn(
                                    "inline-flex items-center px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider border select-none",
                                    "bg-primary-50 text-primary-700 border-primary-100"
                                )}>
                                    {t(localBadgeKey)}
                                </span>
                            )}
                        </div>
                    </div>
                )}

                {!localParticipant && (
                    <GuestNameInput
                        value={guestName}
                        onChange={setGuestName}
                    />
                )}
            </div>

            <MeetingActionButtons
                className="hidden lg:flex flex-row justify-end border-t border-default"
                joinClassName="order-last flex-1"
                testCallSetupClassName="flex-1"
                guestName={guestName}
                isGuestNameRequired={!localParticipant}
            />
        </div>
    );
}

function PersonInfoView({ person, isYou }: { person: ParticipantInfo, isYou: boolean }) {
    const { t } = usePreCallStore();
    const badgeLabel = isYou ? t("participant_badge_you") : t(person.badgeKey);

    return (
        <div className="flex items-center gap-4 px-6 py-4">
            <Avatar
                id={person.id}
                name={person.name}
                imageUrl={person.imageUrl}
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

function GuestNameInput({ value, onChange }: { value: string, onChange: (value: string) => void }) {
    const { t } = usePreCallStore();

    return (
        <div className="px-6 py-5 bg-amber-50 border-l-4 border-amber-500">
            <label className="flex flex-col gap-2">
                <span className="text-sm font-bold text-amber-900">
                    {t("guest_name_label")}
                </span>
                <input
                    type="text"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={t("guest_name_placeholder")}
                    className="px-4 py-2.5 border border-amber-200 rounded-lg text-base font-medium bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    maxLength={50}
                />
                <span className="text-xs text-amber-700">
                    {t("guest_name_helper_text")}
                </span>
            </label>
        </div>
    );
}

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
            <MeetingButton
                onClick={() => preCallStore.joinMeeting()}
                size="lg"
                className={cn("shadow-3xl font-bold", joinClassName)}
            >
                <Video className="size-5" />
                {t("join_meeting_btn")}
            </MeetingButton>

            {/* Test Call Setup */}
            <MeetingButton
                variant="outline"
                size="lg"
                className={testCallSetupClassName}
                onClick={() => preCallStore.startDeviceCheck()}
            >
                <Settings2 className="size-5 text-secondary" />
                {t("test_call_setup_btn")}
            </MeetingButton>

        </div>
    );
}
