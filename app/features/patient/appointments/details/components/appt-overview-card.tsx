import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { CountdownBadge } from "@/features/common/apptmgmt/components/countdown-badge";
import { apptPgURL } from "@/features/common/apptmgmt/pg/utils";
import { joinMeetingFullURL } from "@/features/meeting/utils";
import { apptBaseNamespace, baseNamespace } from "@/i18n/namespaces";
import { Avatar } from "@/ui/components/avatar/avatar";
import { Button } from "@/ui/components/button/button";
import { cn } from "@/ui/utils/cn";
import { CalendarClock, ChevronDown, ChevronUp, CircleCheck, CircleX, Clock, IndianRupee, Info, Video, X } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { useAppointmentDetailsStore } from "../store";

/**
 * Main overview card showing appointment status, doctor info, time, and actions.
 * Adapts display based on appointment status (tentative, confirmed, cancelled, completed).
 */
export function ApptOverviewCard() {
    const store = useAppointmentDetailsStore();
    const status = store.apptDetails.status;
    const isHoldExpired = store.apptDetails.slotInfo.isHoldExpired === true;

    return (
        <div className="bg-surface rounded-(--card-radius) border border-default shadow-sm overflow-hidden">
            <StatusHeader />
            {status.isTentative && (isHoldExpired ? <ExpiredHoldSection /> : <TentativePaymentSection />)}
            {status.isCancelled && <CancellationSection />}
            <DoctorInfoSection />
            <AppointmentTimeSection />
            <ActionsSection />
        </div>
    );
}

/** Colored header bar showing current appointment status. */
function StatusHeader() {
    const store = useAppointmentDetailsStore();
    const { t } = store;
    const status = store.apptDetails.status;
    const isHoldExpired = store.apptDetails.slotInfo.isHoldExpired === true;

    const config = getStatusConfig(status, isHoldExpired);
    if (!config) return null;

    const Icon = config.icon;

    return (
        <div className={cn("px-4 py-3 flex items-center gap-3", config.bg)}>
            <Icon className={cn("size-5 shrink-0", config.text)} />
            <span className={cn("text-base font-semibold", config.text)}>
                {t(config.labelKey, { ns: apptBaseNamespace })}
            </span>
        </div>
    );
}

function getStatusConfig(
    status: ReturnType<typeof useAppointmentDetailsStore>["apptDetails"]["status"],
    isHoldExpired: boolean
) {
    // If tentative but hold expired, show grey/expired state
    if (status.isTentative && isHoldExpired) {
        return {
            bg: "bg-neutral-500",
            text: "text-white",
            icon: Clock,
            labelKey: "apptStatus.slotExpired",
        };
    }
    
    if (status.isConfirmed) return {
        bg: "bg-primary",
        text: "text-white",
        icon: CircleCheck,
        labelKey: "apptStatus.confirmed",
    };
    if (status.isCompleted) return {
        bg: "bg-success-600",
        text: "text-white",
        icon: CircleCheck,
        labelKey: "apptStatus.completed",
    };
    if (status.isCancelled) return {
        bg: "bg-destructive-600",
        text: "text-white",
        icon: CircleX,
        labelKey: "apptStatus.cancelled",
    };
    if (status.isTentative) return {
        bg: "bg-warning-600",
        text: "text-white",
        icon: IndianRupee,
        labelKey: "apptStatus.tentative",
    };
    return null;
}

/** Shows expired hold message when payment deadline has passed. */
function ExpiredHoldSection() {
    const store = useAppointmentDetailsStore();
    const { t } = store;
    const paymentInfo = store.apptDetails.paymentInfo;

    return (
        <div className="flex flex-col divide-y divide-secondary border-b border-default">
            <div className="px-4 py-3">
                <p className="text-sm text-secondary">
                    {t("messages.slotHoldExpired", { ns: apptBaseNamespace })}
                </p>
            </div>

            {paymentInfo && (
                <div className="px-4 py-3">
                    <span className="text-xs text-secondary tracking-wide block mb-0.5">
                        {t("labels.totalAmount", { ns: apptBaseNamespace })}
                    </span>
                    <div className="text-xl font-bold text-default">
                        {formatAmtWithSymbol(paymentInfo.totalAmount)}
                    </div>
                </div>
            )}
        </div>
    );
}

