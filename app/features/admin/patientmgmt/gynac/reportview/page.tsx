import { Observer } from "mobx-react-lite";
import { Eye, Paperclip } from "lucide-react";
import { PatientUploadedReportStore } from "./store";


interface PatientReportsViewProps {
    store: PatientUploadedReportStore;
    compact?: boolean;
}

export function PatientReportsView({ store, compact }: PatientReportsViewProps) {
    const handleViewReport = (reportId: number | string) => {
        store.viewReport(reportId);
    };

    return (
        <Observer>
            {() => {
                const { reportsState } = store;

                if (reportsState.isLoading) {
                    return <div className="p-4 text-xs text-gray-400 italic">Loading reports...</div>;
                }

                if (reportsState.isError) {
                    return (
                        <div className="p-2 text-xs text-red-500">
                            Failed to load reports.
                        </div>
                    );
                }

                if (!reportsState.isLoaded) {
                    return null;
                }

                const reports = reportsState.value || [];

                if (reports.length === 0) {
                    return <div className="p-4 text-xs text-gray-400 italic">No reports attached.</div>;
                }

                return (
                    <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
                            <Paperclip className="h-4 w-4" />
                            <span>ATTACHED REPORTS</span>
                            <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">
                                {reports.length}
                            </span>
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
                            {reports.map((report) => (
                                <div
                                    key={report.id}
                                    title={report.fileName || report.reportOriginalName || "Report"}
                                    className="group flex items-center justify-between p-1.5 px-3 h-8 rounded-md border border-blue-200 bg-white hover:border-blue-300 transition-all shadow-sm"
                                >
                                    <div className="flex items-center gap-2 min-w-0">
                                        <Paperclip className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                                        <span className="text-xs font-medium text-blue-700 truncate select-none">
                                            {report.fileName || report.reportOriginalName || report.reportType || "Report"}
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleViewReport(report.id)}
                                        className="shrink-0 ml-2 text-gray-400 hover:text-blue-600 transition-colors"
                                        title="View Report"
                                    >
                                        <Eye className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}
