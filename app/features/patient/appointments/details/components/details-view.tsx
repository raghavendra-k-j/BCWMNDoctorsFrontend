import { Stethoscope } from "lucide-react";
import { useAppointmentDetailsStore } from "../store";
import { ApptCard, ApptCardHeader, ApptDetailItem } from "./appt-card";
import { formatApptTime } from "@/features/meeting/ui-utils";

export function ConsulationDetailsView() {
    const store = useAppointmentDetailsStore();
    const apptDetails = store.apptDetails;
    const { t } = store;

    return (
        <ApptCard>
            <ApptCardHeader
                title={t("apptDetails.consultation.title")}
                icon={Stethoscope}
                iconBgClass="bg-emerald-50"
                iconColorClass="text-emerald-600"
            />

            <div className="flex flex-col divide-y divide-default">
                {/* Clinical Category */}
                <ApptDetailItem
                    label={t("labels.category")}
                    value={apptDetails.clinicalCategory.name}
                />

                {/* Appointment Type */}
                <ApptDetailItem
                    label={t("labels.type")}
                    value={apptDetails.apptType.name}
                />

                {/* Reason */}
                <ApptDetailItem
                    label={t("labels.reason")}
                    value={apptDetails.reason}
                />

                {/* Symptoms */}
                <ApptDetailItem
                    label={t("labels.symptoms")}
                    value={apptDetails.symptoms}
                />
            </div>
        </ApptCard>
    );
}

