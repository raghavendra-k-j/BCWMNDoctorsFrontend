import { useEffect, useRef, useMemo, forwardRef, type ButtonHTMLAttributes } from "react";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { Trash2, Play, Pause, Check, Loader2, Mic, FileText } from "lucide-react";
import { useGlobalTranscriber } from "./context";
import { GlobalTranscriberStore } from "./store";
import { transcribeNamespace } from "@/i18n/namespaces";
import { ActionPopover } from "@/ui/components/popover";
import { TooltipView } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { errorToast, warningToast } from "@/ui/components/toast";
import styles from "../record-button.module.css";
import type { RegisteredForm } from "./types";

// ─────────────────────────────────────────────────────────────────────────────
// Store Context
// ─────────────────────────────────────────────────────────────────────────────

import { createContext, useContext } from "react";

const GlobalTranscriberStoreContext = createContext<GlobalTranscriberStore | null>(null);

function useGlobalTranscriberStore(): GlobalTranscriberStore {
    const context = useContext(GlobalTranscriberStoreContext);
    if (!context) {
        throw new Error("useGlobalTranscriberStore must be used within GlobalRecordButton");
    }
    return context;
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Global record button for the app bar.
 * Shows a mic icon that triggers recording for registered forms.
 */
export function GlobalRecordButton() {
    const { t } = useTranslation(transcribeNamespace);
    const transcriberContext = useGlobalTranscriber();
    const storeRef = useRef<GlobalTranscriberStore | null>(null);

    // Initialize store once
    if (!storeRef.current) {
        storeRef.current = new GlobalTranscriberStore(transcriberContext);
    }

    const store = storeRef.current;

    // Set up callbacks
    useEffect(() => {
        store.setOnError((error) => {
            errorToast(error.message, {
                description: error.description,
            });
        });

        store.setOnMaxDurationReached(() => {
            warningToast(
                t("recording.notifications.maxDurationReached.message"),
                { description: t("recording.notifications.maxDurationReached.description") }
            );
        });

        store.setOnResumeBlocked(() => {
            warningToast(
                t("recording.notifications.resumeBlocked.message"),
                { description: t("recording.notifications.resumeBlocked.description") }
            );
        });

        return () => {
            store.dispose();
        };
    }, [store, t]);


    return (
        <GlobalTranscriberStoreContext.Provider value={store}>
            <GlobalRecordButtonContent />
        </GlobalTranscriberStoreContext.Provider>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Content Switcher
// ─────────────────────────────────────────────────────────────────────────────

function GlobalRecordButtonContent() {
    const store = useGlobalTranscriberStore();

    return (
        <Observer>
            {() => {
                if (store.isProcessing) {
                    return <ProcessingIndicator />;
                }
                if (store.isActive) {
                    return <ActiveControls />;
                }
                return <IdleButton />;
            }}
        </Observer>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Idle State - Mic Button with Form Selector
// ─────────────────────────────────────────────────────────────────────────────

function IdleButton() {
    const store = useGlobalTranscriberStore();
    const { t } = useTranslation(transcribeNamespace);

    return (
        <Observer>
            {() => {
                const forms = store.registeredForms;
                const hasMultipleForms = forms.length > 1;

                // If multiple forms, wrap in a popover
                if (hasMultipleForms) {
                    return (
                        <ActionPopover
                            trigger={
                                <MicTriggerButton
                                    ariaLabel={t("recording.actions.start")}
                                    disabled={store.isProcessing}
                                />
                            }
                            side="bottom"
                            align="end"
                            contentClassName="p-0 rounded-none border-0 shadow-lg"
                        >
                            <FormSelectorContent forms={forms} onSelect={store.selectFormAndStart} />
                        </ActionPopover>
                    );
                }

                // Single or no forms - direct click with tooltip
                return (
                    <TooltipView
                        trigger={
                            <div className={styles.whisperOrb}>
                                <button
                                    type="button"
                                    onClick={store.handleMicClick}
                                    disabled={store.isProcessing}
                                    className={`${styles.coreButton} ${styles.startButton}`}
                                    aria-label={t("recording.actions.start")}
                                >
                                    <Mic size={14} className={styles.micIcon} />
                                </button>
                            </div>
                        }
                        content={t("global.tooltips.startRecording")}
                        contentProps={{ variant: "dark" }}
                    />
                );
            }}
        </Observer>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Mic Trigger Button (for popover)
// ─────────────────────────────────────────────────────────────────────────────

interface MicTriggerButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    ariaLabel: string;
}

const MicTriggerButton = forwardRef<HTMLButtonElement, MicTriggerButtonProps>(
    ({ ariaLabel, disabled, ...props }, ref) => {
        return (
            <div className={styles.whisperOrb}>
                <button
                    ref={ref}
                    type="button"
                    {...props}
                    disabled={disabled}
                    className={`${styles.coreButton} ${styles.startButton}`}
                    aria-label={ariaLabel}
                >
                    <Mic size={14} className={styles.micIcon} />
                </button>
            </div>
        );
    }
);
MicTriggerButton.displayName = "MicTriggerButton";

// ─────────────────────────────────────────────────────────────────────────────
// Form Selector Content
// ─────────────────────────────────────────────────────────────────────────────

interface FormSelectorContentProps {
    forms: RegisteredForm[];
    onSelect: (form: RegisteredForm) => void;
}

function FormSelectorContent({ forms, onSelect }: FormSelectorContentProps) {
    const { t } = useTranslation(transcribeNamespace);
    
    return (
        <div className="min-w-[200px] bg-[var(--sidebar-bg)] text-[color:var(--text-white-primary)]">
            {/* Header */}
            <div className="px-3 py-2 border-b border-[color:var(--profile-popover-divider)]">
                <div className="font-semibold text-sm">{t("global.selector.title")}</div>
                <div className="text-xs text-[color:var(--text-white-tertiary)]">
                    {t("global.selector.subtitle")}
                </div>
            </div>
            
            {/* Form List */}
            <div className="py-1">
                {forms.map((form) => (
                    <button
                        key={form.id}
                        onClick={() => onSelect(form)}
                        className={cn(
                            "flex items-center w-full gap-2 px-3 py-2",
                            "text-sm text-[color:var(--text-white-secondary)]",
                            "hover:text-[color:var(--text-white-primary)]",
                            "hover:bg-[var(--profile-popover-menu-hover-bg)]",
                            "transition-colors cursor-pointer"
                        )}
                    >
                        <FileText className="size-4 shrink-0" />
                        <span>{form.name}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Active State - Recording Controls
// ─────────────────────────────────────────────────────────────────────────────

function ActiveControls() {
    const store = useGlobalTranscriberStore();
    const { t } = useTranslation(transcribeNamespace);

    return (
        <div className={styles.controlPanel}>
            {/* Whisper Orb with voice visualization */}
            <WhisperOrb />

            {/* Timer with waveform bars */}
            <TimerWithWaveform />

            {/* Discard Button */}
            <TooltipView
                trigger={
                    <button
                        type="button"
                        onClick={store.cancel}
                        className={`${styles.iconButton} ${styles.discardButton}`}
                        aria-label={t("recording.actions.discard")}
                    >
                        <Trash2 size={14} />
                    </button>
                }
                content={t("global.tooltips.discardRecording")}
                contentProps={{ variant: "dark" }}
            />

            {/* Done Button */}
            <TooltipView
                trigger={
                    <button
                        type="button"
                        onClick={store.stop}
                        className={`${styles.iconButton} ${styles.doneButton}`}
                        aria-label={t("recording.actions.stop")}
                    >
                        <Check size={14} />
                    </button>
                }
                content={t("global.tooltips.stopAndTranscribe")}
                contentProps={{ variant: "dark" }}
            />
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Whisper Orb Component
// ─────────────────────────────────────────────────────────────────────────────

function WhisperOrb() {
    const store = useGlobalTranscriberStore();
    const { t } = useTranslation(transcribeNamespace);

    const handleClick = () => {
        if (store.isRecording) {
            store.pause();
        } else if (store.isPaused) {
            store.resume();
        }
    };

    return (
        <Observer>
            {() => {
                const isRecording = store.isRecording;
                const isPaused = store.isPaused;
                const { level, lowBand, midBand, highBand, peak } = store.audioData;

                const orbClasses = [
                    styles.whisperOrb,
                    isRecording ? styles.active : "",
                    isPaused ? styles.paused : "",
                ].filter(Boolean).join(" ");

                const tooltipContent = isRecording
                    ? t("global.tooltips.pauseRecording")
                    : t("global.tooltips.resumeRecording");

                return (
                    <TooltipView
                        trigger={
                            <div
                                className={orbClasses}
                                style={{
                                    "--audio-level": level,
                                    "--audio-low": lowBand,
                                    "--audio-mid": midBand,
                                    "--audio-high": highBand,
                                    "--audio-peak": peak,
                                } as React.CSSProperties}
                                onClick={handleClick}
                                role="button"
                                tabIndex={0}
                                aria-label={isRecording ? t("recording.actions.pause") : t("recording.actions.resume")}
                            >
                                {/* Pulse rings */}
                                <div className={`${styles.pulseRing} ${styles.pulseRing3}`} />
                                <div className={`${styles.pulseRing} ${styles.pulseRing2}`} />
                                <div className={`${styles.pulseRing} ${styles.pulseRing1}`} />

                                {/* Core button - shows Pause when recording, Play when paused */}
                                <div className={`${styles.coreButton} ${isPaused ? styles.pausedButton : styles.activeButton}`}>
                                    {isPaused ? (
                                        <Play size={14} className={styles.micIcon} />
                                    ) : (
                                        <Pause size={14} className={styles.micIcon} />
                                    )}
                                </div>
                            </div>
                        }
                        content={tooltipContent}
                        contentProps={{ variant: "dark" }}
                    />
                );
            }}
        </Observer>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Timer with Waveform Visualization
// ─────────────────────────────────────────────────────────────────────────────

function TimerWithWaveform() {
    const store = useGlobalTranscriberStore();
    const { t } = useTranslation(transcribeNamespace);

    const barConfigs = useMemo(() => [
        { band: 'low' as const, minHeight: 3, maxHeight: 14 },
        { band: 'mid' as const, minHeight: 4, maxHeight: 18 },
        { band: 'high' as const, minHeight: 3, maxHeight: 15 },
        { band: 'mid' as const, minHeight: 4, maxHeight: 20 },
        { band: 'low' as const, minHeight: 3, maxHeight: 12 },
        { band: 'high' as const, minHeight: 4, maxHeight: 16 },
        { band: 'mid' as const, minHeight: 3, maxHeight: 17 },
    ], []);

    return (
        <Observer>
            {() => {
                const { lowBand, midBand, highBand } = store.audioData;
                const isRecording = store.isRecording;

                const bandValues = { low: lowBand, mid: midBand, high: highBand };

                return (
                    <div className={styles.timerContainer}>
                        {/* Waveform bars */}
                        <div className={styles.waveformBars}>
                            {barConfigs.map((config, index) => {
                                const bandLevel = bandValues[config.band];
                                const height = isRecording 
                                    ? config.minHeight + (bandLevel * (config.maxHeight - config.minHeight))
                                    : config.minHeight;

                                return (
                                    <div
                                        key={index}
                                        className={styles.waveBar}
                                        style={{ height: `${height}px` }}
                                    />
                                );
                            })}
                        </div>

                        {/* Timer */}
                        <div className={styles.timer}>
                            <span>{store.formattedElapsedTime}</span>
                            <span className={styles.timerSeparator}>{t("recording.timer.separator")}</span>
                            <span>{store.formattedMaxTime}</span>
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Processing Indicator
// ─────────────────────────────────────────────────────────────────────────────

function ProcessingIndicator() {
    const { t } = useTranslation(transcribeNamespace);

    return (
        <div className={styles.processingOverlay}>
            <Loader2 size={18} className={styles.loadingSpinner} />
            <span>{t("recording.status.processing")}</span>
            <div className={styles.processingDots}>
                <div className={styles.processingDot} />
                <div className={styles.processingDot} />
                <div className={styles.processingDot} />
            </div>
        </div>
    );
}
