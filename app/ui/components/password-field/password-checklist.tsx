import { cn } from "@/ui/utils/cn";
import { Check, Circle } from "lucide-react";
import type { TFunction } from "i18next";

interface RequirementProps {
    met: boolean;
    label: string;
}

function Requirement({ met, label }: RequirementProps) {
    return (
        <div className={cn(
            "flex items-center gap-2 text-xs transition-all duration-200",
            met ? "text-success-600" : "text-secondary"
        )}>
            <div className={cn(
                "flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full transition-all duration-200",
                met 
                    ? "bg-success-500 text-white" 
                    : "bg-transparent border border-neutral-300"
            )}>
                {met ? (
                    <Check className="h-2 w-2" strokeWidth={3} />
                ) : (
                    <Circle className="h-1.5 w-1.5 fill-neutral-300 text-neutral-300" />
                )}
            </div>
            <span className={cn(
                "transition-all duration-200",
                met && "font-medium"
            )}>{label}</span>
        </div>
    );
}

interface PasswordRequirementsChecklistProps {
    password: string;
    minLength: number;
    maxLength: number;
    t: TFunction;
    className?: string;
}

export function PasswordRequirementsChecklist({ password, minLength, maxLength, t, className }: PasswordRequirementsChecklistProps) {
    const hasMinLength = password.length >= minLength;
    const hasMaxLength = password.length <= maxLength;
    const hasLength = hasMinLength && (password.length === 0 || hasMaxLength);
    
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);

    // Calculate progress
    const requirements = [hasLength, hasUppercase, hasLowercase, hasNumber, hasSpecial];
    const metCount = requirements.filter(Boolean).length;
    const progress = (metCount / requirements.length) * 100;

    return (
        <div className={cn(
            "rounded-lg border border-neutral-200 bg-neutral-50/50 mt-2 overflow-hidden",
            className
        )}>
            {/* Progress bar */}
            <div className="h-1 w-full bg-neutral-200">
                <div 
                    className={cn(
                        "h-full transition-all duration-300 ease-out",
                        metCount === 5 ? "bg-success-500" : metCount >= 3 ? "bg-warning-500" : "bg-neutral-400"
                    )}
                    style={{ width: `${progress}%` }}
                />
            </div>

            {/* Requirements grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 p-3">
                <Requirement met={hasLength} label={t("changePassword.requirements.length", { min: minLength, max: maxLength })} />
                <Requirement met={hasUppercase} label={t("changePassword.requirements.uppercase")} />
                <Requirement met={hasLowercase} label={t("changePassword.requirements.lowercase")} />
                <Requirement met={hasNumber} label={t("changePassword.requirements.number")} />
                <Requirement met={hasSpecial} label={t("changePassword.requirements.special")} />
            </div>
        </div>
    );
}
