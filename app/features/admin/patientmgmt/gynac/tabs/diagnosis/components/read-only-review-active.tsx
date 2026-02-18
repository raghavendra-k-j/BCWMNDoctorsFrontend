
import { type TableWithFormColumn } from "@/features/shared/components/datatable/table-diagonsis";
import { formatDate } from "@/core/utils/date-fmt";
import { cn } from "@/ui/utils/cn";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { Eye } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/ui/components/dialog/dialog";

const ReadMoreDialog = ({
    title,
    content,
    className,
    lineClamp = 1
}: {
    title: string;
    content: string,
    className?: string;
    lineClamp?: number;
}) => {
    if (!content || content === "-") return <span className={className}>-</span>;

    // Threshold for showing "more" - set to 19 characters as requested
    const isLong = content.length > 19;

    // Strictly show only 19 characters if it's long
    const displayContent = isLong ? content.substring(0, 19) : content;

    return (
        <Dialog>
            <div className="flex items-center gap-1 overflow-hidden w-full">
                <span className={cn(
                    "leading-none",
                    className
                )}>
                    {displayContent}
                </span>
                {isLong && (
                    <DialogTrigger asChild>
                        <button
                            type="button"
                            className="text-[10px] font-black text-blue-500 hover:text-blue-700 hover:underline shrink-0"
                        >
                            ...more
                        </button>
                    </DialogTrigger>
                )}
            </div>
            <DialogContent className="max-w-md">
                <DialogHeader className="border-b pb-3">
                    <DialogTitle className="text-slate-800 flex items-center gap-2">
                        {title}
                    </DialogTitle>
                </DialogHeader>
                <div className="mt-4 text-[13px] leading-relaxed text-slate-600 bg-slate-50 p-4 rounded-lg border border-slate-100 whitespace-pre-wrap max-h-[50vh] overflow-y-auto">
                    {content}
                </div>
            </DialogContent>
        </Dialog>
    );
};

export const getReadOnlyColumns = (): TableWithFormColumn<any>[] => [
    {
        id: "diagnosis",
        header: "Diagnosis",
        width: "350px",
        minWidth: 300,
        stickyLeft: true,
        cellRender: (row) => {
            const diagnosis = row.diagnosisName || row.diagnosis;
            return (
                <div className="flex flex-col gap-1 py-1 overflow-hidden">
                    {/* <ReadMoreDialog
                        title="Diagnosis Detail"
                        content={diagnosis}
                        className="font-bold text-[13px] text-slate-900 leading-snug"
                    /> */}
                    <div className="font-medium text-gray-900">{row.diagnosisName || row.diagnosis}</div>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                        <span className="flex items-center gap-1 px-1.5 py-0.5 bg-slate-100 rounded text-slate-600">
                            Visit {row.visitNumber}
                        </span>
                        <span className="text-slate-400 tracking-normal italic font-medium">({formatDate(new Date())})</span>
                    </div>
                </div>
            );
        }
    },
    // {
    //     id: "icd",
    //     header: "ICD",
    //     width: "140px",
    //     minWidth: 120,
    //     cellRender: (row) => (
    //         <div className="flex items-center gap-2 group h-full">
    //             <Popover>
    //                 <PopoverTrigger asChild>
    //                     <button type="button" className="inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-slate-100 transition-colors shrink-0">
    //                         <Eye className="w-4 h-4 text-slate-400 group-hover:text-blue-500" />
    //                     </button>
    //                 </PopoverTrigger>
    //                 <PopoverContent className="w-72 p-4 shadow-xl border-slate-200" align="start">
    //                     <div className="space-y-2">
    //                         <div className="flex items-center gap-2 text-[10px] font-black text-blue-600 uppercase tracking-widest">
    //                             <Eye className="w-3 h-3" />
    //                             ICD Details
    //                         </div>
    //                         <h4 className="font-bold text-sm text-slate-900 leading-tight border-b border-slate-100 pb-2">
    //                             {row.diagnosisName || row.diagnosis}
    //                         </h4>
    //                         <div className="flex items-center gap-2 pt-1 font-mono text-xs font-black text-slate-700">
    //                             <span className="text-[10px] text-slate-400 uppercase font-sans">Code:</span>
    //                             {row.icd || "Not Specified"}
    //                         </div>
    //                     </div>
    //                 </PopoverContent>
    //             </Popover>
    //             <span className="font-mono text-sm font-bold text-slate-600 tracking-tight">
    //                 {row.icd || "---"}
    //             </span>
    //         </div>
    //     )
    // },
    {
        id: "origin",
        header: "Origin",
        width: "130px",
        minWidth: 110,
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
        width: "180px",
        minWidth: 150,
        cellRender: (row) => (
            <div className="flex items-center h-full overflow-hidden">
                <ReadMoreDialog
                    title="Treatment / Plan Detail"
                    content={row.plan}
                    className="text-[12px] font-bold text-slate-600 leading-snug"
                />
            </div>
        )
    },
    {
        id: "notes",
        header: "Advice",
        width: "220px",
        minWidth: 180,
        cellRender: (row) => (
            <div className="flex items-center h-full overflow-hidden">
                <ReadMoreDialog
                    title="Advice Detail"
                    content={row.notes}
                    lineClamp={1}
                    className="text-[12px] font-medium text-slate-500 italic leading-relaxed"
                />
            </div>
        )
    }
];
