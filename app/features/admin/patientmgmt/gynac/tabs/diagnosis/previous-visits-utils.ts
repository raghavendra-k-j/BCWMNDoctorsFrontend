
import { cn } from "@/ui/utils/cn";

export interface DiagnosisRow {
    id: string;
    diagnosis: string;
    icd?: string;
    status: string;
    plan?: string;
    notes?: string;
    action?: string;
    visitNumber?: number;
}

export const getStatusBadgeClass = (status: string) => {
    if (status === 'CLINICAL') {
        return "bg-blue-50 text-blue-600 border-blue-200";
    } else if (status === 'CONFIRMED') {
        return "bg-green-50 text-green-600 border-green-200";
    }
    return "bg-gray-50 text-gray-700 border-gray-200";
};

export const getActionStatusBadgeClass = (action?: string) => {
    const status = action || "active";
    if (status === "maintain" || status === "active") {
        return "bg-green-50 text-green-600 border-green-200";
    } else if (status === "resolved") {
        return "bg-blue-50 text-blue-700 border-blue-200";
    }
    return "bg-gray-50 text-gray-700 border-gray-200";
};

export const getActionStatusLabel = (action?: string) => {
    const status = action || "active";
    if (status === "maintain" || status === "active") return "Active";
    if (status === "resolved") return "Resolved";
    if (status === "ruled_out") return "Ruled Out";
    return "Active";
};
