import { formatDate } from "@/core/utils/date-fmt";
import { Calendar, Heart, Activity } from "lucide-react";
import { cn } from "@/ui/utils/cn";
import { calculateGestationalAge, getDisplayEDD } from "@/domain/current-pregnancy";

interface PregnancyDataInlineProps {
    data: {
        lmpDate: string | null;
        eddDate: string | null;
        scanEDD: string | null;
    } | null;
    className?: string;
}

/**
 * Compact inline pregnancy data display for consultation form header
 */
export function PregnancyDataInline({ data, className }: PregnancyDataInlineProps) {
    if (!data || (!data.lmpDate && !data.eddDate && !data.scanEDD)) {
        return null;
    }

    const displayEDD = getDisplayEDD(data.eddDate, data.scanEDD);
    const gestationalAge = calculateGestationalAge(data.lmpDate);
    const isScanned = !!data.scanEDD;

    return (
        <div className={cn("flex items-center gap-4 text-xs bg-gradient-to-r from-pink-50/50 to-purple-50/50 px-3 py-1.5 rounded-md border border-pink-100/50", className)}>
            {/* LMP */}
            {data.lmpDate && (
                <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-pink-600" />
                    <span className="text-gray-500 font-medium">LMP:</span>
                    <span className="text-gray-900 font-semibold">
                        {formatDate(new Date(data.lmpDate))}
                    </span>
                </div>
            )}

            {/* Separator */}
            {data.lmpDate && displayEDD && (
                <div className="w-px h-4 bg-gray-300" />
            )}

            {/* EDD / Scan EDD */}
            {displayEDD && (
                <div className="flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 text-purple-600" />
                    <span className="text-gray-500 font-medium">
                        {isScanned ? "Scan EDD:" : "EDD:"}
                    </span>
                    <span className="text-gray-900 font-semibold">
                        {formatDate(new Date(displayEDD))}
                    </span>
                    {/* {isScanned && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-purple-100 text-purple-800">
                            Scan
                        </span>
                    )} */}
                </div>
            )}

            {/* Separator */}
            {displayEDD && gestationalAge !== "-" && (
                <div className="w-px h-4 bg-gray-300" />
            )}

            {/* Gestational Age */}
            {gestationalAge !== "-" && (
                <div className="flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-indigo-600" />
                    <span className="text-gray-500 font-medium">GA:</span>
                    <span className="text-gray-900 font-semibold">{gestationalAge}</span>
                </div>
            )}
        </div>
    );
}
