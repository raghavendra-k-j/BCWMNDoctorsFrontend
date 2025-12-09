// // add-prescription-modal.tsx
// import { SaveButton } from "@/features/shared/components/button/save-button";
// import { Button } from "@/ui/components/button";
// import { TextFormField } from "@/ui/components/text-field/text-form-field";
// import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
// import {
//   ActionDialog,
//   ActionDialogBody,
//   ActionDialogCloseButton,
//   ActionDialogContent,
//   ActionDialogFooter,
//   ActionDialogHeader,
//   ActionDialogTitle
// } from "@/ui/components/dialog/action-dialog";
// import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
// import { Observer } from "mobx-react-lite";
// import { useEffect, useRef, useState } from "react";
// import { useTranslation } from "react-i18next";
// import { useConsultationFormStore } from "./context";

// interface AddPrescriptionModalProps {
//   open: boolean;
//   onClose: () => void;
//   isEditing?: boolean;
//   editingIndex?: number | null;
// }

// export function AddPrescriptionModal({
//   open,
//   onClose,
//   isEditing,
//   editingIndex
// }: AddPrescriptionModalProps) {
//   const { t } = useTranslation();
//   const store = useConsultationFormStore();
//   const [showCancelWarning, setShowCancelWarning] = useState(false);
//   const prevOpenRef = useRef(open);

//   useEffect(() => {
//     // Only initialize when modal opens and NOT in editing mode
//     if (open && !prevOpenRef.current && !isEditing) {
//       store.initializePrescriptionModalFields();
//     }
//     prevOpenRef.current = open;
//   }, [open, isEditing, store]);

//   const handleSave = async () => {
//     try {
//       const success = await store.savePrescriptionModalData(editingIndex);
//       if (success) {
//         onClose();
//       }
//     } catch (error) {
//       console.error("Failed to save prescription:", error);
//     }
//   };

//   const handleCancelClick = () => {
//     if (store.hasUnsavedPrescriptionModalChanges) {
//       setShowCancelWarning(true);
//     } else {
//       store.resetPrescriptionModalFields();
//       onClose();
//     }
//   };

//   const handleDiscardModalChanges = () => {
//     setShowCancelWarning(false);
//     store.resetPrescriptionModalFields();
//     onClose();
//   };

//   const handleStayInModal = () => {
//     setShowCancelWarning(false);
//   };

//   return (
//     <>
//       <ActionDialog
//         open={open}
//         onOpenChange={(isOpen) => {
//           if (!isOpen) {
//             handleCancelClick();
//           }
//         }}
//       >
//         <ActionDialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
//           <ActionDialogHeader>
//             <ActionDialogTitle>
//               {isEditing ? "Edit Prescription" : "Add Prescription"}
//             </ActionDialogTitle>
//             <ActionDialogCloseButton onClose={handleCancelClick} />
//           </ActionDialogHeader>

//           <Observer>
//             {() => (
//               <ActionDialogBody className="p-6">
//                 <div className="grid grid-cols-12 gap-4">
//                   {store.prescriptionModalFields.medicineName && (
//                     <div className="col-span-12">
//                       <TextFormField
//                         id="input-medicine-name"
//                         label="Prescription Name"
//                         placeholder="Enter medicine name"
//                         field={store.prescriptionModalFields.medicineName}
//                         disabled={store.prescriptionModalSaveState.isLoading}
//                       />
//                     </div>
//                   )}

//                   {store.prescriptionModalFields.dose && (
//                     <div className="col-span-6">
//                       <TextFormField
//                         id="input-dose"
//                         label="Dose"
//                         placeholder="e.g., 500mg"
//                         field={store.prescriptionModalFields.dose}
//                         disabled={store.prescriptionModalSaveState.isLoading}
//                       />
//                     </div>
//                   )}

//                   {store.prescriptionModalFields.frequency && (
//                     <div className="col-span-6">
//                       <TextFormField
//                         id="input-frequency"
//                         label="Medicine Timing"
//                         placeholder="before meal"
//                         field={store.prescriptionModalFields.frequency}
//                         disabled={store.prescriptionModalSaveState.isLoading}
//                       />
//                     </div>
//                   )}
//                   {store.prescriptionModalFields.frequency && (
//                     <div className="col-span-6">
//                       <TextFormField
//                         id="input-frequency"
//                         label="Frequency"
//                         placeholder="e.g.,0-1-1-0"
//                         field={store.prescriptionModalFields.frequency}
//                         disabled={store.prescriptionModalSaveState.isLoading}
//                       />
//                     </div>
//                   )}


//                   {store.prescriptionModalFields.duration && (
//                     <div className="col-span-6">
//                       <TextFormField
//                         id="input-duration"
//                         label="Duration"
//                         placeholder="e.g., 7 days"
//                         field={store.prescriptionModalFields.duration}
//                         disabled={store.prescriptionModalSaveState.isLoading}
//                       />
//                     </div>
//                   )}

