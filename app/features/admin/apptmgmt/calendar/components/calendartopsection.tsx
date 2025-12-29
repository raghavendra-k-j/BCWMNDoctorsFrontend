import { ChevronLeft, ChevronRight } from "lucide-react";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { CALENDAR_VIEW_OPTIONS } from "../constants/config";

export const ViewToggle = ({
    currentView,
    onViewChange
}: {
    currentView: string;
    onViewChange: (view: string) => void;
}) => (
    <div className="flex bg-(--color-neutral-100) p-1 rounded-lg h-9 items-center">
        {CALENDAR_VIEW_OPTIONS.map((v) => (
            <button
                key={v}
                onClick={() => onViewChange(v.toLowerCase())}
                className={`px-2 xl:px-4 h-7 rounded-md text-xs transition-all font-bold ${currentView === v.toLowerCase()
                    ? "bg-(--color-surface) text-(--color-primary-600) shadow-sm"
                    : "text-(--color-text-tertiary) hover:text-(--color-text-secondary)"
                    }`}
            >
                {v}
            </button>
        ))}
    </div>
);

export const DateRangeDisplay = ({
    text
}: {
    text: string;
}) => (
    <div className="flex items-center px-1 whitespace-nowrap">
        <h2 className="text-sm font-bold text-(--color-text-strong) tracking-tight">
            {text}
        </h2>
    </div>
);

export const NavigationButtons = ({
    onNavigate,
    onToday
}: {
    onNavigate: (dir: number) => void;
    onToday: () => void;
}) => (
    <div className="flex items-center gap-2">
        <div className="flex items-center bg-(--color-neutral-100) rounded-lg p-1 border border-(--color-border-default) h-9">
            <button
                type="button"
                aria-label="Go to previous period"
                title="Previous"
                onClick={() => onNavigate(-1)}
                className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-(--color-surface) transition-colors text-(--color-text-secondary) hover:text-(--color-text-strong)"
            >
                <ChevronLeft className="w-4 h-4" />
            </button>
            <button
                aria-label="Go to next period"
                title="next"
                type="button"
                onClick={() => onNavigate(1)}
                className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-(--color-surface) transition-colors text-(--color-text-secondary) hover:text-(--color-text-strong)"
            >
                <ChevronRight className="w-4 h-4" />
            </button>
        </div>
        <button
            onClick={onToday}
            className="px-3 xl:px-4 h-9 text-xs rounded-lg transition-all font-bold bg-(--color-neutral-100) text-(--color-text-secondary) hover:text-(--color-text-strong) hover:bg-(--color-neutral-200) border border-(--color-border-default)"
        >
            Today
        </button>
    </div>
);

export const StatusLegend = ({
    getStatusColor,
    isUserDoctor = false
}: {
    getStatusColor: (status: string) => string;
    isUserDoctor?: boolean;
}) => (
    <div className="flex items-center gap-3 xl:gap-4">
        <span className="text-[10px] font-bold uppercase tracking-widest text-[#94a3b8] whitespace-nowrap">
            Legend:
        </span>
        <div className="flex items-center gap-3 flex-nowrap">
            {ApptStatus.list
                .filter(status => !isUserDoctor || status.value !== ApptStatus.DRAFT.value)
                .map((status) => (
                    <div key={status.value} className="flex items-center gap-1.5 whitespace-nowrap">
                        <div
                            className={`w-2.5 h-2.5 rounded-sm border ${getStatusColor(status.value)}`}
                        ></div>
                        <span className="text-[11px] font-medium text-(--color-text-secondary)">
                            {status.label}
                        </span>
                    </div>
                ))}
        </div>
    </div>
);
