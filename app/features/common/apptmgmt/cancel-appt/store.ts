import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { formatLeadTimeDuration } from "@/features/shared/utils/time-format";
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
            displayRefundAmount: computed,
            isFullRefund: computed,
            refundPercentage: computed,
            paidAmount: computed,
            netAmount: computed,
            isBelowMinThreshold: computed,
            minRefundThreshold: computed,
            earlyRefundPercentage: computed,
            lateRefundPercentage: computed,
            refundTier: computed,
            calculatedRefundAmount: computed,
            hasRefundDifference: computed,
            earlyRefundCutoffTime: computed,
            earlyRefundCutoffHours: computed,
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
     * If the backend provides a message, uses that.
     * Otherwise, generates a user-friendly message based on timing data using translations.
     */
    get cannotCancelReason(): string | null {
        const cancellationWindow = this.previewData?.cancellationWindow;

        if (!cancellationWindow) {
            return null;
        }

        // Use backend-provided message if available
        if (cancellationWindow.notAllowedMessage) {
            return cancellationWindow.notAllowedMessage;
        }

        const prefix = this.isStaffUser ? 'cancelAppt.staff' : 'cancelAppt.patient';
        const { deadline, wrtDateTime, leadTimeMinutes } = cancellationWindow;

        // Generate message based on timing data
        if (deadline && wrtDateTime) {
            // Check if deadline has passed
            if (wrtDateTime > deadline) {
                if (leadTimeMinutes !== undefined && leadTimeMinutes > 0) {
                    const leadTime = formatLeadTimeDuration(leadTimeMinutes);
                    return this.t(`${prefix}.blocked.deadlinePassed`, { leadTime });
                }
                return this.t(`${prefix}.blocked.description`);
            }
        }

        // If we have lead time info
        if (leadTimeMinutes && leadTimeMinutes > 0) {
            const leadTime = formatLeadTimeDuration(leadTimeMinutes);
            return this.t(`${prefix}.blocked.leadTimeRequired`, { leadTime });
        }

        return null;
    }

    /**
     * Show refund information if payment is received and it's not a free appointment.
     */
    get showRefundInfo(): boolean {
        if (!this.previewData) return false;
        const payment = this.previewData.payment;
        return !this.previewData.isFreeAppointment && (payment?.isPaymentReceived ?? false);
    }

    /**
     * Whether the cancellation qualifies for full refund (EARLY or FULL_REFUND tier).
     */
    get isFullRefund(): boolean {
        const refundTier = this.previewData?.payment?.refundCalculation?.refundTier;
        if (!refundTier) return false;
        return refundTier.value === RefundTier.EARLY.value || refundTier.value === RefundTier.FULL_REFUND.value;
    }

    /**
     * The refund percentage based on the cancellation tier.
     */
    get refundPercentage(): number {
        return this.previewData?.payment?.refundCalculation?.refundPercentage ?? 0;
    }

    /**
     * The total amount paid by the patient.
     */
    get paidAmount(): number {
        return this.previewData?.payment?.totalAmount ?? 0;
    }

    /**
     * The PG fee deducted from the payment.
     */
    get pgFee(): number {
        return this.previewData?.payment?.pgFee ?? 0;
    }

    /**
     * The net amount after PG fee deduction (refundable base amount).
     */
    get netAmount(): number {
        return this.previewData?.payment?.netAmount ?? 0;
    }

    /**
     * The final refund amount to be processed.
     */
    get displayRefundAmount(): number {
        return this.previewData?.payment?.refundCalculation?.refundAmount ?? 0;
    }

    /**
     * Whether the calculated refund is below the minimum threshold.
     * If true, no refund will be processed.
     */
    get isBelowMinThreshold(): boolean {
        return this.previewData?.payment?.refundCalculation?.isBelowMinRefundThreshold ?? false;
    }

    /**
     * The minimum refund processing threshold amount.
     */
    get minRefundThreshold(): number {
        return this.previewData?.payment?.refundCalculation?.minRefundProcessingThreshold ?? 0;
    }

    /**
     * The refund percentage for early cancellations.
     */
    get earlyRefundPercentage(): number {
        return this.previewData?.payment?.refundCalculation?.policyInfo?.earlyPercentage ?? 0;
    }

    /**
     * The refund percentage for late cancellations.
     */
    get lateRefundPercentage(): number {
        return this.previewData?.payment?.refundCalculation?.policyInfo?.latePercentage ?? 0;
    }

    /**
     * The refund tier for the current cancellation.
     */
    get refundTier(): RefundTier | null {
        return this.previewData?.payment?.refundCalculation?.refundTier ?? null;
    }

    /**
     * The calculated refund amount before any adjustments (e.g., before threshold check).
     */
    get calculatedRefundAmount(): number {
        return this.previewData?.payment?.refundCalculation?.calculatedRefundAmount ?? 0;
    }

    /**
     * Whether the calculated refund differs from the final refund amount.
     * True when refund is reduced (e.g., due to minimum threshold).
     */
    get hasRefundDifference(): boolean {
        return this.calculatedRefundAmount !== this.displayRefundAmount;
    }

    /**
     * The cutoff time for early/full refund eligibility.
     */
    get earlyRefundCutoffTime(): Date | null {
        return this.previewData?.payment?.refundCalculation?.earlyRefundCutoffTime ?? null;
    }

    /**
     * The cutoff hours before appointment for early refund eligibility.
     */
    get earlyRefundCutoffHours(): number {
        const minutes = this.previewData?.payment?.refundCalculation?.earlyRefundCutoffMinutes ?? 0;
        return Math.floor(minutes / 60);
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

            // Simplified request - only reason required
            const request = {
                reason: this.reason.value,
            };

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
