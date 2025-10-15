import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { DeleteConfirmationTrigger } from "@/ui/components/alert-dialog";
import { Edit, Trash2, RefreshCcw } from "lucide-react";
import type { NonWorkingDayItem } from "@/domain/usermgmt/models/non-working-day-models";

export function NonWorkingDayCard({ item }: { item: NonWorkingDayItem }) {
    const handleDelete = async () => {
        console.log("Deleting non-working day:", item.id);
        // TODO: Implement actual delete logic
    };

    return (
        <div className="bg-surface border border-default rounded-lg p-3 hover:shadow-md transition-shadow">
            {/* Header */}
            <div className="flex items-start justify-between gap-2 mb-2">
                <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-semibold text-strong mb-0.5">{item.formattedDate}</h4>
                    <p className="text-xs text-secondary">{item.typeLabel}</p>
                </div>
                {item.recurrenceLabel !== "None" && (
                    <Badge variant="outline" className="text-xs flex-shrink-0">
                        <RefreshCcw className="size-3 mr-1" />
                        {item.recurrenceLabel}
                    </Badge>
                )}
            </div>

            {/* Description */}
            <div className="mb-2">
                <p className="text-xs text-default leading-relaxed">{item.description}</p>
            </div>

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
                    itemName={`non-working day on ${item.formattedDate}`}
                    onConfirm={handleDelete}
                />
            </div>
        </div>
    );
}
