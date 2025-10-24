import { AppError } from "@/core/error/app-error";
import { Button } from "@/ui/components/button";
import { Center } from "@/ui/components/center";
import { Spinner } from "@/ui/components/spinner";
import { TextField } from "@/ui/components/text-field";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/ui/components/drawer";
import { EasyRetriableErrorState } from "@/features/shared/components/states/easy-retriable-error-state";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useConsultationTimeStore } from "./context";
import { UpsertConsultationTimeContext, useUpsertConsultationTimeStore } from "./upsert-context";
import { UpsertConsultationTimeStore } from "./upsert-store";
import { PanelCard } from "@/features/shared/components/card/panel-card";
import { Plus, Trash2 } from "lucide-react";
import { TimeField } from "@/ui/components/time-field";
import { DateField } from "@/ui/components/date-field";
import { Checkbox } from "@/ui/components/checkbox";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function ConsultationTimeUpsertDrawer() {
    const parentStore = useConsultationTimeStore();
    const storeRef = useRef<UpsertConsultationTimeStore | null>(null);

    const isOpen = parentStore.isUpsertDrawerOpen;
    const scheduleId = parentStore.scheduleId;

    if (isOpen && !storeRef.current) {
        storeRef.current = new UpsertConsultationTimeStore({
            userId: parentStore.userId,
            id: scheduleId,
            onClose: () => {
                parentStore.closeUpsertDrawer();
                storeRef.current = null;
            },
            onSave: (id: number) => {
                parentStore.closeUpsertDrawer();
                parentStore.loadScheduleList();
                storeRef.current = null;
            }
        });
    }

    if (!isOpen) {
        storeRef.current = null;
        return null;
    }

    return (
        <UpsertConsultationTimeContext.Provider value={storeRef.current!}>
            <DrawerInner />
        </UpsertConsultationTimeContext.Provider>
    );
}

function DrawerInner() {
    const store = useUpsertConsultationTimeStore();

    useEffect(() => {
        store.loadInitialData();
    }, []);

    return (
        <Drawer open={true} onOpenChange={(open) => !open && store.onClose()}>
            <DrawerContent className="h-[90vh] flex flex-col">
                <DrawerHeader className="border-b border-default">
                    <DrawerTitle>
                        {store.isEditMode ? "Edit Consultation Schedule" : "New Consultation Schedule"}
                    </DrawerTitle>
                </DrawerHeader>

                <Observer>
                    {() => {
                        if (store.initialLoadState.isLoading) {
                            return (
                                <Center className="flex-1">
                                    <Spinner />
                                </Center>
                            );
                        }

                        if (store.initialLoadState.isError) {
                            return (
                                <Center className="flex-1">
                                    <EasyRetriableErrorState
                                        error={AppError.fromAny(store.initialLoadState.error)}
                                        onClickRetry={() => store.loadInitialData()}
                                    />
                                </Center>
                            );
                        }

                        return <FormContent />;
                    }}
                </Observer>
            </DrawerContent>
        </Drawer>
    );
}

