'use client';

import { DiagnosisTable, DiagnosisTableErrorBoundary, ErrorState, FilterSection, TableSkeleton } from '@/features/admin/patientmgmt/diagnosis-history/components';
import type { FilterValue } from '@/features/admin/patientmgmt/diagnosis-history/constants';
import type { DiagnosisHistoryTableProps } from '@/features/admin/patientmgmt/diagnosis-history/types';
import { normalizeStatus, transformData } from '@/features/admin/patientmgmt/diagnosis-history/utils';
import React, { useState, useMemo, useCallback } from 'react';
/**
 * Main diagnosis history table component
 * 
 * This is the page-level component that:
 * - Manages all state (expanded rows, search, filters)
 * - Handles data transformation and filtering
 * - Renders the complete diagnosis history table with all features
 * 
 * @param data - Array of diagnosis flow items
 * @param isLoading - Whether data is currently loading
 * @param error - Error object if data loading failed
 */
const DiagnosisHistoryTableInner = ({
    data,
    isLoading,
    error,
}: DiagnosisHistoryTableProps) => {
    // ===================================================================
    // STATE MANAGEMENT
    // ===================================================================

    /**
     * Set of expanded diagnosis IDs for expandable rows
     */
    const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

    /**
     * User's search query text
     */
    const [searchTerm, setSearchTerm] = useState('');

    /**
     * Currently applied status filter
     */
    const [filterStatus, setFilterStatus] = useState<FilterValue>('all');

    /**
     * Whether the filter dropdown is open
     */
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    /**
     * Temporary filter status while dropdown is open (before apply)
     */
    const [tempFilterStatus, setTempFilterStatus] = useState<FilterValue>('all');

    // ===================================================================
    // EVENT HANDLERS
    // ===================================================================

    /**
     * Toggle the expanded/collapsed state of a diagnosis row
     */
    const toggleRow = useCallback((id: string) => {
        setExpandedRows((prev) => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    }, []);

    /**
     * Handle keyboard navigation (Enter/Space to expand rows)
     */
    const handleRowKeyDown = useCallback(
        (e: React.KeyboardEvent, id: string) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleRow(id);
            }
        },
        [toggleRow],
    );

    /**
     * Apply the temporary filter status and close the filter dropdown
     */
    const handleApplyFilter = useCallback(() => {
        setFilterStatus(tempFilterStatus);
        setIsFilterOpen(false);
    }, [tempFilterStatus]);

    /**
     * Clear all filters and close the filter dropdown
     */
    const handleClearFilter = useCallback(() => {
        setTempFilterStatus('all');
        setFilterStatus('all');
        setIsFilterOpen(false);
    }, []);

    /**
     * Handle filter status change - wrap setter for type compatibility
     * Converts string value to FilterValue type
     */
    const handleFilterChange = useCallback((value: string) => {
        setFilterStatus(value as FilterValue);
    }, []);

    /**
     * Handle temporary filter status change - wrap setter for type compatibility
     * Converts string value to FilterValue type
     */
    const handleTempFilterChange = useCallback((value: string) => {
        setTempFilterStatus(value as FilterValue);
    }, []);

    // ===================================================================
    // DATA TRANSFORMATION & FILTERING
    // ===================================================================

    /**
     * Transform raw API data into structured format
     * Memoized to avoid unnecessary recalculations
     */
    const transformedData = useMemo(
        () => transformData(data ?? []),
        [data]
    );

    /**
     * Filter transformed data based on search term and status filter
     * Memoized to avoid unnecessary recalculations
     */
    const filteredData = useMemo(() => {
        const search = searchTerm.toLowerCase().trim();

        return transformedData.filter((diagnosis) => {
            // Check if diagnosis name matches search term
            const matchesSearch =
                !search || diagnosis.diagnosisName?.toLowerCase().includes(search);

            // Check if status matches selected filter
            const matchesFilter =
                filterStatus === 'all' ||
                normalizeStatus(diagnosis.currentStatus) === filterStatus;

            return matchesSearch && matchesFilter;
        });
    }, [transformedData, searchTerm, filterStatus]);

    // ===================================================================
    // RENDER STATES
    // ===================================================================

    // Show loading skeleton while fetching data
    if (isLoading) {
        return <TableSkeleton />;
    }

    // Show error message if data fetch failed
    if (error) {
        return (
            <ErrorState
                message={`Failed to load diagnosis history: ${error.message}`}
            />
        );
    }

    // ===================================================================
    // MAIN RENDER
    // ===================================================================

    return (
        <div className="p-2 md:p-4 lg:p-6">
            {/* Filter & Search Section */}
            <FilterSection
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                filterStatus={filterStatus}
                onFilterChange={handleFilterChange}
                isFilterOpen={isFilterOpen}
                onFilterOpenChange={setIsFilterOpen}
                tempFilterStatus={tempFilterStatus}
                onTempFilterChange={handleTempFilterChange}
                onApplyFilter={handleApplyFilter}
                onClearFilter={handleClearFilter}
            />

            {/* Main Diagnosis Table */}
            <DiagnosisTable
                filteredData={filteredData}
                expandedRows={expandedRows}
                onToggleRow={toggleRow}
                onRowKeyDown={handleRowKeyDown}
                hasFilters={searchTerm !== '' || filterStatus !== 'all'}
            />
        </div>
    );
};

/**
 * Main exported component with error boundary wrapper
 * Protects the entire table from unhandled errors
 */
export const DiagnosisHistoryTable = (props: DiagnosisHistoryTableProps) => (
    <DiagnosisTableErrorBoundary>
        <DiagnosisHistoryTableInner {...props} />
    </DiagnosisTableErrorBoundary>
);

export default DiagnosisHistoryTable;