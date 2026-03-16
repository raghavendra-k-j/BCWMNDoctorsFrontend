import { QuickDrawerBody, QuickDrawerFooter, QuickDrawerHeader } from "@/features/shared/components/admin-containers/quick-drawer";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Button } from "@/ui/components/button";
import { DateField } from "@/ui/components/date-field";
import { CheckField } from "@/ui/components/check-field";
import { CheckboxItem } from "@/ui/components/checkbox";
import { TimeValue } from "@/domain/common/models/time-value";
import { formatTimeValue12h } from "@/domain/common/utils/time-value-fmt";
import { BreakSlotItem } from "@/domain/availability/models/break-slot-item";
import { BreakSlot } from "@/domain/availability/models/break-slot";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import { UpsertDoctorAvailabilityContext, useUpsertDoctorAvailabilityStore } from "./upsert-context";
import { UpsertDoctorAvailabilityStore } from "./upsert-store";
import { Label } from "@/ui/components/label";
import { TimeInput } from "@/ui/components/time-input";
import { DayOfWeek } from "@/domain/common/models/day-of-week";
import { Input } from "@/ui/components/input";
import { Plus, Trash2, X } from "lucide-react";
import { Separator } from "@/ui/components/separator";
import { SelectList, SelectListItem } from "@/ui/components/select-list/select-list";
import { Badge } from "@/ui/components/badge";
import { SelectField } from "@/ui/components/select-field";
import { InputValue } from "@/ui/utils/input-value";

export type UpsertDoctorAvailabilityViewProps = {
    staffId: string;
    id: number | null;
    onClose: () => void;
    onSave: (id: number) => void;
}

export function UpsertDoctorAvailabilityView(props: UpsertDoctorAvailabilityViewProps) {
    const storeRef = useRef<UpsertDoctorAvailabilityStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new UpsertDoctorAvailabilityStore({
            id: props.id,
            staffId: props.staffId,
            onClose: props.onClose,
            onSave: props.onSave
        });
    }
    const store = storeRef.current;

    useEffect(() => {
        if (store.initialLoadState.isInit) {
            store.loadInitialData();
        }
    }, [store]);

    return (
        <UpsertDoctorAvailabilityContext.Provider value={store}>
            <ViewInner />
        </UpsertDoctorAvailabilityContext.Provider>
    );
}

function ViewInner() {
    const store = useUpsertDoctorAvailabilityStore();

    return (
        <>
            <QuickDrawerHeader
                title={store.isEditMode ? "Edit Availability" : "Add Availability"}
                description="Availability determines when teleconsultation slots are available."
            />
            <Observer>
                {() => {
                    if (store.initialLoadState.isLoaded) {
                        return (<LoadedView />);
                    }
                    else if (store.initialLoadState.isError) {
                        return (<AdminPageError
                            appError={store.initialLoadState.error}
                            onRetry={() => store.loadInitialData()}
                        />);
                    }
                    else if (store.initialLoadState.isLoading) {
                        return (<AdminPageLoader />);
                    }
                    return null;
                }}
            </Observer>
        </>
    );
}

function LoadedView() {
    const store = useUpsertDoctorAvailabilityStore();
    return (<>
        <Main />
        <QuickDrawerFooter>
            <Button variant="outline" onClick={() => store.onClose()}>Cancel</Button>
            <Observer>
                {() => (
                    <Button
                        disabled={store.submissionState.isLoading}
                        loading={store.submissionState.isLoading}
                        onClick={() => store.submitForm()}>
                        {store.isEditMode ? "Save Changes" : "Add Availability"}
                    </Button>
                )}
            </Observer>
        </QuickDrawerFooter>
    </>);
}

