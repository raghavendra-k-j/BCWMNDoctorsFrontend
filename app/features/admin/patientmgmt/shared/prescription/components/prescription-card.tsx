import { SquarePen, Trash2, Mic } from 'lucide-react'
import { TruncatedCell } from '@/features/shared/components/datatable/tablemodal'
import { TooltipView } from '@/ui/components/tooltip/tooltip'
import type { QueuedPrescription } from '../types'
import { buildDurationValidator } from '@/domain/validation/presciption-validation'

const ACCENT_PALETTE = ['#6366F1', '#EC4899', '#F59E0B', '#10B981', '#3B82F6']

function getTimingIcon(timing: string): string {
    const t = timing.toLowerCase()
    if (t.includes('before') || t.includes('empty')) return '⏰'
    if (t.includes('after') || t.includes('following')) return '✅'
    if (t.includes('with')) return '🍽️'
    return '🕐'
}

interface PrescriptionCardProps {
    entry: QueuedPrescription
    idx: number
    isActiveEdit: boolean
    isFlashing: boolean
    isLoading: boolean
    onEdit: (entry: QueuedPrescription) => void
    onRemove: (id: number) => void
    onDelete: (id: number) => void
    onShowInstruction: (title: string, content: string) => void
}

export function PrescriptionCard({
    entry, idx, isActiveEdit, isFlashing, isLoading,
    onEdit, onRemove, onDelete, onShowInstruction,
}: PrescriptionCardProps) {
    const accentColor = isActiveEdit ? '#F59E0B' : ACCENT_PALETTE[idx % ACCENT_PALETTE.length]

    const durationValidator = buildDurationValidator();
    const durationError = durationValidator(entry.duration);

    const attributeData = [
        { label: 'Dose', icon: '💊', value: entry.dose },
        { label: 'Timing', icon: getTimingIcon(entry.medIntakeTiming), value: entry.medIntakeTiming },
        { label: 'Freq', icon: '🔄', value: entry.frequency },
        { label: 'Dur', icon: '📅', value: entry.duration, error: durationError },
    ].filter(attr => attr.value?.trim())

    return (
        <div
            onClick={() => !isLoading && onEdit(entry)}
            className="relative group rounded-lg overflow-hidden cursor-pointer transition-all duration-300"
            style={{
                background: '#ffffff',
                border: `1px solid ${isActiveEdit ? '#FCD34D' : '#E5E7EB'}`,
                boxShadow: isActiveEdit
                    ? '0 4px 12px rgba(245, 158, 11, 0.1)'
                    : isFlashing
                        ? `0 4px 12px ${accentColor}1a`
                        : '0 1px 3px rgba(0, 0, 0, 0.04)',
            }}
        >
            {/* Left indicator */}
            <div
                className="absolute top-0 left-0 bottom-0 w-1"
                style={{ background: accentColor }}
            />

            {/* Content wrapper */}
            <div className="flex items-center">
                {/* Index badge */}
                <div className="flex items-center justify-center px-3 py-2 flex-shrink-0">
                    <div
                        className="w-6 h-6 rounded flex items-center justify-center text-[11px] font-bold text-white"
                        style={{ background: accentColor }}
                    >
                        {idx + 1}
                    </div>
                    {entry.source === 'voice' && (
                        <Mic size={8} className="text-gray-400 ml-1" />
                    )}
                </div>

                {/* Main content */}
                <div className="flex-1 min-w-0 px-3 py-2">

                    {/* Medicine name */}
                    <div className="flex items-center gap-2 mb-1.5">
                        <p className="text-sm font-semibold text-slate-900 truncate flex-1">
                            {entry.medName}
                        </p>
                        {isActiveEdit && (
                            <span className="inline-flex text-[8px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded flex-shrink-0">
                                Editing
                            </span>
                        )}
                    </div>

                    {/* Attributes - compact single row */}
                    {attributeData.length > 0 && (
                        <div className="flex gap-2 flex-wrap">
                            {attributeData.map(({ label, icon, value, error }) => (
                                <div
                                    key={label}
                                    className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium flex-shrink-0 ${error
                                        ? 'bg-red-100 text-red-700'
                                        : 'bg-gray-100 text-gray-700'
                                        }`}
                                >
                                    <span>{icon}</span>
                                    <span>{value}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Duration error */}
                    {durationError && (
                        <p className="text-[9px] text-red-600 mt-1 font-medium">
                            ⚠️ {durationError}
                        </p>
                    )}

                    {/* Instructions */}
                    {entry.instructions?.trim() && (
                        <div className="mt-1 flex items-center text-sm text-gray-700">
                            <span className="mr-1 shrink-0">📋</span>
                            <TruncatedCell
                                text={entry.instructions}
                                maxLength={50}
                                title="Instructions"
                            />
                        </div>
                    )}
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-1 px-2 py-2 flex-shrink-0">
                    <TooltipView
                        trigger={
                            <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); onEdit(entry) }}
                                disabled={isLoading}
                                className="w-7 h-7 flex items-center justify-center rounded text-slate-600 bg-gray-100 border border-gray-200 hover:bg-gray-200 transition-all duration-200 disabled:opacity-50 cursor-pointer"
                            >
                                <SquarePen size={13} />
                            </button>
                        }
                        content="Edit"
                    />
                    <TooltipView
                        trigger={
                            <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); onDelete(entry.id) }}
                                disabled={isLoading}
                                className="w-7 h-7 flex items-center justify-center rounded text-red-500 bg-red-50 border border-red-200 hover:bg-red-100 transition-all duration-200 disabled:opacity-50 cursor-pointer"
                            >
                                <Trash2 size={13} />
                            </button>
                        }
                        content="Delete"
                    />
                </div>
            </div>
        </div>
    )
}