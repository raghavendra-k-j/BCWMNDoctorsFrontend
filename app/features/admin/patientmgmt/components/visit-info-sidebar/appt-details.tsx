import { AppError } from '@/core/error/app-error';
import { formatDate, formatTime } from '@/core/utils/date-fmt';
import { getFileTypeFromUrl, type FileType } from '@/core/utils/file-utils';
import { formatHashedId } from '@/domain/common/utils/format-hashed-id';
import type { MedicalRecordListItem } from "@/domain/medical-records/models/medical-records-query-models";
import { queryMedicalRecords } from "@/domain/medical-records/services/medical-records-service";
import { viewLabReport } from '@/domain/patients/labrecords/services/lab_record_service';
import { Badge } from '@/ui/components/badge/badge';
import { Button } from "@/ui/components/button";
import { Checkbox } from '@/ui/components/checkbox';
import { Input } from "@/ui/components/input";
import { errorToast, successToast } from '@/ui/components/toast';
import { TooltipView } from "@/ui/components/tooltip/tooltip";
import { AlertCircle, Calendar, CheckIcon, Clock, FileText, HelpCircle, Image, Link2, Link2Off, RotateCcw, Search, Unlink2, VideoOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { NoLinkedApptContext, VisitApptViewState } from "../visit-appt/models";
import { useVisitApptStore } from "../visit-appt/store";
import { VISDataItem, VISPrimarySection } from "./sidebar";
import { ApptStatus } from '@/domain/appt/models/appt-status';

//#region Helper Functions

// Checks if the current view state represents a loading condition
function isLoadingState(viewState: VisitApptViewState): boolean {
    return [
        VisitApptViewState.INIT,
        VisitApptViewState.AUTO_FETCH_VIEW,
        VisitApptViewState.LOADING_LAST_VISIT_APPT,
        VisitApptViewState.LOADING_MANUAL_APPT,
    ].includes(viewState);
}

// Returns the appropriate loading message based on the view state
function getLoadingMessage(viewState: VisitApptViewState): string {
    if (viewState === VisitApptViewState.INIT) {
        return "Initializing...";
    }
    if (viewState === VisitApptViewState.LOADING_MANUAL_APPT) {
        return "Loading appointment details...";
    }
    return "Loading linked appointment...";
}

//#endregion

//#region Sub-Components



// Displays a loading spinner with a message
function LoadingState({ message }: { message: string }) {
    return (
        <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
            <div className="animate-pulse flex flex-col items-center gap-3">
                <Clock className="size-8 text-secondary opacity-60" />
                <p className="text-sm text-secondary">{message}</p>
            </div>
        </div>
    );
}

// Renders the state when no linked appointment is found, offering retry or manual selection
function NoLinkedApptState() {
    const visitApptStore = useVisitApptStore();
    const context = visitApptStore.noLinkedApptContext;

    const getMessageConfig = () => {
        switch (context) {
            case NoLinkedApptContext.NO_ACTIVE_MEETING:
                return {
                    icon: Calendar,
                    title: "No active online meeting",
                    subtitle: "No appointment could be auto-fetched as there is no ongoing online meeting",
                    showRetry: true,
                    showManual: true,
                };

            case NoLinkedApptContext.MEETING_PATIENT_MISMATCH:
                return {
                    icon: AlertCircle,
                    title: "Meeting appointment mismatch",
                    subtitle: "The ongoing meeting's appointment belongs to a different patient",
                    showRetry: true,
                    showManual: true,
                };

            case NoLinkedApptContext.MEETING_ALREADY_LINKED:
                return {
                    icon: Link2,
                    title: "Appointment already linked",
                    subtitle: "The ongoing meeting's appointment is already linked to another visit",
                    showRetry: true,
                    showManual: true,
                };

            case NoLinkedApptContext.VISIT_HAS_NO_APPT:
                return {
                    icon: Calendar,
                    title: "No appointment linked",
                    subtitle: "This visit does not have an associated appointment",
                    showRetry: true,
                    showManual: true,
                };

            case NoLinkedApptContext.MANUALLY_UNLINKED:
                return {
                    icon: Unlink2,
                    title: "Appointment unlinked",
                    subtitle: "The appointment has been successfully unlinked from this visit",
                    showRetry: true,
                    showManual: true,
                };

            default:
                return {
                    icon: Calendar,
                    title: "No appointment linked",
                    subtitle: "No appointment is currently linked to this visit",
                    showRetry: true,
                    showManual: true,
                };
        }
    };

    const config = getMessageConfig();

    const handleRetry = async () => {
        try {
            await visitApptStore.tryAutoFetchCurrentMeetingAppt();
        } catch (error) {
            toast.error("Failed to retry fetching appointment");
        }
    };

    const handleSelectManually = () => {
        visitApptStore.setSelectApptManually();
    };

    return (
        <div className="flex flex-col items-center justify-center py-8 px-4 text-center gap-4">
            <config.icon className="size-8 text-secondary opacity-40" />
            <div className="flex flex-col gap-1">
                <p className="text-sm font-medium text-default">
                    {config.title}
                </p>
                <p className="text-xs text-secondary">
                    {config.subtitle}
                </p>
            </div>
            <div className="flex flex-col w-full gap-2">
                {config.showManual && (
                    <Button
                        variant="primary-soft"
                        size="sm"
                        onClick={handleSelectManually}
                        className="gap-1.5 w-full"
                    >
                        <Search className="size-3.5" />
                        Search Manually
                    </Button>
                )}
                {config.showRetry && (
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={handleRetry}
                        className="gap-1.5 w-full"
                    >
                        <RotateCcw className="size-3.5" />
                        Retrieve from Ongoing online meeting
                    </Button>
                )}
            </div>
        </div>
    );
}

// Renders the input form for manually selecting an appointment by ID
function SelectApptManuallyState() {
    const visitApptStore = useVisitApptStore();
    const [apptId, setApptId] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleLoad = async () => {
        if (!apptId.trim()) {
            toast.error("Please enter an appointment ID");
            return;
        }

        setIsLoading(true);
        try {
            await visitApptStore.handleLoadApptDetailsManually(apptId.trim());
        } catch (error) {
            toast.error("Failed to load appointment");
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancel = () => {
        setApptId("");
        visitApptStore.setNoLinkedApptFound(NoLinkedApptContext.MANUALLY_UNLINKED);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && !isLoading) {
            handleLoad();
        }
    };

    return (
        <Observer>
            {() => {
                const manualError = visitApptStore.manualApptLoadState.isError
                    ? visitApptStore.manualApptLoadState.error
                    : null;

                return (
                    <div className="flex flex-col py-6 px-4 gap-4">
                        <div className="text-sm font-medium text-default">
                            Select Appointment
                        </div>

                        {manualError && (
                            <ErrorStateMessage
                                message={manualError.message}
                                description={(manualError as AppError)?.description}
                                actionIcon={Search}
                                actionLabel="Try Again"
                                onAction={() => {
                                    setApptId("");
                                    visitApptStore.setSelectApptManually();
                                }}
                            />
                        )}

                        <div className="flex flex-col gap-2">
                            <label className="text-xs text-secondary">Enter appointment ID</label>
                            <Input
                                placeholder="Enter appointment ID"
                                value={apptId}
                                onChange={(e) => setApptId(e.target.value)}
                                onKeyDown={handleKeyDown}
                                disabled={isLoading}
                                autoFocus
                            />
                        </div>
                        <div className="flex gap-2 justify-end">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleCancel}
                                disabled={isLoading}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="default"
                                size="sm"
                                onClick={handleLoad}
                                disabled={isLoading || !apptId.trim()}
                            >
                                {isLoading ? "Loading..." : "Load Appointment"}
                            </Button>
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}

// A button to unlink the current appointment, only visible if unlinkable
function UnlinkButton() {
    const visitApptStore = useVisitApptStore();
    const [isUnlinking, setIsUnlinking] = useState(false);

    const handleUnlink = async () => {
        setIsUnlinking(true);
        try {
            await visitApptStore.handleUnlinkAppointment();
            successToast("Appointment unlinked successfully");
        } catch (error) {
            errorToast("Failed to unlink appointment");
        } finally {
            setIsUnlinking(false);
        }
    };

    return (
        <TooltipView
            trigger={
                <Button
                    variant="destructive-soft"
                    size="icon-sm"
                    onClick={handleUnlink}
                    disabled={isUnlinking}
                >
                    <Unlink2 className="size-3.5" />
                </Button>

            }
            content={isUnlinking ? "Unlinking..." : "Unlink appointment"}
        />
    );
}

// Displays an error message with an optional action button
function ErrorStateMessage({ message, description, actionIcon: ActionIcon, actionLabel, onAction }: {
    message?: string;
    description?: string | null;
    actionIcon?: React.ComponentType<{ className?: string }>;
    actionLabel?: string;
    onAction?: () => void;
}) {
    return (
        <div className="flex items-start gap-3 p-3 bg-destructive/10 rounded-md">
            <AlertCircle className="size-5 text-destructive shrink-0 mt-0.5" />
            <div className="flex flex-col gap-1 flex-1">
                {message && <p className="text-sm font-medium text-destructive">{message}</p>}
                {description && <p className="text-xs text-secondary/80">{description}</p>}
                {onAction && actionLabel && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onAction}
                        className="gap-1.5 mt-2 w-fit"
                    >
                        {ActionIcon && <ActionIcon className="size-3.5" />}
                        {actionLabel}
                    </Button>
                )}
            </div>
        </div>
    );
}

// Displays error messages from auto-fetch and last-visit loading
// Note: Manual search errors are shown inline in SelectApptManuallyState
function ErrorStateDisplay() {
    const visitApptStore = useVisitApptStore();

    return (
        <Observer>
            {() => {
                // Auto-fetch errors
                if (visitApptStore.autoFetcherState.isError) {
                    return (
                        <ErrorStateMessage
                            message={visitApptStore.autoFetcherState.error?.message || "Failed to auto-fetch from ongoing meeting"}
                            description={(visitApptStore.autoFetcherState.error as AppError)?.description}
                            actionIcon={RotateCcw}
                            actionLabel="Retry"
                            onAction={() => visitApptStore.tryAutoFetchCurrentMeetingAppt()}
                        />
                    );
                }

                // Last visit appointment errors
                if (visitApptStore.lastVisitApptLoadState.isError) {
                    return (
                        <ErrorStateMessage
                            message={visitApptStore.lastVisitApptLoadState.error?.message || "Failed to load linked appointment"}
                            description={(visitApptStore.lastVisitApptLoadState.error as AppError)?.description}
                            actionIcon={Search}
                            actionLabel="Search Manually"
                            onAction={() => visitApptStore.setSelectApptManually()}
                        />
                    );
                }

                return null;
            }}
        </Observer>
    );
}

// Helper component to render the appropriate file icon based on file type
function FileIcon({ fileType, className }: { fileType: FileType; className?: string }) {
    const iconClassName = className || "size-5";

    switch (fileType) {
        case "pdf":
            return <FileText className={iconClassName} style={{ color: "#ef4444" }} />;
        case "image":
            return <Image className={iconClassName} style={{ color: "#3b82f6" }} />;
        default:
            return <FileText className={iconClassName} style={{ color: "#6b7280" }} />;
    }
}

function MedicalRecordListItemView({
    record,
    viewingReportId,
    onViewReport,
}: {
    record: MedicalRecordListItem;
    viewingReportId: string | null;
    onViewReport: (id: string) => void;
}) {
    const fileType = getFileTypeFromUrl(record.relativeUrl);
    return (
        <div
            className="flex items-start gap-3 p-2.5 rounded-lg bg-gray-50/80 border border-gray-100 hover:bg-gray-100/80 transition-colors"
        >
            {/* File Icon */}
            <div className="flex items-center justify-center shrink-0 mt-0.5">
                <FileIcon fileType={fileType} />
            </div>

            {/* File Info */}
            <div className="flex flex-col gap-1 flex-1 min-w-0">
                {/* File Name */}
                <span className="text-sm font-medium text-default truncate">
                    {record.reportOriginalName}
                </span>

                {/* Tested Date */}
                <span className="text-xs text-secondary">
                    <span className="font-medium">Tested Date:</span> {formatDate(record.reportDoneAt)}
                </span>

                {/* Report Type Badge */}
                <Badge variant="secondary" className="w-fit text-xs">
                    Report Type: {record.reportType}
                </Badge>
            </div>

            {/* View Button */}
            <TooltipView
                trigger={
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onViewReport(record.medicalRecordId)}
                        disabled={viewingReportId === record.medicalRecordId}
                        className="shrink-0 h-8 px-2 text-xs"
                    >
                        {viewingReportId === record.medicalRecordId ? 'Loading...' : 'View'}
                    </Button>
                }
                content="Open report in new tab"
            />
        </div>
    );
}

function MedicalRecordsListHeader({ onRefresh, loading }: { onRefresh: () => void; loading: boolean }) {
    return (
        <div className="flex items-center justify-between px-4">
            <div className="text-xs font-semibold text-secondary">Medical Reports</div>
            <TooltipView
                trigger={
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="h-6 w-6"
                        onClick={onRefresh}
                        disabled={loading}
                    >
                        <RotateCcw className={`size-3 text-secondary ${loading ? "animate-spin" : ""}`} />
                    </Button>
                }
                content="Refresh reports"
            />
        </div>
    );
}

function MedicalRecordsListView({ apptId }: { apptId: string }) {
    const [records, setRecords] = useState<MedicalRecordListItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [viewingReportId, setViewingReportId] = useState<string | null>(null);

    const fetchRecords = React.useCallback(async () => {
        if (!apptId) return;
        setLoading(true);
        try {
            const result = await queryMedicalRecords({ apptId: apptId, pageNumber: 0, pageSize: 100 });
            if (result.isData()) {
                setRecords(result.data.content);
            }
        } catch (error) {
            console.error("Failed to fetch medical records:", error);
        } finally {
            setLoading(false);
        }
    }, [apptId]);

    useEffect(() => {
        fetchRecords();
    }, [fetchRecords]);

    if (loading && records.length === 0) {
        return (
            <div className="flex items-center gap-2 py-2 px-4 text-xs text-secondary">
                <Clock className="size-3 animate-pulse" />
                <span>Loading medical records...</span>
            </div>
        );
    }

    const handleViewReport = async (medicalRecordId: string) => {
        setViewingReportId(medicalRecordId);
        try {
            const response = (await viewLabReport(Number(medicalRecordId)));
            const blobUrl = URL.createObjectURL(response);
            window.open(blobUrl, '_blank');
        } catch (error) {
            console.error('Failed to view report:', error);
            toast.error('Failed to open report');
        } finally {
            setViewingReportId(null);
        }
    };

    return (
        <div className="flex flex-col gap-2 pt-2 border-t border-default bg-surface">
            <MedicalRecordsListHeader onRefresh={fetchRecords} loading={loading} />
            {records.length === 0 ? (
                <div className="text-xs text-secondary px-4 pb-2">No medical reports found.</div>
            ) : (
                <div className="flex flex-col">
                    {records.map(record => (
                        <MedicalRecordListItemView
                            key={record.medicalRecordId}
                            record={record}
                            viewingReportId={viewingReportId}
                            onViewReport={handleViewReport}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

/**
 * Renders the checkbox for marking appointment as complete with tooltip explanation
 */

// Tooltip item component for displaying consequence items
interface TooltipItemProps {
    icon: React.ComponentType<{ className?: string }>;
    iconBgColor: string;
    iconColor: string;
    description: string;
}

function TooltipItem({ icon: Icon, iconBgColor, iconColor, description }: TooltipItemProps) {
    return (
        <div className="flex flex-row items-center gap-2.5">
            <div className={`flex items-center justify-center size-6 rounded-full ${iconBgColor} shrink-0`}>
                <Icon className={`size-3 ${iconColor}`} />
            </div>
            <div className="flex-1 text-sm text-pretty">{description}</div>
        </div>
    );
}

function CompleteAppointmentCheckbox() {
    const visitApptStore = useVisitApptStore();
    const isAlreadyCompleted = visitApptStore.optApptDetails?.status === ApptStatus.COMPLETED;

    if (isAlreadyCompleted) {
        return null;
    }

    const tooltipContent = (
        <div className='shadow-sm'>
            {/* Header */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-default">
                <HelpCircle className="size-4 text-warning" />
                <span className="text-sm font-semibold text-default">
                    Mark Appointment as Completed on Save
                </span>
            </div>

            {/* Description */}
            <div className="px-4 py-2 border-b border-default">
                <p className="text-xs text-secondary leading-relaxed">
                    When this option is enabled and you save the visit:
                </p>
            </div>

            {/* Consequences List */}
            <div className="px-4 py-3">
                <div className="space-y-3">
                    <TooltipItem
                        icon={CheckIcon}
                        iconBgColor="bg-green-100"
                        iconColor="text-green-700"
                        description="The appointment will be marked as completed"
                    />
                    <TooltipItem
                        icon={VideoOff}
                        iconBgColor="bg-blue-100"
                        iconColor="text-blue-700"
                        description="The ongoing video meeting will end immediately"
                    />
                    <TooltipItem
                        icon={Link2Off}
                        iconBgColor="bg-red-100"
                        iconColor="text-red-700"
                        description="The meeting link becomes permanently inactive"
                    />
                </div>
            </div>
        </div>
    );

    const labelClassName = "select-none text-xs font-medium cursor-pointer leading-none " +
        "peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex flex-row items-center gap-1";

    return (
        <div className="bg-neutral-50 border border-neutral-200 ps-2 py-2 rounded-sm flex items-center gap-3">
            <Observer>
                {() => (<Checkbox
                    checked={visitApptStore.completeApptOnSave}
                    id="complete-appointment-checkbox"
                    onCheckedChange={(e) => visitApptStore.setCompleteApptOnSave(e === true)}
                />)}
            </Observer>
            <label htmlFor="complete-appointment-checkbox" className={labelClassName}>
                Mark Appointment as Completed on Save
                <TooltipView
                    trigger={<HelpCircle className="size-3 ms-1 text-secondary" />}
                    content={tooltipContent}
                    contentProps={{
                        variant: "light",
                        className: "p-0 w-full max-w-sm",
                    }}
                />
            </label>
        </div>
    );
}

// Renders the details of the linked appointment including ID, time, and clinical info
function ApptDetailsView() {
    const visitApptStore = useVisitApptStore();

    return (
        <div className="flex flex-col">
            <CompleteAppointmentCheckbox />
            <Observer>
                {() => {
                    const appt = visitApptStore.apptDetails;
                    return (
                        <>
                            <div className="flex flex-col gap-3 px-4 pt-3">

                                <VISDataItem
                                    label="Appointment Id"
                                    value={formatHashedId(appt.apptId)}
                                />

                                <div className="grid grid-cols-2 gap-3">
                                    <VISDataItem
                                        label="Date"
                                        value={formatDate(appt.slotInfo.startsAt)}
                                    />
                                    <VISDataItem
                                        label="Time"
                                        value={formatTime(appt.slotInfo.startsAt)}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <VISDataItem
                                        label="Clinical Category"
                                        value={appt.clinicalCategory.name}
                                    />
                                    <VISDataItem
                                        label="Visit Type"
                                        value={appt.apptType.name}
                                    />
                                </div>

                                <VISDataItem
                                    label="Reason"
                                    value={appt.reason}
                                />

                                <VISDataItem
                                    label="Symptoms"
                                    value={appt.symptoms}
                                />
                            </div>

                            <MedicalRecordsListView apptId={appt.apptId} />
                        </>
                    );
                }}
            </Observer>
        </div>
    );
}

//#endregion

//#region Main Component

// Main component managing the display of appointment details or related states (loading, error, etc.)
export function ApptDetails() {
    const visitApptStore = useVisitApptStore();

    return (
        <Observer>
            {() => {
                const viewState = visitApptStore.viewState;
                const isUnlinkable = visitApptStore.isUnlinkable;
                const hasApptDetails = viewState === VisitApptViewState.APPT_DETAILS_VIEW;

                const getContent = () => {
                    // Only show ErrorStateDisplay for auto-fetch and last-visit errors
                    // Manual search errors are shown inline in SelectApptManuallyState
                    if (visitApptStore.autoFetcherState.isError ||
                        visitApptStore.lastVisitApptLoadState.isError) {
                        return <ErrorStateDisplay />;
                    }

                    if (isLoadingState(viewState)) {
                        return <LoadingState message={getLoadingMessage(viewState)} />;
                    }

                    if (viewState === VisitApptViewState.NO_LINKED_APPT_FOUND) {
                        return <NoLinkedApptState />;
                    }

                    if (viewState === VisitApptViewState.SELECT_APPT_MANUALLY) {
                        return <SelectApptManuallyState />;
                    }

                    if (viewState === VisitApptViewState.APPT_DETAILS_VIEW) {
                        return <ApptDetailsView />;
                    }

                    return (
                        <div className="flex items-center justify-center py-8 text-sm text-secondary">
                            Unknown state
                        </div>
                    );
                };

                return (
                    <VISPrimarySection
                        title="Linked Appointment"
                        defaultOpen={true}
                        icon={Calendar}
                        headerBg="bg-blue-50/50"
                        headerFg="text-blue-700"
                        headerIconBg="bg-blue-100"
                        headerAction={hasApptDetails && isUnlinkable ? <UnlinkButton /> : undefined}
                    >
                        {getContent()}
                    </VISPrimarySection>
                );
            }}
        </Observer>
    );
}

//#endregion
