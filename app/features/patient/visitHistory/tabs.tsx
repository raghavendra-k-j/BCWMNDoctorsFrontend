import React from "react";
import { FileText, Pill, TestTube } from "lucide-react";
import { cn } from "@/ui/utils/cn";

export type TabType = 'form' | 'prescriptions' | 'TestsScansSection' | 'Nextappointment';

interface ConsultationTabsProps {
    activeTab: TabType;
    setActiveTab: (tab: TabType) => void;
}

import { visitHistoryNamespace } from "@/i18n/namespaces";
import { useTranslation } from "react-i18next";

export function ConsultationTabs({ activeTab, setActiveTab }: ConsultationTabsProps) {
    const { t } = useTranslation(visitHistoryNamespace);

    return (
        <div className="bg-white shadow-sm mb-4 overflow-x-auto shrink-0">
            <nav className="flex px-2 sm:px-6 min-w-max sm:min-w-0">
                <button
                    type="button"
                    onClick={() => setActiveTab('form')}
                    className={cn(
                        "flex items-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-2.5 sm:py-3 border-b-2 font-medium text-xs sm:text-sm transition-colors whitespace-nowrap",
                        activeTab === 'form'
                            ? "border-primary text-primary"
                            : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                    )}
                >
                    <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">{t("visit.form")}</span>
                    <span className="sm:hidden">{t("form")}</span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('TestsScansSection')}
                    className={cn(
                        "flex items-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-2.5 sm:py-3 border-b-2 font-medium text-xs sm:text-sm transition-colors whitespace-nowrap",
                        activeTab === 'TestsScansSection'
                            ? "border-primary text-primary"
                            : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                    )}
                >
                    <TestTube className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    {t("labs.scans")}
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('prescriptions')}
                    className={cn(
                        "flex items-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-2.5 sm:py-3 border-b-2 font-medium text-xs sm:text-sm transition-colors whitespace-nowrap",
                        activeTab === 'prescriptions'
                            ? "border-primary text-primary"
                            : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                    )}
                >
                    <Pill className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    {t("prescriptions")}
                </button>
            </nav>
        </div>
    );
}
