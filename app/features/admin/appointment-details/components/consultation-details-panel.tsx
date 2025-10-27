import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
import { Separator } from "@/ui/components/separator";
import { cn } from "@/ui/utils/cn";
import React from "react";

interface ConsultationDetailsPanelProps {
    specialty: string;
    reason: string;
    symptoms: string | null;
    className?: string;
}

export function ConsultationDetailsPanel({ specialty, reason, symptoms, className }: ConsultationDetailsPanelProps) {
    return (
        <DetailPanelCard className={cn(className)}>
            <DetailPanelHeader>
                <DetailPanelTitle>Consultation Details</DetailPanelTitle>
            </DetailPanelHeader>
            <DetailPanelContent>
                <ConsultationDetailItem
                    label="Consultation Type"
                    value={specialty}
                />
                <Separator />
                <ConsultationDetailItem
                    label="Reason"
                    value={reason}
                />
                <Separator />
                <ConsultationDetailItem
                    label="Symptoms"
                    value={symptoms}
                />
            </DetailPanelContent>
        </DetailPanelCard>
    );
}

function ConsultationDetailItem({ label, value }: { label: React.ReactNode; value?: string | null; }) {
    return (
        <div className="px-4 py-3">
            <div className="text-sm text-secondary">{label}</div>
            <div className="text-base-m">{value || "-"}</div>
        </div>
    );
}