import { AdminFixedContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/components/tabs";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { useParams } from "react-router";
import DoctorUnavailabilityPage from "../unavailability/page";
import { ConsultationTimeContext, useConsultationTimeStore } from "./context";
import { ConsultationTimeStore } from "./store";
import { ConsultationTimeTabs } from "./tabs";
import DoctorAvailabilityPage from "../availability/page";

export default function ConsultationTimePage() {
    const params = useParams<{ userId: string }>();
    const storeRef = useRef<ConsultationTimeStore | null>(null);
    if (!storeRef.current) {
        const userId = Number(params.userId);
        storeRef.current = new ConsultationTimeStore({ userId });
    }
    const store = storeRef.current;
    return (<ConsultationTimeContext.Provider value={store}>
        <PageInner />
    </ConsultationTimeContext.Provider>);
}


function PageInner() {
    const store = useConsultationTimeStore();

    return (<AdminFixedContainer>
        <Observer>
            {() => (<Tabs
                defaultValue={ConsultationTimeTabs.AVAILABILITY.value}
                value={store.currentTab.value}
                onValueChange={(value) => store.changeTab(value)}
            >

                {/* Header Part */}
                <div className="px-6 py-2">
                    <TabsList>
                        <TabsTrigger
                            value={ConsultationTimeTabs.AVAILABILITY.value}>
                            {ConsultationTimeTabs.AVAILABILITY.label}
                        </TabsTrigger>
                        <TabsTrigger
                            value={ConsultationTimeTabs.UNAVAILABILITY.value}>
                            {ConsultationTimeTabs.UNAVAILABILITY.label}
                        </TabsTrigger>
                    </TabsList>
                </div>

                {/* Contents Part */}
                <TabsContent asChild value={ConsultationTimeTabs.AVAILABILITY.value}>
                    <DoctorAvailabilityPage userId={store.userId} />
                </TabsContent>
                <TabsContent asChild className="px-6" value={ConsultationTimeTabs.UNAVAILABILITY.value}>
                    {/* <UnavailabilityTab /> */}
                    <DoctorUnavailabilityPage userId={store.userId} />
                </TabsContent>
            </Tabs>)}
        </Observer>
    </AdminFixedContainer>);
}