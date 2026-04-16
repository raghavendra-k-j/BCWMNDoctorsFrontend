import { type RecordingNavigationController, useRecordingNavigationController } from "@/features/shared/components/recording-navigation";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { medHistoryNamespace } from "@/i18n/namespaces";
import { CurrentMedicationsView } from "./current-medications";
import { VisitScopedCurrentMedicationsView } from "./current-medications-visit-scoped/view";
import { getTabConfig, MedicalHistorySidebar } from "./menu";
import { MedicalHistoryTab } from "./models";
import type { SharedMedicalHistoryStore } from "./shared-tab/store";
import { SharedMedicalHistoryView } from "./shared-tab/view";
import { VisitScopedView } from "./shared-tab/visit-scoped/view";
import type { MedicalHistoryDataStore } from "./store";
import { isVisitScopedTab } from "./utils";
import { useMedHistoryTabGuard } from "./guards";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export type MedHistoryViewProps = {
    dataStore: MedicalHistoryDataStore;
    recordingController?: RecordingNavigationController;
}

// ─────────────────────────────────────────────────────────────────────────────
// Main View
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Top-level orchestrator for the Medical History feature.
 *
 * Renders the sidebar navigation, active tab content, and all navigation guard
 * dialogs. This component is intentionally "thin" — it delegates:
 *
 * - **Tab navigation guards** to `useMedHistoryTabGuard`, which handles the
 *   priority-ordered interceptor pipeline (recording → unresolved voice →
 *   empty selection) and returns a single `guardDialogs` ReactNode.
 *
 * - **Page-level navigation guards** (unsaved changes on browser back/forward)
 *   to `RecordingPageNavigationGuard`, which is rendered at the page level by
 *   the parent component (e.g. `PregnancyMedicalHistory`).
 *
 * - **Tab content rendering** to `MedicalHistoryTabContent`.
 *
 * ## Why no dialog state lives here
 *
 * Previously, this component managed `unresolvedVoiceItems` state, a
 * `useConfirmDialog` hook, and the `recordingTabGuard.dialog` — three separate
 * dialog mechanisms with scattered state. The `useMedHistoryTabGuard` hook now
 * encapsulates all of this, keeping the view purely presentational.
 */
export function MedicalHistoryView({ dataStore, recordingController }: MedHistoryViewProps) {
    const [activeTab, setActiveTab] = useState<MedicalHistoryTab>(MedicalHistoryTab.PAST_MEDICAL_HISTORY);
    const internalRecordingController = useRecordingNavigationController();
    const resolvedRecordingController = recordingController ?? internalRecordingController;
    const { t } = useTranslation(medHistoryNamespace);

    useEffect(() => {
        dataStore.mount();
        return () => {
            dataStore.unmount();
        };
    }, [dataStore]);

    useEffect(() => {
        dataStore.setActiveTab(activeTab);
    }, [activeTab, dataStore]);

    // ── Unified Tab Navigation Guard ─────────────────────────────────────
    // Replaces the previous fragmented setup of:
    // - useRecordingAwareTabSwitch + handleTabCommit
    // - useConfirmDialog for empty selection
    // - useState for unresolvedVoiceItems
    const tabGuard = useMedHistoryTabGuard({
        activeTab,
        onTabChange: setActiveTab,
        dataStore,
        recordingController: resolvedRecordingController,
    });

    return (
        <div className="flex flex-row h-full overflow-y-hidden">
            <MedicalHistorySidebar
                activeTab={activeTab}
                onTabChange={(tab) => tabGuard.requestTabChange(tab)}
                t={t}
            />
            <MedicalHistoryTabContent
                activeTab={activeTab}
                dataStore={dataStore}
                recordingController={resolvedRecordingController}
                t={t}
            />
            {tabGuard.guardDialogs}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Tab Content Renderer
// ─────────────────────────────────────────────────────────────────────────────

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
