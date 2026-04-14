import * as React from "react";
import { useTranslation } from "react-i18next";
import { medHistoryNamespace } from "@/i18n/namespaces";
import { useRecordingAwareTabSwitch } from "@/features/shared/components/recording-navigation";
import type { RecordingNavigationController } from "@/features/shared/components/recording-navigation";
import { AlertCircle } from "lucide-react";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogMedia,
    AlertDialogTitle,
} from "@/ui/components/alert-dialog/alert-dialog";
import { Button } from "@/ui/components/button";
import type { MedicalHistoryTab } from "../models";
import type { MedicalHistoryDataStore } from "../store";
import type { MedicalHistoryEditable } from "../medical-history-editable";
import { getTabConfig } from "../menu";
import { UnresolvedVoiceBlockerDialog } from "./unresolved-voice-blocker-dialog";
import { NoDataAnswer } from "../shared-tab/store";

interface UseMedHistoryTabGuardOptions {
    activeTab: MedicalHistoryTab;
    onTabChange: (tab: MedicalHistoryTab) => void;
    dataStore: MedicalHistoryDataStore;
    recordingController: RecordingNavigationController;
}

interface UseMedHistoryTabGuardReturn {
    requestTabChange: (tab: MedicalHistoryTab) => void;
    guardDialogs: React.ReactNode;
}

export function useMedHistoryTabGuard({
    activeTab,
    onTabChange,
    dataStore,
    recordingController,
}: UseMedHistoryTabGuardOptions): UseMedHistoryTabGuardReturn {
    const { t } = useTranslation(medHistoryNamespace);
    const [unresolvedVoiceItems, setUnresolvedVoiceItems] = React.useState<MedicalHistoryEditable[]>([]);
    const [pendingEmptySelectionTab, setPendingEmptySelectionTab] = React.useState<MedicalHistoryTab | null>(null);

    const handlePostRecordingCommit = React.useCallback(
        async (nextTab: MedicalHistoryTab) => {
            const currentSharedStore = dataStore.getSharedStoreForTab(activeTab);

            if (currentSharedStore?.hasBlockingUnresolvedVoice) {
                setUnresolvedVoiceItems(currentSharedStore.unresolvedVoiceItems);
                return;
            }

            if (currentSharedStore?.requiresSelectionBeforeLeave) {
                setPendingEmptySelectionTab(nextTab);
                return;
            }

            onTabChange(nextTab);
        },
        [activeTab, dataStore, onTabChange],
    );

    const recordingTabGuard = useRecordingAwareTabSwitch({
        currentValue: activeTab,
        onCommit: handlePostRecordingCommit,
        recordingController,
    });

    const requestTabChange = React.useCallback(
        (tab: MedicalHistoryTab) => {
            recordingTabGuard.requestTabChange(tab, getTabConfig(tab, t)?.label);
        },
        [recordingTabGuard, t],
    );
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

                {/* Guard 3: Empty selection → custom centered dialog */}
                <AlertDialog 
                    open={pendingEmptySelectionTab !== null} 
                    onOpenChange={(open) => !open && setPendingEmptySelectionTab(null)}
                >
                    <AlertDialogContent
                        className="max-w-sm overflow-hidden p-0 gap-0 flex flex-col max-h-[85dvh]"
                        style={{ borderRadius: "var(--dialog-border-radius)" }}
                    >
                        <div className="flex-1 min-h-0 overflow-y-auto">
                            <div className="px-5 pt-6 pb-5">
                                <AlertDialogHeader className="items-center gap-2 text-center space-y-0">
                                    <AlertDialogMedia
                                        className="relative"
                                        style={{
                                            width: "var(--dialog-status-icon-size)",
                                            height: "var(--dialog-status-icon-size)",
                                            borderRadius: "var(--dialog-status-icon-radius)",
                                            backgroundColor: "var(--color-warning-100)",
                                        }}
                                    >
                                        <AlertCircle
                                            className="relative"
                                            style={{
                                                color: "var(--color-warning-600)",
                                                width: "var(--dialog-status-icon-inner-size)",
                                                height: "var(--dialog-status-icon-inner-size)",
                                            }}
                                        />
                                    </AlertDialogMedia>

                                    <AlertDialogTitle
                                        style={{
                                            fontSize: "var(--dialog-title-font-size)",
                                            fontWeight: "var(--dialog-title-font-weight)",
                                            lineHeight: "var(--dialog-title-line-height)",
                                        }}
                                    >
                                        {t("categoryYesNoItemsDialog.title")}
                                    </AlertDialogTitle>

                                    <AlertDialogDescription
                                        className="text-secondary"
                                        style={{
                                            fontSize: "var(--dialog-body-font-size)",
                                            lineHeight: "var(--dialog-body-line-height)",
                                        }}
                                    >
                                        {t("categoryYesNoItemsDialog.description")}
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                            </div>
                        </div>

                        <AlertDialogFooter
                            className="flex-row justify-end gap-2 px-5 py-3.5 border-t border-neutral-100 sm:space-x-0 shrink-0"
                            style={{ backgroundColor: "var(--dialog-footer-bg)" }}
                        >
                            <Button 
                                variant="outline" 
                                onClick={() => setPendingEmptySelectionTab(null)}
                            >
                                {t("categoryYesNoItemsDialog.primaryAction")}
                            </Button>
                            <Button 
                                variant="destructive" 
                                onClick={() => {
                                    const currentSharedStore = dataStore.getSharedStoreForTab(activeTab);
                                    if (currentSharedStore) {
                                        currentSharedStore.setNoDataAnswer(NoDataAnswer.NO);
                                    }
                                    if (pendingEmptySelectionTab) {
                                        onTabChange(pendingEmptySelectionTab);
                                    }
                                    setPendingEmptySelectionTab(null);
                                }}
                            >
                                {t("categoryYesNoItemsDialog.secondaryAction")}
                            </Button>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </>
        ),
        [recordingTabGuard.dialog, unresolvedVoiceItems, pendingEmptySelectionTab, onTabChange, t],
    );

    return {
        requestTabChange,
        guardDialogs,
    };
}
