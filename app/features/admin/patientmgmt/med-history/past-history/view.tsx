import { useEffect, useMemo } from 'react';
import { observer } from 'mobx-react-lite';
import { PastHistoryContext, usePastHistoryStore } from './context';
import { PastHistoryStore } from './store';
import { useGlobalTranscriber } from '@/features/transcribe/global/context';
import {
    HistoryTabNavigation,
    YesNoToggle,
    HistoryDataTable,
    StatusDropdown,
    InlineTextField,
    OptionsDropdown,
    type ColumnDef,
} from '../shared/components';
import styles from '../shared/components/components.module.css';
import { logger } from '@/core/utils/logger';

const ClockIcon = () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/>
    </svg>
);

const COLUMNS: ColumnDef[] = [
    { key: 'disease', label: 'Disease', span: 3 },
    { key: 'condition', label: 'Condition', span: 3 },
    { key: 'since', label: 'Since', span: 2 },
    { key: 'notes', label: 'Notes', span: 2 },
    { key: 'isRisk', label: 'Is Risk', span: 2 },
    { key: 'planOfManagement', label: 'Plan of Management', span: 4 },
];

const PastHistoryContent = observer(() => {
    const store = usePastHistoryStore();

    const handleSave = () => {
        store.savePastHistory();
    };

    if (store.isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-gray-500">Loading...</div>
            </div>
        );
    }

    if (store.loadError) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-red-500">Error: {store.loadError}</div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full bg-surface">
            <HistoryTabNavigation
                activeTab={store.activeTab}
                onTabChange={(tab) => store.setActiveTab(tab)}
            />

            <div className="flex-1 overflow-auto">
                {store.activeTab === 'ADD' && (
                    <div>
                        <YesNoToggle
                            label="Past History?"
                            value={store.hasPastHistory}
                            onChange={(value) => store.setHasPastHistory(value)}
                        />

                        {store.hasPastHistory === true && (
                            <HistoryDataTable
                                title="Past History"
                                icon={<ClockIcon />}
                                badge={{ count: store.activeCount, label: 'active' }}
                                columns={COLUMNS}
                                onSave={handleSave}
                                isSaving={store.isSaving}
                                canSave={store.activeCount > 0}
                            >
                                {store.diseases.map((entry, index) => {
                                    const isActive = store.isDiseaseActive(entry);

                                    return (
                                        <div
                                            key={entry.key}
                                            className={styles.tableRow}
                                            style={{ gridTemplateColumns: 'repeat(16, minmax(0, 1fr))' }}
                                        >
                                            {/* Disease Label */}
                                            <div className={`${styles.tableCell} ${styles.tableCellLabel}`} style={{ gridColumn: 'span 3' }}>
                                                {entry.label}
                                            </div>

                                            {/* Condition Options Dropdown */}
                                            <div className={styles.tableCell} style={{ gridColumn: 'span 3' }}>
                                                <OptionsDropdown
                                                    value={entry.selectedOption}
                                                    options={entry.options}
                                                    onChange={(optionKey) => store.updateDiseaseOption(index, optionKey)}
                                                />
                                            </div>

                                            {/* Since */}
                                            <div className={styles.tableCell} style={{ gridColumn: 'span 2' }}>
                                                <InlineTextField
                                                    value={entry.since}
                                                    onChange={(value) => store.updateDiseaseSince(index, value)}
                                                    placeholder="e.g. 2020"
                                                    disabled={!isActive}
                                                />
                                            </div>

                                            {/* Notes */}
                                            <div className={styles.tableCell} style={{ gridColumn: 'span 2' }}>
                                                <InlineTextField
                                                    value={entry.notes}
                                                    onChange={(value) => store.updateDiseaseNotes(index, value)}
                                                    placeholder="Notes..."
                                                />
                                            </div>

                                            {/* Is Risk */}
                                            <div className={styles.tableCell} style={{ gridColumn: 'span 2' }}>
                                                <StatusDropdown
                                                    value={entry.isRisk}
                                                    onChange={(value) => store.updateDiseaseIsRisk(index, value)}
                                                    disabled={!isActive}
                                                    variant="risk"
                                                />
                                            </div>

                                            {/* Plan of Management */}
                                            <div className={styles.tableCell} style={{ gridColumn: 'span 4' }}>
                                                <InlineTextField
                                                    value={entry.planOfManagement}
                                                    onChange={(value) => store.updateDiseasePlanOfManagement(index, value)}
                                                    placeholder="Plan of management..."
                                                    disabled={!isActive}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}

                                {/* Add Custom Disease */}
                                <div className="border-t border-gray-200 px-6 py-3 bg-gray-50">
                                    <div className="flex gap-2 items-start">
                                        <div className="flex-1">
                                            <input
                                                type="text"
                                                placeholder="Add disease..."
                                                value={store.newDiseaseName}
                                                onChange={(e) => store.setNewDiseaseName(e.target.value)}
                                                onKeyPress={(e) => {
                                                    if (e.key === 'Enter') {
                                                        store.addCustomDisease();
                                                    }
                                                }}
                                                className={`w-full px-3 py-1.5 border rounded text-[13px] focus:outline-none focus:ring-1 ${
                                                    store.duplicateError
                                                        ? 'border-red-300 focus:ring-red-500'
                                                        : 'border-gray-200 focus:ring-primary-500'
                                                }`}
                                            />
                                            {store.duplicateError && (
                                                <p className="text-red-600 text-xs mt-1">{store.duplicateError}</p>
                                            )}
                                        </div>
                                        <button
                                            onClick={() => store.addCustomDisease()}
                                            disabled={!store.newDiseaseName.trim()}
                                            className={`px-4 py-1.5 rounded font-medium text-[13px] transition-colors ${
                                                !store.newDiseaseName.trim()
                                                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                                    : 'bg-warning-400 hover:bg-warning-500 text-white'
                                            }`}
                                        >
                                            Add
                                        </button>
                                    </div>
                                </div>
                            </HistoryDataTable>
                        )}
                    </div>
                )}

                {store.activeTab === 'LIST' && (
                    <div className="p-6">
                        {store.savedRecords.length === 0 ? (
                            <div className="text-center py-12">
                                <p className="text-gray-500 text-lg">No past history records to display</p>
                                <p className="text-gray-400 text-sm mt-2">Add records using the ADD tab</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="bg-warning-50 border border-warning-200 rounded-lg px-4 py-3 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <ClockIcon />
                                        <span className="font-bold text-warning-900 text-sm">PAST HISTORY TIMELINE</span>
                                    </div>
                                    <span className="px-2 py-1 bg-warning-100 text-warning-800 text-xs font-medium rounded">
                                        {store.savedRecords.length} {store.savedRecords.length === 1 ? 'record' : 'records'}
                                    </span>
                                </div>

                                <div className="border border-gray-200 rounded-lg overflow-hidden divide-y divide-gray-200">
                                    {store.savedRecords.map((record) => {
                                        // Get active conditions (not 'none')
                                        const activeConditions = record.diseases
                                            .filter(d => d.selectedOption && d.selectedOption !== 'none')
                                            .map(d => {
                                                const selectedOpt = d.options.find(opt => opt.key === d.selectedOption);
                                                return selectedOpt?.label || d.label;
                                            });
                                        const conditionsSummary = activeConditions.join(', ');

                                        return (
                                            <div key={record.id} className="px-4 py-3 hover:bg-gray-50">
                                                <div className="grid grid-cols-12 gap-4 items-center">
                                                    <div className="col-span-2">
                                                        <div className="text-[13px] font-medium text-gray-900">
                                                            {record.date.toLocaleDateString('en-GB', {
                                                                day: '2-digit',
                                                                month: 'short',
                                                                year: '2-digit'
                                                            })}
                                                        </div>
                                                    </div>
                                                    <div className="col-span-10">
                                                        <div className="text-[13px] text-gray-700">
                                                            {conditionsSummary || 'No conditions recorded'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
});

export default function PastHistoryView() {
    const store = useMemo(() => new PastHistoryStore(), []);
    const { registerForm } = useGlobalTranscriber();

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    // Register form with global transcriber for voice input
    useEffect(() => {
        logger.debug("Registering form");
        const unregister = registerForm({
            id: 'past-history-form',
            name: 'Past History Form',
            getPrompt: () => store.getTranscriptionPrompt(),
            handleData: (data) => store.handleTranscriptionData(data)
        });
        return unregister;
    }, [registerForm, store, store.isLoading, store.loadError]);

    return (
        <PastHistoryContext.Provider value={store}>
            <PastHistoryContent />
        </PastHistoryContext.Provider>
    );
}
