"use client"

import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import type { ModalMode } from "./types";

interface ActiveApptConfirmationModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
    mode: ModalMode;
    apptId?: string;
    activePatientId?: string;
    currentPatientId?: string;
}

/**
 * Confirmation modal for active appointment
 *
 * Two modes:
 * - confirmation: Patient IDs match, confirm if visit is for this appointment
 * - warning: Patient IDs differ, warn about creating visit for different patient
 */
export function ActiveApptConfirmationModal({
    open,
    onOpenChange,
    onConfirm,
    mode,
    apptId,
    activePatientId,
    currentPatientId
}: ActiveApptConfirmationModalProps) {
    const isWarning = mode === 'warning';

    return (
        <ConfirmationDialog
            open={open}
            onOpenChange={onOpenChange}
            title={isWarning ? "Active Appointment with Different Patient" : "Live Appointment in Progress"}
            description={isWarning
                ? `You are currently in an ongoing online appointment with patient ${activePatientId}. Are you sure you want to create visit for this patient (${currentPatientId})?`
                : `There is an ongoing live appointment (${apptId}). Do you confirm that this visit is for the ongoing appointment?`
            }
            confirmLabel={isWarning ? "Yes, Create Visit" : "Yes, Confirm"}
            cancelLabel={isWarning ? "No, Cancel" : "No, Independent Visit"}
            onConfirm={onConfirm}
            variant={isWarning ? "destructive" : "default"}
        />
    );
}
