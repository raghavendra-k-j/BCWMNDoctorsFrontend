/**
 * Obstetric Summary Component
 * Displays Gravida, Para, Live Births, Abortions (GPLA) - Compact design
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
        <div className={cn("grid grid-cols-4 gap-1", className)}>
            <GPLAItem label="G" value={gravida} color="primary" />
            <GPLAItem label="P" value={para} color="success" />
            <GPLAItem label="L" value={liveBirths} color="info" />
            <GPLAItem label="A" value={abortions} color="danger" />
        </div>
    );
}


// ============================================
// GPLA ITEM - Compact
// ============================================

interface GPLAItemProps {
    label: string;
    value: number;
    color: "primary" | "success" | "info" | "danger";
}

const colorStyles = {
    primary: {
        bg: "bg-[var(--color-primary-50)]",
        border: "border-[var(--color-primary-200)]",
        text: "text-[color:var(--color-primary-700)]"
    },
    success: {
        bg: "bg-[var(--color-success-50)]",
        border: "border-[var(--color-success-200)]",
        text: "text-[color:var(--color-success-700)]"
    },
    info: {
        bg: "bg-[var(--color-primary-50)]",
        border: "border-[var(--color-primary-200)]",
        text: "text-[color:var(--color-primary-700)]"
    },
    danger: {
        bg: "bg-[var(--color-error-50)]",
        border: "border-[var(--color-error-200)]",
        text: "text-[color:var(--color-error-700)]"
    }
};

function GPLAItem({ label, value, color }: GPLAItemProps) {
    const styles = colorStyles[color];
    
    return (
        <div 
            className={cn(
                "flex items-center justify-center gap-0.5 py-1 border",
                styles.bg,
                styles.border,
                styles.text
            )}
        >
            <span className="text-[11px] font-bold">{label}</span>
            <span className="text-[11px] font-bold tabular-nums">{value}</span>
        </div>
    );
}
