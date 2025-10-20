import { Card, CardContent, CardHeader, CardTitle, CardAction } from "@/ui/components/card";
import { Avatar } from "@/ui/components/avatar";
import { Button } from "@/ui/components/button";
import { Stethoscope, Calendar, ExternalLink } from "lucide-react";

export function DoctorCard() {
    return (
        <Card className="gap-0">
            <CardHeader className="pb-4">
                <CardTitle className="text-base">Doctor Information</CardTitle>
                <CardAction>
                    <Button variant="ghost" size="sm">
                        <Calendar className="size-4" />
                        View Schedule
                    </Button>
                </CardAction>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                    <Avatar
                        id="2"
                        name="Dr. Priya Sharma"
                        sizeClass="size-12"
                        textSizeClass="text-base"
                        className="rounded-lg"
                    />
                    <div className="flex-1 min-w-0">
                        <div className="text-base font-semibold text-default">Dr. Priya Sharma</div>
                        <div className="text-sm text-secondary">MBBS, MD - Cardiology</div>
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex items-start gap-2">
                        <Stethoscope className="size-4 text-secondary shrink-0 mt-0.5" />
                        <div>
                            <div className="text-sm font-medium text-default">Cardiology</div>
                            <div className="text-xs text-secondary">Department of Medicine</div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
