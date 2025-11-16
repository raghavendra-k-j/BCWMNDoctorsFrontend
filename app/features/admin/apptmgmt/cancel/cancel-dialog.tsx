import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import type { ResEither } from "@/core/utils/res-either";
import { required } from "@/core/validation/common";
import { max, min } from "@/core/validation/string";
import { composeRules } from "@/core/validation/validator";
import { CANCEL_REASON_MAX_LENGTH, CANCEL_REASON_MIN_LENGTH } from "@/domain/common/const/consulation-const";
import { Button } from "@/ui/components/button";
import { ActionDialog, ActionDialogBody, ActionDialogContent, ActionDialogFooter, ActionDialogHeader, ActionDialogTitle } from "@/ui/components/dialog/action-dialog";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { TextField } from "@/ui/components/text-field";
import { toast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import { runInAction } from "mobx";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, type ReactNode } from "react";
import type { ApptCancelMetaData, CancellationReq } from "@/domain/appt/models/appt-upsert-models";
import { InputValue } from '@/ui/utils/input-value';
import { ApptDetails } from "@/domain/appt/models/appt-details";
import { cancelAppointment, getApptDetails, getCancellationMetadata } from "@/domain/appt/services/apptmgmt-service";

// Types
export type CancelDialogProps = {
    isOpen: () => boolean;
    appointmentId: string | number;
    onAppointmentCancelled: () => void;
    onClose: () => void;
    title?: ReactNode;
    successMessage?: ReactNode;
}

// Validations
function buildCancelReasonValidator() {
    return composeRules([
        required('Cancellation reason is required'),
        min(CANCEL_REASON_MIN_LENGTH, `Reason must be at least {{min}} characters`),
        max(CANCEL_REASON_MAX_LENGTH, `Reason must be at most {{max}} characters`),
    ]);
}

// Cancel Dialog Store
class CancelDialogStore {
    appointmentId: string;
    onAppointmentCancelled: () => void;
    onClose: () => void;
    title: ReactNode;
    successMessage: ReactNode;

    readonly form = new FieldsController();
    reason!: FieldState<string>;
    refundAmount: InputValue<string> = new InputValue<string>("");
    initState: DataState<void> = DataState.init();
    submitState: DataState<void> = DataState.init();

    _appointmentDetails: ApptDetails | null = null;
    _metadata: ApptCancelMetaData | null = null;

    constructor(props: CancelDialogProps) {
        this.appointmentId = props.appointmentId.toString();
        this.onAppointmentCancelled = props.onAppointmentCancelled;
        this.onClose = props.onClose;
        this.title = props.title ?? 'Cancel Appointment';
        this.successMessage = props.successMessage ?? 'Appointment cancelled successfully.';

        this.reason = this.form.field<string>('reason', '', {
            validator: buildCancelReasonValidator(),
        });
        this.refundAmount.validator = (value) => {
            // Basic numeric validation if present
            if (!value || value.trim() === '') return null;
            const amount = parseFloat(value);
            if (isNaN(amount)) return 'Must be a number';
            return null;
        };
    }

    get appointmentDetails(): ApptDetails {
        return this._appointmentDetails!;
    }

    get metadata(): ApptCancelMetaData {
        return this._metadata!;
    }

    async loadInitData(): Promise<void> {
        try {
            runInAction(() => {
                this.initState = DataState.loading();
            });
            const detailsRes = (await getApptDetails(this.appointmentId)).getOrThrow();
            const metaRes = (await getCancellationMetadata(this.appointmentId)).getOrThrow();
            this._appointmentDetails = detailsRes;
            this._metadata = metaRes;
            runInAction(() => {
                this.initState = DataState.data(undefined);
            });
            this.populateInitData();
        }
        catch (error) {
            const appError = toAppError(error);
            runInAction(() => {
                this.initState = DataState.error(appError);
            });
        }
    }

    populateInitData() {
        this.refundAmount.value = this.metadata.defaultRefundAmount?.toString() ?? '';
    }

    validateForm(): boolean {
        const isValid = this.form.validateForm();
        if (!isValid) {
            toast.error('Please fix the errors in the form.');
            return false;
        }
        // Additional refund validations for confirmed appts
        if (this.appointmentDetails.status?.isConfirmed) {
            if (!this.metadata.canEditRefundAmount && this.refundAmount.value !== this.metadata.defaultRefundAmount.toString()) {
                toast.error('Refund amount cannot be edited for this appointment.');
                return false;
            }
            const amount = parseFloat(this.refundAmount.value || '0');
            if (isNaN(amount) || amount < this.metadata.minRefundAmount || amount > this.metadata.maxRefundAmount) {
                toast.error(`Refund should be between ${this.metadata.minRefundAmount} and ${this.metadata.maxRefundAmount}.`);
                return false;
            }
        }
        return true;
    }

    async submitForm(): Promise<void> {
        if (!this.validateForm()) return;
        try {
            runInAction(() => { this.submitState = DataState.loading(); });
            const req: CancellationReq = {
                reason: this.reason.value,
                amount: parseFloat(this.refundAmount.value || '0'),
                appointmentId: this.appointmentId,
            } as CancellationReq;
            const res = (await cancelAppointment(req)).getOrThrow();
            runInAction(() => { this.submitState = DataState.data(undefined); });
            toast.success(this.successMessage);
            this.onAppointmentCancelled();
        }
        catch (error) {
            const appError = toAppError(error);
            runInAction(() => { this.submitState = DataState.error(appError); });
        }
    }
}

// Component
export function CancelDialog(props: CancelDialogProps) {
    const storeRef = useRef<CancelDialogStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new CancelDialogStore(props);
    }
    const store = storeRef.current;
    useEffect(() => {
        if (store.initState.isInit) {
            void store.loadInitData();
        }
    }, [store]);

    return (
        <ActionDialog open={props.isOpen()} onOpenChange={(isOpen) => !isOpen && props.onClose()}>
            <ActionDialogContent>
                <ActionDialogHeader>
                    <ActionDialogTitle>{store.title}</ActionDialogTitle>
                </ActionDialogHeader>
                <ActionDialogBody className="p-6">
                    <Observer>
                        {() => {
                            if (store.initState.isLoading) {
                                return (<div>Loading...</div>);
                            }
                            if (store.initState.isError) {
                                return (<div className="text-red-600">{store.initState.error?.message}</div>);
                            }
                            // Loaded
                            return (<div className="space-y-4">
                                <TextareaFormField
                                    rows={3}
                                    id="input-cancel-reason"
                                    label="Reason for cancellation"
                                    placeholder="Enter reason..."
                                    field={store.reason}
                                />
                                {store.appointmentDetails.status.isConfirmed && (
                                    <TextField
                                        id="input-refund-amount"
                                        label="Refund Amount (INR)"
                                        placeholder="Enter refund amount"
                                        field={store.refundAmount}
                                        type="number"
                                        disabled={!store.metadata.canEditRefundAmount}
                                    />
                                )}
                            </div>);
                        }}
                    </Observer>
                </ActionDialogBody>
                <ActionDialogFooter>
                    <Button onClick={() => props.onClose()} variant="outline">Cancel</Button>
                    <Observer>
                        {() => (<Button loading={store.submitState.isLoading} onClick={() => store.submitForm()} variant="destructive">Confirm Cancellation</Button>)}
                    </Observer>
                </ActionDialogFooter>
            </ActionDialogContent>
        </ActionDialog>
    );
}

export default CancelDialog;
