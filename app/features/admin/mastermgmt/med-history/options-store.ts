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
};

type DeactivationConfirmState = {
    index: number;
    optionName: string;
} | null;
//endregion


//region Store
export class OptionsStore {

    items: OptionItem[] = [];
    deactivationConfirm: DeactivationConfirmState = null;

    constructor() {
        makeObservable(this, {
            items: observable.shallow,
            deactivationConfirm: observable.ref,
            activeItems: computed,
            nextDisplayOrder: computed,
            addOption: action,
            removeOption: action,
            renameOption: action,
            requestDeactivation: action,
            confirmDeactivation: action,
            cancelDeactivation: action,
            activateOption: action,
            populateFromDetails: action,
            clear: action,
        });
    }


    //region Computed
    get activeItems(): OptionItem[] {
        return this.items.filter(item => item.isActive);
    }

    get nextDisplayOrder(): number {
        if (this.items.length === 0) return 1;
        return Math.max(...this.items.map(item => item.displayOrder)) + 1;
    }
    //endregion


    //region Queries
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
        return item.isNew || item.usageCount === 0;
    }
    //endregion


    //region Actions — Add / Remove / Rename
    addOption(): boolean {
        // Don't add if the last option has an empty name
        if (this.items.length > 0) {
            const lastItem = this.items[this.items.length - 1];
            if (!lastItem.name.trim()) return false;
        }

        this.items = [
            ...this.items,
            {
                id: null,
                name: "",
                displayOrder: this.nextDisplayOrder,
                isActive: true,
                usageCount: 0,
                isNew: true,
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
    //endregion


    //region Actions — Activate / Deactivate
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

    activateOption(index: number): void {
        const item = this.items[index];
        if (!item || item.isActive) return;
        this.items = this.items.map((it, idx) =>
            idx === index ? { ...it, isActive: true } : it
        );
    }
    //endregion


    //region Lifecycle
    populateFromDetails(options: MedHistoryMasterOptionDetails[]): void {
        this.items = options.map(opt => ({
            id: opt.medHistoryMasterOptionId,
            name: opt.name,
            displayOrder: opt.displayOrder,
            isActive: opt.isActive,
            usageCount: opt.usageCount,
            isNew: false,
        }));
    }

    clear(): void {
        this.items = [];
        this.deactivationConfirm = null;
    }
    //endregion


    //region Build Request
    toUpsertReq(): MedHistoryMasterOptionUpsertReq[] {
        return this.items.map(item => ({
            medHistoryMasterOptionId: item.id,
            name: item.name.trim(),
            displayOrder: item.displayOrder,
        }));
    }
    //endregion
}
//endregion
