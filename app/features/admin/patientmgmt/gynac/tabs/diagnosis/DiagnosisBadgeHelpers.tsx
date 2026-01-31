import React from "react";
import { cn } from "@/ui/utils/cn";
import { ActiveStatusBadge } from "@/features/shared/components/badges/active-status-badge";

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
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
    } else if (status === 'CONFIRMED') {
        return "bg-green-50 text-green-700 border-green-200";
    }
    return "bg-gray-50 text-gray-700 border-gray-200";
};

// Helper component to render the appropriate status badge
export const ActionStatusBadge = ({ action }: { action?: string }) => {
    const status = (action || "active").toLowerCase().replace(/-/g, '_').replace(/\s+/g, '_');
    const isActive = status === "maintain" || status === "active" || status === "maintain_active" || status === "active_diagnosis";

    if (isActive) {
        return <ActiveStatusBadge isActive={true} variant="outlined" />;
    }

    return (
        <span className={cn(
            "px-2 py-0.5 text-[10px] font-medium rounded-lg border inline-block",
            getActionStatusBadgeClass(action)
        )}>
            {getActionStatusLabel(action)}
        </span>
    );
};

// This function now returns only class strings for non-active statuses
export const getActionStatusBadgeClass = (action?: string) => {
    const status = (action || "active").toLowerCase().replace(/-/g, '_').replace(/\s+/g, '_');

    if (status === "resolved") {
        return "bg-blue-50 text-blue-700 border-blue-200";
    } else if (status === "ruled_out") {
        return "bg-red-50 text-red-700 border-red-200";
    }
    return "bg-gray-50 text-gray-700 border-gray-200";
};

export const getActionStatusLabel = (action?: string) => {
    const status = (action || "active").toLowerCase().replace(/-/g, '_').replace(/\s+/g, '_');

    if (status === "maintain" || status === "active" || status === "maintain_active") return "Active";
    if (status === "resolved") return "Resolved";
    if (status === "ruled_out") return "Ruled Out";
    return action || "Active";
};