function Main() {
    const store = useUpsertDoctorAvailabilityStore();
    return (
        <QuickDrawerBody className="gap-6 flex flex-col">
            {/* Days of Week Section */}
            <Observer>
                {() => (
                    <div className="flex flex-col gap-2">
                        <Label className="text-sm font-medium">
                            Days Available <span className="text-destructive">*</span>
                        </Label>
                        <SelectList
                            dataSource={{
                                type: "sync",
                                options: DayOfWeek.values
                            }}
                            selectedOptionKeys={new Set(store.daysOfWeek.value.map((d: DayOfWeek) => d.value))}
                            onOptionsConfirmed={(keys) => {
                                const selectedDays = DayOfWeek.values.filter(day => keys.has(day.value));
                                store.daysOfWeek.value = selectedDays;
                                store.daysOfWeek.validate();
                            }}
                            multiple={true}
                            keyExtractor={(day) => day.value}
                            itemRenderer={(day, listStore) => (
                                <SelectListItem
                                    label={day.label}
                                    store={listStore}
                                    item={day}
                                />
                            )}
                            trigger={
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full justify-start text-left font-normal"
                                >
                                    {store.daysOfWeek.value.length === 0 ? (
                                        <span className="text-muted-foreground">Select days available</span>
                                    ) : (
                                        <span className="text-secondary">
                                            {store.daysOfWeek.value.length} day{store.daysOfWeek.value.length !== 1 ? 's' : ''} selected
                                        </span>
                                    )}
                                </Button>
                            }
                        />
                        {store.daysOfWeek.value.length > 0 && (
                            <div className="flex gap-1.5 flex-wrap">
                                {store.daysOfWeek.value.map((day: DayOfWeek) => (
                                    <Badge key={day.value} variant="default">
                                        {day.label}
                                    </Badge>
                                ))}
                            </div>
                        )}
                        {store.daysOfWeek.error && (
                            <p className="text-sm text-destructive">{store.daysOfWeek.error}</p>
                        )}
                    </div>
                )}
            </Observer>

            <Separator />
            {/* Effective Dates Section */}
            <div className="grid grid-cols-2 gap-4">
                <DateField
                    id="input-effective-from"
                    label="Effective From"
                    required
                    field={store.effectiveFrom}
                    placeholder="Select start date"
                />

                <DateField
                    id="input-effective-to"
                    label="Effective To"
                    required
                    field={store.effectiveTo}
                    placeholder="Select end date"
                />
            </div>

            {/* Time and Duration Section */}
            <div className="grid grid-cols-2 gap-4">
                <Observer>
                    {() => (
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="start-time" className="text-sm font-medium">
                                Start Time <span className="text-destructive">*</span>
                            </Label>
                            <TimeInput
                                id="start-time"
                                value={store.startTime.value}
                                onTimeChange={(time) => {
                                    store.startTime.value = time ? new TimeValue(time.hours, time.minutes) : null;
                                    store.startTime.validate();
                                }}
                            />
                            {store.startTime.error && (
                                <p className="text-sm text-destructive">{store.startTime.error}</p>
                            )}
                        </div>
                    )}
                </Observer>

                <Observer>
                    {() => (
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="end-time" className="text-sm font-medium">
                                End Time <span className="text-destructive">*</span>
                            </Label>
                            <TimeInput
                                id="end-time"
                                value={store.endTime.value}
                                onTimeChange={(time) => {
                                    store.endTime.value = time ? new TimeValue(time.hours, time.minutes) : null;
                                    store.endTime.validate();
                                }}
                            />
                            {store.endTime.error && (
                                <p className="text-sm text-destructive">{store.endTime.error}</p>
                            )}
                        </div>
                    )}
                </Observer>
            </div>

            <Observer>
                {() => (
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="input-slot-duration" className="text-sm font-medium">
                            Consultation Duration (minutes) <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="input-slot-duration"
                            type="number"
                            value={store.slotDuration.value ?? ''}
                            onChange={(e) => {
                                store.slotDuration.value = e.target.value ? parseInt(e.target.value) : null;
                                store.slotDuration.validate();
                            }}
                            placeholder="e.g., 30"
                        />
                        {store.slotDuration.error && (
                            <p className="text-sm text-destructive">{store.slotDuration.error}</p>
                        )}
                    </div>
                )}
            </Observer>

            <Observer>
                {() => (
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="input-buffer-time" className="text-sm font-medium">
                            Buffer Time (minutes)
                        </Label>
                        <Input
                            id="input-buffer-time"
                            type="number"
                            value={store.bufferTime.value ?? ''}
                            onChange={(e) => {
                                store.bufferTime.value = e.target.value ? parseInt(e.target.value) : null;
                                store.bufferTime.validate();
                            }}
                            placeholder="e.g., 5"
                        />
                        {store.bufferTime.error && (
                            <p className="text-sm text-destructive">{store.bufferTime.error}</p>
                        )}
                    </div>
                )}
            </Observer>

            <Separator />

            {/* Break Slots Section */}
            <BreakSlotsSection />

            <Separator />



            {/* <Observer>
                {() => (
                    <div className="flex flex-col gap-2">
                        <Label className="text-sm font-medium">
                            Generate slots on facility holidays
                        </Label>

                        <div className="flex items-center gap-6">
                            
                            <CheckboxItem
                                id="generate-holiday-slots-yes"
                                label="Yes"
                                checked={store.generateSlotsOnHolidays.value === true}
                                onCheckedChange={() => (store.generateSlotsOnHolidays.value = true)}
                            />

                           
                            <CheckboxItem
                                id="generate-holiday-slots-no"
                                label="No"
                                checked={store.generateSlotsOnHolidays.value === false}
                                onCheckedChange={() => (store.generateSlotsOnHolidays.value = false)}
                            />
                        </div>

                        {store.generateSlotsOnHolidays.error && (
                            <p className="text-sm text-destructive">
                                {store.generateSlotsOnHolidays.error}
                            </p>
                        )}
                    </div>
                )}
            </Observer> */}

            {/* <div className="flex gap-4">
                <CheckField
                    id="input-is-recurring"
                    label="Recurring Schedule"
                    field={store.isRecurring}
                />

                <CheckField
                    id="input-is-active"
                    label="Active"
                    field={store.isActive}
                />
            </div> */}
        </QuickDrawerBody>
    );
}

