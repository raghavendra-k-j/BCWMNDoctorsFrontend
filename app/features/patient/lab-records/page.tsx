import { useRef, useEffect } from "react";
import { PatientLabRecordsContext } from "./context";
import { PatientLabRecordsStore } from "./store";
import LabRecords from "./labrecords";

export default function PatientLabRecordsPage() {
  const storeRef = useRef<PatientLabRecordsStore | null>(null);

  if (!storeRef.current) {
    storeRef.current = new PatientLabRecordsStore();
  }

  // Load records once on mount
  useEffect(() => {
    storeRef.current!.loadRecords();
  }, []);

  return (
    <PatientLabRecordsContext.Provider value={storeRef.current}>
      <LabRecords />
    </PatientLabRecordsContext.Provider>
  );
}
