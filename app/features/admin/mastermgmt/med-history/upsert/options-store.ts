import type { MedHistoryMasterOptionDetails } from "@/domain/medical-history/models/med-history-master";
import type { MedHistoryMasterOptionUpsertReq } from "@/domain/medical-history/models/med-history-master-upsert";
import { action, computed, makeObservable, observable } from "mobx";


//region Types
export type OptionItem = {
    /** Null for unsaved (new) options */
    id: string | null;
    name: string;
    displayOrder: number;
    isActive: boolean;
    /** Usage count from the server, 0 for new options */
    usageCount: number;
    /** True if this option hasn't been saved to the server yet */
    isNew: boolean;
    /** Reason for deactivation */
    inactiveReason: string;
    /** Original isActive state from the server (to determine status changes) */
    originalIsActive: boolean | null;
};

type DeactivationConfirmState = {
    index: number;
    optionName: string;
} | null;

type DeleteConfirmState = {
    index: number;
    optionName: string;
} | null;

type ReactivationConflict = {
    index: number;
    optionName: string;
    conflictingOptionName: string;
    conflictingIndex: number;
} | null;
//endregion


//region Store
export class OptionsStore {

    items: OptionItem[] = [];
    deactivationConfirm: DeactivationConfirmState = null;
    deleteConfirm: DeleteConfirmState = null;
    reactivationConflict: ReactivationConflict = null;

    constructor() {
        makeObservable(this, {
            items: observable.shallow,
            deactivationConfirm: observable.ref,
            deleteConfirm: observable.ref,
            reactivationConflict: observable.ref,
            activeItems: computed,
            inactiveItems: computed,
            nextDisplayOrder: computed,
            hasEmptyOption: computed,
            firstEmptyOptionIndex: computed,
            optionCount: computed,
            activeOptionCount: computed,
            addOption: action,
            removeOption: action,
            renameOption: action,
            moveOptionUp: action,
            moveOptionDown: action,
            requestDeactivation: action,
            confirmDeactivation: action,
            cancelDeactivation: action,
            requestDelete: action,
            confirmDelete: action,
            cancelDelete: action,
            activateOption: action,
            dismissReactivationConflict: action,
            setInactiveReason: action,
            populateFromDetails: action,
            clear: action,
        });
    }


    //region Computed
    get activeItems(): OptionItem[] {
        return this.items.filter(item => item.isActive);
    }

    get inactiveItems(): OptionItem[] {
        return this.items.filter(item => !item.isActive);
    }

    get nextDisplayOrder(): number {
        if (this.items.length === 0) return 1;
        return Math.max(...this.items.map(item => item.displayOrder)) + 1;
    }

    /** Returns true if there's an active option with an empty name */
    get hasEmptyOption(): boolean {
        return this.items.some(item => item.isActive && !item.name.trim());
    }

    /** Returns the index of the first empty active option, or -1 if none */
    get firstEmptyOptionIndex(): number {
        return this.items.findIndex(item => item.isActive && !item.name.trim());
    }

    get optionCount(): number {
        return this.items.length;
    }

    get activeOptionCount(): number {
        return this.activeItems.length;
    }
    //endregion


    //region Queries

    /**
     * Checks for duplicate names among *active* options only (per API validation).
     * Inactive options don't participate in uniqueness checks.
     */
    hasDuplicateActiveName(name: string, excludeIndex: number): boolean {
        const trimmed = name.trim().toLowerCase();
        if (!trimmed) return false;
        return this.items.some((item, idx) =>
            idx !== excludeIndex && item.isActive && item.name.trim().toLowerCase() === trimmed
        );
    }

    /**
     * Legacy method — checks all items regardless of active state (for visual warnings).
     */
    hasDuplicateName(name: string, excludeIndex: number): boolean {
        const trimmed = name.trim().toLowerCase();
        if (!trimmed) return false;
        return this.items.some((item, idx) =>
            idx !== excludeIndex && item.name.trim().toLowerCase() === trimmed
        );
    }

    canRemoveOption(index: number): boolean {
        const item = this.items[index];
        if (!item) return false;
        // New options can always be removed. Existing ones only if no usage.
        return item.isNew || item.usageCount === 0;
    }

    canDeleteOption(index: number): boolean {
        const item = this.items[index];
        if (!item) return false;
        if (item.isNew) return true;
        return item.usageCount === 0;
    }

    /**
     * Returns true if reactivating the option at the given index would conflict
     * with another active option that has the same name.
     */
    wouldConflictOnReactivation(index: number): { conflicting: boolean; conflictIndex: number } {
        const item = this.items[index];
        if (!item) return { conflicting: false, conflictIndex: -1 };

        const trimmedName = item.name.trim().toLowerCase();
        const conflictIndex = this.items.findIndex((other, idx) =>
            idx !== index && other.isActive && other.name.trim().toLowerCase() === trimmedName
        );

        return {
            conflicting: conflictIndex >= 0,
            conflictIndex,
        };
    }
    //endregion


    //region Actions — Add / Remove / Rename
    addOption(): boolean {
        // Don't add if there's any empty active option
        if (this.hasEmptyOption) return false;

        this.items = [
            ...this.items,
            {
                id: null,
                name: "",
                displayOrder: this.nextDisplayOrder,
                isActive: true,
                usageCount: 0,
                isNew: true,
                inactiveReason: "",
                originalIsActive: null,
            },
        ];
        return true;
    }

