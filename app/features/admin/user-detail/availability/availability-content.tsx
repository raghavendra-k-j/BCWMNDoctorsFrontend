import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/components/tabs";
import { Calendar, XCircle } from "lucide-react";
import { AvailabilitySection } from "./components/availability-section";
import { NonWorkingDaysSection } from "./components/non-working-days-section";

export function AvailabilityContent() {
    return (
        <div className="p-6">
            <Tabs defaultValue="availability" className="w-full">
                <TabsList className="grid grid-cols-2 w-fit mb-6">
                    <TabsTrigger value="availability">
                        <Calendar className="size-4 mr-2" />
                        Availability
                    </TabsTrigger>
                    <TabsTrigger value="non-working">
                        <XCircle className="size-4 mr-2" />
                        Non-Working Days
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="availability">
                    <AvailabilitySection />
                </TabsContent>
                <TabsContent value="non-working">
                    <NonWorkingDaysSection />
                </TabsContent>
            </Tabs>
        </div>
    );
}
