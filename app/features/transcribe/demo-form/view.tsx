/**
 * Demo Form View
 * 
 * A sample form demonstrating how to:
 * 1. Use FieldsController and FieldState for form management
 * 2. Register with the global transcriber for voice input
 * 
 * @example
 * ```tsx
 * import DemoFormView from "@/features/transcribe/demo-form/view";
 * 
 * function MyPage() {
 *     const store = useMemo(() => new DemoFormStore(), []);
 *     return <DemoFormView store={store} />;
 * }
 * ```
 */

import { useEffect, useState, useCallback } from "react";
import { Observer } from "mobx-react-lite";
import { useGlobalTranscriber } from "../global/context";
import { DemoFormContext, DemoFormStore, useDemoFormStore } from "./store";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { PhoneFormField } from "@/ui/components/phone-field";
import { Button } from "@/ui/components/button";
import { FormCard, FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { emailFormatter, personNameFormatter } from "@/ui/input-formatters/identity-formatters";
import { getCookieValue, parseCookies } from "@/core/utils/cookies";
import { Input } from "@/ui/components/input/input";
import { KeyRound, Check, X } from "lucide-react";
import type { IcdCodeListItem } from "@/domain/common/models/icd-code-models";
import { IcdCodeSelector } from "@/features/common/icd-codes-selector";

//region Cookie Name
const API_KEY_COOKIE = "gemini_api_key";
//endregion

//region Main View
export default function DemoFormView({ store }: { store: DemoFormStore }) {
    const { registerForm } = useGlobalTranscriber();

    // Register form with global transcriber
    useEffect(() => {
        const unregister = registerForm({
            id: "demo-contact-form",
            name: "Demo Contact Form",
            getPrompt: () => store.getTranscriptionPrompt(),
            handleData: (data) => store.handleTranscriptionData(data)
        });

        // Cleanup: unregister when component unmounts
        return unregister;
    }, [registerForm, store]);

    return (
        <DemoFormContext.Provider value={store}>
            <AdminScrollableContainer className="p-6">
                <div className="max-w-2xl mx-auto">
                    <FormCard className="divide-y divide-default">
                        <FormHeader />
                        <ApiKeySettingsSection />
                        <ContactFormSection />
                        <LastTranscriptionSection />
                    </FormCard>
                </div>
            </AdminScrollableContainer>
        </DemoFormContext.Provider>
    );
}
//endregion

//region Form Header
function FormHeader() {
    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>Demo Contact Form</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="p-4">
                <p className="text-sm text-tertiary">
                    This form demonstrates the integration with the global transcriber using FieldsController and FieldState.
                    Click the mic button in the app bar to fill it with voice.
                </p>
            </FormSectionContent>
        </FormCardSection>
    );
}
//endregion

