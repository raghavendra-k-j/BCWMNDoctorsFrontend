import { Observer } from "mobx-react-lite";
import { type TableWithFormColumn } from "@/features/shared/components/datatable/table-diagonsis";
import { cn } from "@/ui/utils/cn";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select/select";
import { Textarea } from "@/ui/components/textarea/textarea";
import type { GynacDiagnosisStore, DiagnosisRow } from "../../gynaecological-visit-form/stores/gynac-diagnosis-store";
import type { DiagnosisFollowUpReq } from "../../followup/diagnosis-followup-schema";

export const getActionColumns = (store: GynacDiagnosisStore): TableWithFormColumn<DiagnosisRow>[] => [

    {
        id: "edit_origin",
        header: " Origin",
        width: "15%",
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
                                    : "text-gray-400 hover:text-gray-600"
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
                                    : "text-gray-400 hover:text-gray-600"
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
        width: "15%",
        minWidth: 130,
        cellRender: (row) => (
            <Observer>{() => (
                <Select
                    value={row.action}
                    onValueChange={(val) => store.updateActiveDiagnosisRow(row.id, 'action', val)}
                >
                    <SelectTrigger className="h-8 w-full">
                        <SelectValue placeholder="Select Action..." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Select Option"> Select Option</SelectItem>
                        <SelectItem value="Maintain Active"> Active</SelectItem>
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
        width: "15%",
        minWidth: 140,
        cellRender: (row) => (
            <Observer>{() => {
                const planOptions = ["Select option", "Medical", "Surgery", "Mirena", "Conservative", "Referral"];
                const currentPlan = row.newPlan || "";

                return (
                    <Select
                        value={currentPlan}
                        onValueChange={(val) => store.updateActiveDiagnosisRow(row.id, 'newPlan', val)}
                    >
                        <SelectTrigger className="h-9 w-full">
                            <SelectValue placeholder="Select Plan..." />
                        </SelectTrigger>
                        <SelectContent>
                            {planOptions.map(opt => (
                                <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                            ))}
                            {/* If current value is not in the list, add it as an option */}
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
        width: "20%",
        minWidth: 200,
        cellRender: (row) => (
            <Observer>{() => (
                <div className="relative flex items-center gap-1">
                    <Textarea
                        rows={1}
                        placeholder="Add Advice..."
                        value={row.newNotes || ""}
                        onChange={(e) => store.updateActiveDiagnosisRow(row.id, 'newNotes', e.target.value)}
                        className="min-h-[36px] text-xs py-1 pr-8"
                    />
                </div>
            )}</Observer>
        )
    }
];
