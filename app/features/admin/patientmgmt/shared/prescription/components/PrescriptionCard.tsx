import { SquarePen, Trash2, Mic } from 'lucide-react'
import TruncatedCell from '@/features/shared/components/datatable/truncatedcell'
import type { QueuedPrescription } from '../types'
import { buildDurationValidator } from '@/domain/validation/presciption-validation'

const ACCENT_PALETTE = ['#7C6FF7', '#F472B6', '#FBBF24', '#34D399', '#60A5FA']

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
    onShowInstruction: (title: string, content: string) => void
}

export function PrescriptionCard({
    entry, idx, isActiveEdit, isFlashing, isLoading,
    onEdit, onRemove, onShowInstruction,
}: PrescriptionCardProps) {
    const accentColor = isActiveEdit ? '#F59E0B' : ACCENT_PALETTE[idx % ACCENT_PALETTE.length]

    const durationValidator = buildDurationValidator();
    const durationError = durationValidator(entry.duration);

    const chips = [
        { label: 'DOSE', icon: '💊', value: entry.dose, bg: 'bg-violet-50', border: 'border-violet-100', text: 'text-violet-700', muted: 'text-violet-400' },
        { label: 'TIMING', icon: getTimingIcon(entry.medIntakeTiming), value: entry.medIntakeTiming, bg: 'bg-sky-50', border: 'border-sky-100', text: 'text-sky-700', muted: 'text-sky-400' },
        { label: 'FREQ', icon: '🔄', value: entry.frequency, bg: 'bg-emerald-50', border: 'border-emerald-100', text: 'text-emerald-700', muted: 'text-emerald-400' },
        {
            label: 'DUR',
            icon: '📅',
            value: entry.duration,
            bg: durationError ? 'bg-red-50' : 'bg-amber-50',
            border: durationError ? 'border-red-100' : 'border-amber-100',
            text: durationError ? 'text-red-700' : 'text-amber-700',
            muted: durationError ? 'text-red-400' : 'text-amber-400',
            error: durationError
        },
    ].filter(chip => chip.value?.trim())

    return (
        <div
            onClick={() => !isLoading && onEdit(entry)}
            className={['relative flex items-stretch rounded-2xl overflow-hidden cursor-pointer transition-shadow duration-200', isFlashing ? 'scale-[1.01]' : ''].join(' ')}
            style={{
                background: '#ffffff',
                border: `1px solid ${isActiveEdit ? '#FCD34D' : '#f0f0f4'}`,
                boxShadow: isActiveEdit ? '0 2px 12px rgba(245,158,11,0.15)' : isFlashing ? `0 4px 20px ${accentColor}33` : '0 1px 6px rgba(0,0,0,0.07)',
            }}
        >
            {/* Left accent stripe */}
            <div className="w-1 flex-shrink-0" style={{ background: accentColor }} />

            {/* Number badge */}
            <div className="flex flex-col items-center justify-start w-12 flex-shrink-0 gap-1 pt-3">
                <div className="w-5 h-5 rounded-xl flex items-center justify-center text-[15px] text-white" style={{ background: accentColor }}>
                    {idx + 1}
                </div>
                {entry.source === 'voice' && <Mic size={8} className="text-gray-300" />}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0 px-3 py-3 space-y-2.5">
                <div className="flex items-center gap-1.5">
                    <p className="text-[13px] font-extrabold text-gray-900 leading-tight truncate flex-1">{entry.medName}</p>
                    {isActiveEdit && (
                        <span className="text-[10px] font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded shrink-0">Editing</span>
                    )}
                </div>

                {/* Chips — left-aligned, before instructions */}
                {chips.length > 0 && (
                    <div className="flex flex-col gap-1.5">
                        <div className="flex gap-2 overflow-x-auto pb-0.5" style={{ scrollbarWidth: 'none' }}>
                            {chips.map(({ label, icon, value, bg, border, text, muted }) => (
                                <div key={label} className={`flex flex-col rounded-2xl px-3 py-2 ${bg} border ${border} flex-shrink-0`}>
                                    <span className={`text-[9px] font-bold uppercase tracking-widest ${muted} leading-none mb-1`}>{label}</span>
                                    <span className={`text-[11px] font-bold ${text} leading-none flex items-center gap-1`}>{icon} {value}</span>
                                </div>
                            ))}
                        </div>
                        {durationError && (
                            <p className="text-[10px] font-bold text-red-500 bg-red-50/50 px-2 py-0.5 rounded-lg border border-red-100/50 w-fit">
                                ⚠️ {durationError}
                            </p>
                        )}
                    </div>
                )}

                {entry.instructions?.trim() && (
                    <div className="flex items-center gap-1 text-[12px] text-gray-600 leading-snug min-w-0">
                        <span className="shrink-0">ℹ️</span>
                        <div className="min-w-0 flex-1">
                            <TruncatedCell text={entry.instructions} maxLength={40} modalTitle="Instructions" onMore={onShowInstruction} />
                        </div>
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-center pr-3 pl-1 flex-shrink-0 gap-1">
                <button type="button" onClick={(e) => { e.stopPropagation(); onEdit(entry) }} className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-900 bg-gray-100 border border-gray-200 hover:bg-gray-200 transition-all" disabled={isLoading}>
                    <SquarePen size={13} />
                </button>
                <button type="button" onClick={(e) => { e.stopPropagation(); onRemove(entry.id) }} className="w-7 h-7 flex items-center justify-center rounded-lg text-red-400 bg-red-50 border border-red-200 hover:text-red-600 hover:bg-red-100 transition-all" disabled={isLoading}>
                    <Trash2 size={13} />
                </button>
            </div>
        </div>
    )
}
