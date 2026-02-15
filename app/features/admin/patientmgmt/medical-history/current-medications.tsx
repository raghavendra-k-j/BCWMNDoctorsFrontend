import { baseNamespace, medicalPrescriptionNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { useTranslation } from "react-i18next";
import { PrescriptionView } from "../prescription/view";
import { MedHistoryTitleBar, type NavTabItemConfig } from "./components";
import type { MedicalHistoryDataStore } from "./data-provider";
import type { MedicalHistoryTab } from "./menu";

export function CurrentMedicationsView({ dataStore, tabConfig }: {
    dataStore: MedicalHistoryDataStore;
    tabConfig: NavTabItemConfig<MedicalHistoryTab>;
}) {
    const { t } = useTranslation([medicalPrescriptionNamespace, baseNamespace]);
    return (
        <div className="w-full bg-surface flex flex-col h-full overflow-y-auto">
            <MedHistoryTitleBar
                icon={tabConfig.icon}
                iconFg={tabConfig.iconFg}
                label={tabConfig.label}
                rightContent={
                    <Button size={"sm"} onClick={() => dataStore.prescriptionStore.setEditModalOpen(null)}>
                        {t("upsertCurrentMedications.actionAdd", { ns: medicalPrescriptionNamespace })}
                    </Button>
                }
            />
            <PrescriptionView
                store={dataStore.prescriptionStore}
                emptyMessage={t("messages.currentMedicationsEmptyState", { ns: medicalPrescriptionNamespace })}
            />
        </div>
    );
}