//                   {store.prescriptionModalFields.route && (
//                     <div className="col-span-6">
//                       <TextFormField
//                         id="input-route"
//                         label="Upload Precription"
//                         placeholder="e.g., Oral"
//                         field={store.prescriptionModalFields.route}
//                         disabled={store.prescriptionModalSaveState.isLoading}
//                       />
//                     </div>
//                   )}

//                   {store.prescriptionModalFields.instructions && (
//                     <div className="col-span-12">
//                       <TextareaFormField
//                         id="input-instructions"
//                         label="Instructions"
//                         placeholder="Enter special instructions"
//                         field={store.prescriptionModalFields.instructions}
//                         rows={3}
//                         disabled={store.prescriptionModalSaveState.isLoading}
//                       />
//                     </div>
//                   )}
//                 </div>
//               </ActionDialogBody>
//             )}
//           </Observer>

//           <Observer>
//             {() => (
//               <ActionDialogFooter>
//                 <Button
//                   variant="outline"
//                   onClick={handleCancelClick}
//                   disabled={store.prescriptionModalSaveState.isLoading}
//                 >
//                   Cancel
//                 </Button>
//                 <SaveButton
//                   text={
//                     isEditing
//                       ? store.prescriptionModalSaveState.isLoading
//                         ? "Saving..."
//                         : "Save Changes"
//                       : store.prescriptionModalSaveState.isLoading
//                         ? "Adding..."
//                         : "Add Prescription"
//                   }
//                   onClick={handleSave}
//                   loading={store.prescriptionModalSaveState.isLoading}
//                   disabled={store.prescriptionModalSaveState.isLoading}
//                 />
//               </ActionDialogFooter>
//             )}
//           </Observer>
//         </ActionDialogContent>
//       </ActionDialog>

//       {/* Warning Dialog for Unsaved Changes in Modal */}
//       <ConfirmationDialog
//         open={showCancelWarning}
//         onOpenChange={setShowCancelWarning}
//         title="Unsaved Changes"
//         description="You have unsaved changes in this form. Are you sure you want to discard them?"
//         confirmLabel="Discard Changes"
//         cancelLabel="Stay"
//         onConfirm={handleDiscardModalChanges}
//         onCancel={handleStayInModal}
//         variant="destructive"
//       />
//     </>
//   );
// }
// add-prescription-modal.tsx
import { SaveButton } from "@/features/shared/components/button/save-button";
import { Button } from "@/ui/components/button";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import {
  ActionDialog,
  ActionDialogBody,
  ActionDialogCloseButton,
  ActionDialogContent,
  ActionDialogFooter,
  ActionDialogHeader,
  ActionDialogTitle
} from "@/ui/components/dialog/action-dialog";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useConsultationFormStore } from "./context";

// Medicine Timing Options
class MedicineTiming {
  constructor(public value: string, public label: string) {}

  static readonly BEFORE_MEAL = new MedicineTiming("before_meal", "Before Meal");
  static readonly AFTER_MEAL = new MedicineTiming("after_meal", "After Meal");
  static readonly WITH_MEAL = new MedicineTiming("with_meal", "With Meal");
  static readonly EMPTY_STOMACH = new MedicineTiming("empty_stomach", "Empty Stomach");
  static readonly ANYTIME = new MedicineTiming("anytime", "Anytime");

  static readonly values = [
    MedicineTiming.BEFORE_MEAL,
    MedicineTiming.AFTER_MEAL,
    MedicineTiming.WITH_MEAL,
    MedicineTiming.EMPTY_STOMACH,
    MedicineTiming.ANYTIME
  ];
}

interface AddPrescriptionModalProps {
  open: boolean;
  onClose: () => void;
  isEditing?: boolean;
  editingIndex?: number | null;
}

