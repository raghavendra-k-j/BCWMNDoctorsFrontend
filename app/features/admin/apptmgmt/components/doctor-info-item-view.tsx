import { Avatar } from "@/ui/components/avatar";
import { Badge } from "@/ui/components/badge";

type DoctorInfoItemViewProps = {
    doctorId: string | number;
    fullName: string;
    profilePictureUrl?: string | null;
    specialization?: string | null;
    trailing?: React.ReactNode;
};

export function DoctorInfoItemView({
    doctorId,
    fullName,
    profilePictureUrl,
    specialization,
    trailing,
}: DoctorInfoItemViewProps) {
    return (
        <div className="flex items-start gap-4 px-4 py-3">
            <Avatar
                id={String(doctorId)}
                name={fullName}
                imageUrl={profilePictureUrl ?? undefined}
                sizeClass="size-12"
                textSizeClass="text-2xl"
                className="rounded-lg"
            />
            <div className="flex-1">
                <div className="font-medium text-base-m">{fullName}</div>
                {specialization && <Badge variant="secondary">{specialization}</Badge>}
            </div>
            {trailing && <div className="shrink-0">{trailing}</div>}
        </div>
    );
}
