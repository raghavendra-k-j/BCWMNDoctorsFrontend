import type { ReactNode } from 'react';
import styles from './components.module.css';

export interface ColumnDef {
    key: string;
    label: string;
    span: number;
}

export interface HistoryDataTableProps {
    title: string;
    icon?: ReactNode;
    badge?: { count: number; label: string };
    columns: ColumnDef[];
    children: ReactNode;
    onSave?: () => void;
    isSaving?: boolean;
    canSave?: boolean;
}

export function HistoryDataTable({
    title,
    icon,
    badge,
    columns,
    children,
    onSave,
    isSaving = false,
    canSave = true,
}: HistoryDataTableProps) {
    const totalSpan = columns.reduce((sum, col) => sum + col.span, 0);

    return (
        <div className={styles.tableWrapper}>
            {/* Table Header */}
            <div className={styles.tableHeader}>
                <div className={styles.tableHeaderLeft}>
                    {icon && <span className={styles.tableIcon}>{icon}</span>}
                    <span className={styles.tableTitle}>{title}</span>
                    {badge && badge.count > 0 && (
                        <span className={styles.tableBadge}>
                            {badge.count} {badge.label}
                        </span>
                    )}
                </div>
                {onSave && (
                    <button
                        onClick={onSave}
                        disabled={isSaving || !canSave}
                        className={`${styles.saveButton} ${isSaving || !canSave ? styles.saveButtonDisabled : ''}`}
                    >
                        {isSaving ? 'Saving...' : 'SAVE'}
                    </button>
                )}
            </div>

            {/* Column Headers */}
            <div
                className={styles.columnHeaders}
                style={{ gridTemplateColumns: `repeat(${totalSpan}, minmax(0, 1fr))` }}
            >
                {columns.map((col) => (
                    <div
                        key={col.key}
                        className={styles.columnHeader}
                        style={{ gridColumn: `span ${col.span}` }}
                    >
                        {col.label}
                    </div>
                ))}
            </div>

            {/* Content */}
            <div className={styles.tableBody}>{children}</div>
        </div>
    );
}
