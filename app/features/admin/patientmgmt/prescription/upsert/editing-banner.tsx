import { Button } from "@/ui/components/button";
import { Observer } from "mobx-react-lite";
import { usePrescriptionMetaData } from "../metadata-context";
import { PrescriptionUpsertAction, usePrescriptionUpsertStore } from "./upsert-store";

// Banner shown when editing an item from the queue
export function EditingBanner() {
    const store = usePrescriptionUpsertStore();
    const { t } = usePrescriptionMetaData();
    return (
        <Observer>
            {() => {
                if (store.selectedQueueIndex === null) return null;
                return (
                    <div className="px-4 py-2 bg-primary-50 border-b border-primary/20 flex items-center justify-between">
                        <span className="text-sm font-medium text-primary">
                            {t("editing.bannerTitle")}
                        </span>
                        <div className="flex items-center gap-2">
                            <Button
                                size="sm"
                                onClick={() => store.savePrescription(PrescriptionUpsertAction.SAVE_AND_CONTINUE)}
                            >
                                {t("upsertCurrentMedications.actionUpdateItem")}
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => store.cancelEditing()}
                            >
                                {t("editing.cancelEdit")}
                            </Button>
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}