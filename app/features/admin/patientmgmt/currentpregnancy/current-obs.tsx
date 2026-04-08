// pregnancy-status-form.tsx
// Top-level form: radio selector for Woman's status + conditional field sections
// Status options: Pregnant | PNC (Mother) | Post-Termination | Miscarriage

import { useState, useCallback, useEffect } from "react";
import { observer, Observer } from "mobx-react-lite";
import { Baby, HeartPulse, Ban, AlertCircle, CheckCircle2, Info } from "lucide-react";
import { useCurrentPregnancyStore } from "./context";
import {
    PregnantFields,
    PostPregnancyFields,
    VoiceInputButton,
    generateCurrentPregnancyPrompt,
    generatePregnancyOutcomeDatePrompt,
    useTranscriptionHandler,
    usePregnancyOutcomeDateTranscriptionHandler,
    SelectFormField
} from "./form";
import { PREGNANCY_OUTCOMES } from "@/domain/common/const/currentpregancy-const";

// ============================================================================
// TYPES
// ============================================================================

export type PregnancyStatus = "Pregnant" | "Mother (PNC)" | "Post-Termination" | "Miscarriage";

// ============================================================================
// STATUS OPTIONS CONFIG
// ============================================================================

interface StatusOption {
    value: PregnancyStatus;
    label: string;
    description: string;
    icon: React.ReactNode;
}

const STATUS_OPTIONS: StatusOption[] = [
    {
        value: "Pregnant",
        label: "Pregnant",
        description: "Currently pregnant",
        icon: <Baby className="size-4" />,
    },
    {
        value: "Mother (PNC)",
        label: "Mother (PNC)",
        description: "Post-natal care after delivery",
        icon: <HeartPulse className="size-4" />,
    },
    {
        value: "Post-Termination",
        label: "Post-Termination",
        description: "After termination of pregnancy",
        icon: <Ban className="size-4" />,
    },
    {
        value: "Miscarriage",
        label: "Miscarriage",
        description: "After pregnancy loss",
        icon: <AlertCircle className="size-4" />,
    },
];


// ============================================================================
// STATUS RADIO SELECTOR
// ============================================================================

// ============================================================================
// MAIN PREGNANCY STATUS FORM
// ============================================================================

interface PregnancyStatusFormProps {
    idPrefix?: string;
    disabled?: boolean;
    /** Date when this record was created/last updated (for GA snapshot label) */
    recordedAt?: Date;
    /** Optional voice input handler (fires the transcription flow externally) */
    onVoiceInput?: (type: "main" | "outcome", prompt: string) => void;
    isVoiceLoading?: boolean;
}

export const PregnancyStatusForm = observer(({
    idPrefix = "preg-status",
    disabled = false,
    recordedAt,
    onVoiceInput,
    isVoiceLoading = false,
}: PregnancyStatusFormProps) => {
    const store = useCurrentPregnancyStore();
    const handleStatusChange = useCallback(
        (next: PregnancyStatus) => {
            store.setStatus(next);
        },
        [store]
    );

    const handleMainVoiceClick = useCallback(() => {
        onVoiceInput?.("main", generateCurrentPregnancyPrompt());
    }, [onVoiceInput]);

    const handleOutcomeVoiceClick = useCallback(() => {
        const status = store.status;
        const outcomeType =
            status === "Mother (PNC)" ? "Delivery" :
                status === "Post-Termination" ? "Termination" :
                    "Miscarriage";
        onVoiceInput?.("outcome", generatePregnancyOutcomeDatePrompt(outcomeType));
    }, [onVoiceInput, store.status]);

    console.log("Current Pregnancy Status (UI):", store.status);

    // Normalize status for resilient checks
    const currentStatus = typeof store.status === 'string'
        ? store.status.toLowerCase()
        : (store.status as any)?.value?.toLowerCase() || store.status;

    return (
        <div className="space-y-6">
            {/* ── Status selector ── */}
            <div className="max-w-md">
                <SelectFormField
                    id={`${idPrefix}-woman-status`}
                    label="Woman's Status"
                    placeholder="Select current status..."
                    field={store.statusField as any}
                    options={STATUS_OPTIONS}
                    optionValue={(opt: any) => opt?.value || opt}
                    optionLabel={(opt: any) => opt?.label || opt}
                    disabled={disabled}
                    required
                />
            </div>

            {/* ── Conditional field sections ── */}
            <Observer>
                {() => {
                    const status = typeof store.status === 'string'
                        ? store.status
                        : (store.status as any)?.value || "";

                    return (
                        <>
                            {status === "Pregnant" && (
                                <Section
                                    title="Pregnancy Details"
                                    voiceButton={
                                        onVoiceInput && (
                                            <VoiceInputButton
                                                onClick={handleMainVoiceClick}
                                                isLoading={isVoiceLoading}
                                                label="Voice input for pregnancy details"
                                            />
                                        )
                                    }
                                >
                                    <PregnantFields
                                        idPrefix={idPrefix}
                                        disabled={disabled}
                                        recordedAt={recordedAt}
                                    />
                                </Section>
                            )}

                            {(status === "Mother (PNC)" || status === "Post-Termination" || status === "Miscarriage") && (
                                <Section
                                    title={
                                        status === "Mother (PNC)"
                                            ? "Post-Natal Care Details"
                                            : status === "Post-Termination"
                                                ? "Post-Termination Details"
                                                : "Miscarriage Details"
                                    }
                                    voiceButton={
                                        onVoiceInput && (
                                            <VoiceInputButton
                                                onClick={handleOutcomeVoiceClick}
                                                isLoading={isVoiceLoading}
                                                label="Voice input for outcome date"
                                            />
                                        )
                                    }
                                >
                                    <PostPregnancyFields
                                        idPrefix={idPrefix}
                                        disabled={disabled}
                                        status={status as any}
                                    />
                                </Section>
                            )}

                            {/* ── No status selected placeholder ── */}
                            {!status && (
                                <div className="flex items-center gap-2 text-sm text-slate-400 py-4 px-3 rounded-lg border border-dashed border-slate-200">
                                    <Info className="size-4 flex-shrink-0" />
                                    <span>Select a status above to see the relevant fields.</span>
                                </div>
                            )}
                        </>
                    );
                }}
            </Observer>
        </div>
    );
});

// ============================================================================
// SECTION WRAPPER
// ============================================================================

interface SectionProps {
    title: string;
    children: React.ReactNode;
    voiceButton?: React.ReactNode;
}

function Section({ title, children, voiceButton }: SectionProps) {
    return (
        <div >
            <div >
                {/* <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                    <CheckCircle2 className="size-4 text-primary" />
                    {title}
                </h3> */}
                {voiceButton}
            </div>
            {children}
        </div>
    );
}