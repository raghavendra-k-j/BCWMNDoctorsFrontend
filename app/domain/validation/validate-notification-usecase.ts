import type { NotificationMediumType } from "@/domain/notification-list/models/notification-medium-model";
import {NOTIFICATION_USECASE_LABEL_MAX_LENGTH} from '../common/const/usecase';


function formatTemplate(template: string, replacements: { [k: string]: string | number }) {
  return Object.keys(replacements).reduce((s, key) => {
    const re = new RegExp(`\\{${key}\\}`, "g");
    return s.replace(re, String(replacements[key]));
  }, template);
}

/**
 * Validates the notification use case label.
 */
export function validateNotificationUseCaseLabel({
  value,
  label = "Label",
  required = true,
  maxLength = NOTIFICATION_USECASE_LABEL_MAX_LENGTH,
  requiredError = "{label} is required.",
  invalidPatternError = "{label} can only contain letters and spaces.",
  maxLengthError = "{label} must not exceed {maxLength} characters.",
}: {
  value: string;
  label?: string;
  required?: boolean;
  maxLength?: number;
  requiredError?: string;
  invalidPatternError?: string;
  maxLengthError?: string;
}): string | null {
  const trimmed = value.trim();

  if (required && !trimmed) {
    return formatTemplate(requiredError, { label });
  }

  if (!/^[A-Za-z\s]+$/.test(trimmed)) {
    return formatTemplate(invalidPatternError, { label });
  }

  if (trimmed.length > maxLength) {
    return formatTemplate(maxLengthError, { label, maxLength });
  }

  return null;
}

/**
 * Validates that at least one medium is selected.
 */
export function validateNotificationMediums({
  selectedMediums,
  requiredError = "Select at least one medium.",
}: {
  selectedMediums: Set<NotificationMediumType>;
  requiredError?: string;
}): string | null {
  if (selectedMediums.size === 0) return requiredError;
  return null;
}
