import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { DeleteConfirmationTrigger } from "@/ui/components/alert-dialog";
import { Clock, Edit, Trash2, RefreshCcw, Coffee, CheckCircle2, XCircle } from "lucide-react";
import type { AvailabilityItem } from "@/domain/usermgmt/models/availability-models";

export function AvailabilityCard({ item }: { item: AvailabilityItem }) {
    const handleDelete = async () => {
        console.log("Deleting availability item:", item.id);
        // TODO: Implement actual delete logic
    };

    return (
        <div className="bg-surface border border-default rounded-lg p-3 hover:shadow-md transition-shadow">
            {/* Header */}
            <div className="flex items-start justify-between gap-2 mb-2">
                <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-semibold text-strong mb-0.5">{item.dayLabel}</h4>
                    <p className="text-xs text-secondary">{item.timeRange}</p>
                </div>
                <Badge
                    variant={item.isActive ? "success" : "secondary"}
                    className="text-xs flex-shrink-0"
                >
                    {item.isActive ? (
                        <CheckCircle2 className="size-3 mr-1" />
                    ) : (
                        <XCircle className="size-3 mr-1" />
                    )}
                    {item.isActive ? "Active" : "Inactive"}
                </Badge>
            </div>

            {/* Details */}
            <div className="space-y-1.5 mb-2">
                <div className="flex items-center justify-between text-xs">
                    <span className="text-secondary flex items-center gap-1">
                        <Clock className="size-3" />
                        Slot Duration
                    </span>
                    <span className="text-strong font-medium">{item.slotDuration} min</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                    <span className="text-secondary flex items-center gap-1">
                        <RefreshCcw className="size-3" />
                        Recurring
                    </span>
                    <span className="text-strong font-medium">{item.isRecurring ? "Yes" : "No"}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                    <span className="text-secondary">Effective Period</span>
                    <span className="text-strong font-medium text-right">
                        {item.effectiveFrom.toLocaleDateString()} - {item.effectiveTo?.toLocaleDateString() || "Ongoing"}
                    </span>
                </div>
            </div>

            {/* Break Slots */}
            {item.breakSlots.length > 0 && (
                <div className="mb-2 py-1.5 px-2 bg-background rounded border border-default">
                    <div className="flex items-center gap-1 text-xs text-secondary mb-1">
                        <Coffee className="size-3" />
                        <span>Breaks:</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                        {item.breakSlots.map((breakSlot, index) => (
                            <span key={index} className="text-xs text-default">
                                {breakSlot.start}-{breakSlot.end}
                                {index < item.breakSlots.length - 1 && ","}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Actions */}
            <div className="flex gap-1.5 pt-2 border-t border-default">
                <Button variant="ghost" size="sm" className="flex-1 h-7 text-xs">
                    <Edit className="size-3 mr-1" />
                    Edit
                </Button>
                <DeleteConfirmationTrigger
                    trigger={
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-destructive">
                            <Trash2 className="size-3" />
                        </Button>
                    }
                    itemName={`availability for ${item.dayLabel}`}
                    onConfirm={handleDelete}
                />
            </div>
        </div>
    );
}
