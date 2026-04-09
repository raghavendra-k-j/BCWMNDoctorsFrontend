import type { AppError } from "@/core/error/app-error";
import { transcribeNamespace } from "@/i18n/namespaces";
import { errorToast, warningToast } from "@/ui/components/toast";
import { TooltipView } from "@/ui/components/tooltip";
import { AlertCircle, Check, Mic, Pause, Play, RotateCcw, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import styles from "./record-button.module.css";
import { RecordButtonContext, RecordButtonStore, useRecordButtonStore } from "./record-button.store";
import type { RecordButtonProps, RecordButtonRef } from "./record-button.types";
import { SpeakingGuideDialog } from "./guide/view";

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────

/**
 * A reusable voice recording button with whisper-style UI and real-time
 * voice visualization. Captures audio and sends it to a transcriber for processing.
 *
 * @example
 * ```tsx
 * <RecordButton
 *     transcriber={myTranscriber}
 *     onResult={(result) => console.log(result.data)}
 *     onError={(error) => toast.error(error.message)}
 * />
 * ```
 */
export const RecordButton = forwardRef<RecordButtonRef, RecordButtonProps>(function RecordButton(props, ref) {
    const { t } = useTranslation(transcribeNamespace);
    const storeRef = useRef<RecordButtonStore | null>(null);

    // Default error handler - shows error toast if consumer doesn't provide one
    const defaultErrorHandler = (error: AppError) => {
        errorToast(error.message, {
            description: error.description ?? undefined,
        });
    };

    // Initialize store once
    if (!storeRef.current) {
        storeRef.current = new RecordButtonStore(
            t,
            {
                transcriber: props.transcriber,
                prompt: props.prompt,
                maxDurationSeconds: props.maxDurationSeconds,
                minDurationSeconds: props.minDurationSeconds,
            },
            {
                onResult: props.onResult,
                onError: props.onError ?? defaultErrorHandler,
                onTranscriptionError: props.onTranscriptionError,
                onErrorToast: (error: AppError) => {
                    errorToast(error.message, {
                        description: error.description ?? undefined,
                    });
                },
                onStateChange: props.onStateChange,
                onStatusChange: props.onStatusChange,
                onCompletionChange: props.onCompletionChange,
                onMaxDurationReached: () => {
                    warningToast(
                        t("recording.notifications.maxDurationReached.message"),
                        { description: t("recording.notifications.maxDurationReached.description") }
                    );
                },
                onResumeBlocked: () => {
                    warningToast(
                        t("recording.notifications.resumeBlocked.message"),
                        { description: t("recording.notifications.resumeBlocked.description") }
                    );
                },
            }
        );
    }

    const store = storeRef.current;

    // Expose stop/cancel to parent via ref
    useImperativeHandle(ref, () => ({
        stop: () => store.stop(),
        cancel: () => store.cancel(),
        retry: () => store.retry(),
    }), [store]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            store.dispose();
        };
    }, [store]);

    return (
        <RecordButtonContext.Provider value={store}>
            <RecordButtonContent />
            <SpeakingGuideDialog />
        </RecordButtonContext.Provider>
    );
});

// ─────────────────────────────────────────────────────────────────────────────
// Content Switcher
// ─────────────────────────────────────────────────────────────────────────────

