// Base AlertDialog components
export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "./alert-dialog";

// Easy-to-use wrapper components
export {
  ConfirmationDialog,
  type ConfirmationDialogProps,
} from "./confirmation-dialog";

export {
  DeleteConfirmationDialog,
  DeleteConfirmationTrigger,
  type DeleteConfirmationDialogProps,
  type DeleteConfirmationTriggerProps,
} from "./delete-confirmation-dialog";

// Programmatic dialog hook
export {
  useConfirmDialog,
  type ConfirmDialogOptions,
  type DeleteConfirmDialogOptions,
} from "./use-confirm-dialog";

// Standardized alert dialog template (Atlassian-style)
export {
  StandardizedAlertDialog,
  type StandardizedAlertDialogProps,
  type StandardizedAlertAction,
  type StandardizedAlertVariant,
} from "./standardized-alert-dialog";

