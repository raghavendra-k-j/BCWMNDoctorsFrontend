import { Avatar } from "@/ui/components/avatar";
import { Button } from "@/ui/components/button";
import { formatDate } from "@/core/utils/date-fmt";
import { formatPatientId } from "@/domain/common/utils/format-user-id";
import { X } from "lucide-react";
import type { PatientLookupItem } from "@/domain/patientmgmt/models/patient-lookup-item";

function PatientDetailItem({ label, value }: { label: string; value: string | null | undefined }) {
    return (
        <div className="space-y-.5">
            <div className="text-sm-m text-secondary">{label}</div>
            <div className="text-sm">{value || "-"}</div>
        </div>
    );
}

export function SelectedPatientView({
    patient,
    onRemove
}: {
    patient: PatientLookupItem;
    onRemove?: () => void;
}) {
    return (
        <div className="border border-default shadow-sm rounded-md">
            <div className="flex flex-row gap-2 items-center border-b border-default px-3 py-2">
                <Avatar
                    id={patient.id.toString()}
                    name={patient.fullName}
                    sizeClass="size-10"
                    textSizeClass="text-base"
                    className="rounded-md"
                />
                <div className="space-y-.5 flex-1">
                    <div className="text-base-m font-semibold text-default">{patient.fullName}</div>
                    <div className="text-sm font-semibold text-secondary">#{formatPatientId(patient.id)}</div>
                </div>
                {onRemove && (
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={onRemove}
                    >
                        <X className="size-4" />
                    </Button>
                )}
            </div>
            <div className="space-y-3 px-3 py-2 text-base-m">
                {patient.dateOfBirth && (<PatientDetailItem label="Date of Birth" value={formatDate(patient.dateOfBirth)} />)}
                <PatientDetailItem label="Phone" value={patient.phone?.formatted} />
                <PatientDetailItem label="Email" value={patient.email} />
                <PatientDetailItem label="Address" value={patient.address} />
            </div>
        </div>
    );
}