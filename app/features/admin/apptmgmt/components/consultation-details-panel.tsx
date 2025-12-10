import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
import { cn } from "@/ui/utils/cn";
import React from "react";

interface ConsultationDetailsPanelProps {
    specialty: string;
    reason: string;
    symptoms: string | null;
    appointmentType?: string;
    fee?: string | number | null;
    className?: string;
}

export function ConsultationDetailsPanel({ specialty, reason, symptoms, appointmentType, fee, className }: ConsultationDetailsPanelProps) {
    return (
        <DetailPanelCard className={cn(className)}>
            <DetailPanelHeader>
                <DetailPanelTitle>Consultation Details</DetailPanelTitle>
            </DetailPanelHeader>
            <DetailPanelContent>
                <ConsultationDetailItem
                    label="Specialty"
                    value={specialty}
                />
                <ConsultationDetailItem
                    label="Reason"
                    value={reason}
                />
                <ConsultationDetailItem
                    label="Symptoms"
                    value={symptoms}
                />
                {appointmentType && (
                    <ConsultationDetailItem
                        label="Consultation Type"
                        value={appointmentType}
                    />
                )}
                {fee && (
                    <ConsultationDetailItem
                        label="Fee"
                        value={fee?.toString()}
                    />
                )}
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