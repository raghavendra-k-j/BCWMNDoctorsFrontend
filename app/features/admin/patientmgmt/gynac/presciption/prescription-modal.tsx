// prescription-drawer.tsx
import { SaveButton } from '@/features/shared/components/button/save-button'
import { Button } from '@/ui/components/button'
import { TextFormField } from '@/ui/components/text-field/text-form-field'
import { SelectFormField } from '@/ui/components/select-field/select-form-field'
import { TextareaFormField } from '@/ui/components/textarea-field/textarea-form-field'
import { Drawer, DrawerContent } from '@/ui/components/drawer'
import {
  QuickDrawerHeader,
  QuickDrawerBody,
  QuickDrawerFooter,
} from '@/features/shared/components/admin-containers/quick-drawer-voice'
import { ConfirmationDialog } from '@/ui/components/alert-dialog/confirmation-dialog'
import { Observer } from 'mobx-react-lite'
import { useEffect, useRef, useState } from 'react'
import type { PrescriptionStore } from './prescription-store'
import { alphanumericFormatter } from '@/ui/input-formatters'
import { RecordButton, type TranscribeResult } from '@/features/transcribe'
import { useTranslation } from 'react-i18next'
import { prescriptionNamespace } from '@/i18n/namespaces'
import { PlusCircle, Trash2, ClipboardList, Pencil, X, Mic } from 'lucide-react'
import { toast } from 'sonner'
import TruncatedCell from '@/features/shared/components/datatable/truncatedcell'


// ─── ID counter — never collides, even in same tick ─────────────────────────
let _idCounter = 0
function nextId(): number {
  return ++_idCounter
}

// ─── Prompts ─────────────────────────────────────────────────────────────────

export function generateSinglePrescriptionPrompt(): string {
  return `You are a medical transcription assistant. Extract structured medicine prescription data from the doctor's dictation.

Return ONLY a valid JSON object with EXACTLY these fields:
- medName: string (name of the medicine — required)
- dose: string (e.g. "500mg", "1 tab", "5ml" — or "" if not mentioned)
- medIntakeTiming: one of ["Empty Stomach", "After Food", "Before Food"] — pick the closest match, or "" if not clear
- frequency: one of ["1-1-1", "1-0-1", "1-1-0", "0-0-1", "1-0-0", "SOS", "Stat"] — pick the closest match, or "" if not clear
  (1-1-1 = thrice daily, 1-0-1 = twice daily, 1-1-0 = morning+afternoon, 0-0-1 = night only, 1-0-0 = morning only, SOS = as needed, Stat = immediately)
- duration: string combining value + unit (e.g. "5 days", "2 weeks", "1 month") — or "" if not mentioned
- instructions: string (any special instructions — or "")

Example input:  "Paracetamol 500mg twice daily after food for 5 days"
Example output: {"medName":"Paracetamol","dose":"500mg","medIntakeTiming":"After Food","frequency":"1-0-1","duration":"5 days","instructions":""}

IMPORTANT: Return ONLY the JSON object. No markdown fences, no explanation.`
}

