import { apptBaseNamespace } from "@/i18n/namespaces";
import { ReadMore } from "@/ui/components/readmore";
import { Stethoscope } from "lucide-react";
import { useAppointmentDetailsStore } from "../store";
import { ApptCard, ApptCardHeader, ApptDetailItem } from "./appt-card";

/** Displays clinical category, appointment type, reason, and symptoms. */
export function ConsulationDetailsView() {
    const store = useAppointmentDetailsStore();
    const apptDetails = store.apptDetails;
    const t = store.t;

    return (
        <ApptCard>
            <ApptCardHeader
                title={t("labels.consulationDetails", { ns: apptBaseNamespace })}
                icon={Stethoscope}
                iconBgClass="bg-emerald-50"
                iconColorClass="text-emerald-600"
            />

            <div className="flex flex-col divide-y divide-default">
                <ApptDetailItem
                    label={t("labels.apptClinicalCategory", { ns: apptBaseNamespace })}
                    value={apptDetails.clinicalCategory.name}
                />

                <ApptDetailItem
                    label={t("labels.apptType", { ns: apptBaseNamespace })}
                    value={apptDetails.apptType.name}
                />

                <ApptDetailItem
                    label={t("labels.reason", { ns: apptBaseNamespace })}
                    value={<ReadMore>{apptDetails.reason || "-"}</ReadMore>}
                />

                <ApptDetailItem
                    label={t("labels.symptoms", { ns: apptBaseNamespace })}
                    value={<ReadMore>{apptDetails.symptoms || "-"}</ReadMore>}
                />
            </div>
        </ApptCard>
    );
}
