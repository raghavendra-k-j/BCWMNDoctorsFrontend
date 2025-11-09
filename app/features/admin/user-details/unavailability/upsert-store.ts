import { AppError } from "@/core/error/app-error";
import { DoctorUnavailability } from "@/domain/availability/models/doctor-unavailability";
import { UpsertDoctorUnavailabilityReq } from "@/domain/availability/models/upsert-doctor-unavailability-models";
import { getDoctorUnavailabilityById, upsertDoctorUnavailability } from "@/domain/availability/services/doctor-availability-service";
import type { StaffId } from "@/domain/common/types/staff-id";
import { validateUnavailabilityDate, validateUnavailabilityReason } from "@/domain/validation/doctor-availability-validation";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { makeObservable, observable, runInAction } from "mobx";


type UpsertDoctorUnavailabilityStoreProps = {
    id: number | null;
    userId: StaffId;
    onClose: () => void;
    onSave: (id: number) => void;
};

export class UpsertDoctorUnavailabilityStore {
    id: number | null = null;
    userId: StaffId;
    onClose: () => void;
    onSave: (id: number) => void;

    unavailability: DoctorUnavailability | null = null;

    date = new InputValue<Date | null>(null);
    reason = new InputValue<string>("");

    initialLoadState: DataState<undefined> = DataState.init();
    saveState: DataState<number> = DataState.init();

    constructor(props: UpsertDoctorUnavailabilityStoreProps) {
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
        this.date.validator = (value) => validateUnavailabilityDate(value);
        this.reason.validator = (value) => validateUnavailabilityReason(value);
    }

    validateForm(): boolean {
        const fields: InputValue<any>[] = [];
        if (!this.isEditMode) {
            fields.push(this.date);
        }
        fields.push(this.reason);
        return validateInputValues(fields);
    }

    async loadInitialData() {
        try {
            runInAction(() => {
                this.initialLoadState = DataState.loading();
            });
            if (this.isEditMode) {
                const fetched = (await getDoctorUnavailabilityById(this.id!)).getOrThrow();
                this.unavailability = fetched;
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
        if (this.unavailability) {
            this.date.value = this.unavailability.date;
            this.reason.value = this.unavailability.reason;
        }
    }


    async submitForm() {
        const isValid = this.validateForm();
        if (!isValid) {
            toast.error("Please fix the errors in the form before saving.");
            return;
        }
        try {
            this.saveState = DataState.loading();
            const upsertRequest = new UpsertDoctorUnavailabilityReq({
                id: this.id,
                userId: this.userId,
                date: this.date.value!,
                reason: this.reason.value,
            });
            const savedId = (await upsertDoctorUnavailability(upsertRequest)).getOrThrow();
            this.saveState = DataState.data(savedId);
            toast.success("Offline hours saved successfully.");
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