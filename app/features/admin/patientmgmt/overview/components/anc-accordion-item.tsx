import { type ElementType, type ReactNode } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/ui/utils/cn";

export interface AccordionItemConfig {
    key: string;
    title: string;
    count: ReactNode;
    icon: ElementType;
    dotColor: string;
    labelColor: string;
    content: ReactNode;
}

interface AncAccordionItemProps {
    item: AccordionItemConfig;
    isOpen: boolean;
    onToggle: () => void;
}

export function AncAccordionItem({ item, isOpen, onToggle }: AncAccordionItemProps) {
    const Icon = item.icon;

    return (
        <div className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200">
            {/* Header row */}
            <div
                className="py-2 px-4 flex items-center justify-between cursor-pointer group transition-all duration-200"
                onClick={onToggle}
            >
                <div className="flex items-center gap-3">
                    <div
                        className={cn(
                            "size-6 flex items-center justify-center rounded-lg shadow-sm border transition-all duration-200",
                            isOpen
                                ? cn(item.dotColor, "border-transparent text-white")
                                : "bg-white border-slate-100 text-slate-400 group-hover:bg-slate-50"
                        )}
                    >
                        <Icon className="size-3.5" />
                    </div>
                    <span
                        className={cn(
                            "text-[10px] font-black tracking-widest uppercase transition-all duration-200",
                            isOpen ? item.labelColor : "text-slate-400"
                        )}
                    >
                        {item.title}
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <div
                        className={cn(
                            "min-w-4 h-4 px-1 flex items-center justify-center rounded-full text-[9px] font-black shadow-inner transition-colors",
                            isOpen
                                ? "bg-white text-slate-800 border border-slate-200"
                                : cn(item.dotColor, "text-white")
                        )}
                    >
                        {item.count}
                    </div>
                    <div className="text-slate-300 group-hover:text-slate-500 transition-colors">
                        {isOpen ? (
                            <ChevronDown className="size-3.5" strokeWidth={3} />
                        ) : (
                            <ChevronRight className="size-3.5" strokeWidth={3} />
                        )}
                    </div>
                </div>
            </div>

            {/* Collapsible content */}
            {isOpen && item.content}
        </div>
    );
}