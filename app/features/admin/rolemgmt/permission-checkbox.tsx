import { Check, Minus, Info } from "lucide-react";
import { cn } from "@/ui/utils/cn";

export type PermissionCheckboxProps = {
    id: string;
    label: string;
    checked: boolean | "indeterminate";
    onChange: () => void;
    className?: string;
    disabled?: boolean;
    isImplicit?: boolean;
    implicitInfo?: string;
};

export function PermissionCheckbox({ 
    id, 
    label, 
    checked, 
    onChange, 
    className = "",
    disabled = false,
    isImplicit = false,
    implicitInfo
}: PermissionCheckboxProps) {
    const isIndeterminate = checked === "indeterminate";
    const isChecked = checked === true;

    return (
        <div className={cn("group flex items-center gap-2.5", className)}>
            <button
                type="button"
                role="checkbox"
                aria-checked={isIndeterminate ? "mixed" : isChecked}
                aria-labelledby={`${id}-label`}
                disabled={disabled || isImplicit}
                onClick={onChange}
                className={cn(
                    "relative flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                    // Unchecked state
                    !isChecked && !isIndeterminate && [
                        "border-gray-400 bg-white",
                        "hover:border-primary-500"
                    ],
                    // Checked or indeterminate state
                    (isChecked || isIndeterminate) && [
                        isImplicit ? "border-blue-400 bg-blue-400" : "border-primary bg-primary"
                    ],
                    // Disabled state
                    (disabled || isImplicit) && [
                        "cursor-not-allowed",
                        isImplicit ? "opacity-70" : "opacity-40",
                        "hover:border-gray-400"
                    ],
                    !disabled && !isImplicit && "cursor-pointer"
                )}
            >
                {/* Checkmark for checked state */}
                {isChecked && !isIndeterminate && (
                    <Check 
                        className="h-3 w-3 text-white" 
                        strokeWidth={2.5} 
                        aria-hidden="true"
                    />
                )}
                
                {/* Minus icon for indeterminate state */}
                {isIndeterminate && (
                    <Minus 
                        className="h-3 w-3 text-white" 
                        strokeWidth={2.5} 
                        aria-hidden="true"
                    />
                )}
            </button>
            
            <label
                id={`${id}-label`}
                onClick={(disabled || isImplicit) ? undefined : onChange}
                className={cn(
                    "select-none text-sm leading-none transition-colors flex items-center gap-1.5",
                    !(disabled || isImplicit) && "cursor-pointer",
                    (disabled || isImplicit) && "cursor-not-allowed",
                    isImplicit ? "text-blue-600 opacity-80" : "text-default",
                    disabled && !isImplicit && "opacity-40"
                )}
            >
                {label}
                {isImplicit && (
                    <span 
                        className="inline-flex items-center gap-1 text-xs text-blue-600"
                        title={implicitInfo || "Auto-selected as dependency"}
                    >
                        <Info className="h-3 w-3" />
                        <span className="italic">(auto)</span>
                    </span>
                )}
            </label>
        </div>
    );
}
