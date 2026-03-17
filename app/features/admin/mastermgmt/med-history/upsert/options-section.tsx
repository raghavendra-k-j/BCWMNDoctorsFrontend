import { Button } from "@/ui/components/button";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { AlertTriangle, Info, Plus } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { OptionRow } from "./option-row";
import { useMedHistoryUpsertStore } from "./upsert-store";


//region Options Section
export function OptionsSection() {
    const store = useMedHistoryUpsertStore();
    const optionsStore = store.optionsStore;
    const isReadOnly = store.isReadOnly;
    const canDeactivate = store.canDeactivate;

    const handleAddOption = () => {
        if (isReadOnly) return;
        const success = optionsStore.addOption();
        if (!success) {
            // Focus the first empty option
            const emptyIndex = optionsStore.firstEmptyOptionIndex;
            if (emptyIndex >= 0) {
                const input = document.getElementById(`option-input-${emptyIndex}`);
                input?.focus();
            }
        } else {
            // Focus the newly added option (last item)
            setTimeout(() => {
                const newIndex = optionsStore.items.length - 1;
                const input = document.getElementById(`option-input-${newIndex}`);
                input?.focus();
            }, 50);
        }
    };

    return (
        <div className="space-y-3 pt-2">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex flex-col">
                    <h3 className="text-sm font-semibold text-secondary">Options</h3>
                    <Observer>
                        {() => (
                            <span className="text-xs text-muted-foreground">
                                {optionsStore.optionCount === 0
                                    ? "Define selectable values for this field"
                                    : `${optionsStore.activeOptionCount} active · ${optionsStore.inactiveItems.length} inactive · ${optionsStore.optionCount} total`
                                }
                            </span>
                        )}
                    </Observer>
                </div>
                <Observer>
                    {() => {
                        if (isReadOnly) return null;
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
                                disabled={isReadOnly}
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
                                <div className="flex items-center gap-1.5 text-xs text-warning-700 bg-warning-50 px-3 py-2 rounded-md border border-warning-200">
                                    <AlertTriangle className="size-3.5 shrink-0" />
                                    <span>Fill in the empty option before adding more</span>
                                </div>
                            )}
                            <div className="space-y-1.5">
                                {items.map((item, index) => (
                                    <OptionRow key={`${item.id ?? "new"}-${index}`} item={item} index={index} isReadOnly={isReadOnly} canDeactivate={canDeactivate} />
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
                            description={confirm
                                ? `Are you sure you want to deactivate "${confirm.optionName}"? Deactivated options will not be available for patient selection but existing records will be preserved.`
                                : ""
                            }
                            confirmLabel="Deactivate"
                            variant="destructive"
                            onConfirm={() => optionsStore.confirmDeactivation()}
                            onCancel={() => optionsStore.cancelDeactivation()}
                        />
                    );
                }}
            </Observer>

            {/* Delete Confirmation */}
            <Observer>
                {() => {
                    const confirm = optionsStore.deleteConfirm;
                    return (
                        <ConfirmationDialog
                            open={!!confirm}
                            onOpenChange={(open) => { if (!open) optionsStore.cancelDelete(); }}
                            title="Delete Option"
                            description={confirm
                                ? `Are you sure you want to permanently delete "${confirm.optionName}"? This action cannot be undone.`
                                : ""
                            }
                            confirmLabel="Delete"
                            variant="destructive"
                            onConfirm={() => optionsStore.confirmDelete()}
                            onCancel={() => optionsStore.cancelDelete()}
                        />
                    );
                }}
            </Observer>

            {/* Reactivation Conflict Warning */}
            <Observer>
                {() => {
                    const conflict = optionsStore.reactivationConflict;
                    return (
                        <ConfirmationDialog
                            open={!!conflict}
                            onOpenChange={(open) => { if (!open) optionsStore.dismissReactivationConflict(); }}
                            title="Cannot Reactivate"
                            description={conflict
                                ? `Cannot reactivate "${conflict.optionName}" because another active option already has the same name. Please rename one of them or deactivate the conflicting option first.`
                                : ""
                            }
                            confirmLabel="Understood"
                            variant="default"
                            onConfirm={() => optionsStore.dismissReactivationConflict()}
                            onCancel={() => optionsStore.dismissReactivationConflict()}
                        />
                    );
                }}
            </Observer>

            {/* Info Note (for edit mode with options) */}
            {store.isEdit && (
                <Observer>
                    {() => {
                        const hasUsedOptions = optionsStore.items.some(i => !i.isNew && i.usageCount > 0);
                        if (!hasUsedOptions) return null;
                        return (
                            <div className="flex gap-2 text-xs text-primary-700 bg-primary-50 px-3 py-2 rounded-md border border-primary-200">
                                <Info className="size-3.5 shrink-0 mt-0.5" />
                                <span>
                                    Options with patient data cannot be deleted. You can deactivate them instead — they'll remain in existing records but won't appear for new selections.
                                </span>
                            </div>
                        );
                    }}
                </Observer>
            )}
        </div>
    );
}
//endregion
