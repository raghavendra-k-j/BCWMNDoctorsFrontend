import { MedicalHistoryCategory } from "@/domain/medical-history/models/med-history-category";
import { MedicalHistoryInputType } from "@/domain/medical-history/models/med-history-input-type";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Button } from "@/ui/components/button";
import { CheckFormField } from "@/ui/components/check-field/check-form-field";
import { ActionDialog, ActionDialogBody, ActionDialogCloseButton, ActionDialogContent, ActionDialogFooter, ActionDialogHeader, ActionDialogTitle } from "@/ui/components/dialog/action-dialog";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { Skeleton } from "@/ui/components/skeleton";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { digitsOnlyFormatter } from "@/ui/input-formatters";
import { cn } from "@/ui/utils/cn";
import { ChevronDown, ChevronUp, Plus, ToggleLeft, ToggleRight, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import type { OptionItem } from "./options-store";
import {
    MedHistoryUpsertContext,
    MedHistoryUpsertStore,
    useMedHistoryUpsertStore,
    type MedHistoryUpsertStoreProps,
} from "./upsert-store";

//region Props
type MedHistoryUpsertModalProps = {
    open: boolean;
} & MedHistoryUpsertStoreProps;
//endregion


//region Main
export function MedHistoryUpsertModal({ open, ...storeProps }: MedHistoryUpsertModalProps) {
    const store = useMemo(
        () => new MedHistoryUpsertStore(storeProps),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [open]
    );

    useEffect(() => {
        if (open) store.loadInitData();
    }, [store, open]);

    return (
        <ActionDialog open={open} onOpenChange={(isOpen) => { if (!isOpen) storeProps.onClose(); }}>
            <ActionDialogContent className="max-w-2xl min-h-60 max-h-[700px]">
                <MedHistoryUpsertContext.Provider value={store}>

                    {/* Header */}
                    <ActionDialogHeader>
                        <ActionDialogTitle>{store.title}</ActionDialogTitle>
                        <ActionDialogCloseButton onClose={() => storeProps.onClose()} />
                    </ActionDialogHeader>

                    {/* Body */}
                    <ActionDialogBody className="p-6">
                        <Observer>
                            {() => {
                                const state = store.loadState;
                                if (state.isLoading) return <FormSkeleton />;
                                if (state.isError) return (
                                    <AdminPageError
                                        appError={state.error}
                                        onRetry={() => store.loadInitData()}
                                    />
                                );
                                if (state.isLoaded) return <UpsertFormContent />;
                                return null;
                            }}
                        </Observer>
                    </ActionDialogBody>

                    {/* Footer */}
                    <ActionDialogFooter>
                        <Button variant="outline" onClick={storeProps.onClose}>Cancel</Button>
                        <Observer>
                            {() => (
                                <Button
                                    onClick={() => store.save()}
                                    loading={store.saveState.isLoading}
                                    disabled={store.saveState.isLoading}
                                >
                                    {store.isCreate ? "Create" : "Save Changes"}
                                </Button>
                            )}
                        </Observer>
                    </ActionDialogFooter>

                </MedHistoryUpsertContext.Provider>
            </ActionDialogContent>
        </ActionDialog>
    );
}
//endregion


//region Form Content
function UpsertFormContent() {
    return (
        <div className="space-y-6">
            <UpsertFormFields />
            <Observer>
                {() => {
                    const store = useMedHistoryUpsertStore();
                    return store.showOptions ? <OptionsSection /> : null;
                }}
            </Observer>
        </div>
    );
}
//endregion


//region Form Fields
function UpsertFormFields() {
    const store = useMedHistoryUpsertStore();
    return (
        <div className="grid grid-cols-1 gap-4">

            {/* Category & Input Type Row */}
            <div className="grid grid-cols-2 gap-4">
                {/* Category */}
                <SelectFormField<MedicalHistoryCategory>
                    id="upsert-category"
                    label="Category"
                    placeholder="Select category"
                    field={store.category}
                    options={MedicalHistoryCategory.values}
                    optionValue={(c) => c.value}
                    optionLabel={(c) => c.label}
                    required
                />

                {/* Input Type */}
                <SelectFormField<MedicalHistoryInputType>
                    id="upsert-input-type"
                    label="Input Type"
                    placeholder="Select input type"
                    field={store.inputType}
                    options={Object.values(MedicalHistoryInputType)}
                    optionValue={(t) => t}
                    optionLabel={(t) => inputTypeLabel(t)}
                    required
                />
            </div>

            {/* Name */}
            <TextFormField
                id="upsert-name"
                label="Name"
                placeholder="Enter name"
                field={store.name}
                required
            />

            {/* Display Default */}
            <CheckFormField
                id="upsert-display-default"
                label="Display by Default"
                field={store.displayDefault}
            />

            {/* Display Order */}
            <TextFormField
                id="upsert-display-order"
                label="Display Order"
                placeholder="Enter display order"
                field={store.displayOrder}
                required
                inputFormatters={[digitsOnlyFormatter()]}
            />

        </div>
    );
}

function inputTypeLabel(type: MedicalHistoryInputType): string {
    switch (type) {
        case MedicalHistoryInputType.SINGLE_SELECT: return "Single Select";
        case MedicalHistoryInputType.MULTI_SELECT: return "Multi Select";
        case MedicalHistoryInputType.FREE_TEXT: return "Free Text";
    }
}
//endregion


//region Options Section
function OptionsSection() {
    const store = useMedHistoryUpsertStore();
    const optionsStore = store.optionsStore;

    const handleAddOption = () => {
        const success = optionsStore.addOption();
        // If addOption returns false, there's an empty option - focus it
        if (!success) {
            const emptyIndex = optionsStore.firstEmptyOptionIndex;
            if (emptyIndex >= 0) {
                const input = document.getElementById(`option-input-${emptyIndex}`);
                input?.focus();
            }
        }
    };

    return (
        <div className="space-y-3 pt-2">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex flex-col">
                    <h3 className="text-sm font-semibold text-secondary">Options</h3>
                    <span className="text-xs text-muted-foreground">
                        Define selectable values for this field
                    </span>
                </div>
                <Observer>
                    {() => {
                        const hasEmpty = optionsStore.hasEmptyOption;
                        return (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleAddOption}
                                disabled={hasEmpty}
                            >
                                <Plus className="size-4 mr-1" />
                                Add Option
                            </Button>
                        );
                    }}
                </Observer>
            </div>

            {/* Options List */}
            <Observer>
                {() => {
                    const items = optionsStore.items;
                    const hasEmpty = optionsStore.hasEmptyOption;

                    if (items.length === 0) {
                        return (
                            <button
                                type="button"
                                className="w-full text-center py-8 border-2 border-dashed border-neutral-300 hover:border-primary rounded-lg transition-colors cursor-pointer group"
                                onClick={handleAddOption}
                            >
                                <div className="flex flex-col items-center gap-2">
                                    <div className="w-10 h-10 rounded-full bg-neutral-100 group-hover:bg-primary/10 flex items-center justify-center transition-colors">
                                        <Plus className="size-5 text-neutral-400 group-hover:text-primary transition-colors" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-neutral-600 group-hover:text-primary transition-colors">
                                            Add your first option
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            Click here to get started
                                        </p>
                                    </div>
                                </div>
                            </button>
                        );
                    }

                    return (
                        <>
                            {hasEmpty && (
                                <p className="text-xs text-amber-600 flex items-center gap-1">
                                    <span className="font-medium">Note:</span>
                                    Fill in the empty option before adding more
                                </p>
                            )}
                            <div className="space-y-2">
                                {items.map((item, index) => (
                                    <OptionRow key={`${item.id ?? "new"}-${index}`} item={item} index={index} />
                                ))}
                            </div>
                        </>
                    );
                }}
            </Observer>

            {/* Deactivation Confirmation */}
            <Observer>
                {() => {
                    const confirm = optionsStore.deactivationConfirm;
                    return (
                        <ConfirmationDialog
                            open={!!confirm}
                            onOpenChange={(open) => { if (!open) optionsStore.cancelDeactivation(); }}
                            title="Deactivate Option"
                            description={confirm ? `Are you sure you want to deactivate "${confirm.optionName}"? Deactivated options will not be available for selection.` : ""}
                            confirmLabel="Deactivate"
                            variant="destructive"
                            onConfirm={() => optionsStore.confirmDeactivation()}
                            onCancel={() => optionsStore.cancelDeactivation()}
                        />
                    );
                }}
            </Observer>
        </div>
    );
}
//endregion


