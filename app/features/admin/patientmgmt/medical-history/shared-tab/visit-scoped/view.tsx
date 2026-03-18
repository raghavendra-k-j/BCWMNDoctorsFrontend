import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { RecordButton } from "@/features/transcribe";
import { FilePen, ListChecks } from "lucide-react";
import { observer, Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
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

const VISIT_TABS: NavTabItemConfig<VisitScopedTab>[] = [
    {
        id: VisitScopedTab.UPSERT,
        label: "Current Visit",
        icon: FilePen,
        iconFg: "text-blue-600",
        badgeBg: "bg-blue-100",
        badgeFg: "text-blue-700",
        hideIcon: true,
    },
    {
        id: VisitScopedTab.LIST,
        label: "Previous Visits",
        icon: ListChecks,
        iconFg: "text-indigo-600",
        badgeBg: "bg-indigo-100",
        badgeFg: "text-indigo-700",
        hideIcon: true,
    },
];

//#region Props
export interface VisitScopedViewProps {
    store: SharedMedicalHistoryStore;
    tabConfig: NavTabItemConfig<MedicalHistoryTab>;
}
//#endregion

//#region Root
export const VisitScopedView = observer(({ store, tabConfig }: VisitScopedViewProps) => {
    const visitScopedStore = useMemo(() => new VisitScopedStore(), []);

    useEffect(() => {
        visitScopedStore.mount();
        return () => {
            visitScopedStore.unmount();
        };
    }, [visitScopedStore]);

    return (
        <VisitScopedStoreContext.Provider value={visitScopedStore}>
            <div className="flex flex-col h-full bg-white relative w-full">
                <ViewInner sharedStore={store} tabConfig={tabConfig} />
            </div>
        </VisitScopedStoreContext.Provider>
    );
});
//#endregion

//#region Inner View
function ViewInner({ sharedStore, tabConfig }: {
    sharedStore: SharedMedicalHistoryStore,
    tabConfig: NavTabItemConfig<MedicalHistoryTab>,
}) {
    return (
        <div className="w-full flex flex-col h-full overflow-hidden divide-y divide-default">
            <Header
                store={sharedStore}
                tabConfig={tabConfig}
            />
            <TabList />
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
}: {
    store: SharedMedicalHistoryStore;
    tabConfig: NavTabItemConfig<MedicalHistoryTab>;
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
                                    prompt={() => store.getTranscriptionPrompt()}
                                    onResult={(e) => store.handleTranscriptionResult(e)}
                                />
                            ) : null
                        }
                    />
                );
            }}
        </Observer>
    );
}

function TabList() {
    const store = useVisitScopedStore();
    return (
        <div className="flex flex-row bg-surface">
            <Observer>
                {() => (
                    <>
                        {VISIT_TABS.map((tab) => (
                            <NavTabItem
                                key={tab.id}
                                tab={tab}
                                isActive={store.activeTab === tab.id}
                                onClick={() => store.setActiveTab(tab.id)}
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