import { AppError } from "@/core/error/app-error";
import { DayOfWeek } from "@/domain/common/models/day-of-week";
import { TimeValue } from "@/domain/common/models/time-value";
import { DoctorAvailability } from "@/domain/availability/models/doctor-availability";
import { BreakSlot } from "@/domain/availability/models/break-slot";
import { UpsertDoctorAvailabilityReq } from "@/domain/availability/models/upsert-doctor-availability-models";
import { getDoctorAvailabilityById, upsertDoctorAvailability } from "@/domain/availability/services/doctor-availability-service";
import type { StaffId } from "@/domain/common/types/staff-id";
import { validateDaysOfWeek, validateStartTime, validateEndTime, validateSlotDuration, validateEffectiveFrom, validateEffectiveTo } from "@/domain/validation/doctor-availability-validations";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { FormController } from "@/ui/utils/form-controller";
import { InputValue } from "@/ui/utils/input-value";
import { makeObservable, observable, runInAction, reaction } from "mobx";

type UpsertDoctorAvailabilityStoreProps = {
    id: number | null;
    userId: StaffId;
    onClose: () => void;
    onSave: (id: number) => void;
};

export class UpsertDoctorAvailabilityStore {
    id: number | null = null;
    userId: StaffId;
    onClose: () => void;
    onSave: (id: number) => void;

    availability: DoctorAvailability | null = null;

    // Form controller for better validation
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

    initialLoadState: DataState<undefined> = DataState.init();
    submissionState: DataState<number> = DataState.init();

    constructor(props: UpsertDoctorAvailabilityStoreProps) {
        this.userId = props.userId;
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
        // Register all fields
        this.form.register("daysOfWeek", this.daysOfWeek);
        this.daysOfWeek.validator = (value) => validateDaysOfWeek(value);

        this.form.register("startTime", this.startTime);
        this.startTime.validator = (value) => validateStartTime(value);

        this.form.register("endTime", this.endTime);
        this.endTime.validator = (value) => validateEndTime(value, this.startTime.value);

        this.form.register("slotDuration", this.slotDuration);
        this.slotDuration.validator = (value) => validateSlotDuration(value);

        this.form.register("effectiveFrom", this.effectiveFrom);
        this.effectiveFrom.validator = (value) => validateEffectiveFrom(value);

        this.form.register("effectiveTo", this.effectiveTo);
        this.effectiveTo.validator = (value) => validateEffectiveTo(value, this.effectiveFrom.value);

        // Non-validated fields (optional or boolean)
        this.form.register("breakSlots", this.breakSlots);
        this.form.register("isRecurring", this.isRecurring);
        this.form.register("isActive", this.isActive);
    }

    setupFormReactions() {
        // Revalidate endTime when startTime changes
        reaction(
            () => this.startTime.value,
            () => {
                if (this.endTime.error) {
                    this.endTime.validate();
                }
            }
        );

        // Revalidate effectiveTo when effectiveFrom changes
        reaction(
            () => this.effectiveFrom.value,
            () => {
                if (this.effectiveTo.error) {
                    this.effectiveTo.validate();
                }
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
            const fetched = (await getDoctorAvailabilityById(this.id!)).getOrThrow();
            runInAction(() => {
                this.availability = fetched;
                this.initialLoadState = DataState.data(undefined);
            });
            this.populateInitData();
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.initialLoadState = DataState.error(appError);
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
        }
    }

    async submitForm() {
        const isValid = this.validateForm();
        if (!isValid) {
            toast.error("Please fix the errors in the form");
            return;
        }
        try {
            this.submissionState = DataState.loading();
            const upsertRequest = new UpsertDoctorAvailabilityReq({
                id: this.id,
                userId: this.userId,
                daysOfWeek: this.daysOfWeek.value,
                startTime: this.startTime.value!,
                endTime: this.endTime.value!,
                slotDuration: this.slotDuration.value!,
                breakSlots: this.breakSlots.value,
                isRecurring: this.isRecurring.value,
                effectiveFrom: this.effectiveFrom.value!,
                effectiveTo: this.effectiveTo.value!,
                isActive: this.isActive.value,
            });
            const savedId = (await upsertDoctorAvailability(upsertRequest)).getOrThrow();
            this.submissionState = DataState.data(savedId);
            toast.success("Online hours saved successfully.");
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