/** Payment prompt for tentative appointments awaiting payment. */
function TentativePaymentSection() {
    const store = useAppointmentDetailsStore();
    const navigate = useNavigate();
    const { t } = store;
    const paymentInfo = store.apptDetails.paymentInfo;
    const slotInfo = store.apptDetails.slotInfo;

    const paymentDeadline = slotInfo.holdExpiresAt ?? new Date(Date.now() + 15 * 60 * 1000);
    const formattedDeadline = `${formatDate(paymentDeadline)} at ${formatTime(paymentDeadline)}`;

    const handlePayNow = () => {
        navigate(apptPgURL(store.appointmentId));
    };

    return (
        <div className="flex flex-col divide-y divide-secondary border-b border-default">
            <div className="px-4 py-3">
                <p className="text-sm text-secondary">
                    {t("messages.paymentPendingWarning", { 
                        ns: apptBaseNamespace,
                        deadline: formattedDeadline 
                    })}
                </p>
            </div>

            <div className="px-4 py-3 flex items-center justify-between">
                <span className="text-xs text-secondary tracking-wide">
                    {t("labels.autoCancelIn", { ns: apptBaseNamespace })}
                </span>
                <CountdownBadge targetTime={paymentDeadline} variant="warning" />
            </div>

            <div className="px-4 py-3 flex items-center justify-between">
                <div>
                    <span className="text-xs text-secondary tracking-wide block mb-0.5">
                        {t("labels.totalAmount", { ns: apptBaseNamespace })}
                    </span>
                    <div className="text-xl font-bold text-default">
                        {formatAmtWithSymbol(paymentInfo?.totalAmount ?? 0)}
                    </div>
                </div>
                <Button variant="default" size="lg" className="font-semibold" onClick={handlePayNow}>
                    <IndianRupee className="size-4" />
                    {t("actions.payNow", { ns: apptBaseNamespace })}
                </Button>
            </div>
        </div>
    );
}

/** Displays cancellation reason for cancelled appointments. */
function CancellationSection() {
    const store = useAppointmentDetailsStore();
    const { t } = store;
    const cancellationInfo = store.apptDetails.cancellationInfo;

    if (!cancellationInfo?.cancellationReason) return null;

    return (
        <div className="px-4 py-3 border-b border-default">
            <span className="text-xs text-secondary tracking-wide">
                {t("labels.cancellationReason", { ns: apptBaseNamespace })}
            </span>
            <p className="text-sm text-default font-medium mt-1">
                {cancellationInfo.cancellationReason}
            </p>
        </div>
    );
}

/** Shows doctor's avatar, name, and speciality. */
function DoctorInfoSection() {
    const store = useAppointmentDetailsStore();
    const { t } = store;
    const doctorInfo = store.apptDetails.doctorInfo;

    const fullName = doctorInfo.lastName
        ? `${doctorInfo.firstName} ${doctorInfo.lastName}`
        : doctorInfo.firstName;
    const avatarUrl = doctorInfo.showProfilePicture ? doctorInfo.profilePictureUrl : null;

    return (
        <div className="px-4 py-3 border-b border-default">
            <span className="text-xs text-secondary tracking-wide">
                {t("labels.doctorInfo", { ns: apptBaseNamespace })}
            </span>

            <div className="flex items-center gap-3 mt-2">
                <Avatar
                    id={doctorInfo.doctorId}
                    name={fullName}
                    imageUrl={avatarUrl}
                    sizeClass="size-10"
                    textSizeClass="text-base"
                />
                <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-default truncate">
                        {fullName}
                    </h3>
                    <p className="text-sm text-secondary truncate">
                        {doctorInfo.speciality}
                    </p>
                </div>
            </div>
        </div>
    );
}

/** Displays appointment date/time with optional reschedule history. */
function AppointmentTimeSection() {
    const store = useAppointmentDetailsStore();
    const { t } = store;
    const slotInfo = store.apptDetails.slotInfo;

    const dateStr = formatDate(slotInfo.startsAt);
    const timeStr = formatTime(slotInfo.startsAt);

    return (
        <div className="px-4 py-3 border-b border-default">
            <span className="text-xs text-secondary tracking-wide">
                {t("labels.apptTime", { ns: apptBaseNamespace })}
            </span>

            <div className="mt-2 bg-primary/10 rounded-lg p-3 flex items-center gap-3 border border-primary/20">
                <div className="flex items-center justify-center size-8 rounded-(--detail-icon-radius) bg-primary/15 shrink-0">
                    <CalendarClock className="size-4 text-primary-600" />
                </div>
                <div className="font-semibold text-sm text-primary-800">
                    {dateStr} <span className="text-primary-400 mx-1">|</span> {timeStr}
                </div>
            </div>

            <RescheduleInfo />
        </div>
    );
}

