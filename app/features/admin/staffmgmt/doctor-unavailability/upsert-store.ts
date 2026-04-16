import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { DoctorUnavailabilityNew } from "@/domain/availability/models/doctor-unavailability-new";
import { UpsertDoctorUnavailabilityNewReq } from "@/domain/availability/models/upsert-doctor-unavailability-new-models";
import { getDoctorUnavailabilityNewById, updateDoctorUnavailabilityNew, upsertDoctorUnavailabilityNew } from "@/domain/availability/services/doctor-unavailability-new-service";
import type { TimeValue } from "@/domain/common/models/time-value";
import type { StaffId } from "@/domain/common/types/staff-id";
import { validateEndDate, validateEndTime, validateNotes, validateReason, validateStartDate, validateStartTime } from "@/domain/validation/doctor-unavailability-new-validations";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { isSameLocalDay } from "@/ui/utils/date-compare";
import { FormController } from "@/ui/utils/form-controller";
import { InputValue } from "@/ui/utils/input-value";
import { action, makeObservable, observable, reaction, runInAction } from "mobx";


type UpsertDoctorUnavailabilityStoreProps = {
    id: number | null;
    staffId: string;
    onClose: () => void;
    onSave: (id: number) => void;
};

export class UpsertDoctorUnavailabilityStore {
    id: number | null = null;
    staffId: StaffId;
    onClose: () => void;
    onSave: (id: number) => void;

    unavailability: DoctorUnavailabilityNew | null = null;

    // Form controller for better validation
    form = new FormController();

    reason = new InputValue<string>("");
    startDate = new InputValue<Date | null>(null);
    endDate = new InputValue<Date | null>(null);
    isFullDate = true;
    startTime = new InputValue<TimeValue | null>(null);
    endTime = new InputValue<TimeValue | null>(null);
    description = new InputValue<string>("");

    initialLoadState: DataState<undefined> = DataState.init();
    saveState: DataState<void> = DataState.init();

    constructor(props: UpsertDoctorUnavailabilityStoreProps) {
        this.staffId = props.staffId as StaffId;
        this.id = props.id;
        this.onClose = props.onClose;
        this.onSave = props.onSave;
        makeObservable(this, {
            isFullDate: observable,
            initialLoadState: observable.ref,
            saveState: observable.ref,
            setFullDate: action,
            loadInitialData: action,
            populateInitData: action,
            submitForm: action,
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

    initFormSchema() {
        // Register basic fields (always visible)
        this.form.register("reason", this.reason);
        this.reason.validator = (value) => validateReason(value);

        this.form.register("startDate", this.startDate);
        this.startDate.validator = (value) => validateStartDate(value, this.endDate.value, this.unavailability?.startDate);

        this.form.register("endDate", this.endDate);
        this.endDate.validator = (value) => validateEndDate(value, this.startDate.value, this.unavailability?.endDate);

        this.form.register("description", this.description);
        this.description.validator = (value) => validateNotes(value);

        // Time fields (conditionally visible based on isFullDate)
        this.form.register("startTime", this.startTime, {
            isActive: () => !this.isFullDate
        });
        this.startTime.validator = (value) => validateStartTime(
            value,
            this.endTime.value,
            this.isSameLocalDay,
            this.startDate.value,
            this.unavailability?.startDate,
            this.unavailability?.startTime
        );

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
                    this.clearTimeFields();
                }
            },
            { fireImmediately: true }
        );

        reaction(
            () => this.startDate.value,
            () => {
                if (this.endDate.error) this.endDate.validate();
                if (!this.isFullDate) {
                    if (this.startTime.error || this.startDate.value) this.startTime.validate();
                    if (this.endTime.error) this.endTime.validate();
                }
            }
        );

        reaction(
            () => this.endDate.value,
            (value) => {
                if (value) {
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const endDateOnly = new Date(value);
                    endDateOnly.setHours(0, 0, 0, 0);

                    if (endDateOnly < today) {
                        toast.error("Past date is now allowed please enter the future date.");
                    }
                }
                if (this.startDate.error) this.startDate.validate();
                if (!this.isFullDate) {
                    if (this.startTime.error || this.endDate.value) this.startTime.validate();
                    if (this.endTime.error) this.endTime.validate();
                }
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
            const fetched = (await getDoctorUnavailabilityNewById(this.staffId, this.id!)).getOrThrow();
            runInAction(() => {
                this.unavailability = fetched;
                this.initialLoadState = DataState.data(undefined);
            });
            this.populateInitData();
        }
        catch (error) {
            const appError = toAppError(error);
            runInAction(() => {
                this.initialLoadState = DataState.error(appError);
            });
        }
    }

    populateInitData() {
        if (this.unavailability) {
            this.reason.set(this.unavailability.reason);
            this.startDate.set(this.unavailability.startDate);
            this.endDate.set(this.unavailability.endDate);
            // Use runInAction for observable mutation
            runInAction(() => {
                this.isFullDate = this.unavailability!.isFullDate;
            });
            if (this.unavailability.isFullDate) {
                this.clearTimeFields();
            } else {
                this.startTime.set(this.unavailability.startTime);
                this.endTime.set(this.unavailability.endTime);
            }
            this.description.set(this.unavailability.description || "");
        }
    }

    private clearTimeFields() {
        this.startTime.clearField(null);
        this.endTime.clearField(null);
    }

    validateForm(): boolean {
        return this.form.validateForm();
    }

    async submitForm() {
        const isValid = this.validateForm();
        if (!isValid) {
            toast.error("Please fix the errors in the form before saving.");
            return;
        }
        try {
            runInAction(() => {
                this.saveState = DataState.loading();
            });

            const upsertRequest = new UpsertDoctorUnavailabilityNewReq({
                id: (this.unavailability as any)?.doctorNonworkingDaysId ?? 0,
                batchId: this.id, // Current item ID is the batchId
                doctorId: this.staffId,
                reason: this.reason.value,
                leaveFromDate: this.startDate.value!,
                leaveToDate: this.endDate.value!,
                isFullDay: this.isFullDate,
                fromTime: this.isFullDate ? null : this.startTime.value,
                toTime: this.isFullDate ? null : this.endTime.value,
                description: this.description.value || null
            });

            logger.debug('upsertRequest:', upsertRequest);

            if (this.isEditMode) {
                (await updateDoctorUnavailabilityNew(this.staffId, this.id!, upsertRequest)).getOrThrow();
            } else {
                (await upsertDoctorUnavailabilityNew(upsertRequest)).getOrThrow();
            }

            runInAction(() => {
                this.saveState = DataState.data(undefined);
            });

            toast.success("Unavailability saved successfully.");
            this.onSave(0);
        }
        catch (error) {
            logger.error("Failed to submit doctor unavailability form", error);
            const appError = toAppError(error);

            runInAction(() => {
                this.saveState = DataState.error(appError);
            });

            toast.error(appError.message, {
                description: appError.description
            });
        }
    }
}
