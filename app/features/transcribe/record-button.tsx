import { useEffect, useRef } from "react";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { Trash2, Pause, Play, Check, Loader2, Mic } from "lucide-react";
import { RecordButtonContext, RecordButtonStore, useRecordButtonStore } from "./record-button.store";
import type { RecordButtonProps } from "./record-button.types";
import { transcribeNamespace } from "@/i18n/namespaces";
import styles from "./record-button.module.css";

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────

/**
 * A reusable voice recording button that captures audio and sends it to a
 * transcriber for processing. Supports start, pause, resume, stop, and cancel.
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
export function RecordButton(props: RecordButtonProps) {
    const storeRef = useRef<RecordButtonStore | null>(null);
    
    // Initialize store once
    if (!storeRef.current) {
        storeRef.current = new RecordButtonStore(
            {
                transcriber: props.transcriber,
                prompt: props.prompt,
                maxDurationSeconds: props.maxDurationSeconds,
                minDurationSeconds: props.minDurationSeconds,
            },
            {
                onResult: props.onResult,
                onError: props.onError,
                onTranscriptionError: props.onTranscriptionError,
                onStateChange: props.onStateChange,
            }
        );
    }

    const store = storeRef.current;

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            store.dispose();
        };
    }, [store]);

    return (
        <RecordButtonContext.Provider value={store}>
            <RecordButtonContent />
        </RecordButtonContext.Provider>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Content Switcher
// ─────────────────────────────────────────────────────────────────────────────

function RecordButtonContent() {
    const store = useRecordButtonStore();

    return (
        <Observer>
            {() => {
                if (store.isActive) {
                    return <ActiveControls />;
                }
                return <IdleButton />;
            }}
        </Observer>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Idle State (Start Button)
// ─────────────────────────────────────────────────────────────────────────────

function IdleButton() {
    const store = useRecordButtonStore();
    const { t } = useTranslation(transcribeNamespace);

    return (
        <Observer>
            {() => (
                <button
                    type="button"
                    onClick={store.start}
                    disabled={store.isProcessing}
                    className={`${styles.iconButton} ${styles.startButton}`}
                    aria-label={store.isProcessing 
                        ? t("recording.status.processing") 
                        : t("recording.actions.start")
                    }
                >
                    {store.isProcessing ? (
                        <Loader2 className={styles.loadingSpinner} size={18} />
                    ) : (
                        <Mic size={18} />
                    )}
                </button>
            )}
        </Observer>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Active State (Recording Controls)
// ─────────────────────────────────────────────────────────────────────────────

function ActiveControls() {
    const store = useRecordButtonStore();
    const { t } = useTranslation(transcribeNamespace);

    return (
        <div className={styles.controlPanel}>
            <TimerDisplay />
            
            {/* Discard Button */}
            <button
                type="button"
                onClick={store.cancel}
                className={`${styles.iconButton} ${styles.discardButton}`}
                aria-label={t("recording.actions.discard")}
            >
                <Trash2 size={16} />
            </button>

            {/* Pause/Resume Button */}
            <Observer>
                {() => (
                    store.isRecording ? (
                        <button
                            type="button"
                            onClick={store.pause}
                            className={`${styles.iconButton} ${styles.pauseButton}`}
                            aria-label={t("recording.actions.pause")}
                        >
                            <Pause size={16} />
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={store.resume}
                            className={`${styles.iconButton} ${styles.resumeButton}`}
                            aria-label={t("recording.actions.resume")}
                        >
                            <Play size={16} />
                        </button>
                    )
                )}
            </Observer>

            {/* Done Button */}
            <button
                type="button"
                onClick={store.stop}
                className={`${styles.iconButton} ${styles.doneButton}`}
                aria-label={t("recording.actions.stop")}
            >
                <Check size={16} />
            </button>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Timer Display
// ─────────────────────────────────────────────────────────────────────────────

function TimerDisplay() {
    const store = useRecordButtonStore();
    const { t } = useTranslation(transcribeNamespace);

    return (
        <Observer>
            {() => (
                <div className={styles.timer}>
                    <span>{store.formattedElapsedTime}</span>
                    <span className={styles.timerSeparator}>{t("recording.timer.separator")}</span>
                    <span>{store.formattedMaxTime}</span>
                </div>
            )}
        </Observer>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Re-exports for convenience
// ─────────────────────────────────────────────────────────────────────────────

export type { RecordButtonProps } from "./record-button.types";
export type { Transcriber, TranscribeResult } from "./transcriber";
