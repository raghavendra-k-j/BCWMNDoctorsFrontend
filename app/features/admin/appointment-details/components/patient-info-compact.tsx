import type { PhoneNumber } from "@/domain/common/models/phone-number";
import type { PatientId } from "@/domain/common/types/patient-id";
import { formatPatientId } from "@/domain/common/utils/format-user-id";
import { Avatar } from "@/ui/components/avatar";

interface PatientInfoCompactProps {
    id: PatientId;
    name: string;
    phone?: PhoneNumber | null;
    email?: string | null;
    trailing?: React.ReactNode;
}

export function PatientInfoCompact({ id, name: name, phone, email, trailing }: PatientInfoCompactProps) {
    return (
        <div className="flex items-start gap-4 px-4 py-3">
            <Avatar
                id={id.toString()}
                name={name}
                sizeClass="size-12"
                textSizeClass="text-2xl"
                className="rounded-lg"
            />
            <div className="flex-1">
                <div className="font-medium text-base-m">{name}</div>
                <div className="space-x-1 text-secondary text-sm">
                    <div>{formatPatientId(id)}</div>
                    {phone?.formatted && <span>{phone.formatted}</span>}
                    {phone?.formatted && email && <span>·</span>}
                    {email && <span>{email}</span>}
                </div>
            </div>
            {trailing && <div className="flex-shrink-0">{trailing}</div>}
        </div>
    );
}