//region Option Row
function OptionRow({ item, index }: { item: OptionItem; index: number }) {
    const store = useMedHistoryUpsertStore();
    const optionsStore = store.optionsStore;
    const isDuplicate = optionsStore.hasDuplicateName(item.name, index);
    const canRemove = optionsStore.canRemoveOption(index);
    const isEmpty = !item.name.trim() && item.isNew;
    const totalCount = optionsStore.items.length;
    const canMoveUp = index > 0;
    const canMoveDown = index < totalCount - 1;

    return (
        <div className={cn(
            "flex items-center gap-3 p-2.5 rounded-lg border transition-colors",
            !item.isActive ? "bg-neutral-50 border-neutral-200" : "border-neutral-200 hover:border-neutral-300",
            isDuplicate && "border-destructive bg-destructive/5",
            isEmpty && item.isActive && "border-amber-300 bg-amber-50/50"
        )}>
            {/* Display Order Badge */}
            <div className="flex items-center justify-center w-7 h-7 rounded-md bg-neutral-100 text-xs font-semibold text-neutral-500 shrink-0">
                {item.displayOrder}
            </div>

            {/* Name Input */}
            <input
                id={`option-input-${index}`}
                className="flex-1 min-w-0 bg-transparent text-sm border-none outline-none placeholder:text-muted-foreground focus:ring-0"
                value={item.name}
                placeholder={`Enter option ${index + 1}...`}
                onChange={(e) => optionsStore.renameOption(index, e.target.value)}
                disabled={!item.isActive}
            />

            {/* Empty Warning */}
            {isEmpty && item.isActive && (
                <span className="text-xs text-amber-600 font-medium shrink-0">
                    Required
                </span>
            )}

            {/* Duplicate Warning */}
            {isDuplicate && (
                <span className="text-xs text-destructive font-medium shrink-0">
                    Duplicate
                </span>
            )}

            {/* Status Badge */}
            {!item.isActive && (
                <span className="text-xs font-medium text-amber-700 bg-amber-100 px-2 py-0.5 rounded shrink-0">
                    Inactive
                </span>
            )}

            {/* Actions */}
            <div className="flex items-center gap-0.5 shrink-0">
                {/* Move Up */}
                <Button
                    variant="ghost"
                    size="sm"
                    className={cn(
                        "size-7 p-0",
                        canMoveUp
                            ? "text-neutral-400 hover:text-primary hover:bg-primary/10"
                            : "text-neutral-200 cursor-not-allowed"
                    )}
                    onClick={() => optionsStore.moveOptionUp(index)}
                    disabled={!canMoveUp}
                    title="Move up"
                >
                    <ChevronUp className="size-4" />
                </Button>

                {/* Move Down */}
                <Button
                    variant="ghost"
                    size="sm"
                    className={cn(
                        "size-7 p-0",
                        canMoveDown
                            ? "text-neutral-400 hover:text-primary hover:bg-primary/10"
                            : "text-neutral-200 cursor-not-allowed"
                    )}
                    onClick={() => optionsStore.moveOptionDown(index)}
                    disabled={!canMoveDown}
                    title="Move down"
                >
                    <ChevronDown className="size-4" />
                </Button>

                {/* Activate / Deactivate */}
                {item.isNew ? null : (
                    item.isActive ? (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="size-7 p-0 text-neutral-400 hover:text-amber-600 hover:bg-amber-50"
                            onClick={() => optionsStore.requestDeactivation(index)}
                            title="Deactivate"
                        >
                            <ToggleLeft className="size-4" />
                        </Button>
                    ) : (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="size-7 p-0 text-neutral-400 hover:text-emerald-600 hover:bg-emerald-50"
                            onClick={() => optionsStore.activateOption(index)}
                            title="Activate"
                        >
                            <ToggleRight className="size-4" />
                        </Button>
                    )
                )}

                {/* Delete */}
                {canRemove && (
                    <Button
                        variant="ghost"
                        size="sm"
                        className="size-7 p-0 text-neutral-400 hover:text-destructive hover:bg-destructive/10"
                        onClick={() => optionsStore.removeOption(index)}
                        title={item.isNew ? "Remove" : "Delete (not in use)"}
                    >
                        <Trash2 className="size-4" />
                    </Button>
                )}
            </div>
        </div>
    );
}
//endregion


//region Skeleton
function FormSkeleton() {
    return (
        <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
            ))}
        </div>
    );
}
//endregion
