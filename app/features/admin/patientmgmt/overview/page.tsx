import { useState } from "react";
import { useNavigate } from "react-router";
import { AdminContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { LabTestScanReport } from "./medical-records";
import { MedicalHistoryOverview } from "./medical-history";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/ui/components/accordion/accordion";
import { Button } from "@/ui/components/button";

export default function PatientOverviewPage() {
    const navigate = useNavigate();
    const [expandedItems, setExpandedItems] = useState<string[]>(["lab-reports", "medical-history"]);

    const handleExpandAll = () => {
        setExpandedItems(["lab-reports", "medical-history"]);
    };

    const handleCollapseAll = () => {
        setExpandedItems([]);
    };

    const isAllExpanded = expandedItems.length === 2;

    return (
        <AdminContainer className="p-4 lg:p-6">
            <div className="flex flex-col gap-6">
                <div className="flex justify-end">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={isAllExpanded ? handleCollapseAll : handleExpandAll}
                        className="text-primary border-primary hover:bg-primary-50"
                    >
                        {isAllExpanded ? "Collapse All" : "Expand All"}
                    </Button>
                </div>

                <Accordion
                    type="multiple"
                    value={expandedItems}
                    onValueChange={setExpandedItems}
                    className="flex flex-col gap-6"
                >
                    <AccordionItem value="lab-reports" className="border border-border rounded-xl bg-card overflow-hidden">
                        <AccordionTrigger className="px-6 py-4 hover:no-underline">
                            <div className="flex items-center justify-between w-full pr-4">
                                <span className="text-lg font-semibold text-primary">Lab Reports, Tests & Scans</span>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        navigate("../medical-records");
                                    }}
                                    className="text-primary hover:text-primary-foreground hover:bg-primary"
                                >
                                    View More
                                </Button>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-6 pb-6">
                            <LabTestScanReport hideHeader={true} />
                        </AccordionContent>
                    </AccordionItem>

                    <AccordionItem value="medical-history" className="border border-border rounded-xl bg-card overflow-hidden">
                        <AccordionTrigger className="px-6 py-4 hover:no-underline">
                            <span className="text-lg font-semibold text-primary">Medical History</span>
                        </AccordionTrigger>
                        <AccordionContent className="px-6 pb-6">
                            <MedicalHistoryOverview />
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </div>
        </AdminContainer>
    );
}