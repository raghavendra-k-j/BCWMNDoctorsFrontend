import { Button } from "@/ui/components/button";
import { PrescriptionView } from "../prescription/view";
import { MedHistoryTitleBar, type NavTabItemConfig } from "./components";
import type { MedicalHistoryDataStore } from "./data-provider";
import type { MedicalHistoryTab } from "./menu";

export function CurrentMedicationsView({ dataStore, tabConfig }: {
    dataStore: MedicalHistoryDataStore;
    tabConfig: NavTabItemConfig<MedicalHistoryTab>;
}) {
    return (
        <div className="w-full bg-surface flex flex-col h-full overflow-y-auto">
            <MedHistoryTitleBar
                icon={tabConfig.icon}
                iconFg={tabConfig.iconFg}
                label={tabConfig.label}
                rightContent={
                    <Button size={"sm"} onClick={() => dataStore.prescriptionStore.startAddingPrescription()}>
                        Add
                    </Button>
                }
            />
            <PrescriptionView
                store={dataStore.prescriptionStore}
            />
        </div>
    );
}
