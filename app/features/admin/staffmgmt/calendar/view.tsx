import { useRef, useState, useEffect } from "react";
import { StaffCalendarContext, StaffCalendarStore, useStaffCalendarStore } from "./store";
import { useStaffDetailsStore } from "../details/context";
import { Observer } from "mobx-react-lite";
import { toast } from "sonner";
import { UnderDevelopmentBanner } from "@/features/shared/components/banners/under-development-panel";
import { DateInput } from "@/ui/components/date-input";
import { Button } from "@/ui/components/button";

export default function StaffCalendarView() {
    const detailsStore = useStaffDetailsStore();
    const storeRef = useRef<StaffCalendarStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new StaffCalendarStore({ staffId: detailsStore.staffId });
    }

    return (
        <StaffCalendarContext.Provider value={storeRef.current}>
            <PageInner />
        </StaffCalendarContext.Provider>
    );
}

function PageInner() {
    const store = useStaffCalendarStore();
    const [generateDate, setGenerateDate] = useState<Date | null>(null);
    const [listStartDate, setListStartDate] = useState<Date | null>(null);
    const [listEndDate, setListEndDate] = useState<Date | null>(null);

    useEffect(() => {
        // Load today's slots by default
        store.listSlots();
    }, []);

    return (
        <div>
            <UnderDevelopmentBanner />
            <Observer>
                {() => (
                    <div className="space-y-4">
                        <div className="p-4 border rounded-md">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Generate Slots</label>
                            <div className="flex gap-2 items-center">
                                <DateInput
                                    value={generateDate}
                                    onDateChange={setGenerateDate}
                                    placeholder="Select date"
                                />
                                <Button
                                    variant="default"
                                    onClick={async () => {
                                        if (!generateDate) {
                                            toast.error('Please pick a date first');
                                            return;
                                        }
                                        await store.generateSlots(generateDate);
                                    }}
                                    loading={store.isLoading}
                                >
                                    Generate Slots
                                </Button>
                            </div>
                        </div>
                        <div className="p-4 border rounded-md">
                            <label className="block text-sm font-medium text-gray-700 mb-2">List Slots</label>
                            <div className="flex gap-2 items-center mb-2">
                                <label>Start Date:</label>
                                <DateInput
                                    value={listStartDate}
                                    onDateChange={setListStartDate}
                                    placeholder="Select start date"
                                />
                                <label>End Date:</label>
                                <DateInput
                                    value={listEndDate}
                                    onDateChange={setListEndDate}
                                    placeholder="Select end date"
                                />
                                <Button
                                    variant="outline"
                                    onClick={async () => {
                                        await store.listSlots(listStartDate || undefined, listEndDate || undefined);
                                    }}
                                    loading={store.isListing}
                                >
                                    List Slots
                                </Button>
                            </div>
                        </div>
                        <div>
                            {store.isLoading && <div>Generating slots...</div>}
                            {store.generatedSlots && (
                                <div className="p-4 border rounded-md">
                                    <h4 className="text-sm font-medium">Generated Slots</h4>
                                    <pre className="whitespace-pre-wrap text-sm">{JSON.stringify(store.generatedSlots, null, 2)}</pre>
                                </div>
                            )}
                            {store.isListing && <div>Listing slots...</div>}
                            {store.slotsList && (
                                <div className="p-4 border rounded-md">
                                    <h4 className="text-sm font-medium">Listed Slots</h4>
                                    <ul className="list-disc list-inside">
                                        {store.slotsList.map((slot, index) => (
                                            <li key={index}>
                                                {new Date(slot.startsAt).toLocaleString()} - {new Date(slot.endsAt).toLocaleString()} ({slot.status})
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </Observer>
        </div>
    );
}