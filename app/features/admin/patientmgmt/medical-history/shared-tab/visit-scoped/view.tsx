import type { AppError } from "@/core/error/app-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import {
    type RecordingNavigationController,
    useRecordingAwareTabSwitch,
    useRecordingNavigationController,
} from "@/features/shared/components/recording-navigation";
import { RecordButton, type RecordButtonCompletion, type RecordButtonRef, type RecordButtonStatus } from "@/features/transcribe";
import { FilePen, ListChecks } from "lucide-react";
import type { TFunction } from "i18next";
import { observer, Observer } from "mobx-react-lite";
import { useEffect, useMemo, type MutableRefObject } from "react";
import { useTranslation } from "react-i18next";
import { useConfirmDialog } from "@/ui/components/alert-dialog";
import { MedHistoryTitleBar, NavTabItem, type NavTabItemConfig } from "../../components";
import type { MedicalHistoryTab } from "../../models";
import type { SharedMedicalHistoryStore } from "../store";
import { SharedMedicalHistoryView } from "../view";
import { VisitScopedListView } from "./list/view";
import {
    useVisitScopedStore,
    VisitScopedStore,
    VisitScopedStoreContext,
    VisitScopedTab,
} from "./store";
import { medHistoryNamespace } from "@/i18n/namespaces";

function buildVisitTabs(t: TFunction): NavTabItemConfig<VisitScopedTab>[] {
    return [
        {
            id: VisitScopedTab.UPSERT,
            label: t("subTabs.currentVisit", { ns: medHistoryNamespace }),
            icon: FilePen,
            iconFg: "text-blue-600",
            badgeBg: "bg-blue-100",
            badgeFg: "text-blue-700",
            hideIcon: true,
        },
        {
            id: VisitScopedTab.LIST,
            label: t("subTabs.previousVisits", { ns: medHistoryNamespace }),
            icon: ListChecks,
            iconFg: "text-indigo-600",
            badgeBg: "bg-indigo-100",
            badgeFg: "text-indigo-700",
            hideIcon: true,
        },
    ];
}

//#region Props
export interface VisitScopedViewProps {
    store: SharedMedicalHistoryStore;
    tabConfig: NavTabItemConfig<MedicalHistoryTab>;
    recordButtonRef?: MutableRefObject<RecordButtonRef | null>;
    onRecordingStatusChange?: (status: RecordButtonStatus) => void;
    onRecordingCompletionChange?: (completion: RecordButtonCompletion) => void;
    onRecordingErrorChange?: (error: AppError | null) => void;
}
//#endregion

