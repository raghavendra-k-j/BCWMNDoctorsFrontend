import React from "react";
import { Baby, HeartPulse, Ban, AlertCircle } from "lucide-react";

export type PregnancyStatus = "Pregnant" | "Mother (PNC)" | "Post-Termination" | "Miscarriage";

export interface StatusOption {
    value: PregnancyStatus;
    label: string;
    description: string;
    icon: React.ReactNode;
}

export const STATUS_OPTIONS: StatusOption[] = [
    {
        value: "Pregnant",
        label: "Pregnant",
        description: "Currently pregnant",
        icon: <Baby className="size-4" />,
    },
    {
        value: "Mother (PNC)",
        label: "Mother (PNC)",
        description: "Post-natal care after delivery",
        icon: <HeartPulse className="size-4" />,
    },
    {
        value: "Post-Termination",
        label: "Post-Termination",
        description: "After termination of pregnancy",
        icon: <Ban className="size-4" />,
    },
    {
        value: "Miscarriage",
        label: "Miscarriage",
        description: "After pregnancy loss",
        icon: <AlertCircle className="size-4" />,
    },
];
