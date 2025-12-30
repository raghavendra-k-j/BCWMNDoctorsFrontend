// ─────────────────────────────────────────────────────────────────────────────
// Global Transcriber - Public API
// ─────────────────────────────────────────────────────────────────────────────

// Context & Hook
export { GlobalTranscriberProvider, useGlobalTranscriber } from "./context";

// Components
export { GlobalRecordButton } from "./global-record-button";
export { DemoVoiceForm } from "./demo-voice-form";

// Store (for advanced usage)
export { GlobalTranscriberStore } from "./store";

// Types
export type { 
    RegisteredForm, 
    FormRegistrationParams, 
    FormDataHandler, 
    FormPromptProvider,
    UnregisterForm,
    GlobalTranscriberContextValue 
} from "./types";

