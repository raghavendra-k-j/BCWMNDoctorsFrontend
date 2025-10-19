import { useState } from "react";
import { Bell } from "lucide-react";
import { Button } from "@/ui/components/button";
import { Checkbox } from "@/ui/components/checkbox";
import { Input } from "@/ui/components/input";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { useNotificationMediumSettingStore } from "./context";
import type {
  NotificationUseCaseItem,
  NotificationMediumType,
} from "@/domain/notification-list/models/notification-medium-model";

const ALL_MEDIUMS: NotificationMediumType[] = ["email", "sms", "whatsapp", "push"];

interface AddNotificationUseCaseProps {
  onCancel: () => void;
  initialItem?: NotificationUseCaseItem;
}

export default function AddNotificationUseCase({
  onCancel,
  initialItem,
}: AddNotificationUseCaseProps) {
  const store = useNotificationMediumSettingStore();
  const isEditMode = Boolean(initialItem);

  const [label, setLabel] = useState(initialItem?.label ?? "");
  const [selectedMediums, setSelectedMediums] = useState<Set<NotificationMediumType>>(
    new Set(
      initialItem
        ? Object.entries({
            email: initialItem.email,
            sms: initialItem.sms,
            whatsapp: initialItem.whatsapp,
            push: initialItem.push,
          })
            .filter(([, v]) => v)
            .map(([k]) => k as NotificationMediumType)
        : []
    )
  );
  const [errors, setErrors] = useState<{ label?: string; mediums?: string }>({});

  const toggleMedium = (medium: NotificationMediumType, checked: boolean) => {
    const newSet = new Set(selectedMediums);
    if (checked) {
      newSet.add(medium);
    } else {
      newSet.delete(medium);
    }
    setSelectedMediums(newSet);
    if (errors.mediums && newSet.size > 0) {
      setErrors((prev) => ({ ...prev, mediums: undefined }));
    }
  };

  const validate = () => {
    const newErrors: { label?: string; mediums?: string } = {};
    if (!label.trim()) newErrors.label = "Label is required.";
    if (selectedMediums.size === 0) newErrors.mediums = "Select at least one medium.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;

    const newUseCase: NotificationUseCaseItem = {
      label,
      email: selectedMediums.has("email"),
      sms: selectedMediums.has("sms"),
      whatsapp: selectedMediums.has("whatsapp"),
      push: selectedMediums.has("push"),
    };

    if (isEditMode && initialItem) {
      store.updateUseCase(initialItem.label, {
        email: newUseCase.email,
        sms: newUseCase.sms,
        whatsapp: newUseCase.whatsapp,
        push: newUseCase.push,
      });
    } else {
      if (store.useCases.find((u) => u.label === newUseCase.label)) {
        setErrors({ label: "A use case with this label already exists." });
        return;
      }
      store.addUseCase(newUseCase);
    }

    onCancel();
  };

  const handleCancel = () => {
    onCancel();
  };

  return (
    <AdminFixedMain>
      <AdminHeaderContainer>
        <AdminPageTitle title={isEditMode ? "Edit Use Case" : "Add New Use Case"} icon={Bell} />
        <div className="flex gap-3">
          <Button onClick={handleSave}>Save</Button>
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
        </div>
      </AdminHeaderContainer>

      <div className="p-6">
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-md p-6 space-y-6">
          {/* Label Input */}
          <div>
            <label className="block text-sm font-medium mb-1">Use Case Label</label>
            <Input
              placeholder="e.g. Order Shipped"
              value={label}
              onChange={(e) => {
                setLabel(e.target.value);
                if (errors.label) setErrors((prev) => ({ ...prev, label: undefined }));
              }}
            />
            {errors.label && (
              <p className="text-destructive text-sm mt-1">{errors.label}</p>
            )}
          </div>

          {/* Mediums */}
          <div>
            <label className="block text-sm font-medium mb-2">Select Mediums</label>
            <div className="flex flex-col gap-3">
              {ALL_MEDIUMS.map((medium) => (
                <label key={medium} className="flex items-center gap-3 w-full">
                  <Checkbox
                    checked={selectedMediums.has(medium)}
                    onCheckedChange={(checked) =>
                      toggleMedium(medium, Boolean(checked))
                    }
                  />
                  <span className="capitalize">{medium}</span>
                </label>
              ))}
            </div>
            {errors.mediums && (
              <p className="text-destructive text-sm mt-1">{errors.mediums}</p>
            )}
          </div>
        </div>
      </div>
    </AdminFixedMain>
  );
}
