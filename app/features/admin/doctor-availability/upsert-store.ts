import { AppError } from "@/core/error/app-error";
import { WorkingScheduleTemplateWithWindows } from "@/domain/availability/models/query-working-schedule-templates-models";
import { UpsertWorkingScheduleTemplateReq, UpsertWorkingScheduleWindowReq } from "@/domain/availability/models/upsert-working-schedule-templates-models";
import { upsertWorkingScheduleTemplate, getWorkingScheduleTemplateById } from "@/domain/availability/services/availability-service";
import { validateTemplateName, validateEffectiveFromDate, validateEffectiveToDate, validateSlotDurationMinutes, validateBufferBeforeMinutes, validateBufferAfterMinutes, validateWindowStartTime, validateWindowEndTime } from "@/domain/validation/working-schedule-template-validations";
import { TimeValue } from "@/domain/common/models/time-value";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { makeObservable, observable, runInAction } from "mobx";
import { toast } from "sonner";

type UpsertDoctorAvailabilityStoreParams = {
    id: number | null;
    onClose: () => void;
    onSave: (id: number) => void;
};

export class WindowInput {
    id: number | null = null;
    dayOfWeek = new InputValue<number>(0);
    startTime = new InputValue<TimeValue | null>(null);
    endTime = new InputValue<TimeValue | null>(null);

    constructor(dayOfWeek: number = 0) {
        this.dayOfWeek.set(dayOfWeek);
        makeObservable(this, {
            id: observable,
        });
    }
}

export class UpsertDoctorAvailabilityStore {

    id: number | null = null;
    onClose: () => void;
    onSave: (id: number) => void;

    template: WorkingScheduleTemplateWithWindows | null = null;

    name = new InputValue<string>("");
    effectiveFromDate = new InputValue<Date | null>(null);
    effectiveToDate = new InputValue<Date | null>(null);
    slotDurationMinutes = new InputValue<number>(30);
    bufferBeforeMinutes = new InputValue<number>(5);
    bufferAfterMinutes = new InputValue<number>(10);
    isActive = true;

    windows: WindowInput[] = [];

    initialLoadState: DataState<undefined> = DataState.init();
    submissionState: DataState<number> = DataState.init();

    constructor({ id, onClose, onSave }: UpsertDoctorAvailabilityStoreParams) {
        this.id = id;
        this.onClose = onClose;
        this.onSave = onSave;
        makeObservable(this, {
            isActive: observable,
            windows: observable,
            initialLoadState: observable.ref,
            submissionState: observable.ref,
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
            const templateData = (await getWorkingScheduleTemplateById(this.id!)).getOrThrow();
            runInAction(() => {
                this.template = templateData;
                this.initialLoadState = DataState.data(undefined);
            });
            this.populateForm();
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            this.initialLoadState = DataState.error(appError);
        }
    }

    populateForm() {
        if (!this.template) return;
        const t = this.template.template;
        this.name.set(t.name);
        this.effectiveFromDate.set(t.effectiveFromDate);
        this.effectiveToDate.set(t.effectiveToDate);
        this.slotDurationMinutes.set(t.slotDurationMinutes);
        this.bufferBeforeMinutes.set(t.bufferBeforeMinutes);
        this.bufferAfterMinutes.set(t.bufferAfterMinutes);
        this.isActive = t.isActive;

        this.windows = this.template.windows.map(w => {
            const win = new WindowInput(w.dayOfWeek);
            win.id = w.id;
            win.startTime.set(w.startTime);
            win.endTime.set(w.endTime);
            return win;
        });
    }

    initializeFormValidators() {
        this.name.validator = (value) => validateTemplateName(value);
        this.effectiveFromDate.validator = (value) => validateEffectiveFromDate(value, this.effectiveToDate.value);
        this.effectiveToDate.validator = (value) => validateEffectiveToDate(value, this.effectiveFromDate.value);
        this.slotDurationMinutes.validator = (value) => validateSlotDurationMinutes(value);
        this.bufferBeforeMinutes.validator = (value) => validateBufferBeforeMinutes(value);
        this.bufferAfterMinutes.validator = (value) => validateBufferAfterMinutes(value);
    }

    addWindow() {
        this.windows.push(new WindowInput());
    }

    removeWindow(index: number) {
        this.windows.splice(index, 1);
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

        for (const window of this.windows) {
            fields.push(window.dayOfWeek, window.startTime, window.endTime);
        }

        return validateInputValues(fields);
    }

    async submitForm() {
        const isValid = this.validateForm();
        if (!isValid) {
            toast.error("Please fix the errors in the form");
            return;
        }
        try {
            this.submissionState = DataState.loading();
            const upsertRequest = new UpsertWorkingScheduleTemplateReq({
                id: this.id,
                doctorId: 1, // TODO: get from context or something
                name: this.name.value,
                effectiveFromDate: this.effectiveFromDate.value!,
                effectiveToDate: this.effectiveToDate.value,
                slotDurationMinutes: this.slotDurationMinutes.value,
                bufferBeforeMinutes: this.bufferBeforeMinutes.value,
                bufferAfterMinutes: this.bufferAfterMinutes.value,
                isActive: this.isActive,
                windows: this.windows.map(w => new UpsertWorkingScheduleWindowReq({
                    id: w.id,
                    dayOfWeek: w.dayOfWeek.value,
                    startTime: w.startTime.value!,
                    endTime: w.endTime.value!,
                }))
            });
            const savedId = (await upsertWorkingScheduleTemplate(upsertRequest)).getOrThrow();
            this.submissionState = DataState.data(savedId);
            toast.success(`Template saved successfully`);
            this.onSave(savedId);
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            this.submissionState = DataState.error(appError);
            toast.error(appError.message, {
                description: appError.description
            });
        }
    }
}