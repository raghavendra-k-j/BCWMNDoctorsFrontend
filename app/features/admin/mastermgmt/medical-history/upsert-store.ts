import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { upsertMedicalHistoryMaster, queryMedicalHistoryMaster } from "@/domain/admin/medical-history-master/services";
import { MedicalHistoryCategory, MedicalHistoryInputType } from "@/domain/admin/medical-history-master/models";
import { MedicalHistoryMasterSchema, type MedicalHistoryMasterFormValues } from "@/domain/admin/medical-history-master/schema";
import { toast } from "@/ui/components/toast";
import { InputValue } from "@/ui/utils/input-value";
import { action, makeObservable, observable, runInAction } from "mobx";

export class MedicalHistoryUpsertStore {
    id?: string;
    category = new InputValue<MedicalHistoryCategory>("Past Medical History");
    displayName = new InputValue<string>("");
    inputType = new InputValue<MedicalHistoryInputType>("Single select");
    options = new InputValue<string>("");
    displayDefault = new InputValue<boolean>(false);
    displayOrder = new InputValue<number>(1);
    active = new InputValue<boolean>(true);
    
    isSaving: boolean = false;
    isLoading: boolean = false;

    constructor(id: string | null = null) {
        this.id = id || undefined;
        makeObservable(this, {
            isSaving: observable,
            isLoading: observable,
            save: action,
        });

        if (id) {
            this.loadItem(id);
        }
    }

    async loadItem(id: string) {
        try {
            runInAction(() => { this.isLoading = true; });
            const res = (await queryMedicalHistoryMaster({ page: 1, pageSize: 1000 })).getOrThrow();
            const item = res.items.find(i => i.id === id);
            if (item) {
                runInAction(() => {
                    this.category.set(item.category);
                    this.displayName.set(item.displayName);
                    this.inputType.set(item.inputType);
                    this.options.set(item.options);
                    this.displayDefault.set(item.displayDefault);
                    this.displayOrder.set(item.displayOrder);
                    this.active.set(item.active);
                });
            }
        } catch (error) {
            logger.error("Failed to load item for edit", error);
            toast.error("Failed to load item details");
        } finally {
            runInAction(() => {
                this.isLoading = false;
            });
        }
    }

    async save() {
        try {
            const dataToValidate = {
                id: this.id,
                category: this.category.value,
                displayName: this.displayName.value,
                inputType: this.inputType.value,
                options: this.options.value,
                displayDefault: this.displayDefault.value,
                displayOrder: this.displayOrder.value,
                active: this.active.value,
            };
            const validatedData = MedicalHistoryMasterSchema.parse(dataToValidate);
            
            runInAction(() => {
                this.isSaving = true;
            });
            await upsertMedicalHistoryMaster(validatedData).then(res => res.getOrThrow());
            toast.success(this.id ? "Item updated successfully" : "Item added successfully");
            return true;
        } catch (error) {
            if (error instanceof Error) {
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
