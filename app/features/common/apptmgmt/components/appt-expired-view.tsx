import type { CurrentUser } from "@/domain/common/models/current-user";
import { apptBaseNamespace } from "@/i18n/namespaces";
import type { TFunction } from "i18next";

interface ApptExpiredViewProps {
    actor: CurrentUser;
    patientId: string;
    t: TFunction;
}

/**
 * Shows expired appointment message when the scheduled time has passed.
 * Displays a clear message explaining that the appointment expired because
 * no action was taken before the end time.
 */
export function ApptExpiredView({ actor, patientId, t }: ApptExpiredViewProps) {
    const isPatient = actor.isPatient && actor.userId === patientId;
    const messageKey = isPatient ? "messages.apptExpiredPatient" : "messages.apptExpiredStaff";

    return (
        <div className="flex flex-col divide-y divide-secondary border-b border-default">
            <div className="px-4 py-3">
                <p className="text-sm text-secondary">
                    {t(messageKey, { ns: apptBaseNamespace })}
                </p>
            </div>
        </div>
    );
}
