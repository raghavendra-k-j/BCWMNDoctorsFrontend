import { action, computed, makeObservable, observable, reaction, runInAction } from "mobx";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { upsertMedicalHistoryMaster, queryMedicalHistoryMaster } from "@/domain/admin/medical-history-master/services";
import { MedicalHistoryCategory, MedicalHistoryInputType, type MedicalHistoryMasterItem } from "@/domain/admin/medical-history-master/models";
import { MedicalHistoryMasterSchema } from "@/domain/validation/medhis-master-validation";
import { toast } from "@/ui/components/toast";
import { InputValue } from "@/ui/utils/input-value";
import { ZodError } from "zod";

export class MedicalHistoryUpsertStore {
    id?: string;
    category = new InputValue<MedicalHistoryCategory>("" as any);
    displayName = new InputValue<string>("");
    inputType = new InputValue<MedicalHistoryInputType>("" as any);
    // optionsList stores the tags/items locally
    optionsList: string[] = [];
    displayDefault = new InputValue<boolean>(false);
    displayOrder = new InputValue<number | string>(1);
    active = new InputValue<boolean>(true);
    
    isSaving: boolean = false;
    isLoading: boolean = false;
    existingItems: MedicalHistoryMasterItem[] = [];

    constructor(id: string | null = null) {
        this.id = id || undefined;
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
        });

        this.loadAllAndCurrent(id);
    }

    async loadAllAndCurrent(id: string | null) {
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
                        this.displayOrder.set(item.displayOrder);
                        this.active.set(item.active);
                    });
                }
            }
        } catch (error) {
            logger.error("Failed to load items", error);
            toast.error("Failed to load medical history settings");
        } finally {
            runInAction(() => {
                this.isLoading = false;
            });
        }
    }

    addOption(option: string) {
        const trimmed = option.trim();
        if (trimmed && !this.optionsList.includes(trimmed)) {
            this.optionsList.push(trimmed);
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

        try {
            const dataToValidate = {
                id: this.id,
                category: this.category.value,
                displayName: this.displayName.value,
                inputType: this.inputType.value,
                options: this.optionsList.join(","),
                displayDefault: this.displayDefault.value,
                displayOrder: this.displayOrder.value === "" ? 0 : Number(this.displayOrder.value),
                active: this.active.value,
            };
            
            const validatedData = MedicalHistoryMasterSchema.parse(dataToValidate);
            
            runInAction(() => {
                this.isSaving = true;
            });
            await upsertMedicalHistoryMaster(validatedData as any).then(res => res.getOrThrow());
            toast.success(this.id ? "Item updated successfully" : "Item added successfully");
            return true;
        } catch (error) {
            if (error instanceof ZodError) {
                error.issues.forEach(issue => {
                    toast.error(issue.message);
                });
            } else if (error instanceof Error) {
                logger.error("Validation or Save error", error);
                toast.error(error.message);
            } else {
                const appError = AppError.fromAny(error);
                toast.error(appError.message);
            }
            return false;
        } finally {
            runInAction(() => {
                this.isSaving = false;
            });
        }
    }
}