export function generateMultiPrescriptionPrompt(): string {
  return `You are a medical transcription assistant. The doctor will dictate ONE or MORE medicines in a single recording.

YOUR TASK: Extract EVERY medicine mentioned and return them as a JSON object containing a "prescriptions" array.

FIELD DEFINITIONS — each object inside the array must have EXACTLY these fields:
- medName: string (name of the medicine — required)
- dose: string (e.g. "500mg", "1 tab", "5ml" — or "" if not mentioned)
- medIntakeTiming: one of ["Empty Stomach", "After Food", "Before Food"] — pick closest match, or "" if not clear
- frequency: one of ["1-1-1", "1-0-1", "1-1-0", "0-0-1", "1-0-0", "SOS", "Stat"] — pick closest match, or "" if not clear
  Mapping guide:
    "1-1-1" = thrice daily / three times a day
    "1-0-1" = twice daily / two times a day / BD
    "1-1-0" = morning and afternoon only
    "0-0-1" = once at night / bedtime / HS
    "1-0-0" = once daily / OD / once in the morning
    "SOS"   = as needed / if required / PRN
    "Stat"  = immediately / right now / stat dose
- duration: string combining value + unit (e.g. "5 days", "2 weeks", "1 month", "3 years") — or "" if not mentioned
- instructions: string (any special instructions — or "")

EXAMPLE 1 — Single medicine:
Input:  "Tab Paracetamol 500mg twice daily after food for 5 days"
Output: { "prescriptions": [{"medName":"Paracetamol","dose":"500mg","medIntakeTiming":"After Food","frequency":"1-0-1","duration":"5 days","instructions":""}] }

EXAMPLE 2 — Multiple medicines:
Input:  "Metformin 500mg once daily before food for 30 days, Amlodipine 5mg at night for 1 month, Aspirin 75mg once in the morning with food"
Output: {
  "prescriptions": [
    {"medName":"Metformin","dose":"500mg","medIntakeTiming":"Before Food","frequency":"1-0-0","duration":"30 days","instructions":""},
    {"medName":"Amlodipine","dose":"5mg","medIntakeTiming":"After Food","frequency":"0-0-1","duration":"1 month","instructions":""},
    {"medName":"Aspirin","dose":"75mg","medIntakeTiming":"After Food","frequency":"1-0-0","duration":"","instructions":""}
  ]
}

EXAMPLE 3 — Mixed with SOS:
Input:  "Amoxicillin 250mg thrice daily for 7 days and Ibuprofen 400mg SOS after food"
Output: {
  "prescriptions": [
    {"medName":"Amoxicillin","dose":"250mg","medIntakeTiming":"After Food","frequency":"1-1-1","duration":"7 days","instructions":""},
    {"medName":"Ibuprofen","dose":"400mg","medIntakeTiming":"After Food","frequency":"SOS","duration":"","instructions":"Take only if pain"}
  ]
}

STRICT RULES:
1. ALWAYS return a JSON object with a "prescriptions" array.
2. ONE object per medicine — never merge two medicines into one object.
3. Include EVERY medicine the doctor mentioned, no matter how many.
4. Words like "and", "also", "next", "plus", or a pause/comma — all signal a new medicine entry.
5. frequency must be one of the 7 allowed values only — never invent a custom format.
6. Return ONLY the raw JSON object. NO markdown fences, NO explanation, NO extra text.`
}

// keep old name as alias
export const generatePrescriptionPrompt = generateSinglePrescriptionPrompt

// ─── Types ────────────────────────────────────────────────────────────────────

export interface QueuedPrescription {
  id: number
  medName: string
  dose: string
  medIntakeTiming: string
  frequency: string
  duration: string
  instructions: string
  source: 'voice' | 'manual'
}

