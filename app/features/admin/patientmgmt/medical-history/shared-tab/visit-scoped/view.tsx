import { RecordButton } from "@/features/transcribe";
import { FilePen, ListChecks } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMemo } from "react";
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

export function VisitScopedView({
    store,
    tabConfig,
}: {
    store: SharedMedicalHistoryStore;
    tabConfig: NavTabItemConfig<MedicalHistoryTab>;
}) {
    const scopedStore = useMemo(() => new VisitScopedStore(), []);
    return (
        <VisitScopedStoreContext.Provider value={scopedStore}>
            <ViewInner
                store={store}
                tabConfig={tabConfig}
            />
        </VisitScopedStoreContext.Provider>
    );
}

function ViewInner({
    store,
    tabConfig,
}: {
    store: SharedMedicalHistoryStore;
    tabConfig: NavTabItemConfig<MedicalHistoryTab>;
}) {
    return (
        <div className="w-full flex flex-col h-full overflow-hidden divide-y divide-default">
            <Header
                store={store}
                tabConfig={tabConfig}
            />
            <TabList />
            <MainContent
                store={store}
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
                            (isUpsertTab && store.showTable) ? (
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
                            />;
                        }
                        return null;
                    }}
                </Observer>
            </div>
        </div>
    );
}