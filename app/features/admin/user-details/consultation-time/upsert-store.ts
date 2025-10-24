import { AppError } from "@/core/error/app-error";
import { WorkingScheduleTemplateWithWindows } from "@/domain/availability/models/query-working-schedule-templates-models";
import { UpsertWorkingScheduleTemplateReq, UpsertWorkingScheduleWindowReq } from "@/domain/availability/models/upsert-working-schedule-templates-models";
import { upsertWorkingScheduleTemplate, getWorkingScheduleTemplateById } from "@/domain/availability/services/availability-service";
import type { TimeValue } from "@/domain/common/models/time-value";
import type { UserId } from "@/domain/common/types/user-id";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { computed, makeObservable, observable, runInAction } from "mobx";
import { toast } from "sonner";

type UpsertConsultationTimeStoreParams = {
    userId: UserId;
    id: number | null;
    onClose: () => void;
    onSave: (id: number) => void;
};

export class TimeWindowInput {
    id: number | null;
    startTime = new InputValue<TimeValue | null>(null);
    endTime = new InputValue<TimeValue | null>(null);

    constructor(id: number | null = null, startTime: TimeValue | null = null, endTime: TimeValue | null = null) {
        this.id = id;
        this.startTime.set(startTime);
        this.endTime.set(endTime);

        makeObservable(this, {});

        this.initValidators();
    }

    initValidators() {
        this.startTime.validator = (value) => {
            if (!value) return "Start time is required";
            if (this.endTime.value && value.totalMinutes >= this.endTime.value.totalMinutes) {
                return "Start time must be before end time";
            }
            return null;
        };

        this.endTime.validator = (value) => {
            if (!value) return "End time is required";
            if (this.startTime.value && value.totalMinutes <= this.startTime.value.totalMinutes) {
                return "End time must be after start time";
            }
            return null;
        };
    }

    toReq(): UpsertWorkingScheduleWindowReq {
        return new UpsertWorkingScheduleWindowReq({
            id: this.id,
            dayOfWeek: 0, // Will be set by parent
            startTime: { hours: this.startTime.value!.hours, minutes: this.startTime.value!.minutes },
            endTime: { hours: this.endTime.value!.hours, minutes: this.endTime.value!.minutes }
        });
    }
}

export class DaySchedule {
    dayOfWeek: number;
    windows: TimeWindowInput[] = [];

    constructor(dayOfWeek: number) {
        this.dayOfWeek = dayOfWeek;
        makeObservable(this, {
            windows: observable,
        });
    }

    addWindow() {
        this.windows.push(new TimeWindowInput());
    }

    removeWindow(index: number) {
        this.windows.splice(index, 1);
    }

    get hasWindows(): boolean {
        return this.windows.length > 0;
    }
}

export class UpsertConsultationTimeStore {
    userId: UserId;
    id: number | null = null;
    onClose: () => void;
    onSave: (id: number) => void;

    templateData: WorkingScheduleTemplateWithWindows | null = null;

    name = new InputValue<string>("");
    effectiveFromDate = new InputValue<Date | null>(null);
    effectiveToDate = new InputValue<Date | null>(null);
    slotDurationMinutes = new InputValue<number>(30);
    bufferBeforeMinutes = new InputValue<number>(5);
    bufferAfterMinutes = new InputValue<number>(10);
    isActive = true;

    daySchedules: DaySchedule[] = [];

    initialLoadState: DataState<undefined> = DataState.init();
    submissionState: DataState<number> = DataState.init();

    constructor({ userId, id, onClose, onSave }: UpsertConsultationTimeStoreParams) {
        this.userId = userId;
        this.id = id;
        this.onClose = onClose;
        this.onSave = onSave;

        // Initialize day schedules for 7 days (0=Sunday to 6=Saturday)
        for (let i = 0; i < 7; i++) {
            this.daySchedules.push(new DaySchedule(i));
        }

        makeObservable(this, {
            isActive: observable,
            daySchedules: observable,
            initialLoadState: observable.ref,
            submissionState: observable.ref,
            isEditMode: computed,
        });

        this.initializeFormValidators();
    }

    get isEditMode(): boolean {
        return this.id !== null;
    }

    async loadInitialData() {
        if (this.id === null) {
            runInAction(() => {
                this.initialLoadState = DataState.data(undefined);
            });
            return;
        }

        try {
            runInAction(() => {
                this.initialLoadState = DataState.loading();
            });

            const data = (await getWorkingScheduleTemplateById(this.id!)).getOrThrow();

            runInAction(() => {
                this.templateData = data;
                this.populateFormFromData(data);
                this.initialLoadState = DataState.data(undefined);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.initialLoadState = DataState.error(appError);
            });
        }
    }

