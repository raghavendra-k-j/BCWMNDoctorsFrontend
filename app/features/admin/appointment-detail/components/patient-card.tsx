import { Card, CardContent, CardHeader, CardTitle, CardAction } from "@/ui/components/card";
import { Avatar } from "@/ui/components/avatar";
import { Button } from "@/ui/components/button";
import { Mail, Phone, MapPin, ExternalLink, Copy } from "lucide-react";

export function PatientCard() {
    return (
        <Card className="gap-0">
            <CardHeader className="pb-4">
                <CardTitle className="text-base">Patient Information</CardTitle>
                <CardAction>
                    <Button variant="ghost" size="sm">
                        <ExternalLink className="size-4" />
                        Open Profile
                    </Button>
                </CardAction>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                    <Avatar
                        id="1"
                        name="Rajesh Kumar"
                        sizeClass="size-12"
                        textSizeClass="text-base"
                        className="rounded-lg"
                    />
                    <div className="flex-1 min-w-0">
                        <div className="text-base font-semibold text-default">Rajesh Kumar</div>
                        <div className="text-sm text-secondary">34 years • Male</div>
                        <div className="text-xs text-secondary font-medium mt-1">#PT-00123</div>
                    </div>
                </div>

                <div className="space-y-2.5">
                    <div className="flex items-center gap-2 group">
                        <Phone className="size-4 text-secondary shrink-0" />
                        <span className="text-sm text-default flex-1">+91 98765 43210</span>
                        <Button variant="ghost" size="icon-sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                            <Copy className="size-3.5" />
                        </Button>
                    </div>

                    <div className="flex items-center gap-2">
                        <Mail className="size-4 text-secondary shrink-0" />
                        <span className="text-sm text-default truncate">rajesh.kumar@email.com</span>
                    </div>

                    <div className="flex items-start gap-2">
                        <MapPin className="size-4 text-secondary shrink-0 mt-0.5" />
                        <span className="text-sm text-default">Mumbai, Maharashtra</span>
                    </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-red-50 text-red-700 border border-red-200">
                        Allergies: Penicillin
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                        Diabetes
                    </span>
                </div>
            </CardContent>
        </Card>
    );
}
