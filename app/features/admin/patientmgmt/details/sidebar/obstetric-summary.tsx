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

/**
 * A compact pill displaying a GPLA label and its numeric value.
 * Color indicates the semantic meaning of the metric.
 */
function GPLAPill({ label, value, color }: GPLAPillProps) {
    const colorClass = `ps-gpla__pill--${color}`;
    
    return (
        <span className={cn("ps-gpla__pill", colorClass)}>
            {label}{value}
        </span>
    );
}

// #endregion
