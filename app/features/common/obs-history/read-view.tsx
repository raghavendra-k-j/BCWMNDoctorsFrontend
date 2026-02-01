import { Observer } from "mobx-react-lite";
import { type ObstetricHistoryRow } from "./store";
import { useObstetricHistoryStore } from "./context";
import { useTranslation } from "react-i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import {
    Drawer,
    DrawerContent,
} from "@/ui/components/drawer";
import {
    QuickDrawerHeader,
    QuickDrawerBody,
    QuickDrawerFooter,
} from "@/features/shared/components/admin-containers/quick-drawer-voice";
import {
    DetailPanelHeader,
    DetailPanelTitle,
    DetailPanelItem,
} from "@/features/shared/components/card/detail-panel-card";
import { Button } from "@/ui/components/button";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/ui/components/accordion/accordion";
import { Baby, AlertTriangle } from "lucide-react";
import { cn } from "@/ui/utils/cn";
import { ReadViewTable, type ReadViewTableColumn } from "@/features/shared/components/datatable";

import { BabyImg } from "./addeditmodal";

interface ObstetricHistoryReadViewProps {
    open: boolean;
    onClose: () => void;
    rowIndex: number | null;
    onEdit: () => void;
    readonly?: boolean;
}

export function ObstetricHistoryReadView({
    open,
    onClose,
    rowIndex,
    onEdit,
    readonly = false
}: ObstetricHistoryReadViewProps) {
    const { t } = useTranslation([obstetricHistoryNamespace]);
    const store = useObstetricHistoryStore();

    if (rowIndex === null) return null;

    const row = store.ObstetricHistory[rowIndex];
    if (!row) return null;

    const outcomes = (row.pregnancyOutcome.value || "").split(",").map(s => s.trim());
    const deliveryModes = (row.modeOfDelivery.value || "").split(",").map(s => s.trim());
    const genders = (row.babyGender.value || "").split(",").map(s => s.trim());
    const weights = (row.babyWeight.value || "").split(",").map(s => s.trim());

    const fetusCount = Math.max(outcomes.length, deliveryModes.length, genders.length, weights.length);
    const hasFetusData = fetusCount > 0 && (outcomes[0] || deliveryModes[0] || genders[0] || weights[0]);

    const fetusColumns: ReadViewTableColumn<any>[] = [
        { id: "index", header: "#", width: "w-12", align: "center", cellRender: (_, i) => i + 1 },
        { id: "outcome", header: "Outcome*", cellRender: (_, i) => outcomes[i] || "-" },
        { id: "deliveryMode", header: "Delivery Mode*", cellRender: (_, i) => deliveryModes[i] || "-" },
        { id: "gender", header: "Gender*", cellRender: (_, i) => <span className="capitalize">{genders[i] || "-"}</span> },
        { id: "weight", header: "Birth Weight (g)*", cellRender: (_, i) => weights[i] || "-" },
    ];

    const processedComplications = getProcessedComplications(row.risks.value, row.remarks.value, row.originalApiData);
    const complicationColumns: ReadViewTableColumn<any>[] = [
        { id: "name", header: "Complication", cellRender: (comp) => <span className="text-destructive font-semibold">{comp.name}</span> },
        {
            id: "isRisk", header: "Mark as Risk?", align: "center", width: "w-32", cellRender: (comp) => (
                <span className={cn(
                    "px-2 py-0.5 text-[9px] font-bold border",
                    comp.isRisk
                        ? "bg-red-100 text-red-700 border-red-300"
                        : "bg-gray-100 text-gray-500 border-gray-200"
                )}>
                    {comp.isRisk ? "YES" : "NO"}
                </span>
            )
        },
        { id: "management", header: "Plan of Management", cellRender: (comp) => comp.management },
    ];

    return (
        <Drawer direction="right" open={open} onOpenChange={(val: boolean) => !val && onClose()}>
            <DrawerContent className="!max-w-3xl h-full flex flex-col">
                <QuickDrawerHeader
                    title={`${t("drawer.read_view_title", { defaultValue: "Pregnancy Details" })} - (${row.pregnancyNo.value})`}
                />
                <QuickDrawerBody className="p-0 space-y-6">
                    <div>
                        <DetailPanelHeader>
                            <DetailPanelTitle>General Information</DetailPanelTitle>
                        </DetailPanelHeader>
                        <div className="px-4 pt-4 grid grid-cols-12 gap-4">
                            <DetailPanelItem label="Pregnancy No" value={row.pregnancyNo.value} className="col-span-4" />
                            <DetailPanelItem label="Year" value={row.pregnancyYear.value} className="col-span-4" />
                            <DetailPanelItem label="Conception" value={row.conceptionMethod.value} className="col-span-4" />

                            <DetailPanelItem label="Gestational Age" value={row.gestationalAge.value} className="col-span-4" />
                            <DetailPanelItem label="# of Fetus" value={String(fetusCount)} className="col-span-4" />
                        </div>
                    </div>

                    {/* Fetus Details Accordion */}
                    <div className="w-full">
                        <Accordion type="single" collapsible defaultValue="fetus-details" className="w-full">
                            <AccordionItem value="fetus-details" className="border-0 rounded-none overflow-hidden shadow-sm">
                                <AccordionTrigger className="relative px-4 py-2 hover:no-underline bg-[#2D74C4] hover:bg-[#2563a3] text-white transition-colors [&>div:last-child]:bg-white [&>div:last-child]:rounded-none [&>div:last-child>svg]:text-[#2D74C4]">
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 w-[48px] h-[48px] flex items-center justify-center">
                                        <img src={BabyImg} alt="Baby" className="max-h-full max-w-full scale-x-[-1]" />
                                    </div>
                                    <span className="text-sm font-semibold pl-[52px]">Fetus Details</span>
                                </AccordionTrigger>
                                <AccordionContent className="p-0 border border-strong border-t-0">
                                    <ReadViewTable
                                        columns={fetusColumns}
                                        data={hasFetusData ? Array.from({ length: fetusCount }) : []}
                                    />
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    </div>

                    {/* Complications Accordion */}
                    <div className="w-full">
                        <Accordion type="single" collapsible defaultValue="complications" className="w-full">
                            <AccordionItem value="complications" className="border-0 rounded-none overflow-hidden shadow-sm">
                                <AccordionTrigger className="relative px-4 py-2 hover:no-underline bg-[#BA4232] hover:bg-[#9a3729] text-white transition-colors [&>div:last-child]:bg-white [&>div:last-child]:rounded-none [&>div:last-child>svg]:text-[#BA4232]">
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 w-[48px] h-[48px] flex items-center justify-center">
                                        <div className=" flex items-center justify-center">
                                            <AlertTriangle className="w-4 h-4 " />
                                        </div>
                                    </div>
                                    <span className="text-sm font-semibold pl-[52px]">Previous Pregnancy Complications</span>
                                </AccordionTrigger>
                                <AccordionContent className="p-0 border border-strong border-t-0">
                                    <ReadViewTable
                                        columns={complicationColumns}
                                        data={processedComplications}
                                        emptyText="No complications"
                                    />
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    </div>

                    {/* Remarks Section */}
                    <div>
                        <DetailPanelHeader>
                            <DetailPanelTitle>Remarks</DetailPanelTitle>
                        </DetailPanelHeader>
                        <div className="px-4 py-4">
                            <DetailPanelItem
                                label=""
                                value={row.remarks.value?.split("; Plan:")[0]?.split("; Comp:")[0] || "-"}
                                valueClassName="whitespace-pre-wrap font-normal text-sm"
                            />
                        </div>
                    </div>
                </QuickDrawerBody>
                <QuickDrawerFooter>
                    <Button variant="outline" onClick={onClose}>Close</Button>
                    {!readonly && <Button onClick={onEdit}>Edit Details</Button>}
                </QuickDrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}


function getProcessedComplications(risks: string | null, remarks: string | null, originalApiData?: any) {
    // 1. Prioritize structured data from API
    if (originalApiData?.risks && Array.isArray(originalApiData.risks) && originalApiData.risks.length > 0) {
        return originalApiData.risks.map((r: any) => ({
            name: r.complication,
            isRisk: true, // Assuming if it's in the list, it's a risk. Or verify r.isRisk?
            management: r.planOfmanagement || "-"
        }));
    }

    // 2. Fallback: Parse from flattening strings (Legacy support)
    const riskSet = new Set((risks || "").split(",").map(s => s.trim()).filter(Boolean));
    const complications: Array<{ name: string; isRisk: boolean; management: string }> = [];

    // Use original raw remarks if available, as store remarks are likely cleaned
    const remarksToParse = String(originalApiData?.remarks || remarks || "");
    const remarksParts = remarksToParse.split("; ");
    remarksParts.forEach(part => {
        if (part.includes(": Plan:")) {
            const [name, rest] = part.split(": Plan:");
            const riskName = name.replace("Comp: ", "").trim();
            complications.push({
                name: riskName,
                isRisk: riskSet.has(riskName),
                management: rest.trim()
            });
            // Remove handled risk from set to avoid dupes
            riskSet.delete(riskName);
        } else if (part.includes("Comp:") && !part.includes("Plan:")) {
            // Just Comp: name
            const riskName = part.replace("Comp: ", "").trim();
            if (riskSet.has(riskName)) {
                complications.push({
                    name: riskName,
                    isRisk: true,
                    management: "-"
                });
                riskSet.delete(riskName);
            }
        }
    });

    // Add remaining risks from the simple list
    if (riskSet.size > 0) {
        riskSet.forEach(risk => {
            complications.push({ name: risk, isRisk: true, management: "-" });
        });
    }

    return complications;
}
