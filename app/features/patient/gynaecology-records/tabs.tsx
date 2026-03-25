import React from "react";
import { FileText, Pill, TestTube, Calendar } from "lucide-react";
import { cn } from "@/ui/utils/cn";

export type TabType = 'notes' | 'prescriptions' | 'investigations' | 'followup';

interface PatientRecordsTabsProps {
    activeTab: TabType;
    setActiveTab: (tab: TabType) => void;
}

export function PatientRecordsTabs({ activeTab, setActiveTab }: PatientRecordsTabsProps) {
    return (
        <div className="bg-white shadow-sm mb-4 overflow-x-auto">
            <nav className="flex px-4 sm:px-6 gap-6 min-w-max sm:min-w-0">
                <button
                    type="button"
                    onClick={() => setActiveTab('notes')}
                    className={cn(
                        "flex items-center gap-2 py-3 border-b-2 font-medium text-sm transition-colors whitespace-nowrap",
                        activeTab === 'notes' ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                    )}
                >
                    <FileText className="w-4 h-4" />
                    Clinical Notes
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab('investigations')}
                    className={cn(
                        "flex items-center gap-2 py-3 border-b-2 font-medium text-sm transition-colors whitespace-nowrap",
                        activeTab === 'investigations' ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                    )}
                >
                    <TestTube className="w-4 h-4" />
                    Investigations
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab('prescriptions')}
                    className={cn(
                        "flex items-center gap-2 py-3 border-b-2 font-medium text-sm transition-colors whitespace-nowrap",
                        activeTab === 'prescriptions' ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                    )}
                >
                    <Pill className="w-4 h-4" />
                    Prescriptions
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('followup')}
                    className={cn(
                        "flex items-center gap-2 py-3 border-b-2 font-medium text-sm transition-colors whitespace-nowrap",
                        activeTab === 'followup' ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                    )}
                >
                    <Calendar className="w-4 h-4" />
                    Follow Up
                </button>
            </nav>
        </div>
    );
}
