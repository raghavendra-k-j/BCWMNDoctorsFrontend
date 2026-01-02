import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { DemoFormFieldsStore } from "./form-store";
import type { JsonObject } from "@/core/types/json";

//region Context and Hook
export const DemoFormContext = createContext<DemoFormStore | null>(null);
export const useDemoFormStore = () => {
    const store = useContext(DemoFormContext);
    if (!store) {
        throw new Error("useDemoFormStore must be used within a DemoFormContext.Provider");
    }
    return store;
};

//region Types
export type DemoFormStoreProps = {
    // Add any props needed
}

//region Store
export class DemoFormStore {

    // Form Store
    formStore: DemoFormFieldsStore;

    // State
    initDataState: DataState<void> = DataState.data(undefined);
    submitState: DataState<void> = DataState.init();

    // Last transcription data
    lastTranscription: JsonObject | null = null;

    constructor(_props?: DemoFormStoreProps) {
        // Form Store
        this.formStore = new DemoFormFieldsStore({ parentStore: this });

        makeObservable(this, {
            initDataState: observable.ref,
            submitState: observable.ref,
            lastTranscription: observable.ref,
            hasUnsavedChanges: computed,
            isFormValid: computed,
        });
    }

    //region Transcription Integration
    /**
     * Returns the AI prompt for voice transcription.
     * This describes the form's structure and expected data format.
     */
    getTranscriptionPrompt(): string {
        return `You are a form-filling assistant. The user will speak and you need to extract the following fields from their speech for a contact form:

- name: The person's full name
- email: Their email address
- phone: Their phone number (optional)
- message: Any message or content they want to include

Return ONLY a valid JSON object with these fields. Example:
{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "555-1234",
    "message": "I want to schedule an appointment"
}

If a field is not mentioned, use an empty string.`;
    }

    /**
     * Handles transcribed data from the global transcriber.
     * @param data The JSON object containing transcribed data
     */
    handleTranscriptionData(data: JsonObject): void {
        logger.debug("[DemoFormStore] Received transcription data:", data);
        runInAction(() => {
            this.lastTranscription = data;
        });
        this.formStore.populateFromTranscription(data);
    }
    //endregion

    //region Submit Action
    async submitForm(): Promise<void> {
        // Validate the form
        const formValid = this.formStore.form.validateForm();

        if (!formValid) {
            toast.error("Please fix the errors in the form");
            return;
        }

        try {
            runInAction(() => {
                this.submitState = DataState.loading();
            });

            // Simulate form submission
            const formValues = this.formStore.getFormValues();
            logger.info("[DemoFormStore] Form submitted:", formValues);

            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 1000));

            runInAction(() => {
                this.submitState = DataState.data(undefined);
            });

            toast.success("Form submitted successfully! Check console for data.");
        } catch (error) {
            logger.error("[DemoFormStore] Failed to submit form", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.submitState = DataState.error(appError);
            });
            toast.error("Failed to submit form");
        }
    }

    clearForm(): void {
        this.formStore.clearForm();
        runInAction(() => {
            this.lastTranscription = null;
            this.submitState = DataState.init();
        });
    }
    //endregion

    //region Computed Properties
    get hasUnsavedChanges(): boolean {
        if (this.submitState.isSuccess) {
            return false;
        }
        return this.formStore.form.hasChanges;
    }

    get isFormValid(): boolean {
        return this.formStore.form.isValid;
    }
    //endregion
}
//endregion