function RecordButtonContent() {
    const store = useRecordButtonStore();

    return (
        <Observer>
            {() => {
                if (store.isProcessing) {
                    return <ProcessingIndicator />;
                }
                if (store.isError) {
                    return <ErrorOverlay />;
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
// Idle State - Whisper Orb
// ─────────────────────────────────────────────────────────────────────────────

function IdleButton() {
    const store = useRecordButtonStore();
    const { t } = useTranslation(transcribeNamespace);

    return (
        <Observer>
            {() => (
                <TooltipView
                    trigger={
                        <div className={styles.whisperOrb}>
                            <button
                                type="button"
                                onClick={store.start}
                                disabled={store.isProcessing}
                                className={`${styles.coreButton} ${styles.startButton}`}
                                aria-label={t("recording.actions.start")}
                            >
                                <Mic size={14} className={styles.micIcon} />
                            </button>
                        </div>
                    }
                    content={t("recording.tooltips.startRecording")}
                    contentProps={{ variant: "dark" }}
                />
            )}
        </Observer>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Active State - Recording Controls with Voice Visualization
// ─────────────────────────────────────────────────────────────────────────────

function ActiveControls() {
    const store = useRecordButtonStore();
    const { t } = useTranslation(transcribeNamespace);

    return (
        <div className={styles.controlPanel}>
            {/* Whisper Orb with voice visualization */}
            <WhisperOrb />

            {/* Timer with waveform bars */}
            <TimerWithWaveform />

            {/* Discard Button */}
            <TooltipView
                trigger={(
                    <button
                        type="button"
                        onClick={store.cancel}
                        className={`${styles.iconButton} ${styles.discardButton}`}
                        aria-label={t("recording.actions.discard")}
                    >
                        <Trash2 size={14} />
                    </button>
                )}
                content={t("recording.tooltips.discardRecording")}
                contentProps={{ variant: "dark" }}
            />

            {/* Done Button */}
            <TooltipView
                trigger={(
                    <button
                        type="button"
                        onClick={store.stop}
                        className={`${styles.iconButton} ${styles.doneButton}`}
                        aria-label={t("recording.actions.stop")}
                    >
                        <Check size={14} />
                    </button>
                )}
                content={t("recording.tooltips.stopAndTranscribe")}
                contentProps={{ variant: "dark" }}
            />
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Whisper Orb Component
// ─────────────────────────────────────────────────────────────────────────────

function WhisperOrb() {
    const store = useRecordButtonStore();
    const { t } = useTranslation(transcribeNamespace);

    // Handle click to toggle pause/resume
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
                    ? t("recording.tooltips.pauseRecording")
                    : t("recording.tooltips.resumeRecording");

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
    const store = useRecordButtonStore();
    const { t } = useTranslation(transcribeNamespace);

    // Bar configurations with frequency band preferences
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
                const { level, lowBand, midBand, highBand } = store.audioData;
                const isRecording = store.isRecording;

                // Map band names to values
                const bandValues = { low: lowBand, mid: midBand, high: highBand };

                return (
                    <div className={styles.timerContainer}>
                        {/* Waveform bars - each responds to its assigned frequency band */}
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
    return (
        <div className={styles.processingOverlay}>
            <div className={styles.processingDots}>
                <div className={styles.processingDot} />
                <div className={styles.processingDot} />
                <div className={styles.processingDot} />
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Error Overlay - Retry / Discard
// ─────────────────────────────────────────────────────────────────────────────

function ErrorOverlay() {
    const store = useRecordButtonStore();
    const { t } = useTranslation(transcribeNamespace);

    return (
        <div className={styles.errorOverlay}>
            <div className={styles.errorActions}>
                <TooltipView
                    trigger={
                        <button
                            type="button"
                            onClick={store.retry}
                            className={`${styles.iconButton} ${styles.retryButton}`}
                            aria-label={t("recording.actions.retry")}
                        >
                            <RotateCcw size={14} />
                        </button>
                    }
                    content={
                        <div className={styles.errorTooltip}>
                            <div className={styles.errorTooltipHeader}>
                                <AlertCircle size={12} />
                                <span>{store.error?.message ?? t("recording.status.error")}</span>
                            </div>
                            {store.error?.description && (
                                <p className={styles.errorTooltipDesc}>{store.error.description}</p>
                            )}
                            <div className={styles.errorTooltipFooter}>
                                <button type="button" className={styles.errorTooltipRetry} onClick={store.retry}>{t("recording.actions.retry")}</button>
                            </div>
                        </div>
                    }
                    contentProps={{ variant: "dark" }}
                />
                <TooltipView
                    trigger={
                        <button
                            type="button"
                            onClick={store.discard}
                            className={`${styles.iconButton} ${styles.discardButton}`}
                            aria-label={t("recording.actions.discard")}
                        >
                            <Trash2 size={14} />
                        </button>
                    }
                    content={t("recording.tooltips.discardRecording")}
                    contentProps={{ variant: "dark" }}
                />
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Re-exports for convenience
// ─────────────────────────────────────────────────────────────────────────────

export type { RecordButtonProps, RecordButtonRef } from "./record-button.types";
export type { Transcriber, TranscribeResult } from "./transcriber";

