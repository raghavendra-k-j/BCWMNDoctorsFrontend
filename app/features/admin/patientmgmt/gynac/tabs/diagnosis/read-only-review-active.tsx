
import { type TableWithFormColumn } from "@/features/shared/components/datatable/table-diagonsis";
import { formatDate } from "@/core/utils/date-fmt";
import { cn } from "@/ui/utils/cn";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { Eye } from "lucide-react";

export const getReadOnlyColumns = (): TableWithFormColumn<any>[] => [
    {
        id: "diagnosis",
        header: "Diagnosis",
        width: "25%",
        stickyLeft: true,
        cellRender: (row) => (
            <div>
                <div className="font-medium text-gray-900">{row.diagnosisName || row.diagnosis}</div>
                <div className="text-[10px] text-gray-500 font-bold">Identified: Visit {row.visitNumber} ({formatDate(new Date())})</div>
            </div>
        )
    },
    // {
    //     id: "icd",
    //     header: "ICD",
    //     width: "10%",
    //     cellRender: (row) => (
    //         <div className="flex items-center gap-1.5 font-mono text-sm text-gray-600">
    //             <Popover>
    //                 <PopoverTrigger asChild>
    //                     <button type="button" className="cursor-pointer hover:bg-gray-100 p-0.5 rounded">
    //                         <Eye className="w-3.5 h-3.5 text-gray-400" />
    //                     </button>
    //                 </PopoverTrigger>
    //                 <PopoverContent className="w-auto p-3" align="start">
    //                     <div className="space-y-1">
    //                         <h4 className="font-medium text-sm text-gray-900">{row.diagnosisName || row.diagnosis}</h4>
    //                         <p className="text-xs text-gray-500 font-mono">ICD: {row.icd}</p>
    //                     </div>
    //                 </PopoverContent>
    //             </Popover>
    //             {row.icd}
    //         </div>
    //     )
    // },
    {
        id: "origin",
        header: "Origin",
        width: "10%",
        cellRender: (row) => (
            <div className="flex justify-center">
                <span className={cn(
                    "px-2 py-1 text-[10px] font-bold rounded uppercase border",
                    row.status === 'CLINICAL'
                        ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                        : "bg-green-50 text-green-700 border-green-200"
                )}>
                    {row.status}
                </span>
            </div>
        )
    },
    {
        id: "plan",
        header: "Treatment / Plan",
        width: "15%",
        cellRender: (row) => <div className="text-sm font-medium text-gray-700">{row.plan || "-"}</div>
    },
    {
        id: "notes",
        header: "Advice",
        width: "20%",
        cellRender: (row) => <div className="text-sm italic text-gray-500">{row.notes || "-"}</div>
    }
];
