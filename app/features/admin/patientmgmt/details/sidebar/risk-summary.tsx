import { baseNamespace } from "@/i18n/namespaces";
import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import { ChevronDown, ChevronRight, ChevronUp } from "lucide-react";
import { useState } from "react";

interface SummaryHeaderProps {
    title: string;
    count: number;
    isOpen: boolean;
    onToggle: () => void;
    bgColor: string;
    fgColor: string;
    badgeBgColor: string;
    badgeFgColor: string;
    className?: string;
}

function SummaryHeader({
    title,
    count,
    isOpen,
    onToggle,
    bgColor,
    fgColor,
    badgeBgColor,
    badgeFgColor,
    className
}: SummaryHeaderProps) {
    return (
        <button
            type="button"
            onClick={onToggle}
            className={cn(
                "w-full flex items-center justify-between px-2 h-8 cursor-pointer select-none hover:opacity-90 transition-opacity",
                bgColor,
                fgColor,
                className
            )}
        >
            <div className="flex items-center gap-1.5 uppercase text-xs font-semibold tracking-wide">
                <span>{title}</span>
            </div>
            <div className="flex items-center gap-2">
                <span className={cn(
                    "px-1.5 py-0.5 text-xs font-semibold rounded",
                    badgeBgColor,
                    badgeFgColor
                )}>
                    {count}
                </span>
                {isOpen ? (
                    <ChevronUp className="size-3" />
                ) : (
                    <ChevronDown className="size-3" />
                )}
            </div>
        </button>
    );
}

interface ViewMoreButtonProps {
    onClick: () => void;
    label: string;
    bgColor: string;
    hoverBgColor: string;
    textColor: string;
}

function ViewMoreButton({ onClick, label, bgColor, hoverBgColor, textColor }: ViewMoreButtonProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                "cursor-pointer w-full flex items-center justify-start gap-1 px-2 py-1.5 text-xs font-medium transition-colors text-left",
                bgColor,
                hoverBgColor,
                textColor
            )}
        >
            <span className="underline">{label}</span>
            <ChevronRight className="size-3" />
        </button>
    );
}

export function AllergiesSummary({
    t,
    allergies,
    onViewMore
}: {
    t: TFunction;
    allergies: string[];
    onViewMore: () => void;
}) {
    const [isOpen, setIsOpen] = useState(false);

    if (!allergies || allergies.length === 0) return null;

    return (
        <div className="bg-amber-50/10">
            <SummaryHeader
                title={t("patientInfoSidebar.drugAllergies")}
                count={allergies.length}
                isOpen={isOpen}
                onToggle={() => setIsOpen(!isOpen)}
                bgColor="bg-amber-50/10"
                fgColor="text-amber-700"
                badgeBgColor="bg-amber-500"
                badgeFgColor="text-white"
            />
            {isOpen && (
                <div>
                    <div className="bg-amber-50/10 divide-y divide-amber-100 border-y border-amber-100">
                        {allergies.map((name, index) => (
                            <div key={index} className="px-2 py-1.5 text-xs font-medium text-amber-700">
                                {name}
                            </div>
                        ))}
                    </div>
                    <div className="bg-amber-50/10 border-b border-amber-100">
                        {/* <ViewMoreButton
                            onClick={onViewMore}
                            label={t("actions.viewDetails", { ns: baseNamespace })}
                            bgColor="bg-transparent"
                            hoverBgColor="hover:bg-amber-100"
                            textColor="text-amber-800"
                        /> */}
                    </div>
                </div>
            )}
        </div>
    );
}

export function RisksSummary({
    t,
    onViewMore,
    risks
}: {
    t: TFunction;
    onViewMore: () => void;
    risks: string[];
}) {
    const [isOpen, setIsOpen] = useState(false);

    if (!risks || risks.length === 0) return null;

    return (
        <div className="bg-red-50/10">
            <SummaryHeader
                title={t("patientInfoSidebar.risksSummary")}
                count={risks.length}
                isOpen={isOpen}
                onToggle={() => setIsOpen(!isOpen)}
                bgColor="bg-red-50/50"
                fgColor="text-red-700"
                badgeBgColor="bg-red-500"
                badgeFgColor="text-white"
            />
            {isOpen && (
                <div>
                    <div className="bg-red-50/10 divide-y divide-red-100 border-y border-red-100">
                        {risks.map((name, index) => (
                            <div key={index} className="px-2 py-1.5 text-xs font-medium text-red-700">
                                {name}
                            </div>
                        ))}
                    </div>
                    {/* <div className="bg-red-50/10 border-b border-red-100">
                        <ViewMoreButton
                            onClick={onViewMore}
                            label={t("actions.viewDetails", { ns: baseNamespace })}
                            bgColor="bg-transparent"
                            hoverBgColor="hover:bg-red-100"
                            textColor="text-red-800"
                        />
                    </div> */}
                </div>
            )}
        </div>
    );
}