/** Collapsible reschedule history showing previous slot and reason. */
function RescheduleInfo() {
    const [isOpen, setIsOpen] = useState(false);
    const store = useAppointmentDetailsStore();
    const { t } = store;
    const info = store.apptDetails.lastRescheduleInfo;

    if (!info) return null;

    const prevDate = formatDate(info.previousSlot.startsAt);
    const prevTime = formatTime(info.previousSlot.startsAt);
    
    const doctor = info.previousSlot.doctorInfo;
    const doctorFullName = doctor.lastName ? `${doctor.firstName} ${doctor.lastName}` : doctor.firstName;

    return (
        <div className="mt-2 text-xs text-secondary">
            {/* Inline summary with view details */}
            <Info className="size-3.5 inline-block align-middle mr-1" />
            <span>
                {t("reschedule.summaryMessage", { 
                    ns: apptBaseNamespace,
                    previousDate: prevDate,
                    previousTime: prevTime
                })}
            </span>
            {" "}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="text-primary font-medium hover:underline cursor-pointer align-middle"
            >
                {t("actions.viewDetails", { ns: baseNamespace })}
                {isOpen
                    ? <ChevronUp className="size-3 inline-block ml-0.5" />
                    : <ChevronDown className="size-3 inline-block ml-0.5" />
                }
            </button>

            {/* Expanded Details */}
            {isOpen && (
                <div className="mt-2 ml-5 pl-3 border-l-2 border-default space-y-1.5">
                    {/* Previous Doctor */}
                    <div>
                        <span className="text-secondary font-medium">
                            {t("labels.previousDoctor", { ns: apptBaseNamespace })}:
                        </span>
                        <span className="text-default ml-1">
                            {doctorFullName}
                        </span>
                    </div>

                    {/* Reason */}
                    {info.rescheduleReason && (
                        <div>
                            <span className="text-secondary font-medium">
                                {t("labels.rescheduleReason", { ns: apptBaseNamespace })}:
                            </span>
                            <span className="text-default ml-1">
                                {info.rescheduleReason}
                            </span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

/** Action buttons for tentative/confirmed appointments. */
function ActionsSection() {
    const store = useAppointmentDetailsStore();
    const { t } = store;
    const status = store.apptDetails.status;
    const meetingDetails = store.apptDetails.meetingDetails;
    const isHoldExpired = store.apptDetails.slotInfo.isHoldExpired === true;

    // Hide actions if tentative and hold expired (no point showing reschedule/cancel)
    const showActions = (status.isTentative && !isHoldExpired) || status.isConfirmed;
    if (!showActions) return null;

    // Get patient participant credentials for meeting join (patient user type)
    const participant = meetingDetails?.patientParticipant;

    const handleJoinMeeting = () => {
        if (meetingDetails?.meetingUid && participant) {
            window.open(joinMeetingFullURL(meetingDetails.meetingUid, {
                participantId: participant.meetingParticipantId,
                password: participant.password ?? ''
            }), "_blank");
        }
    };

    // Only show join meeting button if we have valid patient participant credentials
    const canJoinMeeting = status.isConfirmed && meetingDetails && participant;

    return (
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:flex lg:flex-row gap-2">
            {canJoinMeeting && (
                <Button
                    variant="default"
                    size="lg"
                    className="w-full md:col-span-2 lg:w-auto font-bold"
                    onClick={handleJoinMeeting}
                >
                    <Video className="size-4" />
                    {t("actions.joinMeeting", { ns: apptBaseNamespace })}
                </Button>
            )}

            <Button
                variant="secondary"
                size="lg"
                className="w-full lg:w-auto"
                onClick={() => store.setRescheduleDialogOpen(true)}
            >
                <CalendarClock className="size-4" />
                {t("actions.rescheduleAppt", { ns: apptBaseNamespace })}
            </Button>

            <Button
                variant="secondary"
                size="lg"
                className="w-full lg:w-auto"
                onClick={() => store.setCancelDialogOpen(true)}
            >
                <X className="size-4" />
                {t("actions.cancelAppt", { ns: apptBaseNamespace })}
            </Button>
        </div>
    );
}