//#region Root
export const VisitScopedView = observer(({
    store,
    tabConfig,
    recordButtonRef,
    onRecordingStatusChange,
    onRecordingCompletionChange,
    onRecordingErrorChange,
}: VisitScopedViewProps) => {
    const visitScopedStore = useMemo(() => new VisitScopedStore(), []);
    const { t } = useTranslation(medHistoryNamespace);
    const { confirm, ConfirmDialogComponent } = useConfirmDialog();
    const recordingController = useRecordingNavigationController({
        recordButtonRef,
        onStatusChange: onRecordingStatusChange,
        onCompletionChange: onRecordingCompletionChange,
        onErrorChange: onRecordingErrorChange,
    });
    const handleTabCommit = async (tab: VisitScopedTab) => {
        const isLeavingUpsertTab = visitScopedStore.activeTab === VisitScopedTab.UPSERT && tab !== VisitScopedTab.UPSERT;

        if (isLeavingUpsertTab && store.requiresSelectionBeforeLeave) {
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

        visitScopedStore.setActiveTab(tab);
    };
    const recordingTabGuard = useRecordingAwareTabSwitch({
        currentValue: visitScopedStore.activeTab,
        onCommit: handleTabCommit,
        recordingController,
    });

    useEffect(() => {
        visitScopedStore.mount();
        return () => {
            visitScopedStore.unmount();
        };
    }, [visitScopedStore]);

    return (
        <VisitScopedStoreContext.Provider value={visitScopedStore}>
            <div className="flex flex-col h-full bg-white relative w-full">
                <ViewInner
                    sharedStore={store}
                    tabConfig={tabConfig}
                    recordingController={recordingController}
                    t={t}
                    onTabChange={(tab, label) => recordingTabGuard.requestTabChange(tab, label)}
                />
                {recordingTabGuard.dialog}
                <ConfirmDialogComponent />
            </div>
        </VisitScopedStoreContext.Provider>
    );
});
//#endregion

//#region Inner View
function ViewInner({ sharedStore, tabConfig, recordingController, t, onTabChange }: {
    sharedStore: SharedMedicalHistoryStore,
    tabConfig: NavTabItemConfig<MedicalHistoryTab>,
    recordingController: RecordingNavigationController,
    t: ReturnType<typeof useTranslation>["t"],
    onTabChange: (tab: VisitScopedTab, label?: string) => void,
}) {
    const tabs = useMemo(() => buildVisitTabs(t), [t]);
    return (
        <div className="w-full flex flex-col h-full overflow-hidden divide-y divide-default">
            <Header
                store={sharedStore}
                tabConfig={tabConfig}
                recordingController={recordingController}
            />
            <TabList tabs={tabs} onTabChange={onTabChange} />
            <MainContent
                store={sharedStore}
                tabConfig={tabConfig}
            />
        </div>
    );
}

function Header({
    store,
    tabConfig,
    recordingController,
}: {
    store: SharedMedicalHistoryStore;
    tabConfig: NavTabItemConfig<MedicalHistoryTab>;
    recordingController: RecordingNavigationController;
}) {
    const visitStore = useVisitScopedStore();
    return (
        <Observer>
            {() => {
                const isUpsertTab = visitStore.activeTab === VisitScopedTab.UPSERT;
                let badgeText: string | undefined;

                if (isUpsertTab) {
                    const selectedCount = store.editableData.filter(item => item.selectedOptionIds.length > 0).length;
                    badgeText = selectedCount > 0 ? `${selectedCount}` : undefined;
                }

                return (
                    <MedHistoryTitleBar
                        icon={tabConfig.icon}
                        iconFg={tabConfig.iconFg}
                        label={tabConfig.label}
                        badge={badgeText}
                        badgeBg={tabConfig.badgeBg}
                        badgeFg={tabConfig.badgeFg}
                        rightContent={
                            (isUpsertTab && store.showTable && !store.readOnly) ? (
                                <RecordButton
                                    key={store.category.value}
                                    ref={recordingController.recordButtonRef}
                                    prompt={() => store.getTranscriptionPrompt()}
                                    onResult={(e) => store.handleTranscriptionResult(e)}
                                    onStatusChange={recordingController.handleStatusChange}
                                    onCompletionChange={recordingController.handleCompletionChange}
                                    onTranscriptionError={({ error }) => recordingController.handleErrorChange(error)}
                                />
                            ) : null
                        }
                    />
                );
            }}
        </Observer>
    );
}

function TabList({
    tabs,
    onTabChange,
}: {
    tabs: NavTabItemConfig<VisitScopedTab>[];
    onTabChange: (tab: VisitScopedTab, label?: string) => void;
}) {
    const store = useVisitScopedStore();
    return (
        <div className="flex flex-row bg-surface">
            <Observer>
                {() => (
                    <>
                        {tabs.map((tab) => (
                            <NavTabItem
                                key={tab.id}
                                tab={tab}
                                isActive={store.activeTab === tab.id}
                                onClick={() => onTabChange(tab.id, tab.label)}
                                className="w-auto"
                                hideIcon={tab.hideIcon}
                            />
                        ))}
                    </>
                )}
            </Observer>
        </div>
    );
}

function MainContent({
    store: sharedStore,
    tabConfig,
}: {
    store: SharedMedicalHistoryStore;
    tabConfig: NavTabItemConfig<MedicalHistoryTab>;
}) {
    const store = useVisitScopedStore();
    return (
        <div className="flex-1 overflow-auto">
            <div className="w-full h-full">
                <Observer>
                    {() => {
                        if (!sharedStore.isDataProviderReady) {
                            return <div className="flex-1 overflow-auto flex items-center justify-center p-8">
                                <AdminPageLoader />
                            </div>;
                        }
                        if (store.activeTab === VisitScopedTab.UPSERT) {
                            return <SharedMedicalHistoryView
                                store={sharedStore}
                                tabConfig={tabConfig}
                                showHeader={false}
                            />;
                        }
                        if (store.activeTab === VisitScopedTab.LIST) {
                            return <VisitScopedListView
                                dataProvider={sharedStore.dataProvider}
                                columnConfig={sharedStore.columnConfig}
                                title={tabConfig.label}
                            />;
                        }
                        return null;
                    }}
                </Observer>
            </div>
        </div>
    );
}
