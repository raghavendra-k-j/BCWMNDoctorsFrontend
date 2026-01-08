import { useState } from "react";
import { Avatar } from "@/ui/components/avatar/avatar";
import { Button } from "@/ui/components/button/button";
import { cn } from "@/ui/utils/cn";
import { Video, X, CalendarClock, CircleCheck, CircleX, IndianRupee, Info, ChevronDown, ChevronUp } from "lucide-react";
import { useAppointmentDetailsStore } from "../store";
import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { CountdownBadge } from "./countdown-badge";

export function ApptOverviewCard() {
    const store = useAppointmentDetailsStore();
    const [isRescheduleInfoOpen, setIsRescheduleInfoOpen] = useState(false);
    const { t } = store;
    const status = store.apptDetails.status;
    const doctorInfo = store.apptDetails.doctorInfo;
    const slotInfo = store.apptDetails.slotInfo;
    const paymentInfo = store.apptDetails.paymentInfo;
    
    const fullName = doctorInfo.lastName 
        ? `${doctorInfo.firstName} ${doctorInfo.lastName}`
        : doctorInfo.firstName;
    
    const avatarUrl = doctorInfo.showProfilePicture ? doctorInfo.profilePictureUrl : null;
    
    // Format date/time - prototype format
    const dateStr = slotInfo.startsAt.toLocaleDateString('en-US', { 
        month: 'short', 
        day: '2-digit', 
        year: 'numeric' 
    });
    const timeStr = slotInfo.startsAt.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });

    const showActions = status.isTentative || status.isConfirmed;

    // Status header styling
    const getStatusHeaderStyle = () => {
        if (status.isConfirmed) return { bg: "bg-primary", text: "text-white", icon: CircleCheck };
        if (status.isCompleted) return { bg: "bg-success-600", text: "text-white", icon: CircleCheck };
        if (status.isCancelled) return { bg: "bg-destructive-600", text: "text-white", icon: CircleX };
        if (status.isTentative) return { bg: "bg-warning-600", text: "text-white", icon: IndianRupee };
        return null;
    };

    const statusStyle = getStatusHeaderStyle();

    // Payment deadline - 15 minutes from slot creation (for demo, using slotInfo.startsAt as reference)
    // In production, this should come from the backend (e.g., paymentInfo.expiresAt)
    const paymentDeadline = new Date(Date.now() + 15 * 60 * 1000); // Demo: 15 min from now

    return (
        <div className="bg-surface rounded-(--card-radius) border border-default shadow-sm overflow-hidden">
            {/* Status Header - Integrated as card header */}
            {statusStyle && (
                <div className={cn("px-4 py-3 flex items-center gap-3", statusStyle.bg)}>
                    <statusStyle.icon className={cn("size-5 shrink-0", statusStyle.text)} />
                    <span className={cn("text-base font-semibold", statusStyle.text)}>
                        {status.isConfirmed && t("apptDetails.status.confirmed")}
                        {status.isCompleted && t("apptDetails.status.completed")}
                        {status.isCancelled && t("apptDetails.status.cancelled")}
                        {status.isTentative && t("apptDetails.status.tentative")}
                    </span>
                </div>
            )}
            {status.isTentative && (
                <div className="flex flex-col divide-y divide-secondary border-b border-default">
                    {/* Warning Message - left aligned */}
                    <div className="px-4 py-3">
                        <p className="text-sm text-secondary">
                            {t("apptDetails.payment.warningMessage")}
                        </p>
                    </div>
                    
                    {/* Auto Cancel Timer Row */}
                    <div className="px-4 py-3 flex items-center justify-between">
                        <span className="text-xs text-secondary uppercase tracking-wide">
                            Auto Cancelled In
                        </span>
                        <CountdownBadge 
                            targetTime={paymentDeadline} 
                            variant="warning"
                        />
                    </div>
                    
                    {/* Amount and Payment Button */}
                    <div className="px-4 py-3 flex items-center justify-between">
                        <div>
                            <span className="text-xs text-secondary uppercase tracking-wide block mb-0.5">
                                Total Amount
                            </span>
                            <div className="text-xl font-bold text-default">
                                {formatAmtWithSymbol(paymentInfo?.totalAmount ?? 0)}
                            </div>
                        </div>
                        <Button variant="default" size="lg" className="font-semibold">
                            <IndianRupee className="size-4" />
                            {t("apptDetails.payment.payNow")}
                        </Button>
                    </div>
                </div>
            )}

            {/* Cancelled Appointment Section - reason and refund details */}
            {status.isCancelled && (
                <div className="p-4 border-b border-default">
                    {/* Cancellation Reason */}
                    {store.apptDetails.cancellationInfo?.cancellationReason && (
                        <div className="mb-3">
                            <span className="text-xs text-secondary uppercase tracking-wide">
                                {t("apptDetails.cancelled.reasonLabel")}
                            </span>
                            <p className="text-sm text-default mt-1">
                                {store.apptDetails.cancellationInfo.cancellationReason}
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* Doctor Info Section */}
            <div className="px-4 py-3 border-b border-default">
                <span className="text-xs text-secondary uppercase tracking-wide">
                    {t("apptDetails.doctorInfo.title")}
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
                        <h3 className="text-sm font-semibold text-default truncate">
                            {fullName}
                        </h3>
                        <p className="text-xs text-secondary truncate">
                            {doctorInfo.speciality}
                        </p>
                    </div>
                </div>
            </div>
            
            {/* Appointment Date/Time Section */}
            <div className="px-4 py-3 border-b border-default">
                <span className="text-xs text-secondary uppercase tracking-wide">
                    {t("labels.time")}
                </span>
                
                <div className="mt-2 bg-primary/10 rounded-lg p-3 flex items-center justify-between border border-primary/20">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center size-8 rounded-(--detail-icon-radius) bg-primary/15 shrink-0">
                            <CalendarClock className="size-4 text-primary-600" />
                        </div>
                        <div className="font-semibold text-sm text-primary-800">
                            {dateStr} <span className="text-primary-400 mx-1">|</span> {timeStr}
                        </div>
                    </div>
                </div>

                {/* Reschedule Info - Collapsible (only if reason exists) or Static */}
                {store.apptDetails.lastRescheduleInfo && (
                    <div className="mt-2">
                        {(() => {
                            const info = store.apptDetails.lastRescheduleInfo;
                            const hasReason = !!info.rescheduleReason;
                            const prevDate = info.previousSlot.startsAt.toLocaleDateString('en-US', { 
                                month: 'short', day: '2-digit'
                            });
                            const prevTime = info.previousSlot.startsAt.toLocaleTimeString('en-US', { 
                                hour: '2-digit', minute: '2-digit' 
                            });

                            const toggle = () => {
                                if (hasReason) setIsRescheduleInfoOpen(!isRescheduleInfoOpen);
                            };

                            return (
                                <>
                                    <button 
                                        onClick={toggle}
                                        disabled={!hasReason}
                                        className={cn(
                                            "flex items-center gap-1.5 text-xs text-secondary transition-colors text-left",
                                            hasReason ? "hover:text-default cursor-pointer" : "cursor-default"
                                        )}
                                    >
                                        <Info className="size-3.5 shrink-0" />
                                        <span>
                                            {t("apptDetails.reschedule.historyLabel", "Rescheduled")} from {prevDate} at {prevTime}
                                        </span>
                                        {hasReason && (
                                            isRescheduleInfoOpen ? (
                                                <ChevronUp className="size-3.5 shrink-0" />
                                            ) : (
                                                <ChevronDown className="size-3.5 shrink-0" />
                                            )
                                        )}
                                    </button>
                                    
                                    {hasReason && isRescheduleInfoOpen && (
                                        <div className="mt-2 ml-1 pl-3 border-l-2 border-default animation-slide-down">
                                            <p className="text-xs text-secondary">
                                                <span className="font-medium text-default">Reason:</span>{" "}
                                                {info.rescheduleReason}
                                            </p>
                                        </div>
                                    )}
                                </>
                            );
                        })()}
                    </div>
                )}
            </div>
            
            {/* Actions Section - Only for Tentative and Confirmed */}
            {showActions && (
                <div className="p-4 flex flex-col lg:flex-row gap-2">
                    {/* Join Meeting - only for confirmed */}
                    {status.isConfirmed && (
                        <Button variant="default" size="lg" className="w-full lg:flex-1 font-bold">
                            <Video className="size-4" />
                            {t("apptDetails.actions.joinMeeting")}
                        </Button>
                    )}
                    
                    {/* Reschedule Appointment */}
                    <Button variant="secondary" size="lg" className="w-full lg:flex-1">
                        <CalendarClock className="size-4" />
                        {t("apptDetails.actions.reschedule")}
                    </Button>
                    
                    {/* Cancel Appointment */}
                    <Button variant="secondary" size="lg" className="w-full lg:flex-1">
                        <X className="size-4" />
                        {t("apptDetails.actions.cancel")}
                    </Button>
                </div>
            )}
        </div>
    );
}
