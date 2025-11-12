import { formatDate } from "@/core/utils/date-fmt";
import { formatPatientId } from "@/domain/common/utils/format-user-id";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { Avatar } from "@/ui/components/avatar";
import { Button } from "@/ui/components/button";
import { X } from "lucide-react";

function PatientDetailItem({ label, value }: { label: string; value: string | null | undefined }) {
    return (
        <div className="space-y-.5">
            <div className="text-sm-m text-secondary">{label}</div>
            <div className="text-sm">{value || "-"}</div>
        </div>
    );
}

export function SelectedPatientView({ patient, onRemove }: { patient: PatientListItem; onRemove?: () => void; }) {
    return (
        <div className="border border-default shadow-xs rounded">
            <div className="flex flex-row gap-2 items-center border-b border-default px-3 py-2 bg-neutral-50">
                <Avatar
                    id={patient.patientId.toString()}
                    name={patient.name}
                    sizeClass="size-10"
                    textSizeClass="text-base"
                    className="rounded"
                />
                <div className="space-y-.5 flex-1">
                    <div className="text-base-m font-semibold line-clamp-2">{patient.name}</div>
                    <div className="text-sm text-secondary">{formatPatientId(patient.patientId)}</div>
                </div>
                {onRemove && (
                    <Button
                        variant="outline"
                        size="icon-sm"
                        className="shadow-none"
                        onClick={onRemove}
                    >
                        <X className="size-4" />
                    </Button>
                )}
            </div>
            <div className="space-y-3 px-3 py-2 text-base-m">
                {patient.dob && (<PatientDetailItem label="Date of Birth" value={formatDate(patient.dob)} />)}
                <PatientDetailItem label="Phone" value={patient.phone} />
                <PatientDetailItem label="Email" value={patient.email} />
                <PatientDetailItem label="Address" value="XYZ Address will be displayed here" />
            </div>
        </div>
    );
}