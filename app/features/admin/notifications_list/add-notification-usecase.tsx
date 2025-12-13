import { useState, useEffect } from "react";
import { Button } from "@/ui/components/button";
import { Checkbox } from "@/ui/components/checkbox";
import { Input } from "@/ui/components/input";
import { Textarea } from "@/ui/components/textarea";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import {
  QuickDrawerFooter,
  QuickDrawerHeader,
} from "@/features/shared/components/admin-containers/quick-drawer";
import { useNotificationMediumSettingStore } from "./context";
import type {
  NotificationUseCaseItem,
  NotificationMediumType,
} from "@/domain/notification-list/models/notification-medium-model";
import { notificationMediumService } from "@/domain/notification-list/services/notification-medium-service";

import {
  validateNotificationUseCaseLabel,
  validateNotificationMediums,
} from "@/domain/validation/validate-notification-usecase";

const ALL_MEDIUMS: NotificationMediumType[] = ["email", "sms", "whatsapp", "inAppPush"];

interface AddNotificationUseCaseProps {
  onCancel: () => void;
  initialItem?: NotificationUseCaseItem;
}

export default function AddNotificationUseCase({
  onCancel,
  initialItem,
}: AddNotificationUseCaseProps) {
  const store = useNotificationMediumSettingStore();
  const isEditMode = Boolean(initialItem?.notifCode);

  const [label, setLabel] = useState("");
  const [description, setDescription] = useState("");
  const [selectedMediums, setSelectedMediums] = useState<Set<NotificationMediumType>>(new Set());
  const [errors, setErrors] = useState<{ label?: string; mediums?: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [notifCode, setNotifCode] = useState<string>("");
  const [id, setId] = useState<string>(""); // ✅ ADDED: State to store id

  // Load data when in edit mode
  useEffect(() => {
    const loadData = async () => {
      if (initialItem?.notifCode) {
        setIsLoading(true);
        try {
          const result = await store.loadUseCaseByCode(initialItem.notifCode);
          
          if (result) {
            setLabel(result.label);
            setDescription(result.description);
            setNotifCode(result.notifCode || "");
            setId(result.id || ""); // ✅ FIXED: Now storing id from loaded data
            
            const mediums = new Set<NotificationMediumType>();
            if (result.email) mediums.add("email");
            if (result.sms) mediums.add("sms");
            if (result.whatsapp) mediums.add("whatsapp");
            if (result.inAppPush) mediums.add("inAppPush");
            
            setSelectedMediums(mediums);
          }
        } catch (error) {
          console.error("Error loading use case:", error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    loadData();
  }, [initialItem?.notifCode, store]);

  const toggleMedium = (medium: NotificationMediumType, checked: boolean) => {
    const newSet = new Set(selectedMediums);
    if (checked) newSet.add(medium);
    else newSet.delete(medium);
    setSelectedMediums(newSet);
    if (errors.mediums && newSet.size > 0)
      setErrors((prev) => ({ ...prev, mediums: undefined }));
  };

  const validate = () => {
    const newErrors: { label?: string; mediums?: string } = {};

    const labelError = validateNotificationUseCaseLabel({ value: label });
    const mediumsError = validateNotificationMediums({ selectedMediums });

    if (labelError) newErrors.label = labelError;
    if (mediumsError) newErrors.mediums = mediumsError;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    const labelTrimmed = label.trim();

    // Skip existence check in edit mode
    if (!isEditMode) {
      const checkRes = await notificationMediumService.checkUseCaseExists(labelTrimmed);
      if (checkRes.isError()) {
        setErrors({ label: "Error checking existing use cases." });
        return;
      }

      if (checkRes.getData() === true) {
        setErrors({ label: "A use case with this label already exists." });
        return;
      }
    }

    const useCaseData: NotificationUseCaseItem = {
      label: labelTrimmed,
      description: description.trim(),
      email: selectedMediums.has("email"),
      sms: selectedMediums.has("sms"),
      whatsapp: selectedMediums.has("whatsapp"),
      inAppPush: selectedMediums.has("inAppPush"),
      notifCode: notifCode,
      id: id, // ✅ FIXED: Now passing id to update function
    };

    if (isEditMode && notifCode) {
      await store.updateUseCase(notifCode, useCaseData);
    } else {
      await store.addUseCase(useCaseData);
    }

    onCancel();
  };

  if (isLoading) {
    return (
      <AdminFixedMain>
        <div className="flex items-center justify-center h-full">
          <p>Loading...</p>
        </div>
      </AdminFixedMain>
    );
  }

  return (
    <AdminFixedMain>
      <div className="flex flex-col h-full">
        <QuickDrawerHeader title={isEditMode ? "Edit Use Case" : "Create Use Case"} />

        <div className="flex-1 overflow-y-auto p-6">
          <div className="dark:bg-gray-900 rounded-lg space-y-6">

            {/* Label */}
            <div>
              <label className="block text-sm font-medium mb-1">Use Case Label</label>
              <Input
                placeholder="enter use case label"
                value={label}
                onChange={(e) => {
                  setLabel(e.target.value);
                  if (errors.label)
                    setErrors((prev) => ({ ...prev, label: undefined }));
                }}
              />
              {errors.label && (
                <p className="text-destructive text-sm mt-1">{errors.label}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <Textarea
                placeholder="Enter description for this use case"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[80px]"
              />
            </div>

            {/* Medium Selection */}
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
                    <span className="capitalize">
                      {medium === "inAppPush" ? "In-App Push" : medium}
                    </span>
                  </label>
                ))}
              </div>
              {errors.mediums && (
                <p className="text-destructive text-sm mt-1">{errors.mediums}</p>
              )}
            </div>

          </div>
        </div>

        <QuickDrawerFooter>
          <div className="flex justify-end gap-3 w-full">
            <Button variant="outline" onClick={onCancel}>Cancel</Button>
            <Button onClick={handleSave}>Save</Button>
          </div>
        </QuickDrawerFooter>
      </div>
    </AdminFixedMain>
  );
}