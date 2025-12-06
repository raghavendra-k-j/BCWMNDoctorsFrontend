import { serverFileUrlSafe } from "@/infra/api/server-file";
import { formatApptId } from "@/features/shared/utils/appt-formatter";
import { Avatar } from "@/ui/components/avatar";
import { Badge } from "@/ui/components/badge";
import { Field, FieldError, FieldLabel } from "@/ui/components/field/field";
import { Input } from "@/ui/components/input/input";
import { personNameFormatter } from "@/ui/input-formatters/identity-formatters";
import { cn } from "@/ui/utils/cn";
import { ArrowLeft, Calendar, Hash, Video, type LucideIcon } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { MeetingButton } from "../components/button";
import { useMeetingStore } from "../context";
import type { LocalParticipant } from "../models";
import { formatApptDateTime, getBadgeKeyForRole } from "../ui-utils";
import { useMeetingZone } from "../zone-store";
import { CallPreview } from "./call-preview";
import { DeviceStatusPanel } from "./device-status-panel";
import { EarlySetupModal } from "./early-setup-modal";
import { PreCallPhase } from "./models";
import { PreCallContext, PreCallStore, usePreCallStore } from "./store";

/**
 * PreCallView - Main entry point for pre-call experience
 * Two-phase flow:
 * 1. Appointment Details - Shows meeting info with Join button
 * 2. Device Setup - Camera preview + device tests
 */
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

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            preCallStore.dispose();
        };
    }, [preCallStore]);

    return (
        <PreCallContext.Provider value={preCallStore}>
            {/* Dark theme root matching call-room */}
            <div className="call-room-bg flex-1 h-full flex flex-col overflow-hidden call-room-text-default">

                {/* App Bar */}
                <PreCallAppBar />

                {/* Main Content */}
                <Observer>
                    {() => {
                        // Show Early Setup Modal if applicable
                        if (preCallStore.showEarlySetupModal) {
                            return (
                                <>
                                    <AppointmentDetailsPhase />
                                    <EarlySetupModal />
                                </>
                            );
                        }

                        // Phase-based rendering
                        switch (preCallStore.currentPhase) {
                            case PreCallPhase.APPOINTMENT_DETAILS:
                                return <AppointmentDetailsPhase />;
                            case PreCallPhase.DEVICE_SETUP:
                                return <DeviceSetupPhase />;
                            default:
                                return null;
                        }
                    }}
                </Observer>
            </div>
        </PreCallContext.Provider>
    );
}


//#region App Bar
function PreCallAppBar() {
    const preCallStore = usePreCallStore();
    const { t } = preCallStore;

    return (
        <header className={cn(
            "flex items-center px-4 sm:px-6 py-3 h-14 shrink-0",
            "border-b border-[var(--call-room-appbar-border)]",
            "call-room-appbar-bg"
        )}>
            <Observer>
                {() => (
                    preCallStore.currentPhase === PreCallPhase.DEVICE_SETUP ? (
                        <button
                            onClick={() => preCallStore.goToAppointmentDetails()}
                            className={cn(
                                "flex items-center gap-2 p-2 -ml-2 rounded-lg",
                                "text-[var(--call-room-text-secondary)] hover:text-[var(--call-room-text-default)]",
                                "hover:bg-white/10 transition-colors cursor-pointer"
                            )}
                        >
                            <ArrowLeft className="size-5" />
                            <span className="text-sm font-medium hidden sm:inline">{t("back_btn")}</span>
                        </button>
                    ) : (
                        <BrandLogo
                            imageClassName="h-8"
                            showImage={true}
                            hideText={true}
                        />
                    )
                )}
            </Observer>
        </header>
    );
}
//#endregion


//#region Phase 1: Appointment Details
function AppointmentDetailsPhase() {
    const preCallStore = usePreCallStore();
    const meetingStore = useMeetingStore();
    const { t } = preCallStore;
    const { meetingDetails, doctorParticipant, patientParticipant, optLocalParticipant } = meetingStore;
    const { formattedDate, formattedTime } = formatApptDateTime(meetingDetails.startsAt);

    return (
        <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 overflow-y-auto">
            <div className={cn(
                "w-full max-w-lg rounded-2xl overflow-hidden",
                "bg-[var(--call-room-surface)] border border-[var(--call-room-surface-border)]",
                "shadow-[var(--call-room-shadow-lg)]"
            )}>
                {/* Header */}
                <div className="px-5 py-4 border-b border-[var(--call-room-surface-border)]">
                    <h2 className="text-lg font-bold text-[var(--call-room-text-default)]">
                        {t("appointment_label")}
                    </h2>
                </div>

                {/* Content */}
                <div className="p-4 flex flex-col gap-3">
                    {/* Appointment ID */}
                    <InfoTile
                        icon={Hash}
                        label={t("appt_id_label")}
                        value={formatApptId(meetingDetails.apptId)}
                        valueClassName="font-mono"
                    />

                    {/* Date & Time */}
                    <InfoTile
                        icon={Calendar}
                        label={t("appt_schedule_label")}
                        value={`${formattedDate}, ${formattedTime}`}
                    />

                    {/* Doctor */}
                    <ParticipantTile
                        label={t("attendee_role_doctor")}
                        participant={doctorParticipant}
                        isYou={optLocalParticipant?.id === doctorParticipant.id}
                        youLabel={t("participant_badge_you")}
                    />

                    {/* Patient */}
                    <ParticipantTile
                        label={t("attendee_role_patient")}
                        participant={patientParticipant}
                        isYou={optLocalParticipant?.id === patientParticipant.id}
                        youLabel={t("participant_badge_you")}
                    />

                    {/* Guest Name Input (if no local participant) */}
                    {!optLocalParticipant && (
                        <GuestNameInput />
                    )}
                </div>

                {/* Action Button */}
                <div className="p-4 border-t border-[var(--call-room-surface-border)]">
                    <Observer>
                        {() => (
                            <MeetingButton
                                size="lg"
                                onClick={() => preCallStore.goToDeviceSetup()}
                                className="w-full"
                            >
                                <Video className="size-5" />
                                {t("join_meeting_btn")}
                            </MeetingButton>
                        )}
                    </Observer>
                </div>
            </div>
        </div>
    );
}

