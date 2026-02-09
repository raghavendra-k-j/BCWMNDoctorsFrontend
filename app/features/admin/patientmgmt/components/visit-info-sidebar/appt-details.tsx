import { formatDate, formatTime } from '@/core/utils/date-fmt';
import { formatHashedId } from '@/domain/common/utils/format-hashed-id';
import { useVisitApptStore } from "../visit-appt/store";
import { VisitApptViewState } from "../visit-appt/models";
import { Observer } from "mobx-react-lite";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { VISPrimarySection } from "./sidebar";
import { toast } from "sonner";
import { Unlink2, Clock, Calendar, Stethoscope, Search, RotateCcw } from "lucide-react";
import { useState } from "react";

//#region Helper Functions

function isLoadingState(viewState: VisitApptViewState): boolean {
    return [
        VisitApptViewState.INIT,
        VisitApptViewState.AUTO_FETCH_VIEW,
        VisitApptViewState.LOADING_LAST_VISIT_APPT
    ].includes(viewState);
}

function getLoadingMessage(viewState: VisitApptViewState): string {
    if (viewState === VisitApptViewState.INIT) {
        return "Initializing...";
    }
    return "Loading appointment...";
}

//#endregion

//#region Sub-Components

function ApptInfoItem({ label, value, icon: Icon }: {
    label: string;
    value: React.ReactNode;
    icon?: React.ComponentType<{ className?: string }>;
}) {
    return (
        <div className="flex flex-col gap-0.5">
            <span className="text-xs text-secondary flex items-center gap-1">
                {Icon && <Icon className="size-3 opacity-60" />}
                {label}
            </span>
            <span className="text-sm font-medium text-default">
                {value ?? "-"}
            </span>
        </div>
    );
}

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

function NoLinkedApptState() {
    const visitApptStore = useVisitApptStore();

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
            <Calendar className="size-8 text-secondary opacity-40" />
            <p className="text-sm text-secondary">
                No appointment linked to this visit
            </p>
            <div className="flex gap-2">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRetry}
                    className="gap-1.5"
                >
                    <RotateCcw className="size-3.5" />
                    Retry
                </Button>
                <Button
                    variant="default"
                    size="sm"
                    onClick={handleSelectManually}
                    className="gap-1.5"
                >
                    <Search className="size-3.5" />
                    Select Manually
                </Button>
            </div>
        </div>
    );
}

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
        visitApptStore.setNoLinkedApptFound();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && !isLoading) {
            handleLoad();
        }
    };

    return (
        <div className="flex flex-col py-6 px-4 gap-4">
            <div className="flex items-center gap-2 text-sm font-medium text-default">
                <Search className="size-4 text-primary" />
                <span>Select Appointment</span>
            </div>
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
}

function UnlinkButton() {
    const visitApptStore = useVisitApptStore();
    const [isUnlinking, setIsUnlinking] = useState(false);

    const handleUnlink = async () => {
        setIsUnlinking(true);
        try {
            await visitApptStore.handleUnlinkAppointment();
            toast.success("Appointment unlinked successfully");
        } catch (error) {
            toast.error("Failed to unlink appointment");
        } finally {
            setIsUnlinking(false);
        }
    };

    return (
        <Button
            variant="destructive-soft"
            size="sm"
            onClick={handleUnlink}
            disabled={isUnlinking}
            className="gap-1.5"
        >
            <Unlink2 className="size-3.5" />
            {isUnlinking ? "Unlinking..." : "Unlink"}
        </Button>
    );
}

function ErrorStateDisplay() {
    const visitApptStore = useVisitApptStore();

    return (
        <Observer>
            {() => {
                const errorStates = [
                    { state: visitApptStore.autoFetcherState, label: "auto-fetch" },
                    { state: visitApptStore.lastVisitApptLoadState, label: "last visit" },
                    { state: visitApptStore.manualApptLoadState, label: "manual" }
                ];

                const hasError = errorStates.some(es => es.state.isError);

                if (!hasError) return null;

                return (
                    <div className="mt-3 p-3 bg-destructive/5 border border-destructive/20 rounded-md">
                        {errorStates.map(({ state, label }) =>
                            state.isError ? (
                                <div key={label} className="text-xs text-destructive">
                                    {state.error?.message || `Failed to load ${label} appointment`}
                                </div>
                            ) : null
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}

function ApptDetailsView() {
    const visitApptStore = useVisitApptStore();

    return (
        <div className="flex flex-col gap-4">
            {/* Details Grid */}
            <Observer>
                {() => {
                    const appt = visitApptStore.apptDetails;
                    return (
                        <div className="grid grid-cols-1 gap-3">
                            {/* Row 1: Appointment ID (full width) */}
                            <ApptInfoItem
                                label="Appointment ID"
                                value={formatHashedId(appt.apptId)}
                            />

                            {/* Row 2: Date & Time (combined, full width) */}
                            <ApptInfoItem
                                label="Date & Time"
                                value={
                                    <span className="flex items-center gap-2">
                                        <Calendar className="size-3 opacity-60" />
                                        <span>{formatDate(appt.slotInfo.startsAt)}</span>
                                        <span className="text-secondary opacity-60">•</span>
                                        <Clock className="size-3 opacity-60" />
                                        <span>{formatTime(appt.slotInfo.startsAt)} - {formatTime(appt.slotInfo.endsAt)}</span>
                                    </span>
                                }
                            />

                            {/* Row 3: Clinical Category | Appointment Type (2 columns) */}
                            <div className="grid grid-cols-2 gap-3">
                                <ApptInfoItem
                                    label="Clinical Category"
                                    value={appt.clinicalCategory.name}
                                    icon={Stethoscope}
                                />
                                <ApptInfoItem
                                    label="Appointment Type"
                                    value={appt.apptType.name}
                                />
                            </div>
                        </div>
                    );
                }}
            </Observer>

            {/* Error State Display */}
            <ErrorStateDisplay />
        </div>
    );
}

//#endregion

//#region Main Component

export function ApptDetails() {
    const visitApptStore = useVisitApptStore();

    return (
        <Observer>
            {() => {
                const viewState = visitApptStore.viewState;
                const isUnlinkable = visitApptStore.isUnlinkable;
                const hasApptDetails = viewState === VisitApptViewState.APPT_DETAILS_VIEW;

                // Determine content based on state
                const getContent = () => {
                    // Loading states
                    if (isLoadingState(viewState)) {
                        return <LoadingState message={getLoadingMessage(viewState)} />;
                    }

                    // No linked appointment
                    if (viewState === VisitApptViewState.NO_LINKED_APPT_FOUND) {
                        return <NoLinkedApptState />;
                    }

                    // Manual selection
                    if (viewState === VisitApptViewState.SELECT_APPT_MANUALLY) {
                        return <SelectApptManuallyState />;
                    }

                    // Appointment details view
                    if (viewState === VisitApptViewState.APPT_DETAILS_VIEW) {
                        return <ApptDetailsView />;
                    }

                    // Fallback (shouldn't happen)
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
