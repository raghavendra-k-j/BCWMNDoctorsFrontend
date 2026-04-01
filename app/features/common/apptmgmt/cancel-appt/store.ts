import type { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { APPT_CANCELLATION_REASON_CODES } from "@/domain/appt/const/cancellation-reason-codes";
import type { ApptRefundPolicy } from "@/domain/appt/models/appt-refund-policy";
import { ApptRefundPolicyType } from "@/domain/appt/models/appt-refund-policy-type";
import type { CancellationReasonInfo, ApptCancellationPreview } from "@/domain/appt/models/cancellation-preview";
import type { ApptCancellationRestriction } from "@/domain/appt/models/appt-cancellation-restriction";
import type { CancellationReq } from "@/domain/appt/models/appt-upsert-models";
import { cancelAppointment, getCancellationPreview } from "@/domain/appt/services/apptmgmt-service";
import { CHANGE_REASON_MAX_LENGTH } from "@/domain/common/const/consulation-const";
import { formatLeadTimeDuration } from "@/features/shared/utils/time-format";
import { ApiError } from "@/infra/api/api-error";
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

export type CancelBlockedInfo = {
    kind: 'window' | 'meeting' | 'participantRestriction' | 'unknown';
    title?: string;
    description: string;
    helperText?: string;
    iconKind: 'clock' | 'video' | 'info';
}

export type RefundViewMode = 'none' | 'timeBased' | 'fixedPercentage' | 'custom';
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


//#region Helpers
function roundCurrency(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
}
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
    selectedReasonField: FieldState<CancellationReasonInfo | null>;
    reasonComment: FieldState<string>;
    customRefundAmount: FieldState<string>;

    previewState: DataState<ApptCancellationPreview> = DataState.init();
    cancelState: DataState<void> = DataState.init();
    previewErrorBlockedInfo: CancelBlockedInfo | null = null;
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
            previewErrorBlockedInfo: observable.ref,

            previewData: computed,
            availableReasons: computed,
            selectedReason: computed,
            selectedReasonCode: computed,
            selectedReasonLabel: computed,
            selectedRefundPolicy: computed,
            selectedRefundPolicyType: computed,
            showReasonSelector: computed,
            showReasonSummary: computed,
            blockedInfo: computed,
            canCancel: computed,
            showRefundInfo: computed,
            refundViewMode: computed,
            showCustomRefundInput: computed,
            parsedCustomRefundAmount: computed,
            paidAmount: computed,
            pgFee: computed,
            netAmount: computed,
            fixedPercentageAbsorbsPgFee: computed,
            fixedPercentageProcessingFeeAmount: computed,
            fixedPercentageNetRefundableAmount: computed,
            fixedPercentageCancellationChargesAmount: computed,
            refundPercentage: computed,
            refundBaseAmount: computed,
            calculatedRefundAmount: computed,
            displayRefundAmount: computed,
            minRefundThreshold: computed,
            isBelowMinThreshold: computed,
            hasRefundDifference: computed,
            earlyRefundPercentage: computed,
            lateRefundPercentage: computed,
            earlyRefundCutoffTime: computed,
            earlyRefundCutoffHours: computed,
            shouldShowTimeBasedPolicy: computed,

            setSelectedReason: action,
        });

        this.selectedReasonField = this.form.field<CancellationReasonInfo | null>('selectedReason', null, {
            validator: (value) => {
                if (!value) {
                    return this.t('cancelAppt.validation.reasonCodeRequired');
                }
                return null;
            },
        });

        this.reasonComment = this.form.field<string>('reason', '', {
            validator: (value) => {
                const trimmed = value?.trim() || '';
                if (!trimmed) {
                    return this.t('cancelAppt.validation.reasonRequired');
                }
                if (trimmed.length > CHANGE_REASON_MAX_LENGTH) {
                    return this.t('cancelAppt.validation.reasonMaxLength', { max: CHANGE_REASON_MAX_LENGTH });
                }
                return null;
            },
        });

        this.customRefundAmount = this.form.conditionalField<string>('customRefundAmount', {
            initialValue: '',
            validator: (value) => {
                if (!value || value.trim() === '') {
                    return this.t('cancelAppt.validation.invalidAmount');
                }

                const num = parseFloat(value);
                if (Number.isNaN(num)) {
                    return this.t('cancelAppt.validation.invalidAmount');
                }
                if (num < 0) {
                    return this.t('cancelAppt.validation.negativeAmount');
                }
                if (num > this.paidAmount) {
                    return this.t('cancelAppt.validation.exceedsPayment');
                }
                return null;
            },
        }).when(() => this.showCustomRefundInput);
    }
    //#endregion


    //#region Lifecycle
    mount() {
        this.loadContext();
    }

    unmount() {
        // No-op for now
    }
    //#endregion


    //#region Computed Properties
    get previewData(): ApptCancellationPreview | null {
        return this.previewState.value ?? null;
    }

    get availableReasons(): CancellationReasonInfo[] {
        return this.previewData?.cancellationReasons ?? [];
    }

    get selectedReason(): CancellationReasonInfo | null {
        return this.selectedReasonField.value ?? null;
    }

    get selectedReasonCode(): string | null {
        return this.selectedReason?.reasonCode ?? null;
    }

    get selectedReasonLabel(): string | null {
        return this.selectedReason?.label ?? null;
    }

    get selectedRefundPolicy(): ApptRefundPolicy | null {
        return this.selectedReason?.refundPolicy ?? null;
    }

    get selectedRefundPolicyType(): ApptRefundPolicyType | null {
        return this.selectedRefundPolicy?.type ?? null;
    }

    get showReasonSelector(): boolean {
        if (this.availableReasons.length === 0) {
            return false;
        }
        if (this.isStaffUser) {
            return true;
        }
        return this.availableReasons.length > 1;
    }

    get showReasonSummary(): boolean {
        return !this.showReasonSelector && this.selectedReason !== null;
    }

    get blockedInfo(): CancelBlockedInfo | null {
        if (this.previewErrorBlockedInfo) {
            return this.previewErrorBlockedInfo;
        }

        if (!this.previewData) {
            return null;
        }

        if (this.previewData.restriction) {
            return this.mapRestrictionToBlockedInfo(this.previewData.restriction);
        }

        if (!this.previewData.cancellationWindow.allowed) {
            return {
                kind: 'window',
                description: this.buildWindowBlockedDescription(),
                iconKind: 'clock',
            };
        }

        if (this.availableReasons.length === 0) {
            return {
                kind: 'unknown',
                title: this.t('cancelAppt.common.blocked.unavailableTitle'),
                description: this.t('cancelAppt.common.blocked.unavailableDescription'),
                iconKind: 'info',
            };
        }

        return null;
    }

    get canCancel(): boolean {
        return this.previewState.isLoaded && this.blockedInfo === null && this.selectedReason !== null;
    }

    get showRefundInfo(): boolean {
        if (!this.previewData) {
            return false;
        }
        const payment = this.previewData.payment;
        return !this.previewData.isFreeAppointment && Boolean(payment?.isPaymentReceived);
    }

    get refundViewMode(): RefundViewMode {
        if (!this.showRefundInfo) {
            return 'none';
        }
        if (this.selectedRefundPolicyType === ApptRefundPolicyType.FIXED_PERCENTAGE) {
            return 'fixedPercentage';
        }
        if (this.selectedRefundPolicyType === ApptRefundPolicyType.CUSTOM_FIXED_AMOUNT) {
            return 'custom';
        }
        return 'timeBased';
    }

    get showCustomRefundInput(): boolean {
        return this.isStaffUser && this.refundViewMode === 'custom';
    }

    get parsedCustomRefundAmount(): number | null {
        if (!this.showCustomRefundInput) {
            return null;
        }
        const value = this.customRefundAmount.value;
        if (!value || value.trim() === '') {
            return null;
        }

        const parsed = parseFloat(value);
        return Number.isNaN(parsed) ? null : parsed;
    }

    get paidAmount(): number {
        return this.previewData?.payment?.totalAmount ?? 0;
    }

    get pgFee(): number {
        return this.previewData?.payment?.pgFee ?? 0;
    }

    get netAmount(): number {
        return this.previewData?.payment?.netAmount ?? 0;
    }

    get fixedPercentageAbsorbsPgFee(): boolean {
        return Boolean(this.selectedRefundPolicy?.absorbPgFee);
    }

    get fixedPercentageProcessingFeeAmount(): number {
        if (this.refundViewMode !== 'fixedPercentage' || this.fixedPercentageAbsorbsPgFee) {
            return 0;
        }
        return this.pgFee;
    }

    /**
     * The net refundable base (totalAmount minus pgFee) used when the user absorbed the PG fee.
     * Returns 0 when not applicable (clinic absorbs fee or non-fixedPercentage mode).
     */
    get fixedPercentageNetRefundableAmount(): number {
        if (this.refundViewMode !== 'fixedPercentage' || this.fixedPercentageAbsorbsPgFee) {
            return 0;
        }
        return this.netAmount;
    }

    get fixedPercentageCancellationChargesAmount(): number {
        if (this.refundViewMode !== 'fixedPercentage') {
            return 0;
        }

        const charges = roundCurrency(
            this.paidAmount - this.fixedPercentageProcessingFeeAmount - this.displayRefundAmount
        );

        return charges > 0 ? charges : 0;
    }

    get refundPercentage(): number {
        if (this.refundViewMode === 'fixedPercentage') {
            return this.selectedRefundPolicy?.refundPercentage ?? 0;
        }
        return this.previewData?.payment?.refundCalculation?.refundPercentage ?? 0;
    }

    get refundBaseAmount(): number {
        if (this.refundViewMode === 'fixedPercentage') {
            return this.fixedPercentageAbsorbsPgFee ? this.paidAmount : this.netAmount;
        }
        return this.netAmount;
    }

    get calculatedRefundAmount(): number {
        if (this.refundViewMode === 'fixedPercentage') {
            return roundCurrency(this.refundBaseAmount * (this.refundPercentage / 100));
        }
        return this.previewData?.payment?.refundCalculation?.calculatedRefundAmount ?? 0;
    }

    get displayRefundAmount(): number {
        if (this.refundViewMode === 'custom') {
            return this.parsedCustomRefundAmount ?? 0;
        }

        if (this.refundViewMode === 'fixedPercentage') {
            return this.isBelowMinThreshold ? 0 : this.calculatedRefundAmount;
        }

        return this.previewData?.payment?.refundCalculation?.refundAmount ?? 0;
    }

    get minRefundThreshold(): number {
        return this.previewData?.payment?.refundCalculation?.minRefundProcessingThreshold ?? 0;
    }

    get isBelowMinThreshold(): boolean {
        if (this.refundViewMode === 'custom') {
            const amount = this.parsedCustomRefundAmount;
            if (amount === null) {
                return false;
            }
            return amount > 0 && amount < this.minRefundThreshold;
        }

        if (this.refundViewMode === 'fixedPercentage') {
            return this.calculatedRefundAmount > 0 && this.calculatedRefundAmount < this.minRefundThreshold;
        }

        return this.previewData?.payment?.refundCalculation?.isBelowMinRefundThreshold ?? false;
    }

    get hasRefundDifference(): boolean {
        if (this.refundViewMode === 'custom') {
            return false;
        }
        return this.calculatedRefundAmount !== this.displayRefundAmount;
    }

    get earlyRefundPercentage(): number {
        return this.previewData?.payment?.refundCalculation?.policyInfo.earlyPercentage ?? 0;
    }

    get lateRefundPercentage(): number {
        return this.previewData?.payment?.refundCalculation?.policyInfo.latePercentage ?? 0;
    }

    get earlyRefundCutoffTime(): Date | null {
        return this.previewData?.payment?.refundCalculation?.earlyRefundCutoffTime ?? null;
    }

    get earlyRefundCutoffHours(): number {
        const minutes = this.previewData?.payment?.refundCalculation?.earlyRefundCutoffMinutes ?? 0;
        return Math.floor(minutes / 60);
    }

    get shouldShowTimeBasedPolicy(): boolean {
        return this.refundViewMode === 'timeBased';
    }

    private get blockedPrefix(): string {
        return this.isStaffUser ? 'cancelAppt.staff' : 'cancelAppt.patient';
    }

    private get blockedTitleKey(): string {
        return `${this.blockedPrefix}.blocked.title`;
    }

    private get blockedDescriptionKey(): string {
        return `${this.blockedPrefix}.blocked.description`;
    }
    //#endregion


    //#region Actions
    setSelectedReason(reason: CancellationReasonInfo | null) {
        this.selectedReasonField.set(reason);
        this.customRefundAmount.reset('');
    }
    //#endregion


    //#region Load Context
    async loadContext() {
        try {
            runInAction(() => {
                this.previewErrorBlockedInfo = null;
                this.previewState = DataState.loading();
            });

            const result = await getCancellationPreview(this.apptId);
            const preview = result.getOrThrow();

            runInAction(() => {
                const currentReasonCode = this.selectedReasonCode;
                const defaultReason = preview.cancellationReasons.find((reason) => reason.reasonCode === currentReasonCode)
                    ?? preview.cancellationReasons[0]
                    ?? null;

                this.previewErrorBlockedInfo = null;
                this.previewState = DataState.data(preview);
                this.selectedReasonField.reset(defaultReason);
                this.customRefundAmount.reset('');
            });
        }
        catch (error) {
            logger.error("Error loading cancellation preview", error);
            const appError = toAppError(error);
            const blockedInfo = this.mapPreviewErrorToBlockedInfo(appError);

            runInAction(() => {
                this.previewErrorBlockedInfo = blockedInfo;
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

        const request = this.buildCancelRequest();
        if (!request) {
            return;
        }

        try {
            runInAction(() => {
                this.cancelState = DataState.loading();
            });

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
            const blockedInfo = this.mapPreviewErrorToBlockedInfo(appError);

            runInAction(() => {
                this.previewErrorBlockedInfo = blockedInfo;
                this.cancelState = DataState.error(appError);
            });

            if (blockedInfo) {
                return;
            }

            errorToast(appError.message, {
                description: appError.description,
            });
        }
    }

    private buildCancelRequest(): CancellationReq | null {
        if (!this.selectedReason) {
            return null;
        }

        const reasonCode = this.selectedReason.reasonCode?.trim()
            || APPT_CANCELLATION_REASON_CODES.PATIENT_NOT_AVAILABLE;

        return {
            reasonCode,
            reason: this.reasonComment.value.trim(),
            ...(this.showCustomRefundInput && this.parsedCustomRefundAmount !== null
                ? { customRefundAmount: this.parsedCustomRefundAmount }
                : {}),
        };
    }
    //#endregion


    //#region Blocked Info Helpers
    private buildWindowBlockedDescription(): string {
        const cancellationWindow = this.previewData?.cancellationWindow;
        if (!cancellationWindow) {
            return this.t(this.blockedDescriptionKey);
        }

        if (cancellationWindow.notAllowedMessage) {
            return cancellationWindow.notAllowedMessage;
        }

        const { deadline, wrtDateTime, leadTimeMinutes } = cancellationWindow;

        if (leadTimeMinutes <= 0) {
            return this.t(`${this.blockedPrefix}.blocked.cancelBeforeStart`);
        }

        if (deadline && wrtDateTime && wrtDateTime > deadline) {
            const leadTime = formatLeadTimeDuration(leadTimeMinutes);
            return this.t(`${this.blockedPrefix}.blocked.deadlinePassed`, { leadTime });
        }

        const leadTime = formatLeadTimeDuration(leadTimeMinutes);
        return this.t(`${this.blockedPrefix}.blocked.leadTimeRequired`, { leadTime });
    }

    private mapPreviewErrorToBlockedInfo(error: AppError): CancelBlockedInfo | null {
        const content = `${error.message} ${error.description ?? ''}`.toLowerCase();
        const apiError = error instanceof ApiError ? error : null;
        const isPatientOnlyRestriction = content.includes('only be cancelled by the clinic staff')
            || content.includes('contact the clinic staff')
            || (content.includes('both doctor and patient have joined') && content.includes('clinic staff'));

        if (isPatientOnlyRestriction) {
            return this.mapRestrictionToBlockedInfo({
                code: 'PATIENT_ONLY_BLOCK_AFTER_BOTH_JOINED',
                message: error.description ?? error.message,
            });
        }

        const isMeetingBlock = content.includes('meeting')
            || content.includes('joined')
            || content.includes('live')
            || content.includes('currently in progress')
            || content.includes('already started');

        if (isMeetingBlock || (apiError?.statusCode === 409 && content.includes('cancel'))) {
            return {
                kind: 'meeting',
                description: error.description ?? this.t('cancelAppt.common.blocked.meetingDescription'),
                iconKind: 'video',
            };
        }

        const isWindowBlock = content.includes('deadline')
            || content.includes('lead time')
            || content.includes('window')
            || content.includes('no longer be cancelled');

        if (isWindowBlock) {
            return {
                kind: 'window',
                description: error.description ?? this.t(this.blockedDescriptionKey),
                iconKind: 'clock',
            };
        }

        return null;
    }

    private mapRestrictionToBlockedInfo(restriction: ApptCancellationRestriction): CancelBlockedInfo | null {
        if (restriction.code === 'PATIENT_ONLY_BLOCK_AFTER_BOTH_JOINED') {
            return {
                kind: 'participantRestriction',
                description: restriction.message,
                iconKind: 'video',
            };
        }

        return null;
    }
    //#endregion
}
//#endregion
