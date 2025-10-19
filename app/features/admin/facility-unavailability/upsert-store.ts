import { AppError } from "@/core/error/app-error";
import { FacilityUnavailability } from "@/domain/availability/models/facility-unavailability";
import { UpsertFacilityUnavailabilityReq } from "@/domain/availability/models/upsert-facility-unavailability-models";
import { upsertFacilityUnavailability } from "@/domain/availability/services/availability-service";
import { getFacilityUnavailabilityById } from "@/domain/availability/services/availability-service";
import type { TimeValue } from "@/domain/common/models/time-value";
import { validateReason, validateStartDate, validateEndDate, validateStartTime, validateEndTime, validateNotes } from "@/domain/validation/facility-unavailability-validations";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { makeObservable, observable, runInAction } from "mobx";
import { toast } from "sonner";

type UpsertFacilityUnavailabilityStoreParams = {
    id: number | null;
    onClose: () => void;
    onSave: (id: number) => void;
};

export class UpsertFacilityUnavailabilityStore {

    id: number | null = null;
    onClose: () => void;
    onSave: (id: number) => void;

    unavailability: FacilityUnavailability | null = null;

    reason = new InputValue<string>("");
    startDate = new InputValue<Date | null>(null);
    endDate = new InputValue<Date | null>(null);
    isFullDate = true;
    startTime = new InputValue<TimeValue | null>(null);
    endTime = new InputValue<TimeValue | null>(null);
    notes = new InputValue<string>("");

    initLoadState: DataState<undefined> = DataState.init();
    submitState: DataState<number> = DataState.init();

    constructor({ id, onClose, onSave }: UpsertFacilityUnavailabilityStoreParams) {
        this.id = id;
        this.onClose = onClose;
        this.onSave = onSave;
        makeObservable(this, {
            isFullDate: observable,
            initLoadState: observable.ref,
            submitState: observable.ref,
        });
        this.initFormSchema();
    }

    get isEditMode(): boolean {
        return this.id !== null;
    }

    get isSameLocalDay(): boolean {
        if (this.startDate.value === null || this.endDate.value === null) return false;
        return isSameLocalDay(this.startDate.value, this.endDate.value);
    }

    async loadInitData() {
        if (this.id === null) return;
        try {
            runInAction(() => {
                this.initLoadState = DataState.loading();
            });
            const res = (await getFacilityUnavailabilityById(this.id!)).getOrThrow();
            runInAction(() => {
                this.unavailability = res;
                this.initLoadState = DataState.data(undefined);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            this.initLoadState = DataState.error(appError);
        }
    }

    initFormSchema() {
        this.reason.validator = (value) => validateReason(value);
        this.startDate.validator = (value) => validateStartDate(value, this.endDate.value);
        this.endDate.validator = (value) => validateEndDate(value, this.startDate.value);
        this.startTime.validator = (value) => {
            if (this.isFullDate) return null;
            return validateStartTime(value, this.endTime.value);
        };
        this.endTime.validator = (value) => {
            if (this.isFullDate) return null;
            return validateEndTime(value, this.startTime.value);
        };
        this.notes.validator = (value) => validateNotes(value);
    }

    setFullDate(isFullDate: boolean) {
        this.isFullDate = isFullDate;
        if (this.isFullDate) {
            this.startTime.set(null);
            this.endTime.set(null);
        }
    }

    validateForm(): boolean {
        const fields: InputValue<any>[] = [this.reason, this.startDate, this.endDate];
        if (!this.isFullDate) {
            fields.push(this.startTime, this.endTime);
        }
        fields.push(this.notes);
        return validateInputValues(fields);
    }

    async submitForm() {
        const isValid = this.validateForm();
        if (!isValid) {
            toast.error("Please fix the errors in the form");
            return;
        }
        try {
            this.submitState = DataState.loading();
            const upsertReq = new UpsertFacilityUnavailabilityReq({
                id: this.id,
                reason: this.reason.value,
                startDate: this.startDate.value!,
                endDate: this.endDate.value!,
                isFullDate: this.isFullDate,
                startTime: this.isFullDate ? null : this.startTime.value,
                endTime: this.isFullDate ? null : this.endTime.value,
                notes: this.notes.value || null
            });
            const upsertResult = (await upsertFacilityUnavailability(upsertReq)).getOrThrow();
            this.submitState = DataState.data(upsertResult);
            toast.success(`Saved successfully`);
            this.onSave(upsertResult);
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            this.submitState = DataState.error(appError);
            toast.error(appError.message, {
                description: appError.description
            });
        }
    }
}