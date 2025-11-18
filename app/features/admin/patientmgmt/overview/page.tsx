import { useRef } from "react";
import { PatientOverviewContext } from "./store";
import { PatientOverviewStore } from "./store";
import { Center } from "@/ui/components/center";

export default function PatientOverviewPage() {
    const storeRef = useRef<PatientOverviewStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new PatientOverviewStore();
    }

    return (
        <PatientOverviewContext.Provider value={storeRef.current}>
            <Center>This layout is under development</Center>
        </PatientOverviewContext.Provider>
    );
}