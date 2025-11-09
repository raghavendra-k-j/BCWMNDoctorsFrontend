import type { StaffId } from "@/domain/common/types/staff-id";
import { Avatar } from "@/ui/components/avatar";
import { Badge } from "@/ui/components/badge";

interface DoctorInfoCompactProps {
    id: StaffId;
    fullName: string;
    photoUrl?: string | null;
    specialization: string;
    trailing?: React.ReactNode;
}

export function DoctorInfoCompact({ id, fullName, photoUrl, specialization, trailing }: DoctorInfoCompactProps) {
    return (
        <div className="flex items-start gap-4 px-4 py-3">
            <Avatar
                id={id.toString()}
                name={fullName}
                imageUrl={photoUrl}
                sizeClass="size-12"
                textSizeClass="text-2xl"
                className="rounded-lg"
            />
            <div className="flex-1">
                <div className="font-medium text-base-m">{fullName}</div>
                <Badge variant="secondary">{specialization}</Badge>
            </div>
            {trailing && <div className="flex-shrink-0">{trailing}</div>}
        </div>
    );
}


function ConsulationFeeTrailing({ amount }: { amount: number }) {
    return (
        <div className="text-right">
            <div className="text-xs text-secondary">Consultation Fee</div>
            <div className="font-semibold">₹{amount}</div>
        </div>
    );
}