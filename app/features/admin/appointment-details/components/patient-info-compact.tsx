import type { PatientId } from "@/domain/common/types/patient-id";
import type { PhoneNumber } from "@/domain/common/models/phone-number";
import { formatPatientId } from "@/domain/common/utils/format-user-id";
import { Avatar } from "@/ui/components/avatar";
import React from "react";

interface PatientInfoCompactProps {
    id: PatientId;
    fullName: string;
    phone?: PhoneNumber | null;
    email?: string | null;
}

export function PatientInfoCompact({ id, fullName, phone, email }: PatientInfoCompactProps) {
    return (
        <div className="flex items-start gap-4 px-4 py-3">
            <Avatar
                id={id.toString()}
                name={fullName}
                sizeClass="size-12"
                textSizeClass="text-2xl"
                className="rounded-lg"
            />
            <div className="flex-1">
                <div className="font-medium text-base-m">{fullName}</div>
                <div className="space-x-1 text-secondary text-sm">
                    <div>{formatPatientId(id)}</div>
                    {phone?.formatted && <span>{phone.formatted}</span>}
                    {phone?.formatted && email && <span>·</span>}
                    {email && <span>{email}</span>}
                </div>
            </div>
        </div>
    );
}