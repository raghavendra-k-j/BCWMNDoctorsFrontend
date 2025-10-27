import { AppError } from "@/core/error/app-error";
import { FacilityUnavailability } from "@/domain/availability/models/facility-unavailability";
import { UpsertFacilityUnavailabilityReq } from "@/domain/availability/models/upsert-facility-unavailability-models";
import { upsertFacilityUnavailability } from "@/domain/availability/services/availability-service";
import { getFacilityUnavailabilityById } from "@/domain/availability/services/availability-service";
import type { TimeValue } from "@/domain/common/models/time-value";
import { validateReason, validateStartDate, validateEndDate, validateStartTime, validateEndTime, validateNotes } from "@/domain/validation/facility-unavailability-validations";
import { DataState } from "@/ui/utils/data-state";
import { FormController } from "@/ui/utils/form-controller";
import { InputValue } from "@/ui/utils/input-value";
import { isSameLocalDay } from "@/ui/utils/date-compare";
import { makeObservable, observable, runInAction, reaction } from "mobx";
import { toast } from "@/ui/components/toast";

type UpsertFacilityUnavailabilityStoreParams = {
    id: number | null;
    onClose: () => void;
    onSave: (id: number) => void;
};

export class UpsertFacilityUnavailabilityStore {

    id: number | null = null;
    onClose: () => void;
    onSave: (id: number) => void;

    facilityUnavailability: FacilityUnavailability | null = null;

    // Form controller for better validation
    form = new FormController();

    reason = new InputValue<string>("");
    startDate = new InputValue<Date | null>(null);
    endDate = new InputValue<Date | null>(null);
    isFullDate = true;
    startTime = new InputValue<TimeValue | null>(null);
    endTime = new InputValue<TimeValue | null>(null);
    notes = new InputValue<string>("");

    initialLoadState: DataState<undefined> = DataState.init();
    submissionState: DataState<number> = DataState.init();

    constructor({ id, onClose, onSave }: UpsertFacilityUnavailabilityStoreParams) {
        this.id = id;
        this.onClose = onClose;
        this.onSave = onSave;
        makeObservable(this, {
            isFullDate: observable,
            initialLoadState: observable.ref,
            submissionState: observable.ref,
        });
        this.initFormSchema();
        this.setupFormReactions();
    }

    get isEditMode(): boolean {
        return this.id !== null;
    }

    get isSameLocalDay(): boolean {
        if (this.startDate.value === null || this.endDate.value === null) return false;
        return isSameLocalDay(this.startDate.value, this.endDate.value);
    }

    async loadInitialData() {
        if (this.id === null) {
            runInAction(() => {
                this.initialLoadState = DataState.data(undefined);
            });
            this.populateInitData();
            return;
        }
        try {
            runInAction(() => {
                this.initialLoadState = DataState.loading();
            });
            const facilityUnavailabilityData = (await getFacilityUnavailabilityById(this.id!)).getOrThrow();
            runInAction(() => {
                this.facilityUnavailability = facilityUnavailabilityData;
                this.initialLoadState = DataState.data(undefined);
            });
            this.populateInitData();
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            this.initialLoadState = DataState.error(appError);
        }
    }

    populateInitData() {
        if (this.facilityUnavailability) {
            this.reason.set(this.facilityUnavailability.reason);
            this.startDate.set(this.facilityUnavailability.startDate);
            this.endDate.set(this.facilityUnavailability.endDate);
            this.isFullDate = this.facilityUnavailability.isFullDate;
            this.startTime.set(this.facilityUnavailability.startTime);
            this.endTime.set(this.facilityUnavailability.endTime);
            this.notes.set(this.facilityUnavailability.notes || "");
        }
    }

    initFormSchema() {
        // Register basic fields (always visible)
        this.form.register("reason", this.reason);
        this.reason.validator = (value) => validateReason(value);

        this.form.register("startDate", this.startDate);
        this.startDate.validator = (value) => validateStartDate(value, this.endDate.value);

        this.form.register("endDate", this.endDate);
        this.endDate.validator = (value) => validateEndDate(value, this.startDate.value);

        this.form.register("notes", this.notes);
        this.notes.validator = (value) => validateNotes(value);

        // Time fields (conditionally visible based on isFullDate)
        this.form.register("startTime", this.startTime, {
            isActive: () => !this.isFullDate
        });
        this.startTime.validator = (value) => validateStartTime(value, this.endTime.value, this.isSameLocalDay);

        this.form.register("endTime", this.endTime, {
            isActive: () => !this.isFullDate
        });
        this.endTime.validator = (value) => validateEndTime(value, this.startTime.value, this.isSameLocalDay);
    }

    setupFormReactions() {
        // React to isFullDate changes to activate/deactivate time fields
        reaction(
            () => this.isFullDate,
            (isFullDate) => {
                this.form.setFieldActive("startTime", !isFullDate);
                this.form.setFieldActive("endTime", !isFullDate);
                if (isFullDate) {
                    this.startTime.set(null);
                    this.endTime.set(null);
                }
            },
            { fireImmediately: true }
        );
    }

    setFullDate(isFullDate: boolean) {
        this.isFullDate = isFullDate;
        if (this.isFullDate) {
            this.startTime.set(null);
            this.endTime.set(null);
        }
    }

    validateForm(): boolean {
        return this.form.validateForm();
    }

    async submitForm() {
        const isValid = this.validateForm();
        if (!isValid) {
            toast.error("Please fix the errors in the form");
            return;
        }
        try {
            this.submissionState = DataState.loading();
            const upsertRequest = new UpsertFacilityUnavailabilityReq({
                id: this.id,
                reason: this.reason.value,
                startDate: this.startDate.value!,
                endDate: this.endDate.value!,
                isFullDate: this.isFullDate,
                startTime: this.isFullDate ? null : this.startTime.value,
                endTime: this.isFullDate ? null : this.endTime.value,
                notes: this.notes.value || null
            });
            const savedId = (await upsertFacilityUnavailability(upsertRequest)).getOrThrow();
            this.submissionState = DataState.data(savedId);
            toast.success(`Saved successfully`);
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