//region API Key Settings Section
function ApiKeySettingsSection() {
    const [apiKey, setApiKey] = useState("");
    const [savedKey, setSavedKey] = useState<string | undefined>(undefined);
    const [showKey, setShowKey] = useState(false);

    // Load saved key on mount
    useEffect(() => {
        if (typeof document !== 'undefined') {
            const cookies = parseCookies(document.cookie);
            const existingKey = getCookieValue(cookies, API_KEY_COOKIE);
            setSavedKey(existingKey || undefined);
        }
    }, []);

    const saveApiKey = useCallback(() => {
        if (!apiKey.trim()) return;
        
        // Set cookie with 7-day expiry
        const expires = new Date();
        expires.setDate(expires.getDate() + 7);
        document.cookie = `${API_KEY_COOKIE}=${encodeURIComponent(apiKey.trim())}; expires=${expires.toUTCString()}; path=/`;
        
        setSavedKey(apiKey.trim());
        setApiKey("");
    }, [apiKey]);

    const clearApiKey = useCallback(() => {
        // Delete the cookie
        document.cookie = `${API_KEY_COOKIE}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/`;
        setSavedKey(undefined);
    }, []);

    const maskKey = (key: string) => {
        if (key.length <= 8) return "****";
        return key.slice(0, 4) + "..." + key.slice(-4);
    };

    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4" />
                    API Key Settings
                </FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="p-4 lg:p-6">
                <p className="text-sm text-tertiary mb-4">
                    For testing, you can provide your own Google Gemini API key. 
                    This key will be stored in a cookie and used for transcription requests.
                </p>

                {/* Current Key Status */}
                <div className="flex items-center gap-2 mb-4 p-3 rounded-md bg-secondary">
                    <span className="text-sm font-medium">Status:</span>
                    {savedKey ? (
                        <span className="flex items-center gap-2 text-sm text-success">
                            <Check className="w-4 h-4" />
                            API Key configured 
                            <span className="text-tertiary">
                                ({showKey ? savedKey : maskKey(savedKey)})
                            </span>
                            <button 
                                type="button"
                                onClick={() => setShowKey(!showKey)}
                                className="text-xs underline text-tertiary hover:text-default"
                            >
                                {showKey ? "Hide" : "Show"}
                            </button>
                        </span>
                    ) : (
                        <span className="flex items-center gap-2 text-sm text-warning">
                            <X className="w-4 h-4" />
                            No API Key (using server default)
                        </span>
                    )}
                </div>

                {/* Input and Actions */}
                <div className="flex gap-3">
                    <Input
                        type="password"
                        placeholder="Enter your Gemini API Key"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        className="flex-1"
                    />
                    <Button
                        type="button"
                        variant="default"
                        onClick={saveApiKey}
                        disabled={!apiKey.trim()}
                    >
                        Save
                    </Button>
                    {savedKey && (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={clearApiKey}
                        >
                            Clear
                        </Button>
                    )}
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}
//endregion

//region Contact Form Section
function ContactFormSection() {
    const store = useDemoFormStore();
    const [selectedIcdCode, setSelectedIcdCode] = useState<IcdCodeListItem | null>(null);

    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>Contact Information</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="p-4 lg:p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
                    <IcdCodeSelector
                        
                    />
                    <TextFormField
                        id="input-name"
                        label="Name"
                        placeholder="Enter your name"
                        field={store.formStore.name}
                        required
                        inputFormatters={[personNameFormatter()]}
                        className="lg:col-span-1"
                    />

                    <TextFormField
                        id="input-email"
                        label="Email"
                        placeholder="Enter your email"
                        field={store.formStore.email}
                        required
                        inputFormatters={[emailFormatter()]}
                        className="lg:col-span-1"
                    />

                    <PhoneFormField
                        id="input-phone"
                        label="Phone"
                        placeholder="Enter your phone (optional)"
                        field={store.formStore.phone}
                        className="lg:col-span-2"
                    />

                    <TextareaFormField
                        id="input-message"
                        label="Message"
                        placeholder="Enter your message"
                        field={store.formStore.message}
                        rows={3}
                        className="lg:col-span-2"
                    />
                </div>

                <div className="flex gap-3 mt-6">
                    <Observer>
                        {() => (
                            <Button
                                type="button"
                                variant="default"
                                onClick={() => store.submitForm()}
                                disabled={store.submitState.isLoading}
                                className="flex-1"
                            >
                                {store.submitState.isLoading ? "Submitting..." : "Submit"}
                            </Button>
                        )}
                    </Observer>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => store.clearForm()}
                    >
                        Clear
                    </Button>
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}
//endregion

//region Last Transcription Section
function LastTranscriptionSection() {
    const store = useDemoFormStore();

    return (
        <Observer>
            {() => {
                if (!store.lastTranscription) {
                    return null;
                }

                return (
                    <FormCardSection>
                        <FormSectionHeader>
                            <FormSectionTitle>Last Transcription</FormSectionTitle>
                        </FormSectionHeader>
                        <FormSectionContent className="p-4">
                            <div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 rounded-md">
                                <pre className="text-xs text-emerald-700 dark:text-emerald-300 overflow-auto whitespace-pre-wrap">
                                    {JSON.stringify(store.lastTranscription, null, 2)}
                                </pre>
                            </div>
                        </FormSectionContent>
                    </FormCardSection>
                );
            }}
        </Observer>
    );
}
//endregion

