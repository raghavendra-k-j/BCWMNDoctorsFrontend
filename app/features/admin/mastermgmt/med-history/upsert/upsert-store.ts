import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { Permissions } from "@/domain/auth/models/permissions";
import type { MedHistoryMasterDetails } from "@/domain/medical-history/models/med-history-master";
import { MedicalHistoryCategory } from "@/domain/medical-history/models/med-history-category";
import { MedicalHistoryInputType } from "@/domain/medical-history/models/med-history-input-type";
import { NoOptionPosition } from "@/domain/medical-history/models/no-option-position";
import type { MedHistoryMasterUpsertReq } from "@/domain/medical-history/models/med-history-master-upsert";
import {
    createMedHistoryMaster,
    getMaxDisplayOrder,
    getMedHistoryMasterDetails,
    updateMedHistoryMaster,
} from "@/domain/medical-history/services/med-history-master-service";
import { buildNotNullValidator, buildStringValidatorFn } from "@/domain/validation/common-validations";
import { errorToast, loadingToast, successToast, type ToastId } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, reaction, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { OptionsStore } from "./options-store";
import {
    MEDHIS_DISPLAY_NAME_MIN_LENGTH,
    MEDHIS_DISPLAY_NAME_MAX_LENGTH,
} from "@/domain/common/const/medhis-master-const";
import type { SessionStore } from "@/features/session/store";


//region Context and Hook
export const MedHistoryUpsertContext = createContext<MedHistoryUpsertStore | null>(null);
export const useMedHistoryUpsertStore = () => {
    const store = useContext(MedHistoryUpsertContext);
    if (!store) throw new Error("useMedHistoryUpsertStore must be used within a MedHistoryUpsertContext.Provider");
    return store;
};
//endregion


//region Types
export type UpsertMode = "create" | "edit";

export type MedHistoryUpsertStoreProps = {
    sessionStore: SessionStore;
    mode: UpsertMode;
    medHistoryMasterId?: string;
    onSave: (details: MedHistoryMasterDetails) => void;
    onClose: () => void;
    t: TFunction;
};
//endregion


//region Store
export class MedHistoryUpsertStore {

    // Props
    readonly sessionStore: SessionStore;
    readonly mode: UpsertMode;
    readonly medHistoryMasterId: string | null;
    readonly onSave: (details: MedHistoryMasterDetails) => void;
    readonly onClose: () => void;
    readonly t: TFunction;

    // Form
    readonly form = new FieldsController();
    category!: FieldState<MedicalHistoryCategory | null>;
    inputType!: FieldState<MedicalHistoryInputType | null>;
    name!: FieldState<string>;
    displayDefault!: FieldState<boolean>;
    displayOrder!: FieldState<string>;
    isActive!: FieldState<boolean>;
    noOptionLabel!: FieldState<string>;
    noOptionPosition!: FieldState<NoOptionPosition | null>;

    // Sub-stores
    readonly optionsStore = new OptionsStore();

    // Data States
    loadState: DataState<void> = DataState.init();
    saveState: DataState<void> = DataState.init();

    // Loaded details (edit mode)
    private _details: MedHistoryMasterDetails | null = null;

    constructor({ sessionStore, mode, medHistoryMasterId, onSave, onClose, t }: MedHistoryUpsertStoreProps) {
        this.sessionStore = sessionStore;
        this.mode = mode;
        this.medHistoryMasterId = medHistoryMasterId ?? null;
        this.onSave = onSave;
        this.onClose = onClose;
        this.t = t;

        makeObservable(this, {
            loadState: observable.ref,
            saveState: observable.ref,
        });

        this.initFields();
    }


    //region Getters
    get isCreate(): boolean { return this.mode === "create"; }
    get isEdit(): boolean { return this.mode === "edit"; }

    get showOptions(): boolean {
        const type = this.inputType.value;
        return type === MedicalHistoryInputType.SINGLE_SELECT || type === MedicalHistoryInputType.MULTI_SELECT;
    }

    get sessionRole() {
        return this.sessionStore.adminUser.sessionRole;
    }

    get canEdit(): boolean {
        return this.sessionRole.hasPermission(Permissions.MASTER_DATA_MEDICAL_HISTORY_EDIT);
    }

    get canDeactivate(): boolean {
        return this.sessionRole.hasPermission(Permissions.MASTER_DATA_MEDICAL_HISTORY_DELETE);
    }

    get isReadOnly(): boolean {
        return this.isEdit && !this.canEdit;
    }

    get title(): string {
        if (this.isCreate) {
            return this.t('upsert.createTitle');
        } else {
            return this.canEdit ? this.t('upsert.editTitle') : this.t('upsert.viewTitle');
        }
    }

    get details(): MedHistoryMasterDetails | null {
        return this._details;
    }
    //endregion


    //region Init Fields
    private initFields(): void {
        this.category = this.form.field<MedicalHistoryCategory | null>("category", null, {
            validator: buildNotNullValidator("Category is required"),
        });
        if (this.isEdit) this.category.setDisabled(true);

        this.inputType = this.form.field<MedicalHistoryInputType | null>("inputType", null, {
            validator: buildNotNullValidator("Input Type is required"),
        });
        if (this.isEdit) this.inputType.setDisabled(true);

        this.name = this.form.field<string>("name", "", {
            validator: buildStringValidatorFn({
                label: "Name",
                required: () => true,
                minLength: () => MEDHIS_DISPLAY_NAME_MIN_LENGTH,
                maxLength: () => MEDHIS_DISPLAY_NAME_MAX_LENGTH,
            }),
        });

        this.displayDefault = this.form.field<boolean>("displayDefault", false);

        this.displayOrder = this.form.field<string>("displayOrder", "", {
            validator: buildStringValidatorFn({
                label: "Display Order",
                required: () => true,
                minLength: () => 1,
                maxLength: () => 5,
            }),
        });

        this.isActive = this.form.field<boolean>("isActive", true);

        this.noOptionLabel = this.form.field<string>("noOptionLabel", "No", {
            validator: buildStringValidatorFn({
                label: "No Option Label",
                required: () => false,
                maxLength: () => 100,
            }),
        });

        this.noOptionPosition = this.form.field<NoOptionPosition | null>("noOptionPosition", NoOptionPosition.BOTTOM);

        // Auto-populate display order when category changes (create mode only)
        if (this.isCreate) {
            reaction(
                () => this.category.value,
                (category) => {
                    if (category) {
                        this.loadMaxDisplayOrder(category);
                    }
                }
            );
            // Reset options when input type changes
            reaction(
                () => this.inputType.value,
                () => {
                    this.optionsStore.clear();
                }
            );
        }
    }
    //endregion


    //region Auto Display Order
    private async loadMaxDisplayOrder(category: MedicalHistoryCategory): Promise<void> {
        try {
            const maxOrder = (await getMaxDisplayOrder(category)).getOrThrow();
            const nextOrder = maxOrder + 1;
            runInAction(() => {
                this.displayOrder.set(String(nextOrder));
            });
        } catch (error) {
            logger.error("Error loading max display order:", error);
            this.displayOrder.set("");
            const appError = toAppError(error);
            errorToast(appError.message, {description: appError.description});
        }
    }
    //endregion


    //region Load Init Data
    async loadInitData(): Promise<void> {
        if (this.isCreate) {
            runInAction(() => this.loadState = DataState.data(undefined));
            return;
        }

        if (!this.medHistoryMasterId) return;

        try {
            runInAction(() => this.loadState = DataState.loading());
            const result = await getMedHistoryMasterDetails(this.medHistoryMasterId);
            const details = result.getOrThrow();
            runInAction(() => {
                this._details = details;
                this.populateForm(details);
                this.loadState = DataState.data(undefined);
            });
        } catch (error) {
            logger.error("Error loading medical history master details:", error);
            const appError = toAppError(error);
            runInAction(() => this.loadState = DataState.error(appError));
        }
    }

    private populateForm(details: MedHistoryMasterDetails): void {
        this.category.set(details.category);
        this.inputType.set(details.inputType);
        this.name.set(details.name);
        this.displayDefault.set(details.displayDefault);
        this.displayOrder.set(String(details.displayOrder));
        this.isActive.set(details.isActive);
        this.noOptionLabel.set(details.noOptionLabel ?? "No");
        this.noOptionPosition.set(details.noOptionPosition ?? NoOptionPosition.BOTTOM);
        this.optionsStore.populateFromDetails(details.options);

        // Apply permission-based disabled states for checkbox fields
        this.displayDefault.setDisabled(this.isReadOnly);
        this.isActive.setDisabled(this.isReadOnly || !this.canDeactivate);

        this.form.captureInitialState();
    }
    //endregion


    //region Validation
    /**
     * Validates the options section before save.
     * Returns true if valid, false otherwise (and shows error toasts).
     */
    private validateOptions(): boolean {
        if (!this.showOptions) return true;

        const items = this.optionsStore.items;

        // Must have at least one option for select types
        if (items.length === 0) {
            errorToast("At least one option is required for select-type fields.");
            return false;
        }

        // Check each option
        for (let i = 0; i < items.length; i++) {
            const item = items[i];

            // All options must have a name (even inactive ones)
            if (!item.name.trim()) {
                errorToast(`Option ${i + 1} name cannot be empty.`);
                // Focus the input
                setTimeout(() => {
                    const input = document.getElementById(`option-input-${i}`);
                    input?.focus();
                }, 100);
                return false;
            }

            // Check duplicate names among active options only (per API behavior)
            if (item.isActive && this.optionsStore.hasDuplicateActiveName(item.name, i)) {
                errorToast(`Duplicate active option name: "${item.name.trim()}"`);
                return false;
            }
        }

        // Must have at least one active option
        if (this.optionsStore.activeOptionCount === 0) {
            errorToast("At least one option must be active.");
            return false;
        }

        return true;
    }
    //endregion


    //region Save
    async save(): Promise<void> {
        // Validate master form fields
        if (!this.form.validateForm()) {
            errorToast("Please fix the form errors before saving.");
            return;
        }

        // Validate options
        if (!this.validateOptions()) return;

        let toastId: ToastId | undefined;
        try {
            toastId = loadingToast(this.isCreate ? "Creating..." : "Updating...");
            runInAction(() => this.saveState = DataState.loading());

            const req = this.buildUpsertReq();

            let details: MedHistoryMasterDetails;
            if (this.isCreate) {
                details = (await createMedHistoryMaster(req)).getOrThrow();
            } else {
                details = (await updateMedHistoryMaster(this.medHistoryMasterId!, req)).getOrThrow();
            }

            successToast(this.isCreate ? "Created successfully" : "Updated successfully", { id: toastId });
            runInAction(() => this.saveState = DataState.data(undefined));
            this.onSave(details);
        } catch (error) {
            logger.error("Error saving medical history master:", error);
            const appError = toAppError(error);
            runInAction(() => this.saveState = DataState.error(appError));
            errorToast(appError.message, { description: appError.description, id: toastId });
        }
    }

    private buildUpsertReq(): MedHistoryMasterUpsertReq {
        const hasOptions = this.showOptions;
        return {
            category: this.category.value!.value,
            name: this.name.value.trim(),
            inputType: this.inputType.value!,
            options: hasOptions ? this.optionsStore.toUpsertReq() : null,
            noOptionLabel: hasOptions ? (this.noOptionLabel.value.trim() || "No") : null,
            noOptionPosition: hasOptions ? this.noOptionPosition.value : null,
            displayDefault: this.displayDefault.value!,
            displayOrder: Number(this.displayOrder.value),
            isActive: this.isActive.value,
        };
    }
    //endregion
}
//endregion
