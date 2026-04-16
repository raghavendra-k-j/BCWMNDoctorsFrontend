import { FileText, Pill, TestTube } from "lucide-react";
import { cn } from "@/ui/utils/cn";
import { visitHistoryNamespace } from "@/i18n/namespaces";
import { useTranslation } from "react-i18next";

export type TabType = 'form' | 'prescriptions' | 'TestsScansSection' | 'Nextappointment';

interface ConsultationTabsProps {
    activeTab: TabType;
    setActiveTab: (tab: TabType) => void;
}

export function ConsultationTabs({ activeTab, setActiveTab }: ConsultationTabsProps) {
    const { t } = useTranslation(visitHistoryNamespace);

    const TAB_OPTIONS = [
        { value: 'form' as TabType, label: t("visit.form"), icon: <FileText className="w-5 h-5" /> },
        { value: 'TestsScansSection' as TabType, label: t("labs.scans"), icon: <TestTube className="w-5 h-5" /> },
        { value: 'prescriptions' as TabType, label: t("prescriptions"), icon: <Pill className="w-5 h-5" /> },
    ];

    return (
        <>
            {/* Mobile: bottom nav bar */}
            <div className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-default shadow-lg">
                <nav className="flex">
                    {TAB_OPTIONS.map(tab => {
                        const isActive = activeTab === tab.value;
                        return (
                            <button
                                key={tab.value}
                                type="button"
                                onClick={() => setActiveTab(tab.value)}
                                className="flex-1 flex flex-col items-center justify-center py-2 gap-0.5 transition-colors"
                            >
                                <span className={cn(
                                    "transition-colors",
                                    isActive ? "text-primary" : "text-muted-foreground"
                                )}>
                                    {tab.icon}
                                </span>
                                <span className={cn(
                                    "text-[10px] font-medium leading-tight text-center transition-colors",
                                    isActive ? "text-primary" : "text-muted-foreground"
                                )}>
                                    {tab.label}
                                </span>
                                <span className={cn(
                                    "w-1 h-1 rounded-full mt-0.5 transition-all",
                                    isActive ? "bg-primary" : "bg-transparent"
                                )} />
                            </button>
                        );
                    })}
                </nav>
            </div>

            {/* Desktop: regular tabs */}
            <div className="hidden sm:block bg-white shadow-sm mb-4">
                <nav className="flex px-6">
                    {TAB_OPTIONS.map(tab => (
                        <button
                            key={tab.value}
                            type="button"
                            onClick={() => setActiveTab(tab.value)}
                            className={cn(
                                "flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors whitespace-nowrap",
                                activeTab === tab.value
                                    ? "border-primary text-primary"
                                    : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                            )}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>
        </>
    );
}
