import { baseNamespace, medHistoryNamespace, medicalPrescriptionNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { FilePen, ListChecks, Plus } from "lucide-react";
import type { TFunction } from "i18next";
import { Observer } from "mobx-react-lite";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { PrescriptionMetaDataContext, PrescriptionMetaDataStore } from "../../prescription/metadata-context";
import { PrescriptionView } from "../../prescription/view";
import { MedHistoryTitleBar, NavTabItem, type NavTabItemConfig } from "../components";
import type { MedicalHistoryTab } from "../models";
import { getCurrentMedicationsEmptyStateKey, type MedicalHistoryDataStore } from "../store";
import { VisitScopedCurrentMedicationsListView } from "./list/view";
import { CurrentMedicationsTab, CurrentMedicationsTabContext, CurrentMedicationsTabStore, useCurrentMedicationsTab } from "./store";

function buildMedicationTabs(t: TFunction): NavTabItemConfig<CurrentMedicationsTab>[] {
    return [
        {
            id: CurrentMedicationsTab.UPSERT,
            label: t("subTabs.currentVisit", { ns: medHistoryNamespace }),
            icon: FilePen,
            iconFg: "text-teal-600",
            badgeBg: "bg-teal-100",
            badgeFg: "text-teal-700",
            hideIcon: true,
        },
        {
            id: CurrentMedicationsTab.LIST,
            label: t("subTabs.previousVisits", { ns: medHistoryNamespace }),
            icon: ListChecks,
            iconFg: "text-indigo-600",
            badgeBg: "bg-indigo-100",
            badgeFg: "text-indigo-700",
            hideIcon: true,
        },
    ];
}

export function VisitScopedCurrentMedicationsView({
    dataStore,
    tabConfig,
}: {
    dataStore: MedicalHistoryDataStore;
    tabConfig: NavTabItemConfig<MedicalHistoryTab>;
}) {
    const { t } = useTranslation([medicalPrescriptionNamespace, medHistoryNamespace, baseNamespace]);
    const scopedStore = useMemo(() => new CurrentMedicationsTabStore(), []);
    const metaDataStore = useMemo(() => new PrescriptionMetaDataStore(t), [t]);

    return (
        <PrescriptionMetaDataContext.Provider value={metaDataStore}>
            <CurrentMedicationsTabContext.Provider value={scopedStore}>
                <ViewInner
                    dataStore={dataStore}
                    tabConfig={tabConfig}
                />
            </CurrentMedicationsTabContext.Provider>
        </PrescriptionMetaDataContext.Provider>
    );
}

function ViewInner({
    dataStore,
    tabConfig,
}: {
    dataStore: MedicalHistoryDataStore;
    tabConfig: NavTabItemConfig<MedicalHistoryTab>;
}) {
    const { t } = useTranslation(medHistoryNamespace);
    const tabs = useMemo(() => buildMedicationTabs(t), [t]);
    return (
        <div className="bg-surface w-full flex flex-col h-full overflow-hidden divide-y divide-default">
            <Header
                dataStore={dataStore}
                tabConfig={tabConfig}
            />
            <TabList tabs={tabs} />
            <MainContent
                dataStore={dataStore}
            />
        </div>
    );
}

function Header({
    dataStore,
    tabConfig,
}: {
    dataStore: MedicalHistoryDataStore;
    tabConfig: NavTabItemConfig<MedicalHistoryTab>;
}) {
    const scopedStore = useCurrentMedicationsTab();
    const { t } = useTranslation([medicalPrescriptionNamespace, medHistoryNamespace, baseNamespace]);

    return (
        <Observer>
            {() => {
                const isUpsertTab = scopedStore.activeTab === CurrentMedicationsTab.UPSERT;
                let badgeText: string | undefined;

                if (isUpsertTab) {
                    const count = dataStore.prescriptionStore.editableList.length;
                    badgeText = count > 0 ? `${count}` : undefined;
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
                            isUpsertTab && !dataStore.prescriptionStore.readOnly ? (
                                <Button
                                    size={"sm"}
                                    onClick={() => dataStore.prescriptionStore.openAddModal()}
                                >
                                    <Plus className="w-4 h-4 mr-1" />
                                    {t("actions.add", { ns: baseNamespace })}
                                </Button>
                            ) : null
                        }
                    />
                );
            }}
        </Observer>
    );
}

function TabList({ tabs }: { tabs: NavTabItemConfig<CurrentMedicationsTab>[] }) {
    const store = useCurrentMedicationsTab();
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

function MainContent({ dataStore }: { dataStore: MedicalHistoryDataStore; }) {
    const store = useCurrentMedicationsTab();
    const { t } = useTranslation(medicalPrescriptionNamespace);
    const emptyDescription = t(getCurrentMedicationsEmptyStateKey(dataStore.visitCategory), { ns: medicalPrescriptionNamespace });
    return (
        <div className="flex-1 overflow-auto">
            <div className="w-full h-full">
                <Observer>
                    {() => {
                        if (store.activeTab === CurrentMedicationsTab.UPSERT) {
                            return (
                                <PrescriptionView
                                    store={dataStore.prescriptionStore}
                                    emptyDescription={emptyDescription}
                                />
                            );
                        }
                        if (store.activeTab === CurrentMedicationsTab.LIST) {
                            return (
                                <VisitScopedCurrentMedicationsListView
                                    dataProvider={{
                                        loadVisitCurrentMedicationsSummary: () => {
                                            const provider = dataStore.prescriptionStore.dataProvider.visitsPrescriptionSummary;
                                            if (!provider) throw new Error("visitsPrescriptionSummary is not available");
                                            return provider();
                                        },
                                        loadVisitPrescriptions: (visitId: string) => {
                                            const provider = dataStore.prescriptionStore.dataProvider.loadVisitPrescriptions;
                                            if (!provider) throw new Error("loadVisitPrescriptions is not available");
                                            return provider(visitId);
                                        },
                                        
                                    }}
                                />
                            );
                        }
                        return null;
                    }}
                </Observer>
            </div>
        </div>
    );
}
