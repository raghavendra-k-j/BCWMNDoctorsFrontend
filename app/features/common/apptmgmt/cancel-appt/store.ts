import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { ApptCancellationPreview } from "@/domain/appt/models/cancellation-preview";
import { RefundTier } from "@/domain/appt/models/refund-tier";
import { cancelAppointment, getCancellationPreview } from "@/domain/appt/services/apptmgmt-service";
import { CHANGE_REASON_MAX_LENGTH, CHANGE_REASON_MIN_LENGTH } from "@/domain/common/const/consulation-const";
import { errorToast, successToast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { computed, makeObservable, observable, runInAction } from "mobx";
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
    amountEditedReason: FieldState<string>;

    previewState: DataState<ApptCancellationPreview> = DataState.init();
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
            previewState: observable.ref,
            cancelState: observable.ref,

            previewData: computed,
            canCancel: computed,
            cannotCancelReason: computed,
            showRefundInfo: computed,
            canEditRefund: computed,
            displayRefundAmount: computed,
            isEarlyRefund: computed,
            refundPercentage: computed,
            paidAmount: computed,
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
                // Validate against amount paid (after PG fee deduction)
                const maxRefundable = this.previewData?.refundCalculation?.amountAfterPgFee ?? 0;
                if (amount > maxRefundable) {
                    return this.t('cancelAppt.validation.exceedsPayment');
                }
                return null;
            },
        });

        this.amountEditedReason = this.form.field<string>('amountEditedReason', '', {
            validator: (value) => {
                // Required only if custom refund amount is provided
                const customAmount = this.customRefundAmount.value;
                if (customAmount && customAmount.trim() !== '') {
                    if (!value || value.trim() === '') {
                        return this.t('cancelAppt.validation.amountEditedReasonRequired');
                    }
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
    get previewData(): ApptCancellationPreview | null {
        return this.previewState.value ?? null;
    }

    /**
     * Whether the cancellation is allowed based on the cancellation window.
     */
    get canCancel(): boolean {
        return this.previewData?.cancellationWindow.allowed ?? false;
    }

    /**
     * The reason why cancellation is not allowed, if applicable.
     */
    get cannotCancelReason(): string | null {
        return this.previewData?.cancellationWindow.notAllowedMessage ?? null;
    }

    /**
     * Show refund information if payment is done and it's not a free appointment.
     */
    get showRefundInfo(): boolean {
        if (!this.previewData) return false;
        return this.previewData.paymentDone && !this.previewData.freeAppointment;
    }

    /**
     * Whether the staff can edit the refund amount.
     */
    get canEditRefund(): boolean {
        return this.isStaffUser && (this.previewData?.canStaffEditRefundAmount ?? false);
    }

    /**
     * Whether the cancellation is within the early refund window (full refund tier).
     */
    get isEarlyRefund(): boolean {
        const refundTier = this.previewData?.refundCalculation?.refundTier;
        return refundTier?.value === RefundTier.EARLY.value;
    }

    /**
     * The refund percentage based on the cancellation tier.
     */
    get refundPercentage(): number {
        return this.previewData?.refundCalculation?.refundPercentage ?? 0;
    }

    /**
     * The amount paid by the patient.
     */
    get paidAmount(): number {
        return this.previewData?.refundCalculation?.amountPaid ?? 0;
    }

    /**
     * Computes the display refund amount considering staff custom amount.
     */
    get displayRefundAmount(): number {
        if (!this.previewData) return 0;

        // If staff has entered a custom amount, use that
        const customValue = this.customRefundAmount.value;
        if (this.canEditRefund && customValue && customValue.trim() !== '') {
            const custom = parseFloat(customValue);
            if (!isNaN(custom) && custom >= 0) {
                return custom;
            }
        }

        // Otherwise use calculated refund amount from refund calculation
        return this.previewData.refundCalculation?.calculatedRefundAmount ?? 0;
    }
    //#endregion


    //#region Load Context
    async loadContext() {
        try {
            runInAction(() => {
                this.previewState = DataState.loading();
            });

            const result = await getCancellationPreview(this.apptId);
            const ctx = result.getOrThrow();

            runInAction(() => {
                this.previewState = DataState.data(ctx);
            });
        }
        catch (error) {
            logger.error("Error loading cancellation context", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.previewState = DataState.error(appError);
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
                cancellationReason: string;
                customRefundAmount?: number | null;
                amountEditedReason?: string | null;
            } = {
                cancellationReason: this.reason.value,
            };

            // Add staff custom refund if applicable
            if (this.isStaffUser && this.canEditRefund) {
                const customValue = this.customRefundAmount.value;
                if (customValue && customValue.trim() !== '') {
                    const custom = parseFloat(customValue);
                    if (!isNaN(custom) && custom >= 0) {
                        request.customRefundAmount = custom;
                        // Include reason for editing the refund amount
                        const editReason = this.amountEditedReason.value;
                        if (editReason && editReason.trim() !== '') {
                            request.amountEditedReason = editReason;
                        }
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
