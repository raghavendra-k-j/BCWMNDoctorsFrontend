import { SaveButton } from '@/features/shared/components/button/save-button'
import { Button } from '@/ui/components/button'
import { Drawer, DrawerContent } from '@/ui/components/drawer'
import { QuickDrawerHeader, QuickDrawerBody, QuickDrawerFooter } from '@/features/shared/components/admin-containers/quick-drawer-voice'
import { ConfirmationDialog } from '@/ui/components/alert-dialog/confirmation-dialog'
import { DeleteConfirmationDialog } from '@/ui/components/alert-dialog/delete-confirmation-dialog'
import { Observer } from 'mobx-react-lite'
import { useEffect, useRef, useState } from 'react'
import { PlusCircle, ClipboardList, Pencil, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { infoToast, errorToast } from '@/ui/components/toast'
import { RecordButton, type TranscribeResult } from '@/features/transcribe'
import { prescriptionNamespace } from '@/i18n/namespaces'

import type { PrescriptionStore } from '../prescription-store'
import { buildDurationValidator } from '@/domain/validation/presciption-validation'
import type { QueuedPrescription } from '../types'
import { AdminContainer } from '@/features/shared/components/admin-containers/admin-scrollable-container'
import { PrescriptionFormFields } from './prescription-form-fields'
import { PrescriptionCard } from './prescription-card'
import { TableModalProvider } from '@/features/shared/components/datatable/tablemodal'
import { logger } from '@/core/utils/logger'




// ─── ID counter ───────────────────────────────────────────────────────────────
let _idCounter = 0
const nextId = () => ++_idCounter

interface AddPrescriptionDrawerProps {
    store: PrescriptionStore
    open: boolean
    onClose: () => void
    isEditing?: boolean
    editingIndex?: number | null
    entityName?: string
}

// ─── Prompts ──────────────────────────────────────────────────────────────────
export function generateSinglePrescriptionPrompt(): string {
    return `You are a medical transcription assistant. Extract structured medicine prescription data from the doctor's dictation.

Return ONLY a valid JSON object with EXACTLY these fields:
- medName: string (required)
- dose: string (e.g. "500mg") or ""
- medIntakeTiming: one of ["Before Meal","After Meal","With Meal","Empty Stomach","Anytime"] or ""
- frequency: one of ["1-1-1","1-0-1","1-1-0","0-0-1","1-0-0","SOS","Stat"] or ""
- duration: string e.g. "5 days" or ""
- instructions: string or ""

Example: {"medName":"Paracetamol","dose":"500mg","medIntakeTiming":"After Meal","frequency":"1-0-1","duration":"5 days","instructions":""}
IMPORTANT: Return ONLY the JSON object.`
}

export function generateMultiPrescriptionPrompt(): string {
    return `You are a medical transcription assistant. Extract EVERY medicine from the doctor's dictation and return as { "prescriptions": [...] }.

Each object must have: medName, dose, medIntakeTiming (one of ["Before Meal","After Meal","With Meal","Empty Stomach","Anytime"]), frequency (one of ["1-1-1","1-0-1","1-1-0","0-0-1","1-0-0","SOS","Stat"]), duration, instructions.

Return ONLY raw JSON. No markdown, no explanation.`
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function extractPrescriptionItems(result: TranscribeResult): any[] {
    if (Array.isArray(result.data)) return result.data
    if (result.data && Array.isArray((result.data as any).prescriptions)) return (result.data as any).prescriptions
    if (result.data && Array.isArray((result.data as any).data)) return (result.data as any).data

    const tryParse = (str: string) => {
        try {
            const parsed = JSON.parse(str.replace(/```(?:json)?\s*([\s\S]*?)```/, '$1').trim())
            if (parsed?.prescriptions) return parsed.prescriptions
            if (parsed?.data) return parsed.data
            return Array.isArray(parsed) ? parsed : [parsed]
        } catch { return null }
    }

    const legacyText = (result.data as any)?._text?.trim()
    if (legacyText) { const r = tryParse(legacyText); if (r) return r }

    for (const val of Object.values(result as any)) {
        if (typeof val === 'string' && (val.trim().startsWith('[') || val.trim().startsWith('{'))) {
            const r = tryParse(val.trim())
            if (r?.length > 0 && r[0]?.medName) return r
        }
    }
    return []
}

export function AddPrescriptionDrawer({ store, open, onClose, isEditing, editingIndex, entityName = 'Prescription' }: AddPrescriptionDrawerProps) {
    const { t } = useTranslation(prescriptionNamespace)
    const [showCancelWarning, setShowCancelWarning] = useState(false)
    const [showSaveWarning, setShowSaveWarning] = useState(false)
    const [showDeleteWarning, setShowDeleteWarning] = useState(false)
    const [deleteItemId, setDeleteItemId] = useState<number | null>(null)
    const [queue, setQueue] = useState<QueuedPrescription[]>([])
    const [queueError, setQueueError] = useState<string | null>(null)
    const [isSavingAll, setIsSavingAll] = useState(false)
    const [editingQueueId, setEditingQueueId] = useState<number | null>(null)
    const [flashIds, setFlashIds] = useState<Set<number>>(new Set())
    const [instructionModal, setInstructionModal] = useState<{ title: string; content: string } | null>(null)
    const prevOpenRef = useRef(open)
    const queueBottomRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (open && !prevOpenRef.current && !isEditing) {
            store.initializePrescriptionModalFields()
            setQueue([]); setQueueError(null); setEditingQueueId(null)
        }
        prevOpenRef.current = open
    }, [open, isEditing, store])

    const isDuplicateMedicine = (medName: string, ignoreId: number | null = null) => {
        const n = medName.trim().toLowerCase()
        return store.prescriptionsList.some(p => p.medicineName.value.trim().toLowerCase() === n)
            || queue.some(q => q.id !== ignoreId && q.medName.trim().toLowerCase() === n)
    }

    const parseDuration = (duration: string) => duration?.match(/^(\d+)\s*(days?|weeks?|months?|years?)$/i)

    const setFormFromEntry = (e: QueuedPrescription) => {
        const f = store.prescriptionModalFields
        f.medicineName?.set(e.medName); f.dose?.set(e.dose)
        f.medIntakeTiming?.set(e.medIntakeTiming); f.frequency?.set(e.frequency)
        const p = parseDuration(e.duration)
        f.durationValue?.set(p?.[1] ?? e.duration ?? ''); f.durationUnit?.set(p?.[2] ?? 'days')
        f.instructions?.set(e.instructions)
    }

    const pushBatchToQueue = (rawEntries: Omit<QueuedPrescription, 'id'>[]) => {
        const batchNames = new Set<string>()
        const valid = rawEntries.filter(e => {
            const n = e.medName.trim().toLowerCase()
            if (isDuplicateMedicine(e.medName) || batchNames.has(n)) {
                errorToast(`"${e.medName}" is already added`); return false
            }
            batchNames.add(n); return true
        })
        if (!valid.length) return []
        const stamped = valid.map(e => ({ ...e, id: nextId() } as QueuedPrescription))
        setQueue(prev => [...prev, ...stamped])
        const ids = new Set(stamped.map(e => e.id))
        setFlashIds(ids); setTimeout(() => setFlashIds(new Set()), 900)
        setTimeout(() => queueBottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 80)
        return stamped
    }

    const handleTranscriptionResult = (result: TranscribeResult) => {
        const items = extractPrescriptionItems(result).filter(d => d?.medName?.trim())
        if (!items.length) { setQueueError('Voice capture could not detect any medicine names.'); return }
        setQueueError(null)
        const normalizeTiming = (timing: string) => {
            const v = (timing || "").trim().toLowerCase();
            if (!v) return "";
            if (v.includes("before meal")) return "Before Meal";
            if (v.includes("after meal")) return "After Meal";
            if (v.includes("with meal")) return "With Meal";
            if (v.includes("empty")) return "Empty Stomach";
            if (v.includes("anytime") || v.includes("any time")) return "Anytime";
            return timing;
        };
        pushBatchToQueue(items.map(d => ({
            medName: String(d.medName).trim(), dose: String(d.dose ?? '').trim(),
            medIntakeTiming: normalizeTiming(String(d.medIntakeTiming ?? '').trim()), frequency: String(d.frequency ?? '').trim(),
            duration: String(d.duration ?? '').trim(), instructions: String(d.instructions ?? '').trim(),
            source: 'voice' as const,
        })))
    }

    const handleEditModeTranscription = (result: TranscribeResult) => {
        const d = extractPrescriptionItems(result)[0]; if (!d) return
        const f = store.prescriptionModalFields
        if (d.medName) f.medicineName?.set(d.medName)
        if (d.dose) f.dose?.set(d.dose)
        if (d.medIntakeTiming) {
            const v = String(d.medIntakeTiming ?? '');
            const normalized =
                v.toLowerCase().includes("before meal") ? "Before Meal" :
                    v.toLowerCase().includes("after meal") ? "After Meal" :
                        v.toLowerCase().includes("with meal") ? "With Meal" :
                            v.toLowerCase().includes("empty") ? "Empty Stomach" :
                                v.toLowerCase().includes("any") ? "Anytime" : v;
            f.medIntakeTiming?.set(normalized);
        }
        if (d.frequency) f.frequency?.set(d.frequency)
        if (d.duration) { const p = parseDuration(d.duration); f.durationValue?.set(p?.[1] ?? d.duration); f.durationUnit?.set(p?.[2]?.replace(/s$/i, '') ?? 'days') }
        if (d.instructions) f.instructions?.set(d.instructions)
    }

    const snapshotForm = (): Omit<QueuedPrescription, 'id'> | null => {
        const f = store.prescriptionModalFields
        const medName = f.medicineName?.value?.trim(); if (!medName) return null
        const dv = f.durationValue?.value?.trim() ?? '', du = f.durationUnit?.value?.trim() ?? 'days'
        return { medName, dose: f.dose?.value ?? '', medIntakeTiming: f.medIntakeTiming?.value ?? '', frequency: f.frequency?.value ?? '', duration: dv ? `${dv} ${du}` : '', instructions: f.instructions?.value ?? '', source: 'manual' }
    }

    const handleManualAdd = () => {
        if (!store.validatePrescriptionModalForm()) return
        const entry = snapshotForm(); if (!entry) { setQueueError('Medicine name is required.'); return }
        setQueueError(null)
        if (isDuplicateMedicine(entry.medName, editingQueueId)) { errorToast(`"${entry.medName}" is already added`); return }
        if (editingQueueId !== null) {
            setQueue(prev => prev.map(q => q.id === editingQueueId ? { ...entry, id: editingQueueId } as QueuedPrescription : q))
            setEditingQueueId(null)
        } else { pushBatchToQueue([entry]) }
        store.initializePrescriptionModalFields()
    }

    const handleEditQueueEntry = (entry: QueuedPrescription) => { setEditingQueueId(entry.id); setFormFromEntry(entry); setQueueError(null) }

    const handleCancelQueueEdit = () => { setEditingQueueId(null); store.initializePrescriptionModalFields(); setQueueError(null) }

    const handleRemoveFromQueue = (id: number) => {
        setQueue(prev => prev.filter(q => q.id !== id))
        if (editingQueueId === id) { setEditingQueueId(null); store.initializePrescriptionModalFields() }
    }

    const handleDeleteClick = (id: number) => {
        setDeleteItemId(id)
        setShowDeleteWarning(true)
    }

    const handleConfirmDelete = () => {
        if (deleteItemId !== null) {
            handleRemoveFromQueue(deleteItemId)
            infoToast('Medicine removed from queue')
        }
        setShowDeleteWarning(false)
        setDeleteItemId(null)
    }

    const processSave = async () => {
        setQueueError(null); setIsSavingAll(true)
        try {
            for (const e of queue) {
                const f = store.prescriptionModalFields; const p = parseDuration(e.duration)
                f.medicineName?.set(e.medName); f.dose?.set(e.dose); f.medIntakeTiming?.set(e.medIntakeTiming)
                f.frequency?.set(e.frequency); f.durationValue?.set(p?.[1] ?? e.duration ?? ''); f.durationUnit?.set(p?.[2]?.replace(/s$/i, '') ?? 'days')
                f.instructions?.set(e.instructions)
                await store.savePrescriptionModalData(null, true)
            }
            infoToast(`${queue.length} prescription${queue.length > 1 ? 's' : ''} added successfully`)
            setQueue([]); setEditingQueueId(null); onClose()
        } catch (e) { logger.error(e) } finally { setIsSavingAll(false) }
    }

    const handleSave = async () => {
        if (isEditing) {
            try { if (await store.savePrescriptionModalData(editingIndex)) onClose() } catch (e) { console.error(e) }
            return
        }
        if (!queue.length) { setQueueError('Please Add to the queue at least one prescription before saving.'); return }
        const invalidEntry = queue.find(e => buildDurationValidator()(e.duration))
        if (invalidEntry) {
            errorToast(`Please fix the ${buildDurationValidator()(invalidEntry.duration)} for "${invalidEntry.medName}"`)
            return
        }

        // Show warning if there is unqueued data in the form (unsaved changes in the input fields)
        if (store.hasUnsavedPrescriptionModalChanges) {
            setShowSaveWarning(true)
            return
        }

        await processSave()
    }

    const handleCancelClick = () => {
        if (store.hasUnsavedPrescriptionModalChanges || queue.length > 0) { setShowCancelWarning(true) }
        else { store.resetPrescriptionModalFields(); setQueue([]); setEditingQueueId(null); onClose() }
    }

    const handleDiscard = () => { setShowCancelWarning(false); store.resetPrescriptionModalFields(); setQueue([]); setEditingQueueId(null); onClose() }

    const isLoading = store.prescriptionModalSaveState.isLoading || isSavingAll

    const getDeleteItemName = () => {
        const item = queue.find(q => q.id === deleteItemId)
        return item?.medName || 'medicine'
    }

    return (
        <>
            <Drawer direction="right" open={open} onOpenChange={(isOpen) => { if (!isOpen) handleCancelClick() }}>
                <DrawerContent className="!max-w-2xl h-full flex flex-col">

                    <QuickDrawerHeader
                        title={isEditing ? t('modal.edit.title', { entityName }) : t('modal.add.title', { entityName })}
                        description={!isEditing ? 'Tap mic and say one or many medicines' : undefined}
                    >
                        <RecordButton
                            prompt={isEditing ? generateSinglePrescriptionPrompt() : generateMultiPrescriptionPrompt()}
                            onResult={isEditing ? handleEditModeTranscription : handleTranscriptionResult}
                        />
                    </QuickDrawerHeader>

                    <AdminContainer scrollable className="p-0">
                        <QuickDrawerBody className="flex flex-col p-0">
                            {isEditing && (
                                <div className="p-6 space-y-4">
                                    <PrescriptionFormFields store={store} isLoading={isLoading} t={t} />
                                </div>
                            )}

                            {!isEditing && (
                                <div className="flex flex-col h-full">
                                    <div className="flex-shrink-0 px-6 pt-6 pb-4 space-y-4">
                                        {editingQueueId !== null && (
                                            <div className="flex items-center justify-between rounded-md bg-amber-50 border border-amber-200 px-3 py-2">
                                                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                                                    <Pencil size={11} /> Editing queued entry
                                                </div>
                                                <button type="button" onClick={handleCancelQueueEdit} className="text-amber-500 hover:text-amber-700 cursor-pointer"><X size={13} /></button>
                                            </div>
                                        )}

                                        <PrescriptionFormFields store={store} isLoading={isLoading} t={t} />
                                        {queueError && <p className="text-xs text-destructive font-medium">{queueError}</p>}
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline" type="button"
                                                className={editingQueueId !== null ? 'flex-1 border-amber-400 text-amber-700 hover:bg-amber-50 gap-2 font-semibold' : 'flex-1 border-dashed border-primary text-primary hover:bg-primary/5 gap-2 font-semibold'}
                                                onClick={handleManualAdd} disabled={isLoading}
                                            >
                                                {editingQueueId !== null ? <><Pencil size={13} /> Update</> : <><PlusCircle size={14} /> Add to Queue</>}
                                            </Button>
                                        </div>
                                    </div>

                                    {queue.length > 0 && <div className="flex-shrink-0 border-t border-gray-200" />}

                                    {queue.length > 0 && (
                                        <div className="px-6 py-4 space-y-2.5">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">
                                                    <ClipboardList size={12} /> {queue.length} medicine{queue.length > 1 ? 's' : ''} queued
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                {queue.map((entry, idx) => (
                                                    <TableModalProvider>
                                                        <PrescriptionCard
                                                            key={entry.id}
                                                            entry={entry} idx={idx}
                                                            isActiveEdit={editingQueueId === entry.id}
                                                            isFlashing={flashIds.has(entry.id)}
                                                            isLoading={isLoading}
                                                            onEdit={handleEditQueueEntry}
                                                            onRemove={handleRemoveFromQueue}
                                                            onDelete={handleDeleteClick}
                                                            onShowInstruction={(title, content) => setInstructionModal({ title, content })}
                                                        />
                                                    </TableModalProvider>
                                                ))}
                                            </div>
                                            <div ref={queueBottomRef} />
                                        </div>
                                    )}
                                </div>
                            )}
                        </QuickDrawerBody>
                    </AdminContainer>

                    <Observer>
                        {() => (
                            <QuickDrawerFooter>
                                <Button variant="outline" onClick={handleCancelClick} disabled={isLoading}>{t('modal.actions.cancel')}</Button>
                                <SaveButton
                                    text={isEditing ? (isLoading ? t('modal.actions.saving') : t('modal.actions.save')) : isLoading ? `Saving...` : queue.length > 1 ? `Save All (${queue.length})` : t('modal.actions.add', { entityName })}
                                    onClick={handleSave} type="button" loading={isLoading} disabled={isLoading}
                                />
                            </QuickDrawerFooter>
                        )}
                    </Observer>
                </DrawerContent>
            </Drawer>

            <ConfirmationDialog
                open={showCancelWarning} onOpenChange={setShowCancelWarning}
                title={t('modal.unsaved.title')}
                description={t('modal.unsaved.description')}
                confirmLabel={t('modal.unsaved.confirm')} cancelLabel={t('modal.unsaved.cancel')}
                onConfirm={handleDiscard} onCancel={() => setShowCancelWarning(false)} variant="destructive"
            />

            <ConfirmationDialog
                open={showSaveWarning} onOpenChange={setShowSaveWarning}
                title={t('modal.unadded.title')}
                description={t('modal.unadded.description')}
                confirmLabel={t('modal.unadded.confirm')} cancelLabel={t('modal.unadded.cancel')}
                onConfirm={() => { setShowSaveWarning(false); processSave(); }}
                onCancel={() => setShowSaveWarning(false)} variant="destructive"
            />


            <DeleteConfirmationDialog
                open={showDeleteWarning}
                onOpenChange={setShowDeleteWarning}
                itemName={getDeleteItemName()}
                confirmLabel="Delete"
                cancelLabel="Cancel"
                onConfirm={handleConfirmDelete}
            />

            {instructionModal && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40" onClick={() => setInstructionModal(null)}>
                    <div className="bg-background rounded-xl shadow-xl border border-border max-w-sm w-full mx-4 p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-foreground">{instructionModal.title}</p>
                            <button onClick={() => setInstructionModal(null)} className="shrink-0 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"><X size={15} /></button>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed break-words whitespace-pre-wrap max-h-60 overflow-y-auto">{instructionModal.content}</p>
                    </div>
                </div>
            )}
        </>
    )
}