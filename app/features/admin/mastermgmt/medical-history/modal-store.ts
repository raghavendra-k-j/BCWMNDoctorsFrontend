import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { MedicalHistoryCategory, MedicalHistoryInputType, type MedicalHistoryMasterItem } from "@/domain/admin/medical-history-master/models";
import { queryMedicalHistoryMaster, upsertMedicalHistoryMaster } from "@/domain/admin/medical-history-master/services";
import { calculateMaxDisplayOrder } from "@/domain/admin/medical-history-master/utils";
import {
    MEDHIS_DISPLAY_NAME_MAX_LENGTH,
    MEDHIS_DISPLAY_NAME_MIN_LENGTH,
    MEDHIS_DISPLAY_ORDER_MIN,
    MEDHIS_OPTIONS_MAX_COUNT
} from "@/domain/common/const/medhis-master-const";
import { MedicalHistoryMasterSchema } from "@/domain/validation/medhis-master-validation";
import { errorToast, successToast, toast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { ZodError } from "zod";

export class MedicalHistoryUpsertStore {
    id?: string;

    form = new FieldsController();

    category!: FieldState<MedicalHistoryCategory | null>;
    displayName!: FieldState<string>;
    inputType!: FieldState<MedicalHistoryInputType | null>;
    displayDefault!: FieldState<boolean>;
    displayOrder!: FieldState<string>;
    active!: FieldState<boolean>;

    // optionsList stores the tags/items locally. Managed separately from FieldsController for now.
    optionsList: string[] = [];

    isSaving: boolean = false;
    isLoading: boolean = false;
    existingItems: MedicalHistoryMasterItem[] = [];

    createdAt?: string;
    createdBy?: string;
    updatedAt?: string;
    updatedBy?: string;
    inactivatedAt?: string;

    constructor(id: string | null = null) {
        this.id = id || undefined;
        this.initFormFields();

        makeObservable(this, {
            optionsList: observable,
            isSaving: observable,
            isLoading: observable,
            existingItems: observable.shallow,
            addOption: action,
            removeOption: action,
            save: action,
            isDuplicate: computed,
            nextAvailableOrder: computed,
            loadAllAndCurrent: action,
            createdAt: observable,
            createdBy: observable,
            updatedAt: observable,
            updatedBy: observable,
            inactivatedAt: observable
        });

        this.loadAllAndCurrent(id);
    }

    private initFormFields() {
        this.category = this.form.field<MedicalHistoryCategory | null>("category", null, {
            validator: (v) => v ? null : "Category is required"
        });
        this.displayName = this.form.field<string>("displayName", "", {
            validator: (v) => {
                const trimmed = v ? v.trim() : "";
                if (trimmed.length < MEDHIS_DISPLAY_NAME_MIN_LENGTH) return "Display name is required";
                if (trimmed.length > MEDHIS_DISPLAY_NAME_MAX_LENGTH) return `Display name cannot exceed ${MEDHIS_DISPLAY_NAME_MAX_LENGTH} characters`;
                return null;
            }
        });
        this.inputType = this.form.field<MedicalHistoryInputType | null>("inputType", null, {
            validator: (v) => v ? null : "Input type is required"
        });
        this.displayDefault = this.form.field<boolean>("displayDefault", false);
        this.displayOrder = this.form.field<string>("displayOrder", "", {
            validator: (v) => {
                if (!v) return "Display order is required";
                const num = Number(v);
                if (isNaN(num)) return "Display order must be a number";
                if (!Number.isInteger(num)) return "Display order must be an integer";
                if (num < MEDHIS_DISPLAY_ORDER_MIN) return `Order must be at least ${MEDHIS_DISPLAY_ORDER_MIN}`;
                return null;
            }
        });
        this.active = this.form.field<boolean>("active", true);
    }

    async loadAllAndCurrent(id: string | null) {
        if (!id) return;

        try {
            runInAction(() => { this.isLoading = true; });
            const res = (await queryMedicalHistoryMaster({ page: 1, pageSize: 1000 })).getOrThrow();
            runInAction(() => {
                this.existingItems = res.items;
            });

            if (id) {
                const item = res.items.find(i => i.id === id);
                if (item) {
                    runInAction(() => {
                        this.category.set(item.category);
                        this.displayName.set(item.displayName);
                        this.inputType.set(item.inputType);
                        this.optionsList = item.options ? item.options.split(",").map(s => s.trim()).filter(Boolean) : [];
                        this.displayDefault.set(item.displayDefault);
                        this.displayOrder.set(String(item.displayOrder));
                        this.active.set(item.active);
                        this.createdAt = item.createdAt;
                        this.createdBy = item.createdBy;
                        this.updatedAt = item.updatedAt;
                        this.updatedBy = item.updatedBy;
                        this.inactivatedAt = item.inactivatedAt;
                    });
                }
            }
        } catch (error) {
            logger.error("Failed to load items", error);
            errorToast("Failed to load medical history settings");
        } finally {
            runInAction(() => {
                this.isLoading = false;
            });
        }
    }

    addOption(option: string) {
        const trimmed = option.trim();

        // Check if max limit reached
        if (this.optionsList.length >= MEDHIS_OPTIONS_MAX_COUNT) {
            errorToast(`Maximum ${MEDHIS_OPTIONS_MAX_COUNT} options allowed`);
            return;
        }

        if (trimmed && !this.optionsList.includes(trimmed)) {
            this.optionsList.push(trimmed);
        } else if (this.optionsList.includes(trimmed)) {
            errorToast("This option already exists");
        }
    }

    removeOption(index: number) {
        this.optionsList.splice(index, 1);
    }

    get isDuplicate(): boolean {
        if (!this.category.value || !this.displayName.value) return false;
        return this.existingItems.some(item =>
            item.id !== this.id &&
            item.category === this.category.value &&
            item.displayName.toLowerCase() === this.displayName.value.toLowerCase().trim()
        );
    }

    get nextAvailableOrder(): number {
        if (!this.category.value) return 1;

        const categoryItems = this.existingItems.filter(i => i.category === this.category.value);
        if (categoryItems.length === 0) return 1;

        const maxOrder = Math.max(...categoryItems.map(i => i.displayOrder));
        return maxOrder + 1;
    }

    async save() {
        if (this.isDuplicate) {
            toast.error("An item with this display name already exists in this category");
            return false;
        }

        // Clear previous server/zod errors
        this.form.validateForm();

        try {
            const dataToValidate = {
                id: this.id,
                category: this.category.value,
                displayName: this.displayName.value,
                inputType: this.inputType.value,
                options: this.optionsList.join(","),
                displayDefault: this.displayDefault.value,
                displayOrder: Number(this.displayOrder.value),
                active: this.active.value,
            };

            const validatedData = MedicalHistoryMasterSchema.parse(dataToValidate);

            // ❌ REMOVED: Dynamic validation that restricts display order based on existing items count
            // This was preventing users from setting display orders like 5 when only 3 items exist
            // The backend should handle reordering automatically
            
            // ❌ OLD CODE (REMOVED):
            // if (this.category.value) {
            //     const maxAllowed = calculateMaxDisplayOrder(this.existingItems, this.category.value, this.id);
            //     if (validatedData.displayOrder > maxAllowed) {
            //         const msg = `Display order cannot exceed ${maxAllowed} for this category`;
            //         runInAction(() => {
            //             this.displayOrder.error = msg;
            //         });
            //         toast.error(msg);
            //         return false;
            //     }
            // }

            runInAction(() => {
                this.isSaving = true;
            });
            await upsertMedicalHistoryMaster(validatedData as any).then(res => res.getOrThrow());
            successToast(this.id ? "Item updated successfully" : "Item added successfully");
            return true;
        } catch (error) {
            if (error instanceof ZodError) {
                // Show specific field errors from Zod validation
                const fieldErrors = error.issues.map((err: any) => {
                    const fieldName = err.path.join('.');
                    const fieldLabel = this.getFieldLabel(fieldName);
                    return `${fieldLabel}: ${err.message}`;
                });

                // Show first error in toast
                if (fieldErrors.length > 0) {
                    errorToast(fieldErrors[0]);
                } else {
                    errorToast("Validation failed. Please check the form.");
                }

                // Set field-level errors
                error.issues.forEach((err: any) => {
                    const fieldName = err.path[0] as string;
                    this.setFieldError(fieldName, err.message);
                });
            } else if (error instanceof Error) {
                logger.error("Validation or Save error", error);
                const appError = toAppError(error);
                errorToast(appError.message, {
                    description: appError.description,
                });
            } else {
                const appError = toAppError(error);
                errorToast(appError.message, {
                    description: appError.description,
                });
            }
            return false;
        } finally {
            runInAction(() => {
                this.isSaving = false;
            });
        }
    }

    private getFieldLabel(fieldName: string): string {
        const labels: Record<string, string> = {
            'category': 'Category',
            'displayName': 'Display Name',
            'inputType': 'Input Type',
            'options': 'Options',
            'displayDefault': 'Display Default',
            'displayOrder': 'Display Order',
            'active': 'Active Status'
        };
        return labels[fieldName] || fieldName;
    }

    private setFieldError(fieldName: string, message: string) {
        runInAction(() => {
            switch (fieldName) {
                case 'category':
                    this.category.error = message;
                    break;
                case 'displayName':
                    this.displayName.error = message;
                    break;
                case 'inputType':
                    this.inputType.error = message;
                    break;
                case 'displayOrder':
                    this.displayOrder.error = message;
                    break;
            }
        });
    }
}