    private populateFormFromData(data: WorkingScheduleTemplateWithWindows) {
        this.name.set(data.template.name);
        this.effectiveFromDate.set(data.template.effectiveFromDate);
        this.effectiveToDate.set(data.template.effectiveToDate);
        this.slotDurationMinutes.set(data.template.slotDurationMinutes);
        this.bufferBeforeMinutes.set(data.template.bufferBeforeMinutes);
        this.bufferAfterMinutes.set(data.template.bufferAfterMinutes);
        this.isActive = data.template.isActive;

        // Populate windows by day
        data.windows.forEach(window => {
            const daySchedule = this.daySchedules[window.dayOfWeek];
            const timeWindow = new TimeWindowInput(window.id, window.startTime, window.endTime);
            daySchedule.windows.push(timeWindow);
        });
    }

    initializeFormValidators() {
        this.name.validator = (value) => {
            if (!value || value.trim().length === 0) return "Schedule name is required";
            if (value.length > 200) return "Schedule name must be less than 200 characters";
            return null;
        };

        this.effectiveFromDate.validator = (value) => {
            if (!value) return "Effective from date is required";
            if (this.effectiveToDate.value && value > this.effectiveToDate.value) {
                return "From date must be before or equal to end date";
            }
            return null;
        };

        this.effectiveToDate.validator = (value) => {
            if (value && this.effectiveFromDate.value && value < this.effectiveFromDate.value) {
                return "To date must be after or equal to from date";
            }
            return null;
        };

        this.slotDurationMinutes.validator = (value) => {
            if (!value || value <= 0) return "Slot duration must be greater than 0";
            if (value > 240) return "Slot duration must be less than 240 minutes";
            return null;
        };

        this.bufferBeforeMinutes.validator = (value) => {
            if (value < 0) return "Buffer before must be 0 or greater";
            if (value > 60) return "Buffer before must be less than 60 minutes";
            return null;
        };

        this.bufferAfterMinutes.validator = (value) => {
            if (value < 0) return "Buffer after must be 0 or greater";
            if (value > 60) return "Buffer after must be less than 60 minutes";
            return null;
        };
    }

    setActive(isActive: boolean) {
        this.isActive = isActive;
    }

    validateForm(): boolean {
        const fields: InputValue<any>[] = [
            this.name,
            this.effectiveFromDate,
            this.effectiveToDate,
            this.slotDurationMinutes,
            this.bufferBeforeMinutes,
            this.bufferAfterMinutes,
        ];

        const basicValid = validateInputValues(fields);

        // Validate that at least one day has windows
        const hasAnyWindows = this.daySchedules.some(day => day.windows.length > 0);
        if (!hasAnyWindows) {
            toast.error("At least one time window is required");
            return false;
        }

        // Validate all time windows
        let windowsValid = true;
        this.daySchedules.forEach(day => {
            day.windows.forEach(window => {
                const startValid = window.startTime.validate();
                const endValid = window.endTime.validate();
                if (!startValid || !endValid) {
                    windowsValid = false;
                }
            });
        });

        return basicValid && windowsValid;
    }

    async submitForm() {
        const isValid = this.validateForm();
        if (!isValid) {
            toast.error("Please fix the errors in the form");
            return;
        }

        try {
            runInAction(() => {
                this.submissionState = DataState.loading();
            });

            // Collect all windows from all days
            const allWindows: UpsertWorkingScheduleWindowReq[] = [];
            this.daySchedules.forEach(day => {
                day.windows.forEach(window => {
                    const windowReq = window.toReq();
                    windowReq.dayOfWeek = day.dayOfWeek;
                    allWindows.push(windowReq);
                });
            });

            const upsertRequest = new UpsertWorkingScheduleTemplateReq({
                id: this.id,
                doctorId: this.userId as number,
                name: this.name.value,
                effectiveFromDate: this.effectiveFromDate.value!,
                effectiveToDate: this.effectiveToDate.value,
                slotDurationMinutes: this.slotDurationMinutes.value,
                bufferBeforeMinutes: this.bufferBeforeMinutes.value,
                bufferAfterMinutes: this.bufferAfterMinutes.value,
                isActive: this.isActive,
                windows: allWindows
            });

            const savedId = (await upsertWorkingScheduleTemplate(upsertRequest)).getOrThrow();

            runInAction(() => {
                this.submissionState = DataState.data(savedId);
            });

            toast.success(`Schedule saved successfully`);
            this.onSave(savedId);
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.submissionState = DataState.error(appError);
            });
            toast.error(appError.message, {
                description: appError.description
            });
        }
    }

    addWindowToDay(dayIndex: number) {
        this.daySchedules[dayIndex].addWindow();
    }

    removeWindowFromDay(dayIndex: number, windowIndex: number) {
        this.daySchedules[dayIndex].removeWindow(windowIndex);
    }
}
