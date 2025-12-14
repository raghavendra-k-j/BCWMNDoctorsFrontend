import { toAppError } from "@/core/error/app-error-factory";
import { required } from "@/core/validation/common";
import { max, min } from "@/core/validation/string";
import { composeRules } from "@/core/validation/validator";
import { cancelAppointment } from "@/domain/appt/services/apptmgmt-service";
import { CHANGE_REASON_MAX_LENGTH, CHANGE_REASON_MIN_LENGTH } from "@/domain/common/const/consulation-const";
import { Button } from "@/ui/components/button";
import { ActionDialog, ActionDialogBody, ActionDialogContent, ActionDialogFooter, ActionDialogHeader, ActionDialogTitle } from "@/ui/components/dialog/action-dialog";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { toast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import { runInAction } from "mobx";
import { Observer } from "mobx-react-lite";
import { useRef, type ReactNode } from "react";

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
        min(CHANGE_REASON_MIN_LENGTH, `Reason must be at least {{min}} characters`),
        max(CHANGE_REASON_MAX_LENGTH, `Reason must be at most {{max}} characters`),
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
    reason: FieldState<string>;
    refundAmount: FieldState<string>;
    submitState: DataState<void> = DataState.init();

    constructor(props: CancelDialogProps) {
        this.appointmentId = props.appointmentId.toString();
        this.onAppointmentCancelled = props.onAppointmentCancelled;
        this.onClose = props.onClose;
        this.title = props.title ?? 'Cancel Appointment';
        this.successMessage = props.successMessage ?? 'Appointment cancelled successfully.';

        this.reason = this.form.field<string>('reason', '', {
            validator: buildCancelReasonValidator(),
        });

        this.refundAmount = this.form.field<string>('refundAmount', '', {
            validator: (value) => {
                if (!value || value.trim() === '') return null;
                const amount = parseFloat(value);
                if (isNaN(amount)) return 'Must be a valid number';
                if (amount < 0) return 'Amount cannot be negative';
                return null;
            },
        });
    }

    validateForm(): boolean {
        const isValid = this.form.validateForm();
        if (!isValid) {
            toast.error('Please fix the errors in the form.');
            return false;
        }
        return true;
    }

    async submitForm(): Promise<void> {
        if (!this.validateForm()) return;

        try {
            runInAction(() => {
                this.submitState = DataState.loading();
            });

            const result = await cancelAppointment(this.appointmentId, {
                reason: this.reason.value,
            });

            result.getOrThrow();

            runInAction(() => {
                this.submitState = DataState.data(undefined);
            });

            toast.success(this.successMessage);
            this.onAppointmentCancelled();
        }
        catch (error) {
            const appError = toAppError(error);
            runInAction(() => {
                this.submitState = DataState.error(appError);
            });
            toast.error(appError.message);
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

    return (
        <ActionDialog open={props.isOpen()} onOpenChange={(isOpen) => !isOpen && props.onClose()}>
            <ActionDialogContent>
                <ActionDialogHeader>
                    <ActionDialogTitle>{store.title}</ActionDialogTitle>
                </ActionDialogHeader>
                <ActionDialogBody className="p-6">
                    <Observer>
                        {() => (
                            <div className="space-y-4">
                                <TextareaFormField
                                    rows={3}
                                    id="input-cancel-reason"
                                    label="Reason for cancellation"
                                    placeholder="Enter reason..."
                                    field={store.reason}
                                    required
                                />
                                <TextFormField
                                    id="input-refund-amount"
                                    label="Refund Amount"
                                    placeholder="Enter refund amount"
                                    field={store.refundAmount}
                                    type="number"
                                />
                            </div>
                        )}
                    </Observer>
                </ActionDialogBody>
                <ActionDialogFooter>
                    <Observer>
                        {() => (
                            <Button
                                onClick={() => store.submitForm()}
                                variant="destructive"
                                loading={store.submitState.isLoading}
                            >
                                Cancel Appointment
                            </Button>
                        )}
                    </Observer>
                </ActionDialogFooter>
            </ActionDialogContent>
        </ActionDialog>
    );
}

export default CancelDialog;
