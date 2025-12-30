import type { JsonObject } from "@/core/types/json";

// ─────────────────────────────────────────────────────────────────────────────
// Form Registration Types
// ─────────────────────────────────────────────────────────────────────────────

/**
 * A registered form's data handler callback.
 * Called when transcription completes with structured JSON data.
 */
export type FormDataHandler = (data: JsonObject) => void;

/**
 * A function that returns the prompt for the AI transcription.
 * This describes the form's structure and expected data format.
 */
export type FormPromptProvider = () => string;

/**
 * A registered form in the global transcriber registry.
 */
export interface RegisteredForm {
    /** Unique identifier for the form */
    readonly id: string;
    
    /** Human-readable name for the form (shown in selector) */
    readonly name: string;
    
    /** Function that returns the AI prompt for this form */
    readonly getPrompt: FormPromptProvider;
    
    /** Handler called with transcribed data */
    readonly handleData: FormDataHandler;
}

/**
 * Parameters for registering a form with the global transcriber.
 */
export interface FormRegistrationParams {
    id: string;
    name: string;
    getPrompt: FormPromptProvider;
    handleData: FormDataHandler;
}

/**
 * Cleanup function returned by registerForm.
 * Call this to unregister the form (typically in useEffect cleanup).
 */
export type UnregisterForm = () => void;

// ─────────────────────────────────────────────────────────────────────────────
// Context Types
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The value provided by GlobalTranscriberContext.
 */
export interface GlobalTranscriberContextValue {
    /**
     * Registers a form with the global transcriber.
     * @returns Cleanup function to unregister the form.
     */
    registerForm: (params: FormRegistrationParams) => UnregisterForm;
    
    /**
     * Gets all currently registered forms.
     */
    getRegisteredForms: () => RegisteredForm[];
    
    /**
     * Gets the count of registered forms.
     */
    getRegisteredFormsCount: () => number;
}
