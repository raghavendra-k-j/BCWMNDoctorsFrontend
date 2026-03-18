import { baseNamespace, medicalPrescriptionNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { PrescriptionMetaDataContext, PrescriptionMetaDataStore } from "../prescription/metadata-context";
import { PrescriptionView } from "../prescription/view";
import { MedHistoryTitleBar, type NavTabItemConfig } from "./components";
import type { MedicalHistoryTab } from "./menu";
import type { MedicalHistoryDataStore } from "./store";

export function CurrentMedicationsView({ dataStore, tabConfig }: {
    dataStore: MedicalHistoryDataStore;
    tabConfig: NavTabItemConfig<MedicalHistoryTab>;
}) {
    const { t } = useTranslation([medicalPrescriptionNamespace, baseNamespace]);
    const prescriptionMetaDataStore = useMemo(() => new PrescriptionMetaDataStore(t), [t]);
    return (
        <PrescriptionMetaDataContext.Provider value={prescriptionMetaDataStore}>
            <div className="w-full bg-surface flex flex-col h-full overflow-y-auto">
                <MedHistoryTitleBar
                    icon={tabConfig.icon}
                    iconFg={tabConfig.iconFg}
                    label={tabConfig.label}
                    rightContent={
                        !dataStore.prescriptionStore.readOnly && (
                            <Button size={"sm"} onClick={() => dataStore.prescriptionStore.openAddModal()}>
                                {t("upsertCurrentMedications.actionAdd", { ns: medicalPrescriptionNamespace })}
                            </Button>
                        )
                    }
                />
                <PrescriptionView
                    store={dataStore.prescriptionStore}
                />
            </div>
        </PrescriptionMetaDataContext.Provider>
    );
}