function BreakSlotsSection() {
    const store = useUpsertDoctorAvailabilityStore();
    const [isAdding, setIsAdding] = useState(false);
    const [selectedDay, setSelectedDay] = useState<InputValue<string | null>>(new InputValue<string | null>(null));
    const [breakStartTime, setBreakStartTime] = useState<TimeValue | null>(null);
    const [breakEndTime, setBreakEndTime] = useState<TimeValue | null>(null);
    const [breakLabel, setBreakLabel] = useState("");
    const [editingSlotIndex, setEditingSlotIndex] = useState<{ breakSlotIndex: number; slotIndex: number } | null>(null);
    const [breakSlotError, setBreakSlotError] = useState<string | null>(null);

    const resetForm = () => {
        setIsAdding(false);
        setSelectedDay(new InputValue<string | null>(null));
        setBreakStartTime(null);
        setBreakEndTime(null);
        setBreakLabel("");
        setEditingSlotIndex(null);
        setBreakSlotError(null);
    };

    useEffect(() => {
        setBreakSlotError(null);
    }, [selectedDay.value]);

    const validateSlot = (day: string, start: TimeValue, end: TimeValue, editIndex: { breakSlotIndex: number; slotIndex: number } | null) => {
        const startMins = start.hours * 60 + start.minutes;
        const endMins = end.hours * 60 + end.minutes;

        if (endMins <= startMins) {
            return "End time must be after start time.";
        }

        const availStartTime = store.startTime.value;
        const availEndTime = store.endTime.value;

        if (!availStartTime || !availEndTime) {
            return "Please set availability start and end times first.";
        }

        const availStartMins = availStartTime.hours * 60 + availStartTime.minutes;
        const availEndMins = availEndTime.hours * 60 + availEndTime.minutes;

        if (startMins < availStartMins || endMins > availEndMins) {
            return `Break slot must be between ${formatTimeValue12h(availStartTime)} and ${formatTimeValue12h(availEndTime)}.`;
        }

        const existingBreakSlots = store.breakSlots.value;
        for (let bIdx = 0; bIdx < existingBreakSlots.length; bIdx++) {
            const bs = existingBreakSlots[bIdx];
            if (bs.dayOfWeek.value !== day) continue;

            for (let sIdx = 0; sIdx < bs.slots.length; sIdx++) {
                if (editIndex && editIndex.breakSlotIndex === bIdx && editIndex.slotIndex === sIdx) continue;

                const slot = bs.slots[sIdx];
                const sStartMins = slot.startTime.hours * 60 + slot.startTime.minutes;
                const sEndMins = slot.endTime.hours * 60 + slot.endTime.minutes;

                // Overlap check: (StartA < EndB) and (EndA > StartB)
                if (startMins < sEndMins && endMins > sStartMins) {
                    return "This break slot overlaps with an existing break on the same day.";
                }
            }
        }
        return null;
    };

    const handleAddBreakSlot = () => {
        if (!selectedDay.value || !breakStartTime || !breakEndTime || !breakLabel.trim()) {
            return;
        }

        const error = validateSlot(selectedDay.value, breakStartTime, breakEndTime, null);
        if (error) {
            setBreakSlotError(error);
            return;
        }

        const day = DayOfWeek.fromValue(selectedDay.value);
        const newSlotItem = new BreakSlotItem({
            id: Date.now(),
            startTime: breakStartTime,
            endTime: breakEndTime,
            label: breakLabel.trim()
        });

        const updatedBreakSlots = [...store.breakSlots.value];
        const existingBreakSlotIndex = updatedBreakSlots.findIndex(
            bs => bs.dayOfWeek.value === selectedDay.value
        );

        if (existingBreakSlotIndex >= 0) {
            const existingBreakSlot = updatedBreakSlots[existingBreakSlotIndex];
            updatedBreakSlots[existingBreakSlotIndex] = new BreakSlot({
                id: existingBreakSlot.id,
                dayOfWeek: existingBreakSlot.dayOfWeek,
                slots: [...existingBreakSlot.slots, newSlotItem]
            });
        } else {
            const newBreakSlot = new BreakSlot({
                id: Date.now(),
                dayOfWeek: day,
                slots: [newSlotItem]
            });
            updatedBreakSlots.push(newBreakSlot);
        }

        store.breakSlots.value = updatedBreakSlots.sort((a, b) => DayOfWeek.values.indexOf(a.dayOfWeek) - DayOfWeek.values.indexOf(b.dayOfWeek));
        resetForm();
    };

    const handleUpdateBreakSlot = () => {
        if (!editingSlotIndex || !selectedDay.value || !breakStartTime || !breakEndTime || !breakLabel.trim()) {
            return;
        }

        const error = validateSlot(selectedDay.value, breakStartTime, breakEndTime, editingSlotIndex);
        if (error) {
            setBreakSlotError(error);
            return;
        }

        const updatedBreakSlots = [...store.breakSlots.value];
        const breakSlot = updatedBreakSlots[editingSlotIndex.breakSlotIndex];
        const updatedSlots = [...breakSlot.slots];

        const existingSlot = updatedSlots[editingSlotIndex.slotIndex];
        updatedSlots[editingSlotIndex.slotIndex] = new BreakSlotItem({
            id: existingSlot.id,
            startTime: breakStartTime,
            endTime: breakEndTime,
            label: breakLabel.trim()
        });

        updatedBreakSlots[editingSlotIndex.breakSlotIndex] = new BreakSlot({
            id: breakSlot.id,
            dayOfWeek: breakSlot.dayOfWeek,
            slots: updatedSlots
        });

        store.breakSlots.value = updatedBreakSlots.sort((a, b) => DayOfWeek.values.indexOf(a.dayOfWeek) - DayOfWeek.values.indexOf(b.dayOfWeek));
        resetForm();
    };

    const handleEditBreakSlot = (breakSlotIndex: number, slotIndex: number) => {
        const breakSlot = store.breakSlots.value[breakSlotIndex];
        const slot = breakSlot.slots[slotIndex];

        setSelectedDay(new InputValue<string | null>(breakSlot.dayOfWeek.value));
        setBreakStartTime(slot.startTime);
        setBreakEndTime(slot.endTime);
        setBreakLabel(slot.label);
        setEditingSlotIndex({ breakSlotIndex, slotIndex });
        setIsAdding(true);
    };

    const handleDeleteBreakSlot = (breakSlotIndex: number, slotIndex: number) => {
        const updatedBreakSlots = [...store.breakSlots.value];
        const breakSlot = updatedBreakSlots[breakSlotIndex];
        const updatedSlots = breakSlot.slots.filter((_, idx) => idx !== slotIndex);

        if (updatedSlots.length === 0) {
            updatedBreakSlots.splice(breakSlotIndex, 1);
        } else {
            updatedBreakSlots[breakSlotIndex] = new BreakSlot({
                id: breakSlot.id,
                dayOfWeek: breakSlot.dayOfWeek,
                slots: updatedSlots
            });
        }

        store.breakSlots.value = updatedBreakSlots;
    };

    return (
        <Observer>
            {() => (
                <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                        <Label className="text-sm font-medium">Break Slots (Optional)</Label>
                        {!isAdding && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setIsAdding(true)}
                            >
                                <Plus className="h-4 w-4 mr-1.5" />
                                Add Break
                            </Button>
                        )}
                    </div>

                    {isAdding && (
                        <div className="border border-default rounded-lg p-3 bg-surface space-y-3">
                            <div className="flex items-center justify-between pb-2 border-b border-secondary">
                                <span className="text-sm font-medium text-default">
                                    {editingSlotIndex ? "Edit Break" : "New Break"}
                                </span>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={resetForm}
                                    className="h-7 w-7 p-0"
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <SelectField
                                    id="break-day"
                                    label="Day of Week"
                                    field={selectedDay}
                                    options={store.daysOfWeek.value}
                                    placeholder="Select day"
                                    optionValueGetter={(day) => day.value}
                                    optionLabelGetter={(day) => day.label}
                                    disabled={!!editingSlotIndex}
                                    className="flex-col gap-1.5"
                                />

                                <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="break-label" className="text-xs text-secondary">Label</Label>
                                    <Input
                                        id="break-label"
                                        value={breakLabel}
                                        onChange={(e) => {
                                            setBreakLabel(e.target.value);
                                            setBreakSlotError(null);
                                        }}
                                        placeholder="e.g., Lunch Break"
                                        className="h-9 text-sm"
                                    />
                                </div>
                            </div>


                            <div className="grid grid-cols-2 gap-3">
                                <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="break-start" className="text-xs text-secondary">Start Time</Label>
                                    <TimeInput
                                        id="break-start"
                                        value={breakStartTime}
                                        onTimeChange={(time) => {
                                            setBreakStartTime(time ? new TimeValue(time.hours, time.minutes) : null);
                                            setBreakSlotError(null);
                                        }}
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="break-end" className="text-xs text-secondary">End Time</Label>
                                    <TimeInput
                                        id="break-end"
                                        value={breakEndTime}
                                        onTimeChange={(time) => {
                                            setBreakEndTime(time ? new TimeValue(time.hours, time.minutes) : null);
                                            setBreakSlotError(null);
                                        }}
                                    />
                                </div>
                            </div>
                            {breakSlotError && (
                                <p className="text-sm text-destructive font-medium px-1">
                                    {breakSlotError}
                                </p>
                            )}
                            <div className="flex gap-2 pt-1">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={resetForm}
                                    className="flex-1"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={editingSlotIndex ? handleUpdateBreakSlot : handleAddBreakSlot}
                                    disabled={!selectedDay.value || !breakStartTime || !breakEndTime || !breakLabel.trim()}
                                    className="flex-1"
                                >
                                    {editingSlotIndex ? "Update" : "Add"}
                                </Button>
                            </div>
                        </div>
                    )}

                    {store.breakSlots.value.length > 0 && (
                        <div className="space-y-2">
                            {store.breakSlots.value.map((breakSlot, breakSlotIndex) => (
                                <div key={breakSlot.dayOfWeek.value} className="border border-default rounded-lg overflow-hidden">
                                    <div className="px-3 py-2 bg-neutral-50 border-b border-secondary">
                                        <div className="text-sm font-medium text-default">
                                            {breakSlot.dayOfWeek.label}
                                        </div>
                                    </div>
                                    <div className="p-2 space-y-1.5 bg-surface">
                                        {breakSlot.slots.map((slot, slotIndex) => (
                                            <div
                                                key={slotIndex}
                                                className="flex items-center justify-between px-3 py-2 border border-secondary rounded-md bg-background hover:border-default transition-colors"
                                            >
                                                <div className="flex-1">
                                                    <div className="text-sm font-medium text-default">{slot.label}</div>
                                                    <div className="text-xs text-secondary">
                                                        {formatTimeValue12h(slot.startTime)}
                                                        {' - '}
                                                        {formatTimeValue12h(slot.endTime)}
                                                    </div>
                                                </div>
                                                <div className="flex gap-1">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleEditBreakSlot(breakSlotIndex, slotIndex)}
                                                        className="h-8 px-2 text-xs"
                                                    >
                                                        Edit
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive-50"
                                                        onClick={() => handleDeleteBreakSlot(breakSlotIndex, slotIndex)}
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {store.breakSlots.value.length === 0 && !isAdding && (
                        <div className="text-sm text-secondary text-center py-6 border border-dashed border-default rounded-lg bg-background">
                            No breaks added
                        </div>
                    )}
                </div>
            )}
        </Observer>
    );
}