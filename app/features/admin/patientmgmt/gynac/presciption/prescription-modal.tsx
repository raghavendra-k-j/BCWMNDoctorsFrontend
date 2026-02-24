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
import { alphanumericFormatter, frequencyFormatter } from '@/ui/input-formatters'
import { MedicineTiming } from '@/domain/common/models/gyanerecord'
import { RecordButton, type TranscribeResult } from '@/features/transcribe'
import { useTranslation } from 'react-i18next'
import { prescriptionNamespace } from '@/i18n/namespaces'
import { PlusCircle, Trash2, ClipboardList, ArrowDown } from 'lucide-react'

export function generatePrescriptionPrompt(): string {
  return `You are a medical transcription assistant. Extract structured medicine prescription data from the doctor's dictation.

Return ONLY a valid JSON object with the following fields:
- medicineName: string
- dose: string (e.g., "500mg", "1 tab")
- medIntakeTiming: one of ["Before Meal", "After Meal", "With Meal", "Empty Stomach", "Anytime"]
- frequency: string in format "0-1-1-0" or similar
- durationValue: string (number)
- durationUnit: one of ["days", "weeks", "months", "years"]
- instructions: string (any special instructions)

Example: "Paracetamol 500mg twice daily for 5 days after meal"
Response: {"medicineName": "Paracetamol", "dose": "500mg", "medIntakeTiming": "After Meal", "frequency": "1-0-1", "durationValue": "5", "durationUnit": "days"}

IMPORTANT: Return ONLY the JSON object.`
}

export interface QueuedPrescription {
  id: number
  medicineName: string
  dose: string
  medIntakeTiming: string
  frequency: string
  durationValue: string
  durationUnit: string
  instructions: string
}

interface AddPrescriptionDrawerProps {
  store: PrescriptionStore
  open: boolean
  onClose: () => void
  isEditing?: boolean
  editingIndex?: number | null
  entityName?: string
}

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
  const prevOpenRef = useRef(open)
  const queueBottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open && !prevOpenRef.current && !isEditing) {
      store.initializePrescriptionModalFields()
      setQueue([])
      setQueueError(null)
    }
    prevOpenRef.current = open
  }, [open, isEditing, store])

  // ── Snapshot current form into a QueuedPrescription ────────────
  const snapshotCurrentForm = (): QueuedPrescription | null => {
    const medicineName = store.prescriptionModalFields.medicineName?.value?.trim()
    if (!medicineName) return null
    return {
      id: Date.now(),
      medicineName,
      dose: store.prescriptionModalFields.dose?.value ?? '',
      medIntakeTiming: store.prescriptionModalFields.medIntakeTiming?.value ?? '',
      frequency: store.prescriptionModalFields.frequency?.value ?? '',
      durationValue: store.prescriptionModalFields.durationValue?.value ?? '',
      durationUnit: store.prescriptionModalFields.durationUnit?.value ?? 'days',
      instructions: store.prescriptionModalFields.instructions?.value ?? '',
    }
  }

  // ── Add current form to queue, then reset form ─────────────────
  const handleAddToQueue = () => {
    const entry = snapshotCurrentForm()
    if (!entry) {
      setQueueError('Medicine name is required.')
      return
    }
    setQueueError(null)
    setQueue(prev => [...prev, entry])
    store.initializePrescriptionModalFields()
    // Scroll to bottom of queue after render
    setTimeout(() => queueBottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 80)
  }

  const handleRemoveFromQueue = (id: number) => {
    setQueue(prev => prev.filter(q => q.id !== id))
  }

  // ── Save ────────────────────────────────────────────────────────
  const handleSave = async () => {
    // ── EDIT MODE: single save as before ──
    if (isEditing) {
      try {
        const success = await store.savePrescriptionModalData(editingIndex)
        if (success) onClose()
      } catch (err) {
        console.error('Failed to save prescription:', err)
      }
      return
    }

    // ── ADD MODE: collect queue + whatever is still in the form ──
    const currentEntry = snapshotCurrentForm()
    const allEntries: QueuedPrescription[] = currentEntry
      ? [...queue, currentEntry]
      : [...queue]

    if (allEntries.length === 0) {
      setQueueError('Please add at least one prescription before saving.')
      return
    }

    setQueueError(null)
    setIsSavingAll(true)

    try {
      // If the store exposes a bulk-save method, prefer it:
      //   await store.savePrescriptionsBulk(allEntries)
      // Otherwise fall back to sequential saves:
      for (const entry of allEntries) {
        store.prescriptionModalFields.medicineName?.set(entry.medicineName)
        store.prescriptionModalFields.dose?.set(entry.dose)
        store.prescriptionModalFields.medIntakeTiming?.set(entry.medIntakeTiming)
        store.prescriptionModalFields.frequency?.set(entry.frequency)
        store.prescriptionModalFields.durationValue?.set(entry.durationValue)
        store.prescriptionModalFields.durationUnit?.set(entry.durationUnit)
        store.prescriptionModalFields.instructions?.set(entry.instructions)
        await store.savePrescriptionModalData(null)
      }

      setQueue([])
      onClose()
    } catch (err) {
      console.error('Failed to save prescriptions:', err)
    } finally {
      setIsSavingAll(false)
    }
  }

  // ── Cancel guard ────────────────────────────────────────────────
  const hasUnsavedChanges =
    store.hasUnsavedPrescriptionModalChanges || queue.length > 0

  const handleCancelClick = () => {
    if (hasUnsavedChanges) {
      setShowCancelWarning(true)
    } else {
      store.resetPrescriptionModalFields()
      setQueue([])
      onClose()
    }
  }

  const handleDiscardModalChanges = () => {
    setShowCancelWarning(false)
    store.resetPrescriptionModalFields()
    setQueue([])
    onClose()
  }

  // ── Transcription ───────────────────────────────────────────────
  const handleTranscriptionResult = (result: TranscribeResult) => {
    const text = result.data._text?.trim()
    if (!text) return
    try {
      let jsonStr = text
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/)
      if (jsonMatch) jsonStr = jsonMatch[1].trim()
      const data = JSON.parse(jsonStr)
      if (data.medicineName && store.prescriptionModalFields.medicineName)
        store.prescriptionModalFields.medicineName.set(data.medicineName)
      if (data.dose && store.prescriptionModalFields.dose)
        store.prescriptionModalFields.dose.set(data.dose)
      if (data.medIntakeTiming && store.prescriptionModalFields.medIntakeTiming)
        store.prescriptionModalFields.medIntakeTiming.set(data.medIntakeTiming)
      if (data.frequency && store.prescriptionModalFields.frequency)
        store.prescriptionModalFields.frequency.set(data.frequency)
      if (data.durationValue && store.prescriptionModalFields.durationValue)
        store.prescriptionModalFields.durationValue.set(data.durationValue)
      if (data.durationUnit && store.prescriptionModalFields.durationUnit)
        store.prescriptionModalFields.durationUnit.set(data.durationUnit)
      if (data.instructions && store.prescriptionModalFields.instructions)
        store.prescriptionModalFields.instructions.set(data.instructions)
    } catch (e) {
      console.error('Failed to parse prescription transcription:', e)
    }
  }

  const isLoading = store.prescriptionModalSaveState.isLoading || isSavingAll
  const currentFormHasValue =
    !!store.prescriptionModalFields.medicineName?.value?.trim()
  const totalToSave = queue.length + (currentFormHasValue ? 1 : 0)

  return (
    <>
      <Drawer
        direction="right"
        open={open}
        onOpenChange={(isOpen) => {
          if (!isOpen) handleCancelClick()
        }}
      >
        <DrawerContent className="!max-w-xl h-full flex flex-col">

          {/* ── Header ─────────────────────────────────────────── */}
          <QuickDrawerHeader
            title={
              isEditing
                ? t('modal.edit.title', { entityName })
                : t('modal.add.title', { entityName })
            }
            description={
              !isEditing
                ? 'Fill the form → "Add to Queue" to stage multiple medicines → "Save All" to commit at once.'
                : undefined
            }
          >
            <RecordButton
              prompt={generatePrescriptionPrompt()}
              onResult={handleTranscriptionResult}
            />
          </QuickDrawerHeader>

          {/* ── Body ───────────────────────────────────────────── */}
          <Observer>
            {() => (
              <QuickDrawerBody className="flex flex-col p-0 overflow-hidden">

                {/* Scrollable area */}
                <div className="flex-1 overflow-y-auto p-6 space-y-5">

                  {/* ── FORM ── */}
                  <div className="grid grid-cols-12 gap-4">
                    {store.prescriptionModalFields.medicineName && (
                      <div className="col-span-12">
                        <TextFormField
                          id="input-medicine-name"
                          label={t('modal.fields.medicine.name')}
                          placeholder={t('modal.placeholders.medicine.name')}
                          field={store.prescriptionModalFields.medicineName}
                          disabled={isLoading}
                        />
                      </div>
                    )}

                    {store.prescriptionModalFields.dose && (
                      <div className="col-span-6">
                        <TextFormField
                          id="input-dose"
                          label={t('modal.fields.dose')}
                          placeholder={t('modal.placeholders.dose')}
                          field={store.prescriptionModalFields.dose}
                          disabled={isLoading}
                          inputFormatters={[alphanumericFormatter()]}
                        />
                      </div>
                    )}

                    {store.prescriptionModalFields.medIntakeTiming && (
                      <div className="col-span-6">
                        <SelectFormField
                          id="input-medicine-timing"
                          label={t('modal.fields.timing')}
                          placeholder={t('modal.placeholders.timing')}
                          field={store.prescriptionModalFields.medIntakeTiming as any}
                          options={MedicineTiming.getValues()}
                          optionValue={(value: string) => value}
                          optionLabel={(value: string) => MedicineTiming.getLabel(value)}
                          disabled={isLoading}
                        />
                      </div>
                    )}

                    {store.prescriptionModalFields.frequency && (
                      <div className="col-span-6">
                        <TextFormField
                          id="input-frequency"
                          label={t('modal.fields.frequency')}
                          placeholder={t('modal.placeholders.frequency')}
                          field={store.prescriptionModalFields.frequency}
                          disabled={isLoading}
                          inputFormatters={[frequencyFormatter()]}
                        />
                      </div>
                    )}

                    {store.prescriptionModalFields.durationValue &&
                      store.prescriptionModalFields.durationUnit && (
                        <div className="col-span-6">
                          <div className="grid grid-cols-12 gap-2">
                            <div className="col-span-8">
                              <TextFormField
                                id="input-duration-value"
                                label={t('modal.fields.duration')}
                                placeholder={t('modal.placeholders.duration')}
                                field={store.prescriptionModalFields.durationValue}
                                disabled={isLoading}
                              />
                            </div>
                            <div className="col-span-4">
                              <SelectFormField
                                id="input-duration-unit"
                                label={t('modal.fields.unit')}
                                placeholder={t('modal.placeholders.unit')}
                                field={store.prescriptionModalFields.durationUnit as any}
                                options={['days', 'weeks', 'months', 'years']}
                                optionValue={(value) => value}
                                optionLabel={(value) => t(`units.${value}`)}
                                disabled={isLoading}
                                onValueChange={() => {
                                  store.prescriptionModalFields.durationValue?.validate()
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      )}

                    {store.prescriptionModalFields.instructions && (
                      <div className="col-span-12">
                        <TextareaFormField
                          id="input-instructions"
                          label={t('modal.fields.instructions')}
                          placeholder={t('modal.placeholders.instructions')}
                          field={store.prescriptionModalFields.instructions}
                          rows={3}
                          disabled={isLoading}
                        />
                      </div>
                    )}
                  </div>

                  {/* ── Validation error ── */}
                  {queueError && (
                    <p className="text-xs text-destructive font-medium">{queueError}</p>
                  )}

                  {/* ── Add to Queue button (add mode only) ── */}
                  {!isEditing && (
                    <Button
                      variant="outline"
                      type="button"
                      className="w-full border-dashed border-primary text-primary hover:bg-primary/5 gap-2 font-semibold"
                      onClick={handleAddToQueue}
                      disabled={isLoading}
                    >
                      <PlusCircle size={15} />
                      Add to Queue
                    </Button>
                  )}

                  {/* ── Arrow indicator ── */}
                  {!isEditing && queue.length > 0 && (
                    <div className="flex justify-center text-muted-foreground/40">
                      <ArrowDown size={18} />
                    </div>
                  )}

                  {/* ── Queued prescriptions list ── */}
                  {!isEditing && queue.length > 0 && (
                    <div className="space-y-2.5">

                      {/* Section header */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">
                          <ClipboardList size={12} />
                          Queued &mdash; {queue.length} medicine{queue.length > 1 ? 's' : ''}
                        </div>
                        {queue.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setQueue([])}
                            className="text-[11px] text-destructive/70 hover:text-destructive hover:underline transition-colors"
                            disabled={isLoading}
                          >
                            Clear all
                          </button>
                        )}
                      </div>

                      {/* Cards */}
                      <div className="space-y-2">
                        {queue.map((entry, idx) => (
                          <div
                            key={entry.id}
                            className="relative flex items-stretch rounded-lg border border-border bg-background shadow-sm overflow-hidden hover:shadow-md transition-shadow group"
                          >
                            {/* Left accent column: Rx label + number */}
                            <div className="flex flex-col items-center justify-center w-11 flex-shrink-0 bg-primary/[0.06] border-r border-border gap-0.5 py-3">
                              <span className="text-[8px] font-extrabold text-primary/40 uppercase tracking-widest leading-none">Rx</span>
                              <span className="text-xl font-black text-primary leading-none tabular-nums">{idx + 1}</span>
                            </div>

                            {/* Main content */}
                            <div className="flex-1 min-w-0 px-3 py-2.5 space-y-1.5">
                              {/* Medicine name */}
                              <p className="text-sm font-bold text-foreground leading-tight truncate">
                                {entry.medicineName}
                              </p>

                              {/* Colour-coded pills */}
                              <div className="flex flex-wrap gap-1">
                                {entry.dose && (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-100 leading-none">
                                    💊 {entry.dose}
                                  </span>
                                )}
                                {entry.medIntakeTiming && (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-100 leading-none">
                                    🍽 {MedicineTiming.getLabel(entry.medIntakeTiming)}
                                  </span>
                                )}
                                {entry.frequency && (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-violet-50 text-violet-700 border border-violet-100 font-mono leading-none">
                                    ⏱ {entry.frequency}
                                  </span>
                                )}
                                {entry.durationValue && (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100 leading-none">
                                    📅 {entry.durationValue} {entry.durationUnit}
                                  </span>
                                )}
                                {!entry.dose && !entry.medIntakeTiming && !entry.frequency && !entry.durationValue && (
                                  <span className="text-[11px] text-muted-foreground italic">No details added</span>
                                )}
                              </div>

                              {/* Instructions */}
                              {entry.instructions && (
                                <p className="text-[11px] text-muted-foreground italic leading-snug line-clamp-1">
                                  ℹ {entry.instructions}
                                </p>
                              )}
                            </div>

                            {/* Delete — fades in on row hover */}
                            <div className="flex items-center justify-center pr-2.5 pl-1 flex-shrink-0">
                              <button
                                type="button"
                                onClick={() => handleRemoveFromQueue(entry.id)}
                                className="w-7 h-7 flex items-center justify-center rounded-md opacity-0 group-hover:opacity-100 text-muted-foreground/40 hover:text-destructive hover:bg-destructive/8 transition-all"
                                title="Remove from queue"
                                disabled={isLoading}
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div ref={queueBottomRef} />
                </div>
              </QuickDrawerBody>
            )}
          </Observer>

          {/* ── Footer ─────────────────────────────────────────── */}
          <Observer>
            {() => (
              <QuickDrawerFooter>
                {/* Left: count hint */}
                {!isEditing && totalToSave > 0 && (
                  <span className="text-xs text-muted-foreground mr-auto">
                    {totalToSave} prescription{totalToSave > 1 ? 's' : ''} will be saved
                  </span>
                )}

                <Button
                  variant="outline"
                  onClick={handleCancelClick}
                  disabled={isLoading}
                >
                  {t('modal.actions.cancel')}
                </Button>

                <SaveButton
                  text={
                    isEditing
                      ? isLoading
                        ? t('modal.actions.saving')
                        : t('modal.actions.save')
                      : isLoading
                        ? `Saving${totalToSave > 1 ? ` (${totalToSave})` : ''}…`
                        : totalToSave > 1
                          ? `Save All (${totalToSave})`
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

      {/* ── Unsaved-changes confirmation ────────────────────────── */}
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
    </>
  )
}