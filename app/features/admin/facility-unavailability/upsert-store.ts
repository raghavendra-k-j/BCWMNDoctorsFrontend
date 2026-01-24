import { AppError } from "@/core/error/app-error";
import { appEnv } from "@/core/config/app-env";
import { facilityConfig } from "@/core/config/facility-config";
import { FacilityUnavailability } from "@/domain/availability/models/facility-unavailability";
import { UpsertFacilityUnavailabilityReq } from "@/domain/availability/models/facility-holiday-upsert";
import { upsertFacilityUnavailability, updateFacilityUnavailability, getFacilityUnavailabilityById } from "@/domain/availability/services/availability-service";
import type { TimeValue } from "@/domain/common/models/time-value";
import { validateReason, validateStartDate, validateEndDate, validateStartTime, validateEndTime, validateNotes } from "@/domain/validation/facility-unavailability-validations";
import { DataState } from "@/ui/utils/data-state";
import { FormController } from "@/ui/utils/form-controller";
import { InputValue } from "@/ui/utils/input-value";
import { isSameLocalDay } from "@/ui/utils/date-compare";
import { makeObservable, observable, runInAction, reaction } from "mobx";
import { toast } from "@/ui/components/toast";
import { logger } from "@/core/utils/logger";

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
    fromDate = new InputValue<Date | null>(null);
    toDate = new InputValue<Date | null>(null);
    isFullDate = true;
    startTime = new InputValue<TimeValue | null>(null);
    endTime = new InputValue<TimeValue | null>(null);
    description = new InputValue<string>("");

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
        if (this.fromDate.value === null || this.toDate.value === null) return false;
        return isSameLocalDay(this.fromDate.value, this.toDate.value);
    }

    async loadInitialData() {
        logger.debug("Loading initial data for facility unavailability upsert", { id: this.id });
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
            const result = await getFacilityUnavailabilityById(this.id!);
            const facilityUnavailabilityData = result.getOrThrow();
            runInAction(() => {
                this.facilityUnavailability = facilityUnavailabilityData;
                this.initialLoadState = DataState.data(undefined);
            });
            this.populateInitData();
        }
        catch (error) {
            logger.error("Failed to load facility unavailability data", error);
            const appError = AppError.fromAny(error);
            this.initialLoadState = DataState.error(appError);
        }
    }

    populateInitData() {
        if (this.facilityUnavailability) {
            this.reason.set(this.facilityUnavailability.reason);
            this.fromDate.set(this.facilityUnavailability.startDate);
            this.toDate.set(this.facilityUnavailability.endDate);
            this.isFullDate = this.facilityUnavailability.isFullDate;
            this.startTime.set(this.facilityUnavailability.startTime);
            this.endTime.set(this.facilityUnavailability.endTime);
            this.description.set(this.facilityUnavailability.description || "");
        }
    }

    initFormSchema() {
        // Register basic fields (always visible)
        this.form.register("reason", this.reason);
        this.reason.validator = (value) => validateReason(value);

        this.form.register("fromDate", this.fromDate);
        this.fromDate.validator = (value) => validateStartDate(value, this.toDate.value);

        this.form.register("toDate", this.toDate);
        this.toDate.validator = (value) => validateEndDate(value, this.fromDate.value);

        this.form.register("description", this.description);
        this.description.validator = (value) => validateNotes(value);

        // Time fields (conditionally visible based on isFullDate)
        this.form.register("startTime", this.startTime, {
            isActive: () => !this.isFullDate
        });
        this.startTime.validator = (value) => validateStartTime(value, this.endTime.value, this.isSameLocalDay, this.fromDate.value);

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
        reaction(
            () => this.fromDate.value,
            () => {
                if (this.toDate.error) this.toDate.validate();
                if (this.startTime.error || this.fromDate.value) this.startTime.validate();
            }
        );

        reaction(
            () => this.toDate.value,
            () => {
                if (this.fromDate.error) this.fromDate.validate();
            }
        );

        reaction(
            () => this.startTime.value,
            () => {
                if (this.endTime.error) this.endTime.validate();
            }
        );

        reaction(
            () => this.endTime.value,
            () => {
                if (this.startTime.error) this.startTime.validate();
            }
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
            logger.debug("Submitting facility unavailability form");
            runInAction(() => {
                this.submissionState = DataState.loading();
            });
            const upsertRequest = new UpsertFacilityUnavailabilityReq({
                reason: this.reason.value,
                fromDate: this.fromDate.value!,
                toDate: this.toDate.value!,
                isFullDate: this.isFullDate,
                startTime: this.isFullDate ? null : this.startTime.value,
                endTime: this.isFullDate ? null : this.endTime.value,
                description: this.description.value || null,
                facilityId: appEnv.facilityId,
                branchId: appEnv.branchId,
                transId: this.id ?? 0,
                holidayId: this.facilityUnavailability?.holidayId ?? 0
            });
            logger.debug("Upsert request prepared", upsertRequest);
            let savedId: number;
            if (this.isEditMode) {
                (await updateFacilityUnavailability(appEnv.facilityId, this.id!, upsertRequest)).getOrThrow();
                savedId = this.id!;
            } else {
                savedId = (await upsertFacilityUnavailability(upsertRequest)).getOrThrow();
            }
            logger.debug("Facility unavailability upserted successfully with ID:", savedId);
            runInAction(() => {
                this.submissionState = DataState.data(savedId);
            });
            toast.success(`Saved successfully`);
            this.onSave(savedId);
        }
        catch (error) {
            logger.error("Failed to submit facility unavailability form", error);
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.submissionState = DataState.error(appError);
            });
            toast.error(appError.message, {
                description: appError.description
            });
        }
    }
}