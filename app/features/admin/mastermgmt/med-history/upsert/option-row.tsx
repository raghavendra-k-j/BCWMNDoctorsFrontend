import { Button } from "@/ui/components/button";
import { TooltipView } from "@/ui/components/tooltip/tooltip";
import { cn } from "@/ui/utils/cn";
import { AlertTriangle, ChevronDown, ChevronUp, Power, PowerOff, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import type { OptionItem } from "./options-store";
import { useMedHistoryUpsertStore } from "./upsert-store";


//region Option Row
export function OptionRow({ item, index, isReadOnly, canDeactivate }: { item: OptionItem; index: number; isReadOnly: boolean; canDeactivate: boolean }) {
    const store = useMedHistoryUpsertStore();
    const optionsStore = store.optionsStore;

    return (
        <Observer>
            {() => {
                const isDuplicateActive = item.isActive && optionsStore.hasDuplicateActiveName(item.name, index);
                const canDelete = optionsStore.canDeleteOption(index);
                const isEmpty = !item.name.trim() && item.isActive;
                const totalCount = optionsStore.items.length;
                const canMoveUp = index > 0;
                const canMoveDown = index < totalCount - 1;
                const hasUsage = !item.isNew && item.usageCount > 0;

                return (
                    <div className={cn(
                        "group flex flex-col rounded-lg border transition-all duration-200",
                        !item.isActive
                            ? "bg-neutral-50/80 border-neutral-200/60 opacity-75"
                            : "border-neutral-200 hover:border-neutral-300 hover:shadow-sm",
                        isDuplicateActive && "border-destructive bg-destructive-50",
                        isEmpty && item.isActive && "border-warning-300 bg-warning-50/50"
                    )}>
                        {/* Main Row */}
                        <div className="flex items-center gap-2.5 px-3 py-2.5">

                            {/* Display Order Badge */}
                            <div className={cn(
                                "flex items-center justify-center w-7 h-7 rounded-md text-xs font-semibold shrink-0 transition-colors",
                                item.isActive
                                    ? "bg-primary-50 text-primary"
                                    : "bg-neutral-100 text-neutral-400"
                            )}>
                                {item.displayOrder}
                            </div>

                            {/* Name Input */}
                            <input
                                id={`option-input-${index}`}
                                className={cn(
                                    "flex-1 min-w-0 bg-transparent text-sm border-none outline-none placeholder:text-muted-foreground focus:ring-0",
                                    !item.isActive && "text-neutral-400 line-through"
                                )}
                                value={item.name}
                                placeholder={`Enter option ${index + 1}...`}
                                onChange={(e) => optionsStore.renameOption(index, e.target.value)}
                                disabled={!item.isActive || isReadOnly}
                                maxLength={100}
                            />

                            {/* Status Indicators */}
                            <div className="flex items-center gap-1.5 shrink-0">

                                {/* Empty Warning */}
                                {isEmpty && (
                                    <span className="text-xs text-warning-700 font-medium px-1.5 py-0.5 bg-warning-100 rounded">
                                        Required
                                    </span>
                                )}

                                {/* Duplicate Warning */}
                                {isDuplicateActive && (
                                    <span className="text-xs text-destructive font-medium px-1.5 py-0.5 bg-destructive-50 rounded flex items-center gap-1">
                                        <AlertTriangle className="size-3" />
                                        Duplicate
                                    </span>
                                )}

                                {/* Inactive Badge */}
                                {!item.isActive && (
                                    <span className="text-xs font-medium text-warning-700 bg-warning-100 px-2 py-0.5 rounded">
                                        Inactive
                                    </span>
                                )}

                                {/* Usage Count Badge */}
                                {hasUsage && (
                                    <TooltipView
                                        trigger={
                                            <span className="text-xs font-medium text-primary-700 bg-primary-50 px-2 py-0.5 rounded cursor-default">
                                                {item.usageCount} use{item.usageCount !== 1 ? "s" : ""}
                                            </span>
                                        }
                                        content={`Used by ${item.usageCount} patient record(s). Cannot be deleted.`}
                                    />
                                )}
                            </div>

                            {/* Actions */}
                            {!isReadOnly && (
                                <div className="flex items-center gap-0.5 shrink-0 opacity-60 group-hover:opacity-100 transition-opacity">
                                {/* Move Up */}
                                <TooltipView
                                    trigger={
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className={cn(
                                                "size-7 p-0",
                                                canMoveUp
                                                    ? "text-neutral-400 hover:text-primary hover:bg-primary-50"
                                                    : "text-neutral-200 cursor-not-allowed"
                                            )}
                                            onClick={() => optionsStore.moveOptionUp(index)}
                                            disabled={!canMoveUp}
                                        >
                                            <ChevronUp className="size-4" />
                                        </Button>
                                    }
                                    content="Move up"
                                />

                                {/* Move Down */}
                                <TooltipView
                                    trigger={
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className={cn(
                                                "size-7 p-0",
                                                canMoveDown
                                                    ? "text-neutral-400 hover:text-primary hover:bg-primary-50"
                                                    : "text-neutral-200 cursor-not-allowed"
                                            )}
                                            onClick={() => optionsStore.moveOptionDown(index)}
                                            disabled={!canMoveDown}
                                        >
                                            <ChevronDown className="size-4" />
                                        </Button>
                                    }
                                    content="Move down"
                                />

                                {/* Activate / Deactivate */}
                                {item.isNew ? null : (
                                    item.isActive && canDeactivate ? (
                                        <TooltipView
                                            trigger={
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="size-7 p-0 text-neutral-400 hover:text-warning-600 hover:bg-warning-50"
                                                    onClick={() => optionsStore.requestDeactivation(index)}
                                                >
                                                    <PowerOff className="size-4" />
                                                </Button>
                                            }
                                            content="Deactivate option"
                                        />
                                    ) : (
                                        <TooltipView
                                            trigger={
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="size-7 p-0 text-neutral-400 hover:text-success-600 hover:bg-success-50"
                                                    onClick={() => optionsStore.activateOption(index)}
                                                >
                                                    <Power className="size-4" />
                                                </Button>
                                            }
                                            content="Activate option"
                                        />
                                    )
                                )}

                                {/* Delete */}
                                {canDelete ? (
                                    <TooltipView
                                        trigger={
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="size-7 p-0 text-neutral-400 hover:text-destructive hover:bg-destructive-50"
                                                onClick={() => optionsStore.requestDelete(index)}
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        }
                                        content={item.isNew ? "Remove option" : "Delete option"}
                                    />
                                ) : hasUsage ? (
                                    <TooltipView
                                        trigger={
                                            <span className="size-7 p-0 flex items-center justify-center text-neutral-200 cursor-not-allowed">
                                                <Trash2 className="size-4" />
                                            </span>
                                        }
                                        content={`Cannot delete: used by ${item.usageCount} patient record(s). Deactivate instead.`}
                                    />
                                ) : null}
                            </div>
                            )}
                        </div>

                        {/* Inactive Reason Input (shown only when option is inactive) */}
                        {!isReadOnly && !item.isActive && !item.isNew && (
                            <div className="px-3 pb-2.5 pt-0">
                                <input
                                    className="w-full text-xs bg-neutral-100 border border-neutral-200 rounded px-2.5 py-1.5 outline-none placeholder:text-neutral-400 focus:border-neutral-300 transition-colors"
                                    value={item.inactiveReason}
                                    placeholder="Reason for deactivation (optional)..."
                                    onChange={(e) => optionsStore.setInactiveReason(index, e.target.value)}
                                    maxLength={200}
                                />
                            </div>
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}
//endregion
