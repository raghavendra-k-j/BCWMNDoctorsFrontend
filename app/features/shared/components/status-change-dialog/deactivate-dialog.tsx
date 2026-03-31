import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import type { ResEither } from "@/core/utils/res-either";
import { required } from "@/core/validation/common";
import { max, min } from '@/core/validation/string';
import { composeRules } from '@/core/validation/validator';
import { DEACTIVATE_REASON_MAX_LENGTH, DEACTIVATE_REASON_MIN_LENGTH } from "@/domain/common/const/common-entity-const";
import { Button } from "@/ui/components/button";
import { ActionDialog, ActionDialogBody, ActionDialogContent, ActionDialogFooter, ActionDialogHeader, ActionDialogTitle } from "@/ui/components/dialog/action-dialog";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { errorToast, successToast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import { runInAction } from "mobx";
import { Observer } from "mobx-react-lite";
import { createContext, useContext, useRef, type ReactNode } from "react";

//region Context and Hooks
export const DeactivateDialogContext = createContext<DeactivateDialogStore | null>(null);
export function useDeactivateDialogStore() {
    const store = useContext(DeactivateDialogContext);
    if (!store) {
        throw new Error("useDeactivateDialogStore must be used within a DeactivateDialogContext.Provider");
    }
    return store;
}


//region Types
export type DeactivateDialogProps = {
    title: ReactNode;
    onConfirm: (reason: string) => Promise<ResEither<AppError, void>>;
    onCancel: () => void;
    successMessage: ReactNode;
    onSuccess: () => void;
    preview?: ReactNode;
}


//region Validations
export function buildUsernameValidator() {
    return composeRules([
        required('Deactivate reason is required'),
        min(DEACTIVATE_REASON_MIN_LENGTH, `Reason must be at least {{min}} characters`),
        max(DEACTIVATE_REASON_MAX_LENGTH, `Reason must be at most {{max}} characters`),
    ]);
}


//region Store
export class DeactivateDialogStore {

    // Props
    title: ReactNode;
    onConfirm: (reason: string) => Promise<ResEither<AppError, void>>;
    onCancel: () => void;
    successMessage: ReactNode;
    onSuccess: () => void;
    preview?: ReactNode;

    // Form
    readonly form = new FieldsController();
    reason!: FieldState<string>;
    submitState: DataState<void> = DataState.init();

    constructor({
        title,
        onConfirm,
        onCancel,
        successMessage,
        onSuccess,
        preview,
    }: DeactivateDialogProps) {
        this.title = title;
        this.onConfirm = onConfirm;
        this.onCancel = onCancel;
        this.successMessage = successMessage;
        this.onSuccess = onSuccess;
        this.preview = preview;

        this.reason = this.form.field<string>("reason", "", {
            validator: buildUsernameValidator(),
        });
    }


    //region Save Logic
    async submitForm(): Promise<void> {
        const isValid = this.form.validateForm();
        if (!isValid) {
            errorToast("Please fix the errors in the form.");
            return;
        }
        const reasonValue = this.reason.value;
        try {
            runInAction(() => {
                this.submitState = DataState.loading();
            });
            const res = await this.onConfirm(reasonValue);
            runInAction(() => {
                this.submitState = DataState.data(undefined);
            });
            successToast(this.successMessage);
            this.onSuccess();
        }
        catch (error) {
            const appError = toAppError(error);
            runInAction(() => {
                this.submitState = DataState.error(appError);
            });
        }
    }
}


//region Component
export function DeactivateDialog({
    title,
    onConfirm,
    onCancel,
    successMessage,
    onSuccess,
    preview,
}: DeactivateDialogProps) {
    const storeRef = useRef<DeactivateDialogStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new DeactivateDialogStore({
            title,
            onConfirm,
            onCancel,
            successMessage,
            onSuccess,
            preview,
        });
    }
    const store = storeRef.current;
    return (
        <DeactivateDialogContext.Provider value={store}>
            <ActionDialog open={true} onOpenChange={(isOpen) => !isOpen && onCancel()}>
                <ActionDialogContent>

                    {/* Header */}
                    <ActionDialogHeader>
                        <ActionDialogTitle>{title}</ActionDialogTitle>
                    </ActionDialogHeader>

                    {/* Content */}
                    <ActionDialogBody className="p-6">
                        {preview && <div className="mb-4">{preview}</div>}
                        <TextareaFormField
                            rows={3}
                            id="input-deactivate-reason"
                            label="Reason for Deactivation"
                            placeholder="Enter reason..."
                            field={store.reason}
                            required
                            maxLength={DEACTIVATE_REASON_MAX_LENGTH}
                        />
                    </ActionDialogBody>


                    {/* Footer */}
                    <ActionDialogFooter>

                        {/* Cancel Button */}
                        <Button
                            onClick={() => onCancel()}
                            variant={"outline"}
                        >
                            Cancel
                        </Button>

                        {/* Deactivate Button */}
                        <Observer>
                            {() => (<Button
                                loading={store.submitState.isLoading}
                                onClick={() => store.submitForm()}
                                variant={"destructive"}
                            >
                                Deactivate
                            </Button>)}
                        </Observer>

                    </ActionDialogFooter>

                </ActionDialogContent>
            </ActionDialog>
        </DeactivateDialogContext.Provider>
    );
}