import { type TableWithFormColumn } from "@/features/shared/components/datatable/table-diagonsis";
import { cn } from "@/ui/utils/cn";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select/select";
import { Textarea } from "@/ui/components/textarea/textarea";
import { RecordButton, type Transcriber } from "@/features/transcribe";
import { generateActiveDiagnosisReviewPrompt, type ActiveDiagnosisReviewValues } from "../form-logic/transcription";

export const getActionColumns = (store: any, transcriber: Transcriber): TableWithFormColumn<any>[] => [
    {
        id: "action",
        header: "Status",
        width: "15%",
        minWidth: 130,
        cellRender: (row) => (
            <Select
                value={row.action}
                onValueChange={(val) => store.updateActiveDiagnosisRow(row.id, 'action', val)}
            >
                <SelectTrigger className="h-8 w-full">
                    <SelectValue placeholder="Select Action..." />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="Maintain Active">Maintain Active</SelectItem>
                    <SelectItem value="Resolved">Resolved</SelectItem>
                    <SelectItem value="Ruled-Out">Ruled-Out</SelectItem>
                </SelectContent>
            </Select>
        )
    },
    {
        id: "edit_origin",
        header: "New Origin",
        width: "15%",
        minWidth: 160,
        cellRender: (row) => (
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
        )
    },
    {
        id: "edit_plan",
        header: "New Treatment / Plan",
        width: "15%",
        minWidth: 140,
        cellRender: (row) => {
            const planOptions = ["Medical", "Surgery", "Mirena", "Conservative", "Referral"];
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
        }
    },
    {
        id: "edit_notes",
        header: "New Advice",
        width: "20%",
        minWidth: 200,
        cellRender: (row) => (
            <div className="relative flex items-center gap-1">
                <Textarea
                    rows={1}
                    placeholder="Add Advice..."
                    value={row.newNotes || ""}
                    onChange={(e) => store.updateActiveDiagnosisRow(row.id, 'newNotes', e.target.value)}
                    className="min-h-[36px] text-xs py-1 pr-8"
                />
                <div className="absolute right-1 bottom-1">
                    <RecordButton
                        transcriber={transcriber}
                        prompt={generateActiveDiagnosisReviewPrompt(row.diagnosis)}
                        onResult={(result) => {
                            const text = result.data._text?.trim();
                            if (!text) return;

                            try {
                                let jsonStr = text;
                                const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
                                if (jsonMatch) {
                                    jsonStr = jsonMatch[1].trim();
                                }
                                const data = JSON.parse(jsonStr) as ActiveDiagnosisReviewValues;

                                if (data.action) store.updateActiveDiagnosisRow(row.id, 'action', data.action);
                                if (data.newStatus) store.updateActiveDiagnosisRow(row.id, 'newStatus', data.newStatus);
                                if (data.newPlan) store.updateActiveDiagnosisRow(row.id, 'newPlan', data.newPlan);
                                if (data.newNotes) store.updateActiveDiagnosisRow(row.id, 'newNotes', data.newNotes);
                            } catch (e) {
                                // Fallback: append text to notes
                                const current = row.newNotes || "";
                                store.updateActiveDiagnosisRow(row.id, 'newNotes', current + (current ? " " : "") + text);
                            }
                        }}
                    />
                </div>
            </div>
        )
    }
];