interface AddPrescriptionDrawerProps {
  store: PrescriptionStore
  open: boolean
  onClose: () => void
  isEditing?: boolean
  editingIndex?: number | null
  entityName?: string
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function extractPrescriptionItems(result: TranscribeResult): any[] {
  if (Array.isArray(result.data)) {
    return result.data
  }

  if (result.data && Array.isArray((result.data as any).prescriptions)) {
    return (result.data as any).prescriptions
  }

  if (result.data && Array.isArray((result.data as any).data)) {
    return (result.data as any).data
  }

  const legacyText = (result.data as any)?._text?.trim()
  if (legacyText) {
    try {
      const jsonStr = legacyText.replace(/```(?:json)?\s*([\s\S]*?)```/, '$1').trim()
      const parsed = JSON.parse(jsonStr)
      if (parsed && Array.isArray(parsed.prescriptions)) return parsed.prescriptions;
      if (parsed && Array.isArray(parsed.data)) return parsed.data;
      return Array.isArray(parsed) ? parsed : [parsed]
    } catch { /* fall through */ }
  }

  for (const val of Object.values(result as any)) {
    if (typeof val === 'string' && (val.trim().startsWith('[') || val.trim().startsWith('{'))) {
      try {
        const jsonStr = val.trim().replace(/```(?:json)?\s*([\s\S]*?)```/, '$1').trim()
        const parsed = JSON.parse(jsonStr)

        let arr = []
        if (parsed && Array.isArray(parsed.prescriptions)) arr = parsed.prescriptions;
        else if (parsed && Array.isArray(parsed.data)) arr = parsed.data;
        else if (Array.isArray(parsed)) arr = parsed;
        else arr = [parsed];

        if (arr.length > 0 && arr[0]?.medName) {
          return arr
        }
      } catch { /* not this field, keep looking */ }
    }
  }

  return []
}

// ─── Component ───────────────────────────────────────────────────────────────

export function AddPrescriptionDrawer({
  store,
  open,
  onClose,
  isEditing,
  editingIndex,
  entityName = 'Prescription',
}: AddPrescriptionDrawerProps) {
  const { t } = useTranslation(prescriptionNamespace)
  const [showCancelWarning, setShowCancelWarning] = useState(false)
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
      setQueue([])
      setQueueError(null)
      setEditingQueueId(null)
    }
    prevOpenRef.current = open
  }, [open, isEditing, store])

  // ── Duplicate Checker ─────────────────────────────────────────
  const isDuplicateMedicine = (medName: string, ignoreQueueId: number | null = null): boolean => {
    const nameLower = medName.trim().toLowerCase()
    const inStore = store.prescriptionsList.some(p => p.medicineName.value.trim().toLowerCase() === nameLower)
    const inQueue = queue.some(q => q.id !== ignoreQueueId && q.medName.trim().toLowerCase() === nameLower)
    return inStore || inQueue
  }

  // ── Core batch-push helper ────────────────────────────────────
  const pushBatchToQueue = (
    rawEntries: Omit<QueuedPrescription, 'id'>[]
  ): QueuedPrescription[] => {
    if (rawEntries.length === 0) return []

    const validEntries: Omit<QueuedPrescription, 'id'>[] = []
    const batchNames = new Set<string>()

    for (const entry of rawEntries) {
      const nameLower = entry.medName.trim().toLowerCase()
      if (isDuplicateMedicine(entry.medName) || batchNames.has(nameLower)) {
        toast.error(`"${entry.medName}" is already added to the prescription`)
      } else {
        validEntries.push(entry)
        batchNames.add(nameLower)
      }
    }

    if (validEntries.length === 0) return []

    const stamped: QueuedPrescription[] = validEntries.map(e => ({
      ...e,
      id: nextId(),
    }))

    setQueue(prev => [...prev, ...stamped])

    const ids = new Set(stamped.map(e => e.id))
    setFlashIds(ids)
    setTimeout(() => setFlashIds(new Set()), 900)

    setTimeout(() => queueBottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 80)

    return stamped
  }

  const populateFormFromEntry = (entry: QueuedPrescription) => {
    store.prescriptionModalFields.medicineName?.set(entry.medName)
    store.prescriptionModalFields.dose?.set(entry.dose)
    store.prescriptionModalFields.medIntakeTiming?.set(entry.medIntakeTiming)
    store.prescriptionModalFields.frequency?.set(entry.frequency)
    const durationParts = entry.duration?.match(/^(\d+)\s*(days?|weeks?|months?|years?)$/i)
    store.prescriptionModalFields.durationValue?.set(durationParts?.[1] ?? entry.duration ?? '')
    store.prescriptionModalFields.durationUnit?.set(durationParts?.[2]?.replace(/s$/i, '') ?? 'days')
    store.prescriptionModalFields.instructions?.set(entry.instructions)
  }

  // ── Voice → cards (ADD mode) ──────────────────────────────────
  const handleTranscriptionResult = (result: TranscribeResult) => {
    try {
      const items = extractPrescriptionItems(result)

      const valid = items.filter(
        d => d && typeof d.medName === 'string' && d.medName.trim() !== ''
      )

      if (valid.length === 0) {
        setQueueError('Voice capture could not detect any medicine names. Please try again.')
        return
      }

      setQueueError(null)

      const rawEntries: Omit<QueuedPrescription, 'id'>[] = valid.map(d => ({
        medName: String(d.medName).trim(),
        dose: String(d.dose ?? '').trim(),
        medIntakeTiming: String(d.medIntakeTiming ?? '').trim(),
        frequency: String(d.frequency ?? '').trim(),
        duration: String(d.duration ?? '').trim(),
        instructions: String(d.instructions ?? '').trim(),
        source: 'voice' as const,
      }))

      pushBatchToQueue(rawEntries)
    } catch (e) {
      console.error('Failed to parse prescription transcription:', e)
      setQueueError('Could not parse voice input. Please try again or use manual entry.')
    }
  }

  // ── Voice → fill form (EDIT mode) ─────────────────────────────
  const handleEditModeTranscription = (result: TranscribeResult) => {
    try {
      const items = extractPrescriptionItems(result)
      const d = items[0]
      if (!d) return

      if (d.medName) store.prescriptionModalFields.medicineName?.set(d.medName)
      if (d.dose) store.prescriptionModalFields.dose?.set(d.dose)
      if (d.medIntakeTiming) store.prescriptionModalFields.medIntakeTiming?.set(d.medIntakeTiming)
      if (d.frequency) store.prescriptionModalFields.frequency?.set(d.frequency)
      if (d.duration) {
        const parts = String(d.duration).match(/^(\d+)\s*(days?|weeks?|months?|years?)$/i)
        store.prescriptionModalFields.durationValue?.set(parts?.[1] ?? String(d.duration))
        store.prescriptionModalFields.durationUnit?.set(parts?.[2]?.replace(/s$/i, '') ?? 'days')
      }
      if (d.instructions) store.prescriptionModalFields.instructions?.set(d.instructions)
    } catch (e) { console.error(e) }
  }

  // ── Manual form ───────────────────────────────────────────────
  const snapshotForm = (): Omit<QueuedPrescription, 'id'> | null => {
    const medName = store.prescriptionModalFields.medicineName?.value?.trim()
    if (!medName) return null
    const dv = store.prescriptionModalFields.durationValue?.value?.trim() ?? ''
    const du = store.prescriptionModalFields.durationUnit?.value?.trim() ?? 'days'
    return {
      medName,
      dose: store.prescriptionModalFields.dose?.value ?? '',
      medIntakeTiming: store.prescriptionModalFields.medIntakeTiming?.value ?? '',
      frequency: store.prescriptionModalFields.frequency?.value ?? '',
      duration: dv ? `${dv} ${du}` : '',
      instructions: store.prescriptionModalFields.instructions?.value ?? '',
      source: 'manual',
    }
  }

  const handleManualAdd = () => {
    const entry = snapshotForm()
    if (!entry) { setQueueError('Medicine name is required.'); return }
    setQueueError(null)

    if (isDuplicateMedicine(entry.medName, editingQueueId)) {
      toast.error(`"${entry.medName}" is already added to the prescription`)
      return
    }

    if (editingQueueId !== null) {
      setQueue(prev =>
        prev.map(q => q.id === editingQueueId ? { ...entry, id: editingQueueId } : q)
      )
      setEditingQueueId(null)
    } else {
      pushBatchToQueue([entry])
    }

    store.initializePrescriptionModalFields()
  }

  // ── Queue card interactions ────────────────────────────────────
  const handleEditQueueEntry = (entry: QueuedPrescription) => {
    setEditingQueueId(entry.id)
    populateFormFromEntry(entry)
    setQueueError(null)
  }

  const handleCancelQueueEdit = () => {
    setEditingQueueId(null)
    store.initializePrescriptionModalFields()
    setQueueError(null)
  }

  const handleRemoveFromQueue = (id: number) => {
    setQueue(prev => prev.filter(q => q.id !== id))
    if (editingQueueId === id) {
      setEditingQueueId(null)
      store.initializePrescriptionModalFields()
    }
  }

  // ── Save all ──────────────────────────────────────────────────
  const handleSave = async () => {
    if (isEditing) {
      try {
        const success = await store.savePrescriptionModalData(editingIndex)
        if (success) onClose()
      } catch (err) { console.error(err) }
      return
    }

    if (queue.length === 0) {
      setQueueError('Please dictate or add at least one prescription before saving.')
      return
    }

    setQueueError(null)
    setIsSavingAll(true)
    try {
      for (const entry of queue) {
        store.prescriptionModalFields.medicineName?.set(entry.medName)
        store.prescriptionModalFields.dose?.set(entry.dose)
        store.prescriptionModalFields.medIntakeTiming?.set(entry.medIntakeTiming)
        store.prescriptionModalFields.frequency?.set(entry.frequency)
        const _dParts = entry.duration?.match(/^(\d+)\s*(days?|weeks?|months?|years?)$/i)
        store.prescriptionModalFields.durationValue?.set(_dParts?.[1] ?? entry.duration ?? '')
        store.prescriptionModalFields.durationUnit?.set(_dParts?.[2]?.replace(/s$/i, '') ?? 'days')
        store.prescriptionModalFields.instructions?.set(entry.instructions)
        await store.savePrescriptionModalData(null)
      }
      setQueue([])
      setEditingQueueId(null)
      onClose()
    } catch (err) { console.error(err) }
    finally { setIsSavingAll(false) }
  }

  // ── Cancel guard ──────────────────────────────────────────────
  const hasUnsavedChanges = store.hasUnsavedPrescriptionModalChanges || queue.length > 0

  const handleCancelClick = () => {
    if (hasUnsavedChanges) { setShowCancelWarning(true) }
    else {
      store.resetPrescriptionModalFields()
      setQueue([])
      setEditingQueueId(null)
      onClose()
    }
  }

  const handleDiscardModalChanges = () => {
    setShowCancelWarning(false)
    store.resetPrescriptionModalFields()
    setQueue([])
    setEditingQueueId(null)
    onClose()
  }

  const isLoading = store.prescriptionModalSaveState.isLoading || isSavingAll

  // ─── Render ──────────────────────────────────────────────────────────────

  return (
    <>
      <Drawer
        direction="right"
        open={open}
        onOpenChange={(isOpen) => { if (!isOpen) handleCancelClick() }}
      >
        <DrawerContent className="!max-w-xl h-full flex flex-col">

          {/* ── Header ───────────────────────────────────────── */}
          <QuickDrawerHeader
            title={isEditing ? t('modal.edit.title', { entityName }) : t('modal.add.title', { entityName })}
            description={
              !isEditing
                ? 'Tap mic and say one or many medicines — all land as cards instantly.'
                : undefined
            }
          >
            <RecordButton
              prompt={isEditing ? generateSinglePrescriptionPrompt() : generateMultiPrescriptionPrompt()}
              onResult={isEditing ? handleEditModeTranscription : handleTranscriptionResult}
            />
          </QuickDrawerHeader>

          <QuickDrawerBody className="flex flex-col p-0 overflow-hidden">
            {/* ═══ EDIT MODE ════════════════════════════════ */}
            {isEditing && (
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                <div className="grid grid-cols-12 gap-4">
                  {store.prescriptionModalFields.medicineName && (
                    <div className="col-span-12">
                      <TextFormField id="input-medicine-name" label={t('modal.fields.medicine.name')} placeholder={t('modal.placeholders.medicine.name')} field={store.prescriptionModalFields.medicineName} disabled={isLoading} />
                    </div>
                  )}
                  {store.prescriptionModalFields.dose && (
                    <div className="col-span-6">
                      <TextFormField id="input-dose" label={t('modal.fields.dose')} placeholder={t('modal.placeholders.dose')} field={store.prescriptionModalFields.dose} disabled={isLoading} inputFormatters={[alphanumericFormatter()]} />
                    </div>
                  )}
                  {store.prescriptionModalFields.medIntakeTiming && (
                    <div className="col-span-6">
                      <SelectFormField id="input-medicine-timing" label={t('modal.fields.timing')} placeholder={t('modal.placeholders.timing')} field={store.prescriptionModalFields.medIntakeTiming as any} options={['Before Meal', 'After Meal', 'With Meal', 'Empty Stomach', 'Anytime']} optionValue={(v: string) => v} optionLabel={(v: string) => v} disabled={isLoading} />
                    </div>
                  )}
                  {store.prescriptionModalFields.frequency && (
                    <div className="col-span-6">
                      <TextFormField id="input-frequency" label={t('modal.fields.frequency')} placeholder="eg., 1-0-1 or 1-0-0" field={store.prescriptionModalFields.frequency} disabled={isLoading} />
                    </div>
                  )}
                  {store.prescriptionModalFields.durationValue && store.prescriptionModalFields.durationUnit && (
                    <div className="col-span-6">
                      <div className="grid grid-cols-12 gap-2">
                        <div className="col-span-8">
                          <TextFormField id="input-duration-value" label={t('modal.fields.duration')} placeholder={t('modal.placeholders.duration')} field={store.prescriptionModalFields.durationValue} disabled={isLoading} />
                        </div>
                        <div className="col-span-4">
                          <SelectFormField id="input-duration-unit" label={t('modal.fields.unit')} placeholder={t('modal.placeholders.unit')} field={store.prescriptionModalFields.durationUnit as any} options={['days', 'weeks', 'months', 'years']} optionValue={(v) => v} optionLabel={(v) => t(`units.${v}`)} disabled={isLoading} onValueChange={() => store.prescriptionModalFields.durationValue?.validate()} />
                        </div>
                      </div>
                    </div>
                  )}
                  {store.prescriptionModalFields.instructions && (
                    <div className="col-span-12">
                      <TextareaFormField id="input-instructions" label={t('modal.fields.instructions')} placeholder={t('modal.placeholders.instructions')} field={store.prescriptionModalFields.instructions} rows={3} disabled={isLoading} />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ═══ ADD MODE — voice-first ════════════════════ */}
            {!isEditing && (
              <div className="flex flex-col h-full overflow-hidden">

                {/* ── STICKY FORM (fixed at top, never scrolls) ── */}
                <div className="flex-shrink-0 px-6 pt-6 pb-4 d space-y-4">
                  {editingQueueId !== null && (
                    <div className="flex items-center justify-between rounded-md bg-amber-50 border border-amber-200 px-3 py-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                        <Pencil size={11} />
                        Editing queued entry — click <strong>Update</strong> when done
                      </div>
                      <button type="button" onClick={handleCancelQueueEdit} className="text-amber-500 hover:text-amber-700">
                        <X size={13} />
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-12 gap-4">
                    {store.prescriptionModalFields.medicineName && (
                      <div className="col-span-12">
                        <TextFormField id="input-medicine-name" label={t('modal.fields.medicine.name')} placeholder={t('modal.placeholders.medicine.name')} field={store.prescriptionModalFields.medicineName} disabled={isLoading} />
                      </div>
                    )}
                    {store.prescriptionModalFields.dose && (
                      <div className="col-span-6">
                        <TextFormField id="input-dose" label={t('modal.fields.dose')} placeholder={t('modal.placeholders.dose')} field={store.prescriptionModalFields.dose} disabled={isLoading} inputFormatters={[alphanumericFormatter()]} />
                      </div>
                    )}
                    {store.prescriptionModalFields.medIntakeTiming && (
                      <div className="col-span-6">
                        <SelectFormField id="input-medicine-timing" label={t('modal.fields.timing')} placeholder={t('modal.placeholders.timing')} field={store.prescriptionModalFields.medIntakeTiming as any} options={['Before Meal', 'After Meal', 'With Meal', 'Empty Stomach', 'Anytime']} optionValue={(v: string) => v} optionLabel={(v: string) => v} disabled={isLoading} />
                      </div>
                    )}
                    {store.prescriptionModalFields.frequency && (
                      <div className="col-span-6">
                        <TextFormField id="input-frequency" label={t('modal.fields.frequency')} placeholder="eg., 1-0-1 or 1-0-0" field={store.prescriptionModalFields.frequency} disabled={isLoading} />
                      </div>
                    )}
                    {store.prescriptionModalFields.durationValue && store.prescriptionModalFields.durationUnit && (
                      <div className="col-span-6">
                        <div className="grid grid-cols-12 gap-2">
                          <div className="col-span-8">
                            <TextFormField id="input-duration-value" label={t('modal.fields.duration')} placeholder={t('modal.placeholders.duration')} field={store.prescriptionModalFields.durationValue} disabled={isLoading} />
                          </div>
                          <div className="col-span-4">
                            <SelectFormField id="input-duration-unit" label={t('modal.fields.unit')} placeholder={t('modal.placeholders.unit')} field={store.prescriptionModalFields.durationUnit as any} options={['days', 'weeks', 'months', 'years']} optionValue={(v) => v} optionLabel={(v) => t(`units.${v}`)} disabled={isLoading} onValueChange={() => store.prescriptionModalFields.durationValue?.validate()} />
                          </div>
                        </div>
                      </div>
                    )}
                    {store.prescriptionModalFields.instructions && (
                      <div className="col-span-12">
                        <TextareaFormField id="input-instructions" label={t('modal.fields.instructions')} placeholder={t('modal.placeholders.instructions')} field={store.prescriptionModalFields.instructions} rows={3} disabled={isLoading} />
                      </div>
                    )}
                  </div>

                  {queueError && (
                    <p className="text-xs text-destructive font-medium">{queueError}</p>
                  )}

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      type="button"
                      className={editingQueueId !== null
                        ? 'flex-1 border-amber-400 text-amber-700 hover:bg-amber-50 gap-2 font-semibold'
                        : 'flex-1 border-dashed border-primary text-primary hover:bg-primary/5 gap-2 font-semibold'
                      }
                      onClick={handleManualAdd}
                      disabled={isLoading}
                    >
                      {editingQueueId !== null
                        ? <><Pencil size={13} /> Update</>
                        : <><PlusCircle size={14} /> Add to Queue</>
                      }
                    </Button>
                    {editingQueueId !== null && (
                      <Button variant="ghost" type="button" className="text-muted-foreground" onClick={handleCancelQueueEdit} disabled={isLoading}>
                        <X size={14} />
                      </Button>
                    )}
                  </div>
                </div>

                {/* ── GREY DIVIDER ── */}
                {queue.length > 0 && (
                  <div className="flex-shrink-0 border-t border-gray-200" />
                )}

                {/* ── SCROLLABLE CARDS (only this section scrolls) ── */}
                {queue.length > 0 && (
                  <div className="flex-1 overflow-y-auto px-6 py-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">
                        <ClipboardList size={12} />
                        {queue.length} medicine{queue.length > 1 ? 's' : ''} queued
                      </div>
                      {queue.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            setQueue([])
                            setEditingQueueId(null)
                            store.initializePrescriptionModalFields()
                          }}
                          className="text-[11px] text-destructive/70 hover:text-destructive hover:underline transition-colors"
                          disabled={isLoading}
                        >
                          Clear all
                        </button>
                      )}
                    </div>

                    <div className="space-y-2">
                      {queue.map((entry, idx) => {
                        const isActiveEdit = editingQueueId === entry.id
                        const isFlashing = flashIds.has(entry.id)
                        return (
                          <div
                            key={entry.id}
                            onClick={() => !isLoading && handleEditQueueEntry(entry)}
                            className={[
                              'relative flex items-stretch rounded-lg border bg-background shadow-sm overflow-hidden transition-all duration-300 group cursor-pointer',
                              isFlashing
                                ? 'border-primary/60 ring-2 ring-primary/20 scale-[1.01]'
                                : isActiveEdit
                                  ? 'border-amber-400 ring-1 ring-amber-300'
                                  : 'border-border hover:border-primary/40 hover:shadow-md',
                            ].join(' ')}
                          >
                            {/* Left accent */}
                            <div className={[
                              'flex flex-col items-center justify-center w-11 flex-shrink-0 border-r gap-1 py-3',
                              isActiveEdit ? 'bg-amber-50 border-amber-200' : 'bg-primary/[0.06] border-border',
                            ].join(' ')}>
                              <span className={['text-xl font-black leading-none tabular-nums', isActiveEdit ? 'text-amber-600' : 'text-primary'].join(' ')}>
                                {idx + 1}
                              </span>
                              {entry.source === 'voice' && (
                                <Mic size={9} className={isActiveEdit ? 'text-amber-400' : 'text-primary/40'} />
                              )}
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0 px-3 py-2.5 space-y-1.5">
                              <div className="flex items-center gap-1.5">
                                <p className="text-sm font-bold text-foreground leading-tight truncate flex-1">
                                  {entry.medName}
                                </p>
                                {isActiveEdit && (
                                  <span className="text-[10px] font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded shrink-0">Editing</span>
                                )}
                              </div>

                              <div className="flex flex-wrap gap-1">
                                {entry.dose && (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-100 leading-none">💊 {entry.dose}</span>
                                )}
                                {entry.medIntakeTiming && (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-100 leading-none">🍽 {entry.medIntakeTiming}</span>
                                )}
                                {entry.frequency && (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-violet-50 text-violet-700 border border-violet-100 font-mono leading-none">⏱ {entry.frequency}</span>
                                )}
                                {entry.duration && (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100 leading-none">📅 {entry.duration}</span>
                                )}
                                {!entry.dose && !entry.medIntakeTiming && !entry.frequency && !entry.duration && (
                                  <span className="text-[11px] text-muted-foreground italic">-</span>
                                )}
                              </div>

                              {entry.instructions && (
                                <div className="flex items-center gap-1 text-[11px] text-muted-foreground italic leading-snug min-w-0">
                                  <span className="shrink-0">ℹ</span>
                                  <div className="min-w-0 flex-1">
                                    <TruncatedCell
                                      text={entry.instructions}
                                      maxLength={40}
                                      modalTitle="Instructions"
                                      onMore={(title, content) => setInstructionModal({ title, content })}
                                    />
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-center pr-2.5 pl-1 flex-shrink-0 gap-1">
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); handleEditQueueEntry(entry); }}
                                className="w-7 h-7 flex items-center justify-center rounded-md text-muted-foreground/50 hover:text-amber-600 hover:bg-amber-50 transition-all"
                                disabled={isLoading}
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); handleRemoveFromQueue(entry.id) }}
                                className="w-7 h-7 flex items-center justify-center rounded-md text-muted-foreground/50 hover:text-destructive hover:bg-destructive/8 transition-all"
                                disabled={isLoading}
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    <div ref={queueBottomRef} />
                  </div>
                )}
              </div>
            )}
          </QuickDrawerBody>

          {/* ── Footer ───────────────────────────────────────── */}
          <Observer>
            {() => (
              <QuickDrawerFooter>
                {!isEditing && queue.length > 0 && (
                  <span className="text-xs text-muted-foreground mr-auto">
                    {queue.length} prescription{queue.length > 1 ? 's' : ''} will be saved
                  </span>
                )}
                <Button variant="outline" onClick={handleCancelClick} disabled={isLoading}>
                  {t('modal.actions.cancel')}
                </Button>
                <SaveButton
                  text={
                    isEditing
                      ? isLoading ? t('modal.actions.saving') : t('modal.actions.save')
                      : isLoading
                        ? `Saving${queue.length > 1 ? ` (${queue.length})` : ''}…`
                        : queue.length > 1
                          ? `Save All (${queue.length})`
                          : t('modal.actions.add', { entityName })
                  }
                  onClick={handleSave}
                  type="button"
                  loading={isLoading}
                  disabled={isLoading}
                />
              </QuickDrawerFooter>
            )}
          </Observer>
        </DrawerContent>
      </Drawer>

      <ConfirmationDialog
        open={showCancelWarning}
        onOpenChange={setShowCancelWarning}
        title={t('modal.unsaved.title')}
        description={
          queue.length > 0
            ? `You have ${queue.length} queued prescription${queue.length > 1 ? 's' : ''} that will be lost. ${t('modal.unsaved.description')}`
            : t('modal.unsaved.description')
        }
        confirmLabel={t('modal.unsaved.confirm')}
        cancelLabel={t('modal.unsaved.cancel')}
        onConfirm={handleDiscardModalChanges}
        onCancel={() => setShowCancelWarning(false)}
        variant="destructive"
      />

      {/* ── Instruction full-text modal ───────────────────── */}
      {instructionModal && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40"
          onClick={() => setInstructionModal(null)}
        >
          <div
            className="bg-background rounded-xl shadow-xl border border-border max-w-sm w-full mx-4 p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-foreground">{instructionModal.title}</p>
              <button
                onClick={() => setInstructionModal(null)}
                className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X size={15} />
              </button>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed break-words whitespace-pre-wrap max-h-60 overflow-y-auto">
              {instructionModal.content}
            </p>
          </div>
        </div>
      )}
    </>
  )
}