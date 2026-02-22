import { AlertCircle, AlertTriangle } from "lucide-react";
import { cn } from "@/ui/utils/cn";

interface ProfileRiskTagsProps {
    risks: string[];
    emptyMessage?: string;
}

export function ProfileRiskTags({ risks, emptyMessage = "No profile risks identified" }: ProfileRiskTagsProps) {
    if (risks.length === 0) {
        return (
            <div className="p-2 text-secondary italic text-sm text-center">
                {emptyMessage}
            </div>
        );
    }

    return (
        <div className="flex flex-wrap gap-2">
            {risks.map((risk, index) => {
                const isRh = risk.includes("Rh");
                return (
                    <div
                        key={index}
                        className={cn(
                            "inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-medium shadow-sm",
                            isRh
                                ? "bg-white text-red-900 border-red-200"
                                : "bg-white text-amber-900 border-amber-200"
                        )}
                    >
                        {isRh ? (
                            <AlertCircle className="w-3.5 h-3.5 text-red-600" />
                        ) : (
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                        )}
                        <span>{risk}</span>
                    </div>
                );
            })}
        </div>
    );
}