    removeOption(index: number): boolean {
        const item = this.items[index];
        if (!item) return false;
        if (!item.isNew && item.usageCount > 0) return false;

        this.items = this.items.filter((_, idx) => idx !== index);
        return true;
    }

    renameOption(index: number, name: string): void {
        const item = this.items[index];
        if (!item) return;
        this.items = this.items.map((it, idx) =>
            idx === index ? { ...it, name } : it
        );
    }

    moveOptionUp(index: number): void {
        if (index <= 0 || index >= this.items.length) return;

        // Swap display orders
        const currentOrder = this.items[index].displayOrder;
        const prevOrder = this.items[index - 1].displayOrder;

        const updated = this.items.map((item, idx) => {
            if (idx === index) return { ...item, displayOrder: prevOrder };
            if (idx === index - 1) return { ...item, displayOrder: currentOrder };
            return item;
        });

        // Swap positions in array
        [updated[index - 1], updated[index]] = [updated[index], updated[index - 1]];
        this.items = updated;
    }

    moveOptionDown(index: number): void {
        if (index < 0 || index >= this.items.length - 1) return;

        // Swap display orders
        const currentOrder = this.items[index].displayOrder;
        const nextOrder = this.items[index + 1].displayOrder;

        const updated = this.items.map((item, idx) => {
            if (idx === index) return { ...item, displayOrder: nextOrder };
            if (idx === index + 1) return { ...item, displayOrder: currentOrder };
            return item;
        });

        // Swap positions in array
        [updated[index], updated[index + 1]] = [updated[index + 1], updated[index]];
        this.items = updated;
    }
    //endregion


    //region Actions — Deactivation
    requestDeactivation(index: number): void {
        const item = this.items[index];
        if (!item || !item.isActive) return;
        this.deactivationConfirm = { index, optionName: item.name };
    }

    confirmDeactivation(): void {
        if (!this.deactivationConfirm) return;
        const { index } = this.deactivationConfirm;
        this.items = this.items.map((it, idx) =>
            idx === index ? { ...it, isActive: false } : it
        );
        this.deactivationConfirm = null;
    }

    cancelDeactivation(): void {
        this.deactivationConfirm = null;
    }

    setInactiveReason(index: number, reason: string): void {
        const item = this.items[index];
        if (!item) return;
        this.items = this.items.map((it, idx) =>
            idx === index ? { ...it, inactiveReason: reason } : it
        );
    }
    //endregion


    //region Actions — Delete Confirmation (for existing options with usageCount=0)
    requestDelete(index: number): void {
        const item = this.items[index];
        if (!item) return;

        // New options can be removed without confirmation
        if (item.isNew) {
            this.removeOption(index);
            return;
        }

        // Existing options with usage can't be deleted
        if (item.usageCount > 0) return;

        this.deleteConfirm = { index, optionName: item.name };
    }

    confirmDelete(): void {
        if (!this.deleteConfirm) return;
        const { index } = this.deleteConfirm;
        this.removeOption(index);
        this.deleteConfirm = null;
    }

    cancelDelete(): void {
        this.deleteConfirm = null;
    }
    //endregion


    //region Actions — Activation
    activateOption(index: number): void {
        const item = this.items[index];
        if (!item || item.isActive) return;

        // Check for reactivation conflict
        const { conflicting, conflictIndex } = this.wouldConflictOnReactivation(index);
        if (conflicting) {
            const conflictItem = this.items[conflictIndex];
            this.reactivationConflict = {
                index,
                optionName: item.name,
                conflictingOptionName: conflictItem.name,
                conflictingIndex: conflictIndex,
            };
            return;
        }

        this.items = this.items.map((it, idx) =>
            idx === index ? { ...it, isActive: true, inactiveReason: "" } : it
        );
    }

    dismissReactivationConflict(): void {
        this.reactivationConflict = null;
    }
    //endregion


    //region Lifecycle
    populateFromDetails(options: MedHistoryMasterOptionDetails[] | null): void {
        this.items = (options ?? []).map(opt => ({
            id: opt.medHistoryMasterOptionId,
            name: opt.name,
            displayOrder: opt.displayOrder,
            isActive: opt.isActive,
            usageCount: opt.usageCount,
            isNew: false,
            inactiveReason: "",
            originalIsActive: opt.isActive,
        }));
    }

    clear(): void {
        this.items = [];
        this.deactivationConfirm = null;
        this.deleteConfirm = null;
        this.reactivationConflict = null;
    }
    //endregion


    //region Build Request
    /**
     * Builds the upsert request for options.
     * 
     * Key API behaviors:
     * - Options WITHOUT an ID → create new
     * - Options WITH an ID → update existing
     * - Existing options MISSING from the array → deleted by backend
     * - isActive: null/undefined → keep current state; true → activate; false → deactivate
     */
    toUpsertReq(): MedHistoryMasterOptionUpsertReq[] {
        return this.items.map(item => {
            // Determine if isActive changed from the original
            let isActive: boolean | null | undefined = undefined;
            if (item.isNew) {
                // New items: always send isActive
                isActive = item.isActive;
            } else if (item.originalIsActive !== item.isActive) {
                // Existing items: only send if changed
                isActive = item.isActive;
            }
            // else: omit (undefined) → backend keeps current state

            return {
                medHistoryMasterOptionId: item.id,
                name: item.name.trim(),
                displayOrder: item.displayOrder,
                isActive,
                inactiveReason: !item.isActive && item.inactiveReason?.trim()
                    ? item.inactiveReason.trim()
                    : undefined,
            };
        });
    }
    //endregion
}
//endregion
