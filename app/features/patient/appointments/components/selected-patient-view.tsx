import { formatDate } from "@/core/utils/date-fmt";
import { formatPhone } from "@/core/utils/phone-fmt";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { Avatar } from "@/ui/components/avatar";
import { Button } from "@/ui/components/button";
import { X } from "lucide-react";

function PatientDetailItem({ label, value }: { label: string; value: string | null | undefined }) {
    return (
        <div className="space-y-.5">
            <div className="text-sm-m text-secondary">{label}</div>
            <div className="text-sm">{value ?? "-"}</div>
        </div>
    );
}

export function SelectedPatientView({
    patient,
    onRemove
}: {
    patient: PatientListItem;
    onRemove?: () => void;
}) {
    return (
        <div className="border border-default rounded-md">
            <div className="flex flex-row gap-2 items-center border-b border-default px-3 py-2">
                <Avatar
                    id={patient.patientId}
                    name={patient.name}
                    imageUrl={patient.profilePictureUrl}
                    sizeClass="size-10"
                    textSizeClass="text-base"
                    className="rounded-md"
                />
                <div className="space-y-.5 flex-1">
                    <div className="text-base-m font-semibold text-default">{patient.name}</div>
                    <div className="text-sm text-secondary">
                        Hospital No: {patient.hospitalNo}
                    </div>
                </div>
                {onRemove && (
                    <Button variant="outline" size="icon" onClick={onRemove}>
                        <X className="size-4" />
                    </Button>
                )}
            </div>

            <div className="space-y-3 px-3 py-2 text-base-m">
                <PatientDetailItem
                    label="Date of Birth"
                    value={formatDate(patient.dob)}
                />
                <PatientDetailItem
                    label="Phone"
                    value={patient.phone ? formatPhone(patient.phone) : null}
                />
                <PatientDetailItem
                    label="Email"
                    value={patient.email}
                />
                <PatientDetailItem
                    label="Created At"
                    value={formatDate(patient.createdAt)}
                />
            </div>
        </div>
    );
}
