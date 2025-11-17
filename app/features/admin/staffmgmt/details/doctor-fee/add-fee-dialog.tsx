import { ActionDialog, ActionDialogBody, ActionDialogContent, ActionDialogFooter, ActionDialogHeader, ActionDialogTitle, ActionDialogCloseButton } from "@/ui/components/dialog/action-dialog";
import { Button } from "@/ui/components/button";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { FieldsController } from "@/ui/forms/fields-controller";
import { FieldState } from "@/ui/forms/field-state";
import { DataState } from "@/ui/utils/data-state";
import { runInAction } from "mobx";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { required } from "@/core/validation/common";
import { positive } from "@/core/validation/number";
import type { CreateDoctorFeeReq } from "@/domain/usermgmt/models/create-doctor-fee-req";
import { toast } from "@/ui/components/toast";

export type AddFeeDialogProps = {
    onClose: () => void;
    onSave: (req: CreateDoctorFeeReq) => Promise<void>;
    addingState?: () => DataState<void>;
}

export function AddFeeDialog({ onClose, onSave, addingState }: AddFeeDialogProps) {
    const form = useRef<FieldsController | null>(null);
    if (!form.current) {
        form.current = new FieldsController();
    }

    const feeType = form.current.field<string>("feeType", "", { validator: required("Fee type is required") });
    const amount = form.current.field<number>("amount", 0, { validator: positive("Amount must be greater than 0") });
    const displayOrder = form.current.field<number | null>("displayOrder", null);
    const isDefault = form.current.field<boolean>("isDefault", false);

    async function submit() {
        const isValid = form.current!.validateForm();
        if (!isValid) {
            toast.error("Please fix the errors in the form.");
            return;
        }
        try {
            await onSave({ feeType: feeType.value, amount: Number(amount.value), displayOrder: displayOrder.value ?? undefined, isDefault: isDefault.value });
        }
        catch (error) {
            // show error handled in store
        }
    }

    return (
        <ActionDialog open={true} onOpenChange={(isOpen) => !isOpen && onClose()}>
            <ActionDialogContent>
                <ActionDialogHeader>
                    <ActionDialogTitle>Add Fee</ActionDialogTitle>
                    <ActionDialogCloseButton onClose={onClose} />
                </ActionDialogHeader>
                <ActionDialogBody className="p-6">
                    <TextFormField id="fee-type" label="Fee Type" field={feeType} required placeholder="Enter fee type" />
                    <TextFormField id="fee-amount" label="Amount" field={amount as FieldState<any>} required placeholder="Enter amount" type="number" className="mt-4" />
                    <TextFormField id="display-order" label="Display Order" field={displayOrder as FieldState<any>} placeholder="Enter display order" type="number" className="mt-4" />
                    <div className="mt-4 flex items-center">
                        <input id="is-default" type="checkbox" checked={isDefault.value} onChange={(e) => isDefault.set(Boolean(e.target.checked))} />
                        <label htmlFor="is-default" className="ml-2">Default</label>
                    </div>
                </ActionDialogBody>
                <ActionDialogFooter>
                    <Button variant="outline" onClick={() => onClose()}>Cancel</Button>
                    <Observer>
                        {() => (
                            <Button loading={addingState ? addingState().isLoading : false} onClick={() => submit()}>
                                Save
                            </Button>
                        )}
                    </Observer>
                </ActionDialogFooter>
            </ActionDialogContent>
        </ActionDialog>
    );
}
