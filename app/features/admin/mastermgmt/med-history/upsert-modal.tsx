import { MedicalHistoryCategory } from "@/domain/medical-history/models/med-history-category";
import { MedicalHistoryInputType } from "@/domain/medical-history/models/med-history-input-type";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Button } from "@/ui/components/button";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
} from "@/ui/components/drawer/drawer";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { Skeleton } from "@/ui/components/skeleton";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { digitsOnlyFormatter } from "@/ui/input-formatters";
import { Plus, ToggleLeft, ToggleRight, Trash2, X } from "lucide-react";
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
        <Drawer open={open} onOpenChange={(isOpen) => { if (!isOpen) storeProps.onClose(); }} direction="right">
            <DrawerContent className="sm:max-w-lg">
                <MedHistoryUpsertContext.Provider value={store}>

                    {/* Header */}
                    <DrawerHeader className="flex flex-row items-center justify-between border-b border-default">
                        <DrawerTitle>{store.title}</DrawerTitle>
                        <DrawerClose asChild>
                            <Button variant="ghost" size="sm" className="size-8 p-0" onClick={storeProps.onClose}>
                                <X className="size-4" />
                            </Button>
                        </DrawerClose>
                    </DrawerHeader>

                    {/* Body */}
                    <div className="flex-1 overflow-y-auto p-6">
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
                    </div>

                    {/* Footer */}
                    <DrawerFooter className="flex-row justify-end border-t border-default">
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
                    </DrawerFooter>

                </MedHistoryUpsertContext.Provider>
            </DrawerContent>
        </Drawer>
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

            {/* Name */}
            <TextFormField
                id="upsert-name"
                label="Name"
                placeholder="Enter name"
                field={store.name}
                required
            />

            {/* Display Default */}
            <SelectFormField<boolean>
                id="upsert-display-default"
                label="Display Default"
                placeholder="Select"
                field={store.displayDefault}
                options={[true, false]}
                optionValue={(v) => v ? "YES" : "NO"}
                optionLabel={(v) => v ? "Yes" : "No"}
                required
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

    return (
        <div className="space-y-3">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-secondary">Options</h3>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => optionsStore.addOption()}
                >
                    <Plus className="size-4 mr-1" />
                    Add Option
                </Button>
            </div>

            {/* Options List */}
            <Observer>
                {() => {
                    const items = optionsStore.items;
                    if (items.length === 0) {
                        return (
                            <div className="text-sm text-muted-foreground text-center py-6 border border-dashed border-default rounded-(--input-radius)">
                                No options added yet. Click "Add Option" to start.
                            </div>
                        );
                    }
                    return (
                        <div className="space-y-2">
                            {items.map((item, index) => (
                                <OptionRow key={`${item.id ?? "new"}-${index}`} item={item} index={index} />
                            ))}
                        </div>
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

    return (
        <div className={`flex items-center gap-2 p-2 rounded-(--input-radius) border ${!item.isActive ? "bg-muted/40 opacity-70" : "border-default"} ${isDuplicate ? "border-destructive" : ""}`}>

            {/* Display Order Badge */}
            <span className="text-xs font-medium text-muted-foreground w-6 text-center shrink-0">
                {item.displayOrder}
            </span>

            {/* Name Input */}
            <input
                className="flex-1 min-w-0 bg-transparent text-sm border-none outline-none placeholder:text-muted-foreground"
                value={item.name}
                placeholder={`Option ${index + 1}`}
                onChange={(e) => optionsStore.renameOption(index, e.target.value)}
                disabled={!item.isActive}
            />

            {/* Duplicate Warning */}
            {isDuplicate && (
                <span className="text-xs text-destructive shrink-0">Duplicate</span>
            )}

            {/* Status Badge */}
            {!item.isActive && (
                <span className="text-xs text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded shrink-0">
                    Inactive
                </span>
            )}

            {/* Actions */}
            <div className="flex items-center gap-1 shrink-0">
                {/* Activate / Deactivate */}
                {item.isNew ? null : (
                    item.isActive ? (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="size-7 p-0 text-amber-600 hover:text-amber-700"
                            onClick={() => optionsStore.requestDeactivation(index)}
                            title="Deactivate"
                        >
                            <ToggleLeft className="size-4" />
                        </Button>
                    ) : (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="size-7 p-0 text-emerald-600 hover:text-emerald-700"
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
                        className="size-7 p-0 text-destructive hover:text-destructive"
                        onClick={() => optionsStore.removeOption(index)}
                        title={item.isNew ? "Remove" : "Delete (no usage)"}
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
