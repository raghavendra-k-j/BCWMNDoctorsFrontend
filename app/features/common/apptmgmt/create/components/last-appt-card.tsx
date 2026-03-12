import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { formatFullName } from "@/core/utils/name";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { ApptDerivedStatusBadge } from "@/features/shared/components/badges/appt-status-badge";
import { Button } from "@/ui/components/button";
import { Skeleton } from "@/ui/components/skeleton";
import { cn } from "@/ui/utils/cn";
import { Calendar, RefreshCw, Stethoscope } from "lucide-react";
import { DataState } from "@/ui/utils/data-state";

interface LastApptCardProps {
    lastApptState: DataState<ApptDetails | null>;
    onRetry?: () => void;
}

export function LastApptCard({ lastApptState, onRetry }: LastApptCardProps) {
    if (lastApptState.isLoading) {
        return <LoadingState />;
    }

    if (lastApptState.isError) {
        return <ErrorState error={lastApptState.error} onRetry={onRetry} />;
    }

    if (!lastApptState.value) {
        return <EmptyState />;
    }

    return <DataContent appointment={lastApptState.value} />;
}

function LoadingState() {
    return (
        <div className="border border-default rounded-(--input-radius) overflow-hidden">
            <div className="px-4 py-3 border-b border-neutral-100">
                <span className="text-sm font-medium text-secondary">Last Appointment</span>
            </div>
            <div className="px-4 py-3 space-y-3">
                <div className="flex items-center gap-3">
                    <Skeleton className="size-10 rounded-md shrink-0" />
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                    </div>
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-3 w-1/3" />
                    <Skeleton className="h-3 w-1/3" />
                    <Skeleton className="h-3 w-1/3" />
                </div>
            </div>
        </div>
    );
}

function ErrorState({ error, onRetry }: { error: Error; onRetry?: () => void }) {
    return (
        <div className="border border-default rounded-(--input-radius) overflow-hidden">
            <div className="px-4 py-3 border-b border-neutral-100">
                <span className="text-sm font-medium text-secondary">Last Appointment</span>
            </div>
            <div className="px-4 py-3">
                <div className="flex items-center gap-2 text-destructive text-sm">
                    <span>Failed to load appointment details.</span>
                    {onRetry && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2 text-destructive hover:text-destructive"
                            onClick={onRetry}
                        >
                            <RefreshCw className="size-3.5" />
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}

function EmptyState() {
    return (
        <div className="border border-default rounded-(--input-radius) overflow-hidden">
            <div className="px-4 py-3 border-b border-neutral-100">
                <span className="text-sm font-medium text-secondary">Last Appointment</span>
            </div>
            <div className="px-4 py-3">
                <p className="text-sm text-secondary">No previous appointments found.</p>
            </div>
        </div>
    );
}

function DataContent({ appointment }: { appointment: ApptDetails }) {
    const { doctorInfo, slotInfo, consultationMode, clinicalCategory, derivedStatus, apptType, paymentInfo, isFreeAppointment } = appointment;

    // Construct doctor's full name with salutation
    const doctorFullName = formatFullName(doctorInfo.firstName, doctorInfo.lastName, doctorInfo.salutation);

    // Get fee amount (netAmount if available, else totalAmount, or show "Free" for free appointments)
    const feeDisplay = isFreeAppointment ? "Free" : (paymentInfo?.netAmount ?? paymentInfo?.totalAmount);

    return (
        <div className="border border-default rounded-(--input-radius) overflow-hidden">
            <div className="px-4 py-3 border-b border-neutral-100">
                <span className="text-sm font-medium text-secondary">Last Appointment</span>
            </div>

            <div className="px-4 py-3">
                {/* Doctor Info */}
                <div className="flex items-center gap-3 mb-4">
                    <Avatar
                        id={doctorInfo.doctorId}
                        name={doctorFullName}
                        imageUrl={serverFileUrlSafe(doctorInfo.profilePictureUrl)}
                        sizeClass="size-10"
                        textSizeClass="text-base"
                        className="rounded-md shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                        <div className="text-base font-semibold text-default truncate">
                            Dr. {doctorFullName}
                        </div>
                        <div className="text-sm text-secondary truncate">
                            {doctorInfo.specialty ?? "General Physician"}
                        </div>
                    </div>
                </div>

                {/* Appointment Details - Grid Layout */}
                <div className="grid grid-cols-2 gap-3">
                    {/* Left Column */}
                    <div className="space-y-2">
                        <ApptDetailRow
                            icon={<Calendar className="size-3.5 text-secondary" />}
                            label="Date"
                            value={formatDate(slotInfo.startsAt)}
                        />
                        <ApptDetailRow
                            icon={<Calendar className="size-3.5 text-secondary" />}
                            label="Time"
                            value={formatTime(slotInfo.startsAt)}
                        />
                        <ApptDetailRow
                            icon={<Stethoscope className="size-3.5 text-secondary" />}
                            label="Consultation Mode"
                            value={consultationMode.label}
                        />
                    </div>

                    {/* Right Column */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between py-1">
                            <span className="text-xs text-secondary uppercase">Clinical Category</span>
                            <span className="text-sm">{clinicalCategory.name}</span>
                        </div>
                        <div className="flex items-center justify-between py-1">
                            <span className="text-xs text-secondary uppercase">Appointment Type</span>
                            <span className="text-sm">{apptType.name}</span>
                        </div>
                        {feeDisplay !== undefined && (
                            <div className="flex items-center justify-between py-1">
                                <span className="text-xs text-secondary uppercase">Fee</span>
                                <span className="text-sm">{typeof feeDisplay === "string" ? feeDisplay : `₹${feeDisplay}`}</span>
                            </div>
                        )}
                        <div className="flex items-center justify-between py-1">
                            <span className="text-xs text-secondary uppercase">Status</span>
                            <ApptDerivedStatusBadge status={derivedStatus} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function ApptDetailRow({
    icon,
    label,
    value
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-center gap-1.5 py-1">
            {icon}
            <span className="text-xs text-secondary uppercase shrink-0">{label}</span>
            <span className="text-sm truncate min-w-0">{value}</span>
        </div>
    );
}