export function AddPrescriptionModal({
  open,
  onClose,
  isEditing,
  editingIndex
}: AddPrescriptionModalProps) {
  const { t } = useTranslation();
  const store = useConsultationFormStore();
  const [showCancelWarning, setShowCancelWarning] = useState(false);
  const prevOpenRef = useRef(open);

  useEffect(() => {
    // Only initialize when modal opens and NOT in editing mode
    if (open && !prevOpenRef.current && !isEditing) {
      store.initializePrescriptionModalFields();
    }
    prevOpenRef.current = open;
  }, [open, isEditing, store]);

  const handleSave = async () => {
    try {
      const success = await store.savePrescriptionModalData(editingIndex);
      if (success) {
        onClose();
      }
    } catch (error) {
      console.error("Failed to save prescription:", error);
    }
  };

  const handleCancelClick = () => {
    if (store.hasUnsavedPrescriptionModalChanges) {
      setShowCancelWarning(true);
    } else {
      store.resetPrescriptionModalFields();
      onClose();
    }
  };

  const handleDiscardModalChanges = () => {
    setShowCancelWarning(false);
    store.resetPrescriptionModalFields();
    onClose();
  };

  const handleStayInModal = () => {
    setShowCancelWarning(false);
  };

  return (
    <>
      <ActionDialog
        open={open}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            handleCancelClick();
          }
        }}
      >
        <ActionDialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <ActionDialogHeader>
            <ActionDialogTitle>
              {isEditing ? "Edit Prescription" : "Add Prescription"}
            </ActionDialogTitle>
            <ActionDialogCloseButton onClose={handleCancelClick} />
          </ActionDialogHeader>

          <Observer>
            {() => (
              <ActionDialogBody className="p-6">
                <div className="grid grid-cols-12 gap-4">
                  {store.prescriptionModalFields.medicineName && (
                    <div className="col-span-12">
                      <TextFormField
                        id="input-medicine-name"
                        label="Prescription Name"
                        placeholder="Enter medicine name"
                        field={store.prescriptionModalFields.medicineName}
                        disabled={store.prescriptionModalSaveState.isLoading}
                      />
                    </div>
                  )}

                  {store.prescriptionModalFields.dose && (
                    <div className="col-span-6">
                      <TextFormField
                        id="input-dose"
                        label="Dose"
                        placeholder="e.g., 500mg"
                        field={store.prescriptionModalFields.dose}
                        disabled={store.prescriptionModalSaveState.isLoading}
                      />
                    </div>
                  )}

                  {store.prescriptionModalFields.timing && (
                    <div className="col-span-6">
                      <SelectFormField
                        id="input-timing"
                        label="Medicine Timing"
                        placeholder="Select timing"
                        field={store.prescriptionModalFields.timing as any}
                        options={MedicineTiming.values.map(t => t.value)}
                        optionValue={(value) => value}
                        optionLabel={(value) => MedicineTiming.values.find(t => t.value === value)?.label || value}
                        disabled={store.prescriptionModalSaveState.isLoading}
                      />
                    </div>
                  )}

                  {store.prescriptionModalFields.frequency && (
                    <div className="col-span-6">
                      <TextFormField
                        id="input-frequency"
                        label="Frequency"
                        placeholder="e.g., 0-1-1-0"
                        field={store.prescriptionModalFields.frequency}
                        disabled={store.prescriptionModalSaveState.isLoading}
                      />
                    </div>
                  )}

                  {store.prescriptionModalFields.duration && (
                    <div className="col-span-6">
                      <TextFormField
                        id="input-duration"
                        label="Duration"
                        placeholder="e.g., 7 days"
                        field={store.prescriptionModalFields.duration}
                        disabled={store.prescriptionModalSaveState.isLoading}
                      />
                    </div>
                  )}

                  {store.prescriptionModalFields.route && (
                    <div className="col-span-6">
                      <TextFormField
                        id="input-route"
                        label="Upload Prescription"
                        placeholder="e.g., Oral"
                        field={store.prescriptionModalFields.route}
                        disabled={store.prescriptionModalSaveState.isLoading}
                      />
                    </div>
                  )}

                  {store.prescriptionModalFields.instructions && (
                    <div className="col-span-12">
                      <TextareaFormField
                        id="input-instructions"
                        label="Instructions"
                        placeholder="Enter special instructions"
                        field={store.prescriptionModalFields.instructions}
                        rows={3}
                        disabled={store.prescriptionModalSaveState.isLoading}
                      />
                    </div>
                  )}
                </div>
              </ActionDialogBody>
            )}
          </Observer>

          <Observer>
            {() => (
              <ActionDialogFooter>
                <Button
                  variant="outline"
                  onClick={handleCancelClick}
                  disabled={store.prescriptionModalSaveState.isLoading}
                >
                  Cancel
                </Button>
                <SaveButton
                  text={
                    isEditing
                      ? store.prescriptionModalSaveState.isLoading
                        ? "Saving..."
                        : "Save Changes"
                      : store.prescriptionModalSaveState.isLoading
                        ? "Adding..."
                        : "Add Prescription"
                  }
                  onClick={handleSave}
                  loading={store.prescriptionModalSaveState.isLoading}
                  disabled={store.prescriptionModalSaveState.isLoading}
                />
              </ActionDialogFooter>
            )}
          </Observer>
        </ActionDialogContent>
      </ActionDialog>

      {/* Warning Dialog for Unsaved Changes in Modal */}
      <ConfirmationDialog
        open={showCancelWarning}
        onOpenChange={setShowCancelWarning}
        title="Unsaved Changes"
        description="You have unsaved changes in this form. Are you sure you want to discard them?"
        confirmLabel="Discard Changes"
        cancelLabel="Stay"
        onConfirm={handleDiscardModalChanges}
        onCancel={handleStayInModal}
        variant="destructive"
      />
    </>
  );
}