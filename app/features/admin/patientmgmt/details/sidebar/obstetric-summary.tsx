/**
 * Obstetric Summary Component
 * Displays Gravida, Para, Live Births, Abortions (GPLA) as inline pills.
 */

import { cn } from "@/ui/utils/cn";


// #region ObstetricSummary

/**
 * Props for the ObstetricSummary component.
 */
export interface ObstetricSummaryProps {
    gravida: number;
    para: number;
    liveBirths: number;
    abortions: number;
    className?: string;
}

/**
 * Displays obstetric history in GPLA format using color-coded pills.
 * G = Gravida (primary), P = Para (success), L = Live Births (info), A = Abortions (danger).
 */
export function ObstetricSummary({
    gravida,
    para,
    liveBirths,
    abortions,
    className
}: ObstetricSummaryProps) {
    return (
        <div className={cn("flex items-center gap-1 flex-wrap", className)}>
            <GPLAPill label="G" value={gravida} color="primary" />
            <span className="text-gray-300 text-[11px]">·</span>
            <GPLAPill label="P" value={para} color="success" />
            <span className="text-gray-300 text-[11px]">·</span>
            <GPLAPill label="L" value={liveBirths} color="info" />
            <span className="text-gray-300 text-[11px]">·</span>
            <GPLAPill label="A" value={abortions} color="danger" />
        </div>
    );
}

// #endregion


// #region GPLAPill

/**
 * Props for the GPLAPill component.
 */
interface GPLAPillProps {
    label: string;
    value: number;
    color: "primary" | "success" | "info" | "danger";
}

const pillColorStyles = {
    primary: "bg-primary-50 border-primary-200 text-primary-700",
    success: "bg-success-50 border-success-200 text-success-700",
    info: "bg-primary-50 border-primary-200 text-primary-700",
    danger: "bg-error-50 border-error-200 text-error-700"
};

/**
 * A compact pill displaying a GPLA label and its numeric value.
 * Color indicates the semantic meaning of the metric.
 */
function GPLAPill({ label, value, color }: GPLAPillProps) {
    return (
        <span 
            className={cn(
                "inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[11px] font-semibold border",
                pillColorStyles[color]
            )}
        >
            {label}{value}
        </span>
    );
}

// #endregion
