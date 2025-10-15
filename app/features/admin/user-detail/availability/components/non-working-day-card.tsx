import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { Separator } from "@/ui/components/separator";
import { Edit, Trash2, RefreshCcw, XCircle } from "lucide-react";
import type { NonWorkingDayItem } from "@/domain/usermgmt/models/non-working-day-models";

export function NonWorkingDayCard({ item }: { item: NonWorkingDayItem }) {
    return (
        <div className="bg-surface border border-default rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                    <div className="size-10 rounded-full bg-error-100 flex items-center justify-center">
                        <XCircle className="size-5 text-error-700" />
                    </div>
                    <div>
                        <h4 className="text-base-m font-semibold text-strong">{item.formattedDate}</h4>
                        <p className="text-sm text-secondary">{item.typeLabel}</p>
                    </div>
                </div>
                {item.recurrenceLabel !== "None" && (
                    <Badge variant="outline" className="text-xs">
                        <RefreshCcw className="size-3 mr-1" />
                        {item.recurrenceLabel}
                    </Badge>
                )}
            </div>

            <p className="text-sm text-default mb-3">{item.description}</p>

            <Separator className="my-3" />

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
