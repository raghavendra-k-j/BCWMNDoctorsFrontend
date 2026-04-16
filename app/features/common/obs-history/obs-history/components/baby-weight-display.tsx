import { BABY_WEIGHT_WARNING_LOW_THRESHOLD, BABY_WEIGHT_WARNING_HIGH_THRESHOLD } from "@/domain/common/const/obshistory";
import { cn } from "@/ui/utils/cn";

interface BabyWeightDisplayProps {
  weight: string;
  className?: string;
}

/**
 * Component to display baby weight with clinical validation highlighting.
 * High/Low birth weights are highlighted in red to alert clinicians.
 */
export function BabyWeightDisplay({ weight, className }: BabyWeightDisplayProps) {
  if (!weight) return <span className={cn("text-on-surface/80", className)}>-</span>;

  const w = parseFloat(weight);
  const isInvalid = isNaN(w) || w <= 0;
  const hasWarning = !isInvalid && (w < BABY_WEIGHT_WARNING_LOW_THRESHOLD || w >= BABY_WEIGHT_WARNING_HIGH_THRESHOLD);

  return (
    <span
      className={cn(
        "text-on-surface/80",
        hasWarning && "text-destructive",
        className
      )}
    >
      {weight}g
    </span>
  );
}
