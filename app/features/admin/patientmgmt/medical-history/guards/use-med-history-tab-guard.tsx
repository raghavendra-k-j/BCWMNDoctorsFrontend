import * as React from "react";
import { useTranslation } from "react-i18next";
import { medHistoryNamespace } from "@/i18n/namespaces";
import { useRecordingAwareTabSwitch } from "@/features/shared/components/recording-navigation";
import type { RecordingNavigationController } from "@/features/shared/components/recording-navigation";
import { useConfirmDialog } from "@/ui/components/alert-dialog";
import type { MedicalHistoryTab } from "../models";
import type { MedicalHistoryDataStore } from "../store";
import type { MedicalHistoryEditable } from "../medical-history-editable";
import { getTabConfig } from "../menu";
import { UnresolvedVoiceBlockerDialog } from "./unresolved-voice-blocker-dialog";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface UseMedHistoryTabGuardOptions {
    /** The currently active tab */
    activeTab: MedicalHistoryTab;
    /** Callback invoked when all guards pass and the tab should actually change */
    onTabChange: (tab: MedicalHistoryTab) => void;
    /** The medical history data store (used to inspect current tab's shared store) */
    dataStore: MedicalHistoryDataStore;
    /** Recording controller for the recording-aware tab switch guard */
    recordingController: RecordingNavigationController;
}

interface UseMedHistoryTabGuardReturn {
    /**
     * Call this to request a tab change. The interceptor pipeline will evaluate
     * all guards in priority order and either allow the change or show the
     * appropriate dialog.
     */
    requestTabChange: (tab: MedicalHistoryTab) => void;
    /**
     * A single ReactNode containing all guard dialogs. Render this once in the
     * component tree — it internally manages which dialog is visible based on
     * the current guard state.
     */
    guardDialogs: React.ReactNode;
}

// ─────────────────────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Unified interceptor pipeline for medical history tab navigation.
 *
 * This hook replaces the fragmented guard logic that was previously scattered
 * across `MedicalHistoryView` (unresolved voice check, empty selection check)
 * and composed via separate hook calls (`useRecordingAwareTabSwitch`,
 * `useConfirmDialog`).
 *
 * ## Guard Priority (highest to lowest)
 *
 * 1. **Active Recording** — If any audio recording/processing is active, the
 *    recording-aware tab switch dialog is shown. This is the highest priority
 *    because recordings are time-sensitive and data loss is immediate.
 *
 * 2. **Unresolved Voice Items** — If the AI transcription recognized medical
 *    conditions but couldn't match them to dropdown options, the user MUST
 *    resolve these before leaving. This blocks the tab switch entirely.
 *
 * 3. **Empty Selection Warning** — If the user toggled "Yes" for a category
 *    but didn't actually select any items, we warn them. This is a soft guard:
 *    the user can choose to proceed anyway.
 *
 * ## Architecture Decision
 *
 * The recording guard is handled by `useRecordingAwareTabSwitch` which has its
 * own completion-tracking logic and dialog. Rather than re-implementing that
 * complex state machine, this hook wraps it: the `onCommit` callback passed to
 * `useRecordingAwareTabSwitch` is our "post-recording guard gate" — it only
 * fires when the recording guard passes, and then we evaluate the remaining
 * guards (unresolved voice, empty selection) in sequence.
 *
 * This creates a clean waterfall:
 * ```
 * requestTabChange → [recording guard] → handlePostRecordingCommit
 *                                            → [unresolved voice guard]
 *                                            → [empty selection guard]
 *                                            → onTabChange (actual switch)
 * ```
 *
 * @param options - Configuration for the guard pipeline
 * @returns An object with `requestTabChange` and `guardDialogs`
 */
export function useMedHistoryTabGuard({
    activeTab,
    onTabChange,
    dataStore,
    recordingController,
}: UseMedHistoryTabGuardOptions): UseMedHistoryTabGuardReturn {
    const { t } = useTranslation(medHistoryNamespace);
    const { confirm, ConfirmDialogComponent } = useConfirmDialog();
    const [unresolvedVoiceItems, setUnresolvedVoiceItems] = React.useState<MedicalHistoryEditable[]>([]);

    /**
     * Post-recording commit handler — this runs AFTER the recording guard has
     * passed (either recording was idle, or user completed it). Now we evaluate
     * the remaining guards in order.
     *
     * @remarks
     * This function is intentionally async to support the promise-based
     * `useConfirmDialog` pattern for the empty selection warning.
     */
    const handlePostRecordingCommit = React.useCallback(
        async (nextTab: MedicalHistoryTab) => {
            const currentSharedStore = dataStore.getSharedStoreForTab(activeTab);

            // ── Guard 2: Unresolved Voice Items ──────────────────────────
            // This is a hard blocker — no "proceed anyway" option.
            // The user must resolve all transcription conflicts inline.
            if (currentSharedStore?.hasBlockingUnresolvedVoice) {
                setUnresolvedVoiceItems(currentSharedStore.unresolvedVoiceItems);
                return;
            }

            // ── Guard 3: Empty Selection Warning ─────────────────────────
            // Soft warning — user can choose to leave anyway.
            if (currentSharedStore?.requiresSelectionBeforeLeave) {
                const confirmed = await confirm({
                    title: t("emptySelectionDialog.title"),
                    description: t("emptySelectionDialog.description"),
                    confirmLabel: t("emptySelectionDialog.actions.leaveSection"),
                    cancelLabel: t("emptySelectionDialog.actions.stayHere"),
                });

                if (!confirmed) {
                    return;
                }
            }

            // All guards passed — commit the tab change
            onTabChange(nextTab);
        },
        [activeTab, confirm, dataStore, onTabChange, t],
    );

    // ── Guard 1: Active Recording ────────────────────────────────────────
    // Delegates to the existing recording-aware tab switch hook. When a
    // recording is active, it shows its own dialog. The `onCommit` callback
    // fires only when the recording guard passes.
    const recordingTabGuard = useRecordingAwareTabSwitch({
        currentValue: activeTab,
        onCommit: handlePostRecordingCommit,
        recordingController,
    });

    /**
     * Entry point: request a tab change with full guard evaluation.
     * Uses the tab config to provide a human-readable label for the recording
     * dialog's target description.
     */
    const requestTabChange = React.useCallback(
        (tab: MedicalHistoryTab) => {
            recordingTabGuard.requestTabChange(tab, getTabConfig(tab, t)?.label);
        },
        [recordingTabGuard, t],
    );

    // ── Assembled Guard Dialogs ──────────────────────────────────────────
    // All three dialog slots are rendered, but only one is ever visible at
    // a time due to their `open` props being mutually exclusive in practice:
    // - recordingTabGuard.dialog is open when recording is active
    // - UnresolvedVoiceBlockerDialog is open when unresolvedVoiceItems > 0
    // - ConfirmDialogComponent is open when empty-selection warning is triggered
    const guardDialogs = React.useMemo(
        () => (
            <>
                {/* Guard 1: Recording active → tab switch dialog */}
                {recordingTabGuard.dialog}

                {/* Guard 2: Unresolved voice items → blocker dialog */}
                <UnresolvedVoiceBlockerDialog
                    items={unresolvedVoiceItems}
                    onClose={() => setUnresolvedVoiceItems([])}
                />

                {/* Guard 3: Empty selection → confirmation dialog */}
                <ConfirmDialogComponent />
            </>
        ),
        [recordingTabGuard.dialog, unresolvedVoiceItems, ConfirmDialogComponent],
    );

    return {
        requestTabChange,
        guardDialogs,
    };
}
