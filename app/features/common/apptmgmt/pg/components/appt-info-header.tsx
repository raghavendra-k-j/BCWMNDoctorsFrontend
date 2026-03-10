import { formatFullName } from "@/core/utils/name";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { useApptPgStore } from "../store";

export function ApptInfoHeader() {
    const store = useApptPgStore();
    const apptDetails = store.apptDetails;
    const patientInfo = apptDetails.patientInfo;
    const doctorInfo = apptDetails.doctorInfo;
    const doctorName = formatFullName(doctorInfo.firstName, doctorInfo.lastName, doctorInfo.salutation);
    return (
        <div className="px-4 py-3 bg-neutral-50 border-b border-default space-y-1.5">
            <div className="flex items-center justify-between">
                <span className="text-xs text-secondary">Appointment ID</span>
                <span className="text-sm font-mono font-medium text-default">
                    {formatHashedId(apptDetails.apptId)}
                </span>
            </div>
            <div className="flex items-center justify-between">
                <span className="text-xs text-secondary">Patient</span>
                <span className="text-sm font-medium text-default">
                    {formatFullName(patientInfo.name, null, patientInfo.salutation)}
                </span>
            </div>
            <div className="flex items-center justify-between">
                <span className="text-xs text-secondary">Doctor</span>
                <span className="text-sm font-medium text-default">
                    {doctorName}
                </span>
            </div>
        </div>
    );
}