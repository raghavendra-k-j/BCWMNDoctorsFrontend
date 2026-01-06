import { Observer } from "mobx-react-lite";
import { useState } from "react";
import { Calendar, FileText, Activity, User, Stethoscope, ChevronsUpDown } from "lucide-react";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/ui/components/accordion/accordion";
import { formatDate } from "@/core/utils/date-fmt";
import type { AncAddStore } from "./store";
import { CustomSidebar, CustomSidebarCollapsedIcons } from "@/features/shared/components/admin-containers/custom-sidebar";
import { Button } from "@/ui/components/button";

interface VisitInfoSidebarProps {
    store: AncAddStore;
}

export function VisitInfoSidebar({ store }: VisitInfoSidebarProps) {
    const allValues = ["visit-info", "complaint", "menstrual", "other", "clinical"];
    const [openItems, setOpenItems] = useState<string[]>(allValues);

    const toggleAll = () => {
        setOpenItems(openItems.length === 0 ? allValues : []);
    };

    const isAllExpanded = openItems.length > 0;

    const collapsedIcons = [
        { icon: <Calendar className="h-5 w-5 text-blue-500" />, title: "Visit Info" },
        { icon: <FileText className="h-5 w-5 text-orange-500" />, title: "Present Complaint" },
        { icon: <Activity className="h-5 w-5 text-pink-500" />, title: "Menstrual History" },
        { icon: <User className="h-5 w-5 text-green-500" />, title: "Other Details" },
        { icon: <Stethoscope className="h-5 w-5 text-teal-500" />, title: "Clinical Notes" },

    ];

    const expandButton = (
        <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={toggleAll}
            className="h-6 px-2 text-xs text-gray-500 hover:text-gray-900 flex items-center gap-1"
        >
            <ChevronsUpDown className="h-3 w-3" />
            {isAllExpanded ? "Collapse All" : "Expand All"}
        </Button>
    );

    return (
        <CustomSidebar
            title="Last Visit Details"
            collapsedContent={<CustomSidebarCollapsedIcons icons={collapsedIcons} />}
            action={expandButton}
            height="h-full"
        >
            <Accordion
                type="multiple"
                value={openItems}
                onValueChange={setOpenItems}
                className="w-full"
            >
                {/* Visit Info Section */}
                <AccordionItem value="visit-info" className="border-b border-gray-200 px-4 transition-colors hover:bg-blue-50/10">
                    <AccordionTrigger className="py-3 hover:no-underline [&>div]:bg-transparent [&>div]:p-0 [&>div]:w-auto [&>div]:h-auto [&>div>svg]:text-gray-400 transition-colors group bg-blue-100/50 -mx-4 px-4">
                        <span className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-blue-500" />
                            <span className="text-sm font-medium uppercase">Visit Information</span>
                        </span>
                    </AccordionTrigger>
                    <AccordionContent className="pb-3">
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Date:</span>
                                <Observer>
                                    {() => (
                                        <span className="font-medium">
                                            {store.visitDate.value ? formatDate(store.visitDate.value) : "-"}
                                        </span>
                                    )}
                                </Observer>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Time:</span>
                                <Observer>
                                    {() => <span className="font-medium">{store.visitTime.value || "-"}</span>}
                                </Observer>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Seen By:</span>
                                <Observer>
                                    {() => <span className="font-medium">{store.seenBy.value || "-"}</span>}
                                </Observer>
                            </div>
                        </div>
                    </AccordionContent>
                </AccordionItem>

                {/* Present Complaint Section */}
                <AccordionItem value="complaint" className="border-b border-gray-200 px-4 transition-colors hover:bg-orange-50/10">
                    <AccordionTrigger className="py-3 hover:no-underline [&>div]:bg-transparent [&>div]:p-0 [&>div]:w-auto [&>div]:h-auto [&>div>svg]:text-gray-400 transition-colors group bg-orange-100/50 -mx-4 px-4">
                        <span className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-orange-500" />
                            <span className="text-sm font-medium uppercase">Present Complaint</span>
                        </span>
                    </AccordionTrigger>
                    <AccordionContent className="pb-3">
                        <Observer>
                            {() => (
                                <p className="text-sm text-gray-600 whitespace-pre-wrap">
                                    {store.complaints.value || "No complaints recorded"}
                                </p>
                            )}
                        </Observer>
                    </AccordionContent>
                </AccordionItem>

                {/* Menstrual History Section */}
                <AccordionItem value="menstrual" className="border-b border-gray-200 px-4 transition-colors hover:bg-pink-50/10">
                    <AccordionTrigger className="py-3 hover:no-underline [&>div]:bg-transparent [&>div]:p-0 [&>div]:w-auto [&>div]:h-auto [&>div>svg]:text-gray-400 transition-colors group bg-pink-100/50 -mx-4 px-4">
                        <span className="flex items-center gap-2">
                            <Activity className="h-4 w-4 text-pink-500" />
                            <span className="text-sm font-medium uppercase">Menstrual History</span>
                        </span>
                    </AccordionTrigger>
                    <AccordionContent className="pb-3">
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Status:</span>
                                <Observer>
                                    {() => <span className="font-medium">{store.menstrualStatus.value || "-"}</span>}
                                </Observer>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">LMP:</span>
                                <Observer>
                                    {() => (
                                        <span className="font-medium">
                                            {store.lmp.value ? formatDate(store.lmp.value) : "-"}
                                        </span>
                                    )}
                                </Observer>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Pattern:</span>
                                <Observer>
                                    {() => <span className="font-medium">{store.menstrualPattern.value || "-"}</span>}
                                </Observer>
                            </div>
                        </div>
                    </AccordionContent>
                </AccordionItem>

                {/* Other Details Section */}
                <AccordionItem value="other" className="border-b border-gray-200 px-4 transition-colors hover:bg-green-50/10">
                    <AccordionTrigger className="py-3 hover:no-underline [&>div]:bg-transparent [&>div]:p-0 [&>div]:w-auto [&>div]:h-auto [&>div>svg]:text-gray-400 transition-colors group bg-green-100/50 -mx-4 px-4">
                        <span className="flex items-center gap-2">
                            <User className="h-5 w-5 text-green-500" />
                            <span className="text-sm font-medium uppercase">Other Details</span>
                        </span>
                    </AccordionTrigger>


                    <AccordionContent className="pb-3">
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Para:</span>
                                <Observer>
                                    {() => <span className="font-medium">{store.para.value || "-"}</span>}
                                </Observer>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Contraception:</span>
                                <Observer>
                                    {() => <span className="font-medium">{store.contraception.value || "-"}</span>}
                                </Observer>
                            </div>
                        </div>
                    </AccordionContent>
                </AccordionItem>

                {/* Clinical Notes Section */}
                <AccordionItem value="clinical" className="border-b border-gray-200 px-4 transition-colors hover:bg-teal-50/10">
                    <AccordionTrigger className="py-3 hover:no-underline [&>div]:bg-transparent [&>div]:p-0 [&>div]:w-auto [&>div]:h-auto [&>div>svg]:text-gray-400 transition-colors group bg-teal-100/50 -mx-4 px-4">
                        <span className="flex items-center gap-2">
                            <Stethoscope className="h-4 w-4 text-teal-500" />
                            <span className="text-sm font-medium uppercase">Clinical Notes</span>
                        </span>
                    </AccordionTrigger>
                    <AccordionContent className="pb-3">
                        <p className="text-sm text-gray-500">No clinical notes available</p>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </CustomSidebar>
    );
}
