import { AppError } from "@/core/error/app-error";
import { BreakSlot } from "@/domain/availability/models/break-slot";
import { DoctorAvailability } from "@/domain/availability/models/doctor-availability";
import { UpsertDoctorAvailabilityReq } from "@/domain/availability/models/upsert-doctor-availability-models";
import { upsertDoctorAvailability } from "@/domain/availability/services/doctor-availability-service";
import { DayOfWeek } from "@/domain/common/models/day-of-week";
import { TimeValue } from "@/domain/common/models/time-value";
import type { StaffId } from "@/domain/common/types/staff-id";
import {
    validateBufferTime,
    validateDaysOfWeek,
    validateEffectiveFrom,
    validateEffectiveTo,
    validateEndTime,
    validateSlotDuration,
    validateStartTime
} from "@/domain/validation/doctor-availability-validations";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { FormController } from "@/ui/utils/form-controller";
import { InputValue } from "@/ui/utils/input-value";
import { makeObservable, observable, reaction, runInAction } from "mobx";

type UpsertDoctorAvailabilityStoreProps = {
    id: number | null;
    staffId: string;
    onClose: () => void;
    onSave: (id: number) => void;
};

export class UpsertDoctorAvailabilityStore {
    id: number | null = null;
    staffId: StaffId;
    onClose: () => void;
    onSave: (id: number) => void;

    availability: DoctorAvailability | null = null;

    form = new FormController();

    daysOfWeek = new InputValue<DayOfWeek[]>([]);
    startTime = new InputValue<TimeValue | null>(null);
    endTime = new InputValue<TimeValue | null>(null);
    slotDuration = new InputValue<number | null>(null);
    breakSlots = new InputValue<BreakSlot[]>([]);
    isRecurring = new InputValue<boolean>(true);
    effectiveFrom = new InputValue<Date | null>(null);
    effectiveTo = new InputValue<Date | null>(null);
    isActive = new InputValue<boolean>(true);

    /** ⭐ NEW FIELD */
    generateSlotsOnHolidays = new InputValue<boolean>(false);
    bufferTime = new InputValue<number | null>(null);

    initialLoadState: DataState<undefined> = DataState.init();
    submissionState: DataState<number> = DataState.init();

    constructor(props: UpsertDoctorAvailabilityStoreProps) {
        this.staffId = props.staffId;
        this.id = props.id;
        this.onClose = props.onClose;
        this.onSave = props.onSave;

        makeObservable(this, {
            initialLoadState: observable.ref,
            submissionState: observable.ref,
        });

        this.initFormSchema();
        this.setupFormReactions();
    }

    get isEditMode(): boolean {
        return this.id !== null;
    }

    initFormSchema() {
        this.form.register("daysOfWeek", this.daysOfWeek);
        this.daysOfWeek.validator = validateDaysOfWeek;

        this.form.register("startTime", this.startTime);
        this.startTime.validator = (value) => validateStartTime(value, this.effectiveFrom.value, this.effectiveTo.value);

        this.form.register("endTime", this.endTime);
        this.endTime.validator = (value) => validateEndTime(value, this.startTime.value);

        this.form.register("slotDuration", this.slotDuration);
        this.slotDuration.validator = validateSlotDuration;

        this.form.register("effectiveFrom", this.effectiveFrom);
        this.effectiveFrom.validator = validateEffectiveFrom;

        this.form.register("effectiveTo", this.effectiveTo);
        this.effectiveTo.validator = (value) => validateEffectiveTo(value, this.effectiveFrom.value);

        this.form.register("breakSlots", this.breakSlots);
        this.form.register("isRecurring", this.isRecurring);
        this.form.register("isActive", this.isActive);

        /** ⭐ NEW FIELD — Registered */
        this.form.register("generateSlotsOnHolidays", this.generateSlotsOnHolidays);

        /** ⭐ BUFFER TIME FIELD — Registered */
        this.form.register("bufferTime", this.bufferTime);
        this.bufferTime.validator = validateBufferTime;
    }

    setupFormReactions() {
        reaction(
            () => this.startTime.value,
            () => {
                if (this.endTime.error) this.endTime.validate();
            }
        );

        reaction(
            () => this.effectiveFrom.value,
            () => {
                if (this.effectiveTo.error) this.effectiveTo.validate();
                if (this.startTime.error || this.effectiveFrom.value) this.startTime.validate();
            }
        );

        reaction(
            () => this.effectiveTo.value,
            () => {
                if (this.startTime.error || this.effectiveTo.value) this.startTime.validate();
            }
        );
    }

    validateForm(): boolean {
        return this.form.validateForm();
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


            runInAction(() => {
                this.initialLoadState = DataState.data(undefined);
            });

            this.populateInitData();
        } catch (e) {
            const error = AppError.fromAny(e);
            runInAction(() => {
                this.initialLoadState = DataState.error(error);
            });
        }
    }

    populateInitData() {
        if (this.availability) {
            this.daysOfWeek.set(this.availability.daysOfWeek);
            this.startTime.set(this.availability.startTime);
            this.endTime.set(this.availability.endTime);
            this.slotDuration.set(this.availability.slotDuration);
            this.breakSlots.set(this.availability.breakSlots);
            this.isRecurring.set(this.availability.isRecurring);
            this.effectiveFrom.set(this.availability.effectiveFrom);
            this.effectiveTo.set(this.availability.effectiveTo);
            this.isActive.set(this.availability.isActive);

            /** ⭐ NEW FIELD — Default false if undefined */
            this.generateSlotsOnHolidays.set(
                this.availability.generateSlotsOnHolidays ?? false
            );

            /** ⭐ BUFFER TIME FIELD — Default 0 if undefined */
            this.bufferTime.set(this.availability.bufferTime ?? 0);
        }
    }

    async submitForm() {
        if (!this.validateForm()) {
            toast.error("Please fix the errors in the form");
            return;
        }

        try {
            this.submissionState = DataState.loading();

            const req = new UpsertDoctorAvailabilityReq({
                id: this.id,
                userId: this.staffId,
                daysOfWeek: this.daysOfWeek.value,
                startTime: this.startTime.value!,
                endTime: this.endTime.value!,
                slotDuration: this.slotDuration.value!,
                breakSlots: this.breakSlots.value,
                isRecurring: this.isRecurring.value,
                effectiveFrom: this.effectiveFrom.value!,
                effectiveTo: this.effectiveTo.value!,
                isActive: this.isActive.value,

                /** ⭐ NEW FIELD */
                generateSlotsOnHolidays: this.generateSlotsOnHolidays.value,

                /** ⭐ BUFFER TIME FIELD */
                bufferTime: this.bufferTime.value ?? 0,
            });

            const savedId = (await upsertDoctorAvailability(req)).getOrThrow();

            this.submissionState = DataState.data(savedId);
            toast.success("Availability saved successfully.");
            this.onSave(savedId);
        } catch (e) {
            const error = AppError.fromAny(e);
            this.submissionState = DataState.error(error);
            toast.error(error.message, { description: error.description });
        }
    }
}