function FormContent() {
    const store = useUpsertConsultationTimeStore();

    return (
        <div className="flex-1 overflow-y-auto">
            <div className="p-6 space-y-6">
                {/* Basic Information */}
                <PanelCard className="px-6 py-6">
                    <h3 className="text-lg font-semibold mb-4">Schedule Information</h3>
                    <div className="grid grid-cols-12 gap-6">
                        <TextField
                            label="Schedule Name"
                            placeholder="E.g., Regular Hours, Summer Schedule"
                            field={store.name}
                            required
                            className="col-span-12"
                        />

                        <DateField
                            label="Effective From"
                            field={store.effectiveFromDate}
                            required
                            className="col-span-4"
                        />

                        <DateField
                            label="Effective To"
                            field={store.effectiveToDate}
                            className="col-span-4"
                            placeholder="Leave empty for indefinite"
                        />

                        <Observer>
                            {() => (
                                <div className="col-span-4 flex items-center gap-2 pt-8">
                                    <Checkbox
                                        checked={store.isActive}
                                        onCheckedChange={(checked) => store.setActive(checked as boolean)}
                                        id="isActive"
                                    />
                                    <label htmlFor="isActive" className="text-sm font-medium cursor-pointer">
                                        Active
                                    </label>
                                </div>
                            )}
                        </Observer>
                    </div>
                </PanelCard>

                {/* Slot Configuration */}
                <PanelCard className="px-6 py-6">
                    <h3 className="text-lg font-semibold mb-4">Slot Configuration</h3>
                    <div className="grid grid-cols-12 gap-6">
                        <TextField
                            label="Slot Duration (minutes)"
                            placeholder="30"
                            field={store.slotDurationMinutes}
                            type="number"
                            required
                            className="col-span-4"
                        />

                        <TextField
                            label="Buffer Before (minutes)"
                            placeholder="5"
                            field={store.bufferBeforeMinutes}
                            type="number"
                            required
                            className="col-span-4"
                        />

                        <TextField
                            label="Buffer After (minutes)"
                            placeholder="10"
                            field={store.bufferAfterMinutes}
                            type="number"
                            required
                            className="col-span-4"
                        />
                    </div>
                    <p className="text-xs text-secondary mt-2">
                        Buffers prevent back-to-back bookings and provide time for preparation and cleanup.
                    </p>
                </PanelCard>

                {/* Weekly Schedule */}
                <PanelCard className="px-6 py-6">
                    <h3 className="text-lg font-semibold mb-4">Weekly Schedule</h3>
                    <p className="text-sm text-secondary mb-4">
                        Add time windows for each day of the week. You can have multiple windows per day.
                    </p>
                    <div className="space-y-4">
                        <Observer>
                            {() => (
                                <>
                                    {store.daySchedules.map((daySchedule, dayIndex) => (
                                        <DayScheduleSection
                                            key={dayIndex}
                                            dayIndex={dayIndex}
                                            dayName={DAY_NAMES[dayIndex]}
                                        />
                                    ))}
                                </>
                            )}
                        </Observer>
                    </div>
                </PanelCard>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3 pb-6">
                    <Button variant="outline" onClick={() => store.onClose()}>
                        Cancel
                    </Button>
                    <Observer>
                        {() => (
                            <Button
                                onClick={() => store.submitForm()}
                                disabled={store.submissionState.isLoading}
                            >
                                {store.submissionState.isLoading ? "Saving..." : "Save Schedule"}
                            </Button>
                        )}
                    </Observer>
                </div>
            </div>
        </div>
    );
}

function DayScheduleSection({ dayIndex, dayName }: { dayIndex: number; dayName: string }) {
    const store = useUpsertConsultationTimeStore();
    const daySchedule = store.daySchedules[dayIndex];

    return (
        <Observer>
            {() => (
                <div className="border border-default rounded p-4">
                    <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-default">{dayName}</h4>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => store.addWindowToDay(dayIndex)}
                        >
                            <Plus className="w-4 h-4 mr-1" />
                            Add Time Window
                        </Button>
                    </div>

                    {daySchedule.windows.length === 0 ? (
                        <p className="text-sm text-tertiary italic">No time windows configured</p>
                    ) : (
                        <div className="space-y-3">
                            {daySchedule.windows.map((window, windowIndex) => (
                                <TimeWindowRow
                                    key={windowIndex}
                                    window={window}
                                    onRemove={() => store.removeWindowFromDay(dayIndex, windowIndex)}
                                />
                            ))}
                        </div>
                    )}
                </div>
            )}
        </Observer>
    );
}

function TimeWindowRow({ window, onRemove }: { window: any; onRemove: () => void }) {
    return (
        <Observer>
            {() => (
                <div className="flex items-start gap-3">
                    <TimeField
                        label="Start Time"
                        field={window.startTime}
                        required
                        className="flex-1"
                    />
                    <span className="pt-8 text-secondary">—</span>
                    <TimeField
                        label="End Time"
                        field={window.endTime}
                        required
                        className="flex-1"
                    />
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onRemove}
                        className="mt-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            )}
        </Observer>
    );
}
