import { createContext, useCallback, useContext, useRef, type ReactNode } from "react";
import type { 
    GlobalTranscriberContextValue, 
    RegisteredForm, 
    FormRegistrationParams, 
    UnregisterForm 
} from "./types";

// ─────────────────────────────────────────────────────────────────────────────
// Context
// ─────────────────────────────────────────────────────────────────────────────

const GlobalTranscriberContext = createContext<GlobalTranscriberContextValue | null>(null);

// ─────────────────────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Hook for forms to register themselves with the global transcriber.
 * 
 * @example
 * ```tsx
 * const { registerForm } = useGlobalTranscriber();
 * 
 * useEffect(() => {
 *     return registerForm({
 *         id: 'contact-form',
 *         name: 'Contact Form',
 *         getPrompt: () => 'Extract name, email, and message...',
 *         handleData: (data) => setFormValues(data)
 *     });
 * }, [registerForm]);
 * ```
 */
export function useGlobalTranscriber(): GlobalTranscriberContextValue {
    const context = useContext(GlobalTranscriberContext);
    if (!context) {
        throw new Error("useGlobalTranscriber must be used within GlobalTranscriberProvider");
    }
    return context;
}

// ─────────────────────────────────────────────────────────────────────────────
// Provider
// ─────────────────────────────────────────────────────────────────────────────

interface GlobalTranscriberProviderProps {
    children: ReactNode;
}

/**
 * Provider component that maintains the form registry.
 * Should be placed high in the component tree (e.g., in the root layout).
 */
export function GlobalTranscriberProvider({ children }: GlobalTranscriberProviderProps) {
    // Using a ref to avoid re-renders when forms register/unregister
    const formsRef = useRef<Map<string, RegisteredForm>>(new Map());

    const registerForm = useCallback((params: FormRegistrationParams): UnregisterForm => {
        const { id, name, getPrompt, handleData } = params;
        
        const form: RegisteredForm = {
            id,
            name,
            getPrompt,
            handleData
        };
        
        formsRef.current.set(id, form);
        
        // Return cleanup function
        return () => {
            formsRef.current.delete(id);
        };
    }, []);

    const getRegisteredForms = useCallback((): RegisteredForm[] => {
        return Array.from(formsRef.current.values());
    }, []);

    const getRegisteredFormsCount = useCallback((): number => {
        return formsRef.current.size;
    }, []);

    const value: GlobalTranscriberContextValue = {
        registerForm,
        getRegisteredForms,
        getRegisteredFormsCount
    };

    return (
        <GlobalTranscriberContext.Provider value={value}>
            {children}
        </GlobalTranscriberContext.Provider>
    );
}
