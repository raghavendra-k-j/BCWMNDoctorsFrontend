import type { UserId } from "@/domain/common/types/user-id";
import { Avatar } from "@/ui/components/avatar";
import { Badge } from "@/ui/components/badge";
import React from "react";

interface DoctorInfoCompactProps {
    id: UserId;
    fullName: string;
    photoUrl?: string | null;
    specialization: string;
    consultationFee: number;
}

export function DoctorInfoCompact({ id, fullName, photoUrl, specialization, consultationFee }: DoctorInfoCompactProps) {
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
            <div className="text-right">
                <div className="text-xs text-secondary">Consultation Fee</div>
                <div className="font-semibold">₹{consultationFee}</div>
            </div>
        </div>
    );
}