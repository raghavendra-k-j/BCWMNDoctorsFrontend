import { useObstetricHistoryStore } from "../context";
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
import { AlertTriangle } from "lucide-react";
import { cn } from "@/ui/utils/cn";
import { ReadViewTable, type ReadViewTableColumn } from "@/features/shared/components/datatable";
import { useMediaQuery } from "react-responsive";

import { BabyImg } from "../obs-history/addeditmodal";

interface ObstetricHistoryReadViewProps {
    open: boolean;
    onClose: () => void;
    rowIndex: number | null;
    onEdit: () => void;
    readonly?: boolean;
    canEdit?: boolean;
}

export function ObstetricHistoryReadView({
    open,
    onClose,
    rowIndex,
    onEdit,
    readonly = false,
    canEdit = true
}: ObstetricHistoryReadViewProps) {
    const { t } = useTranslation([obstetricHistoryNamespace]);
    const store = useObstetricHistoryStore();
    const isMobile = useMediaQuery({ maxWidth: 767 });

    if (rowIndex === null) return null;

    const row = store.ObstetricHistory[rowIndex];
    if (!row) return null;

    const apiData = row.originalApiData || {};

    // Map data directly from response as requested
    const fetusDetails = apiData.fetusDetails || [];

    const fetusColumns: ReadViewTableColumn<any>[] = [
        { id: "index", header: t("drawer.hash"), width: "w-12", align: "center", cellRender: (_, i) => i + 1 },
        {
            id: "outcome",
            header: t("fields.outcome.label"),
            cellRender: (item) => item.outCome || item.outcome || "-"
        },
        {
            id: "deliveryMode",
            header: t("fields.delivery_mode.label"),
            cellRender: (item) => item.deliveryMode || "-"
        },
        {
            id: "gender",
            header: t("fields.baby_gender.label"),
            cellRender: (item) => <span className="capitalize">{item.gender || "-"}</span>
        },
        {
            id: "weight",
            header: t("fields.baby_weight.label"),
            cellRender: (item) => item.weight || "-"
        },
    ];

    const processedComplications = getProcessedComplications(row.risks.value, row.remarks.value, row.originalApiData);
    const complicationColumns: ReadViewTableColumn<any>[] = [
        { id: "name", header: t("drawer.complication"), cellRender: (comp) => <span className="text-destructive font-semibold">{comp.name}</span> },
        {
            id: "isRisk",
            header: t("drawer.mark_as_risk"),
            align: "center",
            cellRender: (comp) => (
                <span className={cn(
                    "px-2 py-0.5 text-[10px] font-bold border rounded-none uppercase",
                    comp.isRisk
                        ? "bg-green-100 text-green-700 border-green-300"
                        : "bg-gray-100 text-gray-500 border-gray-200"
                )}>
                    {comp.isRisk ? t("drawer.yes") : t("drawer.no")}
                </span>
            )
        },
        {
            id: "management", header: t("fields.planofmangement.label"), cellRender: (comp) => comp.management
        },
    ];

    return (
        <Drawer direction="right" open={open} onOpenChange={(val: boolean) => !val && onClose()}>
            <DrawerContent className="!max-w-3xl h-full flex flex-col">
                <QuickDrawerHeader
                    title={`${t("drawer.read_view_title")} - (${row.pregnancyNo.value})`}
                />
                <QuickDrawerBody className="p-0 space-y-6">
                    <div>
                        <DetailPanelHeader>
                            <DetailPanelTitle>{t("drawer.general_information")}</DetailPanelTitle>
                        </DetailPanelHeader>
                        <div className="px-4 pt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                            <DetailPanelItem label={t("fields.pregnancy_no.label")} value={row.pregnancyNo.value} />
                            <DetailPanelItem label={t("fields.year.label")} value={row.pregnancyYear.value} />
                            <DetailPanelItem label={t("fields.conception.label")} value={row.conceptionMethod.value} />
                            <DetailPanelItem label={t("fields.gestational_age.label")} value={row.gestationalAge.value} />
                            {/* {apiData.tearDetails && (
                                <DetailPanelItem label={t("fields.tear_details.label")} value={apiData.tearDetails} />
                            )} */}
                        </div>
                    </div>

                    {/* Fetus Details Accordion */}
                    <div className="w-full">
                        <Accordion type="single" collapsible defaultValue="fetus-details" className="w-full ">
                            <AccordionItem value="fetus-details" className="border-0 rounded-none overflow-hidden shadow-sm">
                                <AccordionTrigger className="relative px-4 py-2 hover:no-underline bg-[#2D74C4] hover:bg-[#2563a3] text-white transition-colors [&>div:last-child]:bg-white [&>div:last-child]:rounded-none [&>div:last-child>svg]:text-[#2D74C4]  cursor-pointer">
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 w-[48px] h-[48px] flex items-center justify-center">
                                        <img src={BabyImg} alt="Baby" className="max-h-full max-w-full scale-x-[-1]" />
                                    </div>
                                    <span className="text-xs sm:text-sm font-semibold pl-[40px] sm:pl-[52px]">{t("drawer.fetus_details")}</span>
                                </AccordionTrigger>
                                <AccordionContent className="p-0 border border-strong border-t-0">
                                    {isMobile ? (
                                        // Mobile: stacked cards
                                        <div className="divide-y divide-default">
                                            {fetusDetails.length === 0 ? (
                                                <p className="text-center text-xs text-tertiary py-4">{t("drawer.no_entries")}</p>
                                            ) : (
                                                fetusDetails.map((item: any, i: number) => (
                                                    <div key={i} className="p-3 space-y-2">
                                                        <p className="text-xs font-bold text-primary">{t("drawer.fetus_number")}{i + 1}</p>
                                                        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                                                            <div>
                                                                <p className="text-secondary font-medium">{t("fields.outcome.label")}</p>
                                                                <p className="font-semibold text-on-surface">{item.outCome || item.outcome || "-"}</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-secondary font-medium">{(item.outCome || item.outcome) === "Termination" ? t("drawer.termination_mode") : t("fields.delivery_mode.label")}</p>
                                                                <p className="font-semibold text-on-surface">{item.deliveryMode || "-"}</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-secondary font-medium">{t("fields.baby_gender.label")}</p>
                                                                <p className="font-semibold text-on-surface capitalize">{item.gender || "-"}</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-secondary font-medium">{t("fields.baby_weight.label")}</p>
                                                                <p className="font-semibold text-on-surface">{item.weight ? `${item.weight}g` : "-"}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    ) : (
                                        // Desktop: standard table
                                        <ReadViewTable
                                            columns={fetusColumns}
                                            data={fetusDetails}
                                        />
                                    )}
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    </div>

                    {/* Complications Accordion */}
                    <div className="w-full">
                        <Accordion type="single" collapsible defaultValue="complications" className="w-full">
                            <AccordionItem value="complications" className="border-0 rounded-none overflow-hidden shadow-sm">
                                <AccordionTrigger className="relative px-4 py-2 hover:no-underline bg-[#BA4232] hover:bg-[#9a3729] text-white transition-colors [&>div:last-child]:bg-white [&>div:last-child]:rounded-none [&>div:last-child>svg]:text-[#BA4232] cursor-pointer">
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 w-[48px] h-[48px] flex items-center justify-center">
                                        <div className="flex items-center justify-center">
                                            <AlertTriangle className="w-4 h-4" />
                                        </div>
                                    </div>
                                    <span className="text-xs sm:text-sm font-semibold pl-[40px] sm:pl-[52px]">{t("drawer.previous_pregnancy_complications")}</span>
                                </AccordionTrigger>
                                <AccordionContent className="p-0 border border-strong border-t-0">
                                    {isMobile ? (
                                        // Mobile: stacked cards
                                        <div className="divide-y divide-default">
                                            {processedComplications.length === 0 ? (
                                                <p className="text-center text-xs text-tertiary py-4">{t("drawer.no_complications")}</p>
                                            ) : (
                                                processedComplications.map((comp: any, i: number) => (
                                                    <div key={i} className="p-3 space-y-1.5">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="text-xs font-semibold text-destructive">{comp.name}</span>
                                                            <span className={cn(
                                                                "text-[10px] font-bold px-1.5 py-0.5 border uppercase shrink-0",
                                                                comp.isRisk
                                                                    ? "bg-green-100 text-green-700 border-green-300"
                                                                    : "bg-gray-100 text-gray-500 border-gray-200"
                                                            )}>
                                                                {comp.isRisk ? t("drawer.risk_yes") : t("drawer.risk_no")}
                                                            </span>
                                                        </div>
                                                        {comp.management && comp.management !== "-" && (
                                                            <div className="text-xs">
                                                                <span className="text-secondary font-medium">{t("drawer.plan")}</span>
                                                                <span className="text-on-surface">{comp.management}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    ) : (
                                        // Desktop: standard table
                                        <ReadViewTable
                                            columns={complicationColumns}
                                            data={processedComplications}
                                            emptyText={t("drawer.no_complications")}
                                        />
                                    )}
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    </div>

                    {/* Remarks Section */}
                    <div>
                        <DetailPanelHeader>
                            <DetailPanelTitle>{t("fields.remarks.label")}</DetailPanelTitle>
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
                    <Button variant="outline" onClick={onClose}>{t("actions.close")}</Button>
                    {!readonly && canEdit && <Button onClick={onEdit}>{t("actions.edit_details")}</Button>}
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
            isRisk: r.isRisk !== undefined ? r.isRisk : true,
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
