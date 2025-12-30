import { useMemo } from "react";
import { DemoFormStore } from "./store";
import DemoFormView from "./view";

/**
 * Demo Form Page
 * 
 * A standalone page that demonstrates the integration of:
 * - FieldsController and FieldState for form management
 * - Global transcriber for voice-to-form functionality
 * 
 * This serves as a reference implementation for other forms
 * that want to integrate voice input capabilities.
 */
export default function DemoFormPage() {
    const store = useMemo(() => new DemoFormStore(), []);

    return <DemoFormView store={store} />;
}
