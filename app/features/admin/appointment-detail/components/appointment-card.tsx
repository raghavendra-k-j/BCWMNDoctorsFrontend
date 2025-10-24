import { Card, CardContent, CardHeader, CardTitle } from "@/ui/components/card";
import { Button } from "@/ui/components/button";
import { Calendar, Clock, Video, MapPin, Copy, ExternalLink } from "lucide-react";

export function AppointmentCard() {
    return (
        <Card className="gap-0">
            <CardHeader className="pb-4">
                <CardTitle className="text-base">Appointment Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                <div className="space-y-2">
                    <div className="flex items-start gap-2">
                        <Calendar className="size-4 text-secondary mt-0.5 shrink-0" />
                        <div>
                            <div className="text-sm font-medium text-default">March 15, 2024</div>
                            <div className="text-xs text-secondary">Friday</div>
                        </div>
                    </div>

                    <div className="flex items-start gap-2">
                        <Clock className="size-4 text-secondary mt-0.5 shrink-0" />
                        <div>
                            <div className="text-sm font-medium text-default">10:00 AM - 10:30 AM</div>
                            <div className="text-xs text-secondary">30 minutes • IST</div>
                        </div>
                    </div>

                    <div className="flex items-start gap-2">
                        <Video className="size-4 text-secondary mt-0.5 shrink-0" />
                        <div>
                            <div className="text-sm font-medium text-default">Teleconsultation</div>
                            <div className="text-xs text-secondary">Virtual appointment</div>
                        </div>
                    </div>

                    <div className="flex items-start gap-2">
                        <MapPin className="size-4 text-secondary mt-0.5 shrink-0" />
                        <div className="text-sm font-medium text-default">Morning Slot</div>
                    </div>
                </div>

                <div className="pt-2 space-y-2">
                    <Button variant="outline" size="sm" className="w-full justify-start">
                        <Calendar className="size-4" />
                        Add to Calendar
                    </Button>
                    <Button variant="ghost" size="sm" className="w-full justify-start">
                        <Copy className="size-4" />
                        Copy Appointment ID
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
