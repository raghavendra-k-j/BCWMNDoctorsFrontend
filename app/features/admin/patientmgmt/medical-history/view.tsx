import { type RecordingNavigationController, useRecordingAwareTabSwitch, useRecordingNavigationController } from "@/features/shared/components/recording-navigation";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { medHistoryNamespace } from "@/i18n/namespaces";
import { useConfirmDialog } from "@/ui/components/alert-dialog";
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/ui/components/alert-dialog";
import type { MedicalHistoryEditable } from "./medical-history-editable";
import { CurrentMedicationsView } from "./current-medications";
import { VisitScopedCurrentMedicationsView } from "./current-medications-visit-scoped/view";
import { getTabConfig, MedicalHistorySidebar } from "./menu";
import { MedicalHistoryTab } from "./models";
import type { SharedMedicalHistoryStore } from "./shared-tab/store";
import { SharedMedicalHistoryView } from "./shared-tab/view";
import { VisitScopedView } from "./shared-tab/visit-scoped/view";
import type { MedicalHistoryDataStore } from "./store";
import { isVisitScopedTab } from "./utils";

export type MedHistoryViewProps = {
    dataStore: MedicalHistoryDataStore;
    recordingController?: RecordingNavigationController;
}

export function MedicalHistoryView({ dataStore, recordingController }: MedHistoryViewProps) {
    const [activeTab, setActiveTab] = useState<MedicalHistoryTab>(MedicalHistoryTab.PAST_MEDICAL_HISTORY);
    const internalRecordingController = useRecordingNavigationController();
    const resolvedRecordingController = recordingController ?? internalRecordingController;
    const { t } = useTranslation(medHistoryNamespace);
    const { confirm, ConfirmDialogComponent } = useConfirmDialog();
    const [unresolvedVoiceItems, setUnresolvedVoiceItems] = useState<MedicalHistoryEditable[]>([]);

    useEffect(() => {
        dataStore.mount();
        return () => {
            dataStore.unmount();
        };
    }, [dataStore]);

    useEffect(() => {
        dataStore.setActiveTab(activeTab);
    }, [activeTab, dataStore]);

    const handleTabCommit = async (nextTab: MedicalHistoryTab) => {
        const currentSharedStore = dataStore.getSharedStoreForTab(activeTab);

        // Block tab switch if there are unresolved voice transcription items
        if (currentSharedStore?.hasBlockingUnresolvedVoice) {
            setUnresolvedVoiceItems(currentSharedStore.unresolvedVoiceItems);
            return;
        }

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

        setActiveTab(nextTab);
    };

    const recordingTabGuard = useRecordingAwareTabSwitch({
        currentValue: activeTab,
        onCommit: handleTabCommit,
        recordingController: resolvedRecordingController,
    });

    return (
        <div className="flex flex-row h-full overflow-y-hidden">
            <MedicalHistorySidebar
                activeTab={activeTab}
                onTabChange={(tab) => recordingTabGuard.requestTabChange(tab, getTabConfig(tab, t)?.label)}
                t={t}
            />
            <MedicalHistoryTabContent
                activeTab={activeTab}
                dataStore={dataStore}
                recordingController={resolvedRecordingController}
                t={t}
            />
            {recordingTabGuard.dialog}
            <ConfirmDialogComponent />
            <UnresolvedVoiceDialog
                items={unresolvedVoiceItems}
                onClose={() => setUnresolvedVoiceItems([])}
                t={t}
            />
        </div>
    );
}

function MedicalHistoryTabContent({
    activeTab,
    dataStore,
    recordingController,
    t,
}: {
    activeTab: MedicalHistoryTab;
    dataStore: MedicalHistoryDataStore;
    recordingController: RecordingNavigationController;
    t: ReturnType<typeof useTranslation>["t"];
}) {
    const tabConfig = getTabConfig(activeTab, t);
    const isVisitScoped = isVisitScopedTab(activeTab, dataStore.visitCategory);
    const renderSharedHistoryView = (
        store: SharedMedicalHistoryStore,
        recordingController: RecordingNavigationController,
    ) => {
        const ViewComponent = isVisitScoped ? VisitScopedView : SharedMedicalHistoryView;
        return (
            <ViewComponent
                store={store}
                tabConfig={tabConfig!}
                recordButtonRef={recordingController.recordButtonRef}
                onRecordingStatusChange={recordingController.handleStatusChange}
                onRecordingCompletionChange={recordingController.handleCompletionChange}
                onRecordingErrorChange={recordingController.handleErrorChange}
            />
        );
    };

    switch (activeTab) {
        case MedicalHistoryTab.PAST_MEDICAL_HISTORY:
            return renderSharedHistoryView(dataStore.pastMedicalHistoryStore, recordingController);
        case MedicalHistoryTab.SURGICAL_HISTORY:
            return renderSharedHistoryView(dataStore.surgicalHistoryStore, recordingController);
        case MedicalHistoryTab.FAMILY_HISTORY:
            return renderSharedHistoryView(dataStore.familyHistoryStore, recordingController);
        case MedicalHistoryTab.PERSONAL_HISTORY:
            return renderSharedHistoryView(dataStore.personalHistoryStore, recordingController);
        case MedicalHistoryTab.CURRENT_MEDICATIONS:
            if (isVisitScoped) {
                return <VisitScopedCurrentMedicationsView dataStore={dataStore} tabConfig={tabConfig!} />;
            }
            return <CurrentMedicationsView dataStore={dataStore} tabConfig={tabConfig!} />;
        case MedicalHistoryTab.DRUG_ALLERGIES:
            return renderSharedHistoryView(dataStore.drugAllergiesStore, recordingController);
        default:
            return null;
    }
}

function UnresolvedVoiceDialog({
    items,
    onClose,
    t,
}: {
    items: MedicalHistoryEditable[];
    onClose: () => void;
    t: ReturnType<typeof useTranslation>["t"];
}) {
    return (
        <AlertDialog open={items.length > 0} onOpenChange={(open) => !open && onClose()}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{t("unresolvedDialog.title")}</AlertDialogTitle>
                    <AlertDialogDescription asChild>
                        <div>
                            <p className="mb-3">{t("unresolvedDialog.description")}</p>
                            <ul className="list-disc pl-5 space-y-1">
                                {items.map((item) => (
                                    <li key={item.medicalHistoryMasterId} className="text-sm text-amber-700">
                                        <span className="font-medium">{item.name}</span>
                                        {item.unresolvedVoiceIssue && (
                                            <span className="text-amber-600"> — {renderHighlightedVoiceIssue(item.unresolvedVoiceIssue)}</span>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogAction onClick={onClose}>
                        {t("unresolvedDialog.action")}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

function renderHighlightedVoiceIssue(issue: string): React.ReactNode {
    const parts = issue.split(/("[^"]*")/);
    return parts.map((part, i) => {
        if (part.startsWith('"') && part.endsWith('"')) {
            return (
                <strong key={i} className="font-semibold">
                    {part}
                </strong>
            );
        }
        return part;
    });
}
