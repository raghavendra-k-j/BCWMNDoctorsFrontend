import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/components/tabs";
import { AvailabilitySection } from "./components/availability-section";
import { NonWorkingDaysSection } from "./components/non-working-days-section";

export function AvailabilityContent() {
    return (
        <div className="p-6">
            {/* Card Wrapper */}
            <div className="bg-surface border border-default rounded-lg">
                {/* Card Content with p-6 spacing */}
                <div className="p-6">
                    <Tabs defaultValue="availability" className="w-full">
                        <TabsList className="grid grid-cols-2 w-full max-w-md mb-6">
                            <TabsTrigger value="availability">
                                Availability
                            </TabsTrigger>
                            <TabsTrigger value="closures">
                                Unavailability
                            </TabsTrigger>
                        </TabsList>
                        <TabsContent value="availability" className="mt-0">
                            <AvailabilitySection />
                        </TabsContent>
                        <TabsContent value="closures" className="mt-0">
                            <NonWorkingDaysSection />
                        </TabsContent>
                    </Tabs>                </div>
            </div>
        </div>
    );
}
