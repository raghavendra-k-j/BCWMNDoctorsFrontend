/**
 * Represents a single visit row in the history
 */
export interface VisitRow {
    visitId: string | number | undefined;
    date: string;
    status: string | null | undefined;
    origin: string | null | undefined;
    treatment: string | null | undefined;
    notes: string | null | undefined;
}

/**
 * Transformed diagnosis data with aggregated visit information
 */
export interface TransformedDiagnosis {
    id: string;
    diagnosisName: string | null | undefined;
    currentStatus: string | null | undefined;
    currentOrigin: string | null | undefined;
    currentTreatment: string | null | undefined;
    firstDiagnosed: string;
    visits: VisitRow[];
}

/**
 * Error boundary state
 */
export interface ErrorBoundaryState {
    hasError: boolean;
    message: string;
}

/**
 * Props for the main diagnosis history table component
 */
export interface DiagnosisHistoryTableProps {
    data: any[]; // DiagnosisFlowItem[]
    isLoading?: boolean;
    error?: Error | null;
}

/**
 * Props for the filter section component
 */
export interface FilterSectionProps {
    searchTerm: string;
    onSearchChange: (term: string) => void;
    filterStatus: string;
    onFilterChange: (value: string) => void;
    isFilterOpen: boolean;
    onFilterOpenChange: (open: boolean) => void;
    tempFilterStatus: string;
    onTempFilterChange: (value: string) => void;
    onApplyFilter: () => void;
    onClearFilter: () => void;
}

/**
 * Props for the main row component
 */
export interface MainRowProps {
    diagnosis: TransformedDiagnosis;
    isExpanded: boolean;
    onToggle: () => void;
    onKeyDown: (e: React.KeyboardEvent) => void;
}

/**
 * Props for the visit table component
 */
export interface VisitTableProps {
    visits: VisitRow[];
    diagnosisName: string | null | undefined;
}

/**
 * Props for the empty state component
 */
export interface EmptyStateProps {
    hasFilters: boolean;
}