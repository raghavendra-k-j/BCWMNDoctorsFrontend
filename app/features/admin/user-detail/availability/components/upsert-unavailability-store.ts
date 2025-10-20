import { AppError } from "@/core/error/app-error";
import { NonWorkingDayItem, NonWorkingDayType, RecurrenceType, type NonWorkingDayId } from "@/domain/usermgmt/models/non-working-day-models";
import { getUserNonWorkingDayById, upsertUserNonWorkingDay } from "@/domain/availability/services/availability-service";
import { validateDate, validateType, validateRecurrenceType, validateDescription } from "@/domain/validation/user-unavailability-validations";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { makeObservable, observable, runInAction } from "mobx";
import { toast } from "sonner";
import type { UserId } from "@/domain/common/types/user-id";

type UpsertUserUnavailabilityStoreParams = {
    id: NonWorkingDayId | null;
    userId: UserId;
    onClose: () => void;
    onSave: (id: NonWorkingDayId) => void;
};

export class UpsertUserUnavailabilityStore {
    id: NonWorkingDayId | null = null;
    userId: UserId;
    onClose: () => void;
    onSave: (id: NonWorkingDayId) => void;

    nonWorkingDayItem: NonWorkingDayItem | null = null;

    date = new InputValue<Date | null>(null);
    type = new InputValue<NonWorkingDayType | null>(null);
    recurrenceType = new InputValue<RecurrenceType | null>(RecurrenceType.NONE);
    description = new InputValue<string>("");

    initialLoadState: DataState<undefined> = DataState.init();
    submissionState: DataState<NonWorkingDayId> = DataState.init();

    constructor({ id, userId, onClose, onSave }: UpsertUserUnavailabilityStoreParams) {
        this.id = id;
        this.userId = userId;
        this.onClose = onClose;
        this.onSave = onSave;
        makeObservable(this, {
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
            const nonWorkingDayData = (await getUserNonWorkingDayById(this.id!)).getOrThrow();
            runInAction(() => {
                this.nonWorkingDayItem = nonWorkingDayData;
                // Populate form fields
                this.date.set(nonWorkingDayData.date);
                this.type.set(nonWorkingDayData.type);
                this.recurrenceType.set(nonWorkingDayData.recurrenceType);
                this.description.set(nonWorkingDayData.description);
                this.initialLoadState = DataState.data(undefined);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            this.initialLoadState = DataState.error(appError);
        }
    }

    initializeFormValidators() {
        this.date.validator = (value) => validateDate(value);
        this.type.validator = (value) => validateType(value);
        this.recurrenceType.validator = (value) => validateRecurrenceType(value);
        this.description.validator = (value) => validateDescription(value);
    }

    validateForm(): boolean {
        const fields: InputValue<any>[] = [this.date, this.type, this.recurrenceType, this.description];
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
            const savedId = (await upsertUserNonWorkingDay({
                id: this.id,
                userId: this.userId,
                date: this.date.value!,
                type: this.type.value!,
                recurrenceType: this.recurrenceType.value!,
                description: this.description.value
            })).getOrThrow();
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
