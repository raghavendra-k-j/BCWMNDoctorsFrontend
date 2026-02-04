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
 * Compact tabular pregnancy data display for consultation form header
 */
export function PregnancyDataInline({ data, className }: PregnancyDataInlineProps) {
    if (!data || (!data.lmpDate && !data.eddDate && !data.scanEDD)) {
        return null;
    }

    const displayEDD = getDisplayEDD(data.eddDate, data.scanEDD);
    const gestationalAge = calculateGestationalAge(data.lmpDate);
    const isScanned = !!data.scanEDD;

    return (
        <div className={cn("inline-block text-xs bg-gradient-to-r from-pink-50/50 to-purple-50/50 rounded-md border border-pink-100/50 overflow-hidden", className)}>
            <table className="w-full">
                <tbody>
                    <tr className="divide-x divide-pink-100/50">
                        {/* LMP */}
                        {data.lmpDate && (
                            <td className="px-3 py-1.5">
                                <div className="flex items-center gap-1.5">
                                    {/* <Calendar className="w-3.5 h-3.5 text-pink-600 flex-shrink-0" /> */}
                                    <div className="flex flex-col">
                                        <span className="text-gray-500 font-medium text-[10px] uppercase tracking-wide">LMP</span>
                                        <span className="text-gray-900 font-semibold">
                                            {formatDate(new Date(data.lmpDate))}
                                        </span>
                                    </div>
                                </div>
                            </td>
                        )}

                        {/* EDD / Scan EDD */}
                        {displayEDD && (
                            <td className="px-3 py-1.5">
                                <div className="flex items-center gap-1.5">
                                    {/* <Heart className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" /> */}
                                    <div className="flex flex-col">
                                        <span className="text-gray-500 font-medium text-[10px] uppercase tracking-wide">
                                            {isScanned ? "Scan EDD" : "EDD"}
                                        </span>
                                        <span className="text-gray-900 font-semibold">
                                            {formatDate(new Date(displayEDD))}
                                        </span>
                                    </div>
                                </div>
                            </td>
                        )}

                        {/* Gestational Age */}
                        {gestationalAge !== "-" && (
                            <td className="px-3 py-1.5">
                                <div className="flex items-center gap-1.5">
                                    {/* <Activity className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" /> */}
                                    <div className="flex flex-col">
                                        <span className="text-gray-500 font-medium text-[10px] uppercase tracking-wide">GA</span>
                                        <span className="text-gray-900 font-semibold">{gestationalAge}</span>
                                    </div>
                                </div>
                            </td>
                        )}
                    </tr>
                </tbody>
            </table>
        </div>
    );
}
