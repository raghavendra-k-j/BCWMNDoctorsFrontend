import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { Separator } from "@/ui/components/separator";
import { Clock, Edit, Trash2, Calendar, RefreshCcw, Coffee, CheckCircle2, XCircle } from "lucide-react";
import type { AvailabilityItem } from "@/domain/usermgmt/models/availability-models";

export function AvailabilityCard({ item }: { item: AvailabilityItem }) {
    return (
        <div className="bg-surface border border-default rounded-lg p-4 hover:shadow-md transition-shadow">
            {/* Header Row */}
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                    <div className="size-10 rounded-full bg-primary-100 flex items-center justify-center">
                        <Calendar className="size-5 text-primary-700" />
                    </div>
                    <div>
                        <h4 className="text-base-m font-semibold text-strong">{item.dayLabel}</h4>
                        <p className="text-sm text-secondary">{item.timeRange}</p>
                    </div>
                </div>
                <Badge variant={item.isActive ? "success" : "secondary"} className="text-xs">
                    {item.isActive ? (
                        <><CheckCircle2 className="size-3 mr-1" /> Active</>
                    ) : (
                        <><XCircle className="size-3 mr-1" /> Inactive</>
                    )}
                </Badge>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                    <div className="flex items-center gap-1.5 text-xs text-secondary mb-1">
                        <Clock className="size-3.5" />
                        <span className="font-medium">Slot Duration</span>
                    </div>
                    <p className="text-sm text-default font-medium">{item.slotDuration} minutes</p>
                </div>
                <div>
                    <div className="flex items-center gap-1.5 text-xs text-secondary mb-1">
                        <RefreshCcw className="size-3.5" />
                        <span className="font-medium">Recurring</span>
                    </div>
                    <p className="text-sm text-default font-medium">{item.isRecurring ? "Yes" : "No"}</p>
                </div>
            </div>

            {/* Break Slots */}
            {item.breakSlots.length > 0 && (
                <div className="mb-3">
                    <div className="flex items-center gap-1.5 text-xs text-secondary mb-2">
                        <Coffee className="size-3.5" />
                        <span className="font-medium">Break Times</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        {item.breakSlots.map((breakSlot, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                                {breakSlot.start} - {breakSlot.end}
                            </Badge>
                        ))}
                    </div>
                </div>
            )}

            {/* Date Range */}
            <div className="mb-3">
                <div className="text-xs text-secondary mb-1">Effective Period</div>
                <p className="text-sm text-default">
                    {item.effectiveFrom.toLocaleDateString()} - {item.effectiveTo?.toLocaleDateString() || "Ongoing"}
                </p>
            </div>

            <Separator className="my-3" />

            {/* Actions */}
            <div className="flex gap-2">
                <Button variant="ghost" size="sm" className="flex-1">
                    <Edit className="size-4 mr-1.5" />
                    Edit
                </Button>
                <Button variant="ghost" size="sm">
                    <Trash2 className="size-4 text-error" />
                </Button>
            </div>
        </div>
    );
}
