import { createContext, useContext } from "react";
import { PatientUploadedReportStore } from "./store";

const ReportStoreContext = createContext<PatientUploadedReportStore | null>(null);

export const ReportStoreProvider = ReportStoreContext.Provider;

export const useReportStore = () => {
    const context = useContext(ReportStoreContext);
    if (!context) {
        throw new Error("useReportStore must be used within a ReportStoreProvider");
    }
    return context;
};
