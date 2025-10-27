import { AppError } from "@/core/error/app-error";
import { DayOfWeek } from "@/domain/common/models/day-of-week";
import { TimeValue } from "@/domain/common/models/time-value";
import { BreakSlot, BreakSlotItem, DoctorAvailability } from "@/domain/availability/models/doctor-availability";
import { UpsertDoctorAvailabilityReq } from "@/domain/availability/models/upsert-doctor-availability-models";
import { getDoctorAvailabilityById, upsertDoctorAvailability } from "@/domain/availability/services/doctor-availability-service";
import type { UserId } from "@/domain/common/types/user-id";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { makeObservable, observable, runInAction } from "mobx";

type UpsertDoctorAvailabilityStoreProps = {
    id: number | null;
    userId: UserId;
    onClose: () => void;
    onSave: (id: number) => void;
};

export class UpsertDoctorAvailabilityStore {
    id: number | null = null;
    userId: UserId;
    onClose: () => void;
    onSave: (id: number) => void;

    availability: DoctorAvailability | null = null;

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
    saveState: DataState<number> = DataState.init();

    constructor(props: UpsertDoctorAvailabilityStoreProps) {
        this.userId = props.userId;
        this.id = props.id;
        this.onClose = props.onClose;
        this.onSave = props.onSave;
        makeObservable(this, {
            initialLoadState: observable.ref,
            saveState: observable.ref,
        });
        this.initializeFormValidators();
    }

    get isEditMode(): boolean {
        return this.id !== null;
    }

    initializeFormValidators() {
        this.daysOfWeek.validator = (value) => {
            if (!value || value.length === 0) {
                return "Please select at least one day";
            }
            return null;
        };
        this.startTime.validator = (value) => {
            if (!value) {
                return "Start time is required";
            }
            return null;
        };
        this.endTime.validator = (value) => {
            if (!value) {
                return "End time is required";
            }
            return null;
        };
        this.slotDuration.validator = (value) => {
            if (!value || value <= 0) {
                return "Slot duration must be greater than 0";
            }
            return null;
        };
        this.effectiveFrom.validator = (value) => {
            if (!value) {
                return "Effective from date is required";
            }
            return null;
        };
        this.effectiveTo.validator = (value) => {
            if (!value) {
                return "Effective to date is required";
            }
            if (this.effectiveFrom.value && value < this.effectiveFrom.value) {
                return "Effective to must be after effective from";
            }
            return null;
        };
    }

    validateForm(): boolean {
        const fields: InputValue<any>[] = [
            this.daysOfWeek,
            this.startTime,
            this.endTime,
            this.slotDuration,
            this.effectiveFrom,
            this.effectiveTo,
        ];
        return validateInputValues(fields);
    }

    async loadInitialData() {
        try {
            runInAction(() => {
                this.initialLoadState = DataState.loading();
            });
            if (this.isEditMode) {
                const fetched = (await getDoctorAvailabilityById(this.id!)).getOrThrow();
                this.availability = fetched;
            }
            runInAction(() => {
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
            this.daysOfWeek.value = this.availability.daysOfWeek;
            this.startTime.value = this.availability.startTime;
            this.endTime.value = this.availability.endTime;
            this.slotDuration.value = this.availability.slotDuration;
            this.breakSlots.value = this.availability.breakSlots;
            this.isRecurring.value = this.availability.isRecurring;
            this.effectiveFrom.value = this.availability.effectiveFrom;
            this.effectiveTo.value = this.availability.effectiveTo;
            this.isActive.value = this.availability.isActive;
        }
    }

    async submitForm() {
        const isValid = this.validateForm();
        if (!isValid) {
            toast.error("Please fix the errors in the form");
            return;
        }
        try {
            this.saveState = DataState.loading();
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
            this.saveState = DataState.data(savedId);
            toast.success(`Saved successfully`);
            this.onSave(savedId);
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            this.saveState = DataState.error(appError);
            toast.error(appError.message, {
                description: appError.description
            });
        }
    }
}