function InfoTile({ icon: Icon, label, value, valueClassName }: {
    icon: LucideIcon;
    label: string;
    value: string;
    valueClassName?: string;
}) {
    return (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--call-room-panel-surface-bg)]">
            <div className="flex items-center justify-center size-10 rounded-xl bg-[var(--call-room-panel-bg)] shrink-0">
                <Icon className="size-5 text-[var(--call-room-panel-text-secondary)]" />
            </div>
            <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-xs text-[var(--call-room-panel-text-secondary)] uppercase tracking-wider">
                    {label}
                </span>
                <span className={cn("text-sm font-medium text-[var(--call-room-panel-text-default)] truncate", valueClassName)}>
                    {value}
                </span>
            </div>
        </div>
    );
}

function ParticipantTile({ label, participant, isYou, youLabel }: {
    label: string;
    participant: LocalParticipant;
    isYou?: boolean;
    youLabel?: string;
}) {
    return (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--call-room-panel-surface-bg)]">
            <Avatar
                id={participant.id}
                name={participant.name}
                imageUrl={serverFileUrlSafe(participant.profilePictureUrl)}
                sizeClass="size-10"
                className="rounded-xl shrink-0"
                textSizeClass="text-sm"
            />
            <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-xs text-[var(--call-room-panel-text-secondary)] uppercase tracking-wider">
                    {label}
                </span>
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-[var(--call-room-panel-text-default)] truncate">
                        {participant.name}
                    </span>
                    {isYou && youLabel && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-bold uppercase tracking-wider select-none bg-primary-500/20 text-primary-400 shrink-0">
                            {youLabel}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}

function GuestNameInput() {
    const meetingStore = useMeetingStore();
    const preCallStore = usePreCallStore();
    const { t } = preCallStore;

    return (
        <Observer>
            {() => (
                <div className="p-3 rounded-xl bg-[var(--call-room-panel-surface-bg)]">
                    <Field className="gap-2">
                        <FieldLabel htmlFor="guest-name-input" className="text-[var(--call-room-panel-text-secondary)] text-xs uppercase tracking-wider">
                            {t("guest_name_label")}
                            <Badge variant="secondary" className="ml-2 bg-white/10 text-[var(--call-room-text-secondary)] border-white/20 text-[10px]">
                                {t(getBadgeKeyForRole(meetingStore.meetingDetails.attendeeRole))}
                            </Badge>
                        </FieldLabel>
                        <Input
                            id="guest-name-input"
                            type="text"
                            inputFormatters={[personNameFormatter()]}
                            placeholder={t("guest_name_placeholder")}
                            value={preCallStore.guestName}
                            onChange={(e) => preCallStore.setGuestName(e.target.value)}
                            className="bg-[var(--call-room-panel-bg)] border-[var(--call-room-panel-border-default)] text-[var(--call-room-panel-text-default)] placeholder:text-[var(--call-room-panel-text-secondary)]"
                        />
                        {preCallStore.guestNameError && (
                            <FieldError>{preCallStore.guestNameError}</FieldError>
                        )}
                    </Field>
                </div>
            )}
        </Observer>
    );
}

//#endregion


//#region Phase 2: Device Setup
function DeviceSetupPhase() {
    return (
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden gap-4 p-4 lg:p-6">
            {/* Camera Preview - Left side on desktop, top on mobile */}
            <div className="flex-1 flex items-center justify-center min-h-[280px] sm:min-h-[350px] lg:min-h-0">
                <CallPreview className="w-full h-full max-h-[50vh] lg:max-h-full rounded-2xl" />
            </div>

            {/* Device Status Panel - Right side on desktop, bottom on mobile */}
            <div className="lg:w-[340px] xl:w-[380px] shrink-0 flex">
                <DeviceStatusPanel className="w-full" />
            </div>
        </div>
    );
}
//#endregion