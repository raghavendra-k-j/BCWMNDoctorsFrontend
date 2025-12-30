/**
 * Obstetric Summary Component
 * Displays Gravida, Para, Live Births, Abortions (GPLA) - Inline pills
 */

import { cn } from "@/ui/utils/cn";


export interface ObstetricSummaryProps {
    gravida: number;
    para: number;
    liveBirths: number;
    abortions: number;
    className?: string;
}

export function ObstetricSummary({
    gravida,
    para,
    liveBirths,
    abortions,
    className
}: ObstetricSummaryProps) {
    return (
        <div className={cn("ps-gpla", className)}>
            <GPLAPill label="G" value={gravida} color="primary" />
            <span className="ps-gpla__separator">·</span>
            <GPLAPill label="P" value={para} color="success" />
            <span className="ps-gpla__separator">·</span>
            <GPLAPill label="L" value={liveBirths} color="info" />
            <span className="ps-gpla__separator">·</span>
            <GPLAPill label="A" value={abortions} color="danger" />
        </div>
    );
}


// ============================================
// GPLA PILL - Inline compact pill
// ============================================

interface GPLAPillProps {
    label: string;
    value: number;
    color: "primary" | "success" | "info" | "danger";
}

function GPLAPill({ label, value, color }: GPLAPillProps) {
    const colorClass = `ps-gpla__pill--${color}`;
    
    return (
        <span className={cn("ps-gpla__pill", colorClass)}>
            {label}{value}
        </span>
    );
}
