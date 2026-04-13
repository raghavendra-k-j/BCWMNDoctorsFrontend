import { cn } from "@/ui/utils/cn";
import { calculateGestationalAge, getDisplayEDD } from "@/domain/current-pregnancy";
import dayjs from "dayjs";

interface PregnancyDataInlineProps {
    data: {
        lmpDate: string | null;
        eddDate: string | null;
        scanEDD: string | null;
        outCome?: string | null;
        endDate?: string | null;
    } | null;
    visitCategory?: string | null;
    className?: string;
}

/**
 * Compact tabular pregnancy data display for consultation form header
 */
export function PregnancyDataInline({ data, visitCategory, className }: PregnancyDataInlineProps) {
    if (!data || (!data.lmpDate && !data.eddDate && !data.scanEDD && !data.outCome && !data.endDate)) {
        return null;
    }

    const displayEDD = getDisplayEDD(data.eddDate, data.scanEDD);
    const gestationalAge = calculateGestationalAge(data.lmpDate);
    const isScanned = !!data.scanEDD;

    return (
        <div className={cn("inline-flex flex-wrap gap-y-2 gap-x-0 items-center bg-gradient-to-r from-pink-50/50 to-purple-50/50 rounded-md border border-pink-100/50 overflow-hidden text-xs w-full sm:w-auto", className)}>
            {/* LMP */}
            {data.lmpDate && (
                <div className="px-3 py-1.5 border-r border-pink-100/50 last:border-0 shrink-0">
                    <div className="flex flex-col">
                        <span className="text-gray-500 font-medium text-tiny uppercase tracking-wide">LMP</span>
                        <span className="text-gray-900 font-semibold">
                            {dayjs(data.lmpDate).format('DD/MM/YYYY')}
                        </span>
                    </div>
                </div>
            )}

            {/* EDD / Scan EDD */}
            {displayEDD && (
                <div className="px-3 py-1.5 border-r border-pink-100/50 last:border-0 shrink-0">
                    <div className="flex flex-col">
                        <span className="text-gray-500 font-medium text-tiny uppercase tracking-wide">
                            {isScanned ? "Scan EDD" : "EDD"}
                        </span>
                        <span className="text-gray-900 font-semibold">
                            {dayjs(displayEDD).format('DD/MM/YYYY')}
                        </span>
                    </div>
                </div>
            )}

            {/* Current GA for ANC */}
            {visitCategory === 'ANC' && gestationalAge && (
                <div className="px-3 py-1.5 border-r border-pink-100/50 last:border-0 shrink-0">
                    <div className="flex flex-col">
                        <span className="text-gray-500 font-medium text-tiny uppercase tracking-wide">Current GA</span>
                        <span className="text-gray-900 font-semibold">{gestationalAge}</span>
                    </div>
                </div>
            )}

            {/* Pregnancy Outcome for PNC */}
            {visitCategory === 'PNC' && data.outCome && (
                <div className="px-3 py-1.5 border-r border-pink-100/50 last:border-0 shrink-0">
                    <div className="flex flex-col">
                        <span className="text-gray-500 font-medium text-tiny uppercase tracking-wide">Status</span>
                        <span className="text-gray-900 font-semibold capitalize">
                            {data.outCome}
                        </span>
                    </div>
                </div>
            )}

            {/* End Date */}
            {data.endDate && (
                <div className="px-3 py-1.5 border-r border-pink-100/50 last:border-0 shrink-0">
                    <div className="flex flex-col">
                        <span className="text-gray-500 font-medium text-tiny uppercase tracking-wide">
                            {data.outCome ? (data.outCome.toLowerCase() === "delivery" ? "Delivery Date" : "End Date") : "End Date"}
                        </span>
                        <span className="text-gray-900 font-semibold">
                            {dayjs(data.endDate).format('DD/MM/YYYY')}
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}