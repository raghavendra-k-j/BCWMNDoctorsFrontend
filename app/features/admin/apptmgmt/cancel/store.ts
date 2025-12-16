import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { CancellationContext } from "@/domain/appt/models/cancellation-context";
import { cancelAppointment, getCancellationContext } from "@/domain/appt/services/apptmgmt-service";
import { CHANGE_REASON_MAX_LENGTH, CHANGE_REASON_MIN_LENGTH } from "@/domain/common/const/consulation-const";
import { errorToast, successToast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";


//#region Types
export type CancelApptStoreProps = {
    t: TFunction;
    apptId: string;
    isStaffUser: boolean;
    onAppointmentCancelled: () => void;
    onClose: () => void;
}
//#endregion


//#region Context and Hooks
export const CancelApptContext = createContext<CancelApptStore | null>(null);
export const useCancelApptStore = () => {
    const store = useContext(CancelApptContext);
    if (!store) {
        throw new Error("useCancelApptStore must be used within a CancelApptContext.Provider");
    }
    return store;
};
//#endregion


//#region Store
export class CancelApptStore {

    //#region Properties
    t: TFunction;
    apptId: string;
    isStaffUser: boolean;
    onAppointmentCancelled: () => void;
    onClose: () => void;

    readonly form = new FieldsController();
    reason: FieldState<string>;
    customRefundAmount: FieldState<string>;

    contextState: DataState<CancellationContext> = DataState.init();
    cancelState: DataState<void> = DataState.init();
    //#endregion


    //#region Constructor
    constructor(props: CancelApptStoreProps) {
        this.t = props.t;
        this.apptId = props.apptId;
        this.isStaffUser = props.isStaffUser;
        this.onAppointmentCancelled = props.onAppointmentCancelled;
        this.onClose = props.onClose;

        makeObservable(this, {
            contextState: observable.ref,
            cancelState: observable.ref,

            context: computed,
            canCancel: computed,
            cannotCancelReason: computed,
            showRefundInfo: computed,
            canEditRefund: computed,
            displayRefundAmount: computed,
        });

        // Initialize form fields
        this.reason = this.form.field<string>('reason', '', {
            validator: (value) => {
                if (!value || value.trim() === '') {
                    return this.t('cancelAppt.validation.reasonRequired');
                }
                if (value.length < CHANGE_REASON_MIN_LENGTH) {
                    return this.t('cancelAppt.validation.reasonMinLength', { min: CHANGE_REASON_MIN_LENGTH });
                }
                if (value.length > CHANGE_REASON_MAX_LENGTH) {
                    return this.t('cancelAppt.validation.reasonMaxLength', { max: CHANGE_REASON_MAX_LENGTH });
                }
                return null;
            },
        });

        this.customRefundAmount = this.form.field<string>('customRefundAmount', '', {
            validator: (value) => {
                if (!value || value.trim() === '') return null; // Optional field
                const amount = parseFloat(value);
                if (isNaN(amount)) {
                    return this.t('cancelAppt.validation.invalidAmount');
                }
                if (amount < 0) {
                    return this.t('cancelAppt.validation.negativeAmount');
                }
                if (this.context && amount > (this.context.paymentAmount ?? 0)) {
                    return this.t('cancelAppt.validation.exceedsPayment');
                }
                return null;
            },
        });
    }
    //#endregion


    //#region Lifecycle
    mount() {
        this.loadContext();
    }

    unmount() {
        // Cleanup resources if needed
    }
    //#endregion


    //#region Computed Properties
    get context(): CancellationContext | null {
        return this.contextState.value ?? null;
    }

    get canCancel(): boolean {
        return this.context?.canCancel ?? false;
    }

    get cannotCancelReason(): string | null {
        return this.context?.cannotCancelReason ?? null;
    }

    get showRefundInfo(): boolean {
        if (!this.context) return false;
        return this.context.hasPayment && !this.context.freeAppointment;
    }

    get canEditRefund(): boolean {
        return this.isStaffUser && (this.context?.staffCanEditRefund ?? false);
    }

    /**
     * Computes the display refund amount considering staff custom amount.
     */
    get displayRefundAmount(): number {
        if (!this.context) return 0;

        // If staff has entered a custom amount, use that
        const customValue = this.customRefundAmount.value;
        if (this.canEditRefund && customValue && customValue.trim() !== '') {
            const custom = parseFloat(customValue);
            if (!isNaN(custom) && custom >= 0) {
                return custom;
            }
        }

        // Otherwise use computed value from context
        return this.context.finalRefundAmount ?? 0;
    }
    //#endregion


    //#region Load Context
    async loadContext() {
        try {
            runInAction(() => {
                this.contextState = DataState.loading();
            });

            const result = await getCancellationContext(this.apptId);
            const ctx = result.getOrThrow();

            runInAction(() => {
                this.contextState = DataState.data(ctx);
            });
        }
        catch (error) {
            logger.error("Error loading cancellation context", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.contextState = DataState.error(appError);
            });
            errorToast(appError.message, {
                description: appError.description,
            });
        }
    }
    //#endregion


    //#region Submit Cancellation
    validateForm(): boolean {
        return this.form.validateForm();
    }

    async submitCancellation(): Promise<void> {
        if (!this.validateForm()) {
            return;
        }

        try {
            runInAction(() => {
                this.cancelState = DataState.loading();
            });

            // Build request with optional staff custom refund
            const request: {
                reason: string;
                customRefundAmount?: number | null;
            } = {
                reason: this.reason.value,
            };

            // Add staff custom refund if applicable
            if (this.isStaffUser && this.canEditRefund) {
                const customValue = this.customRefundAmount.value;
                if (customValue && customValue.trim() !== '') {
                    const custom = parseFloat(customValue);
                    if (!isNaN(custom) && custom >= 0) {
                        request.customRefundAmount = custom;
                    }
                }
            }

            const result = await cancelAppointment(this.apptId, request);
            result.getOrThrow();

            runInAction(() => {
                this.cancelState = DataState.data(undefined);
            });

            const successKey = this.isStaffUser ? 'cancelAppt.staff.success' : 'cancelAppt.patient.success';
            successToast(this.t(successKey));
            this.onAppointmentCancelled();
        }
        catch (error) {
            logger.error("Error cancelling appointment", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.cancelState = DataState.error(appError);
            });
            errorToast(appError.message, {
                description: appError.description,
            });
        }
    }
    //#endregion
}
//#endregion
