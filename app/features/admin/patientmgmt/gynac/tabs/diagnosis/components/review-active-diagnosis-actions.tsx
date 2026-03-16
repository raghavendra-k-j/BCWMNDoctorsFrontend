import { Observer } from "mobx-react-lite";
import { type TableWithFormColumn } from "@/features/shared/components/datatable/table-diagonsis";
import { cn } from "@/ui/utils/cn";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select/select";
import { Textarea } from "@/ui/components/textarea/textarea";
import type { GynacDiagnosisStore, DiagnosisRow } from "../store/gynac-diagnosis-store";

const CLEAR_VALUE = "__CLEAR_SELECTION__";

export const getActionColumns = (store: GynacDiagnosisStore): TableWithFormColumn<DiagnosisRow>[] => [
    {
        id: "edit_origin",
        header: " Origin",
        width: "180px",
        minWidth: 160,
        headerClassName: "border-l-2 border-slate-300 pl-4",
        cellClassName: "border-l-2 border-slate-300 pl-4",
        cellRender: (row) => (
            <Observer>{() => (
                <div className="flex justify-center">
                    <div className="inline-flex bg-gray-100 rounded-md p-0.5">
                        <button
                            type="button"
                            onClick={() => store.updateActiveDiagnosisRow(row.id, 'newStatus', 'CLINICAL')}
                            className={cn(
                                "px-2 py-1 text-[10px] font-bold rounded uppercase transition-colors",
                                row.newStatus === 'CLINICAL'
                                    ? "bg-white text-indigo-600 shadow-sm"
                                    : " hover:text-gray-600"
                            )}
                        >
                            Clinical
                        </button>
                        <button
                            type="button"
                            onClick={() => store.updateActiveDiagnosisRow(row.id, 'newStatus', 'CONFIRMED')}
                            className={cn(
                                "px-2 py-1 text-[10px] font-bold rounded uppercase transition-colors",
                                row.newStatus === 'CONFIRMED'
                                    ? "bg-white text-green-600 shadow-sm"
                                    : " hover:text-gray-600"
                            )}
                        >
                            Confirmed
                        </button>
                    </div>
                </div>
            )}</Observer>
        )
    },
    {
        id: "action",
        header: "Status",
        width: "160px",
        minWidth: 140,
        cellRender: (row) => (
            <Observer>{() => (
                <Select
                    value={row.action || CLEAR_VALUE}
                    onValueChange={(val) =>
                        store.updateActiveDiagnosisRow(row.id, 'action', val === CLEAR_VALUE ? "" : val)
                    }
                >
                    <SelectTrigger className="h-8 w-full">
                        <SelectValue placeholder="Select Action..." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={CLEAR_VALUE} className="text-(--input-placeholder-color)">
                            Select Action...
                        </SelectItem>
                        <SelectItem value="Maintain Active">Active</SelectItem>
                        <SelectItem value="Resolved">Resolved</SelectItem>
                        <SelectItem value="Ruled-Out">Ruled-Out</SelectItem>
                    </SelectContent>
                </Select>
            )}</Observer>
        )
    },
    {
        id: "edit_plan",
        header: " Treatment / Plan",
        width: "180px",
        minWidth: 160,
        cellRender: (row) => (
            <Observer>{() => {
                const planOptions = ["Medical", "Surgery", "Mirena", "Conservative", "Referral"];
                const currentPlan = row.newPlan || "";

                return (
                    <Select
                        value={currentPlan || CLEAR_VALUE}
                        onValueChange={(val) =>
                            store.updateActiveDiagnosisRow(row.id, 'newPlan', val === CLEAR_VALUE ? "" : val)
                        }
                    >
                        <SelectTrigger className="h-9 w-full">
                            <SelectValue placeholder="Select Plan..." />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={CLEAR_VALUE} className="text-(--input-placeholder-color)">
                                Select Plan...
                            </SelectItem>
                            {planOptions.map(opt => (
                                <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                            ))}
                            {currentPlan && !planOptions.includes(currentPlan) && (
                                <SelectItem key={currentPlan} value={currentPlan}>{currentPlan}</SelectItem>
                            )}
                        </SelectContent>
                    </Select>
                );
            }}</Observer>
        )
    },
    {
        id: "edit_notes",
        header: " Advice",
        width: "280px",
        minWidth: 220,
        cellRender: (row) => (
            <Observer>{() => (
                <div className="flex flex-col gap-1 w-full">
                    <div className="relative flex items-center gap-1 w-full">
                        <Textarea
                            rows={1}
                            placeholder="Add Advice..."
                            value={row.newNotes || ""}
                            onChange={(e) => store.updateActiveDiagnosisRow(row.id, 'newNotes', e.target.value)}
                            className={cn(
                                "min-h-[36px] text-xs py-1 pr-8 w-full",
                                row.newNotesError && "border-red-500 focus-visible:ring-red-500"
                            )}
                        />
                    </div>
                    {row.newNotesError && (
                        <span className="text-[10px] text-red-500 font-medium px-1">
                            {row.newNotesError}
                        </span>
                    )}
                </div>
            )}</Observer>
        )
    }
];