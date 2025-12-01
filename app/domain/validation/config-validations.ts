// Validation rules for configuration fields

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

export interface ValidationRule {
  validate: (value: any, allValues?: any) => ValidationResult;
}

// Helper function to convert select values to boolean
const isYesOrTrue = (value: any): boolean => {
  return value === "Yes" || value === "True" || value === true;
};

// Helper function to validate select boolean fields
const validateSelectBoolean = (value: any): ValidationResult => {
  const validValues = ["Yes", "No", "True", "False"];
  const isValid = validValues.includes(value);
  return {
    isValid,
    error: isValid ? undefined : "Must select a valid option",
  };
};

export const ValidationRules: Record<string, ValidationRule> = {
  // Regional Settings
  timezone: {
    validate: (value) => ({
      isValid: !!value,
      error: value ? undefined : "Timezone is required",
    }),
  },
  dateFormat: {
    validate: (value) => ({
      isValid: !!value,
      error: value ? undefined : "Date format is required",
    }),
  },
  timeFormat: {
    validate: (value) => ({
      isValid: !!value,
      error: value ? undefined : "Time format is required",
    }),
  },

  // Appointment Settings
  allowOnlineBooking: {
    validate: validateSelectBoolean,
  },
  sendAppointmentReminders: {
    validate: validateSelectBoolean,
  },
  reminderTimeMinutes: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) {
        return { isValid: false, error: "Reminder time is required" };
      }
      if (value < 0) {
        return { isValid: false, error: "Must be 0 or greater" };
      }
      if (value > 1440) {
        return { isValid: false, error: "Cannot exceed 24 hours (1440 minutes)" };
      }
      return { isValid: true };
    },
  },
  bufferTimeMinutes: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) {
        return { isValid: false, error: "Buffer time is required" };
      }
      if (value < 0) {
        return { isValid: false, error: "Must be 0 or greater" };
      }
      if (value > 120) {
        return { isValid: false, error: "Cannot exceed 2 hours (120 minutes)" };
      }
      return { isValid: true };
    },
  },
  defaultAppointmentDurationMinutes: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) {
        return { isValid: false, error: "Duration is required" };
      }
      if (value < 5) {
        return { isValid: false, error: "Must be at least 5 minutes" };
      }
      if (value > 480) {
        return { isValid: false, error: "Cannot exceed 8 hours (480 minutes)" };
      }
      return { isValid: true };
    },
  },

  // Branding & Appearance
  logoUrl: {
    validate: (value) => {
      if (!value) return { isValid: true }; // Optional field
      const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
      return {
        isValid: urlPattern.test(value),
        error: urlPattern.test(value) ? undefined : "Must be a valid URL",
      };
    },
  },
  faviconUrl: {
    validate: (value) => {
      if (!value) return { isValid: true }; // Optional field
      const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
      return {
        isValid: urlPattern.test(value),
        error: urlPattern.test(value) ? undefined : "Must be a valid URL",
      };
    },
  },
  headerText: {
    validate: (value) => {
      if (!value) return { isValid: true }; // Optional field
      if (value.length > 500) {
        return { isValid: false, error: "Cannot exceed 500 characters" };
      }
      return { isValid: true };
    },
  },
  footerText: {
    validate: (value) => {
      if (!value) return { isValid: true }; // Optional field
      if (value.length > 500) {
        return { isValid: false, error: "Cannot exceed 500 characters" };
      }
      return { isValid: true };
    },
  },
  theme: {
    validate: (value) => ({
      isValid: !!value,
      error: value ? undefined : "Theme is required",
    }),
  },

  // Security Settings
  passwordMinLength: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) {
        return { isValid: false, error: "Password length is required" };
      }
      if (value < 6) {
        return { isValid: false, error: "Must be at least 6 characters" };
      }
      if (value > 32) {
        return { isValid: false, error: "Cannot exceed 32 characters" };
      }
      return { isValid: true };
    },
  },
  requireUppercase: {
    validate: validateSelectBoolean,
  },
  requireNumbers: {
    validate: validateSelectBoolean,
  },
  requireSpecialCharacters: {
    validate: validateSelectBoolean,
  },
  passwordExpiryDays: {
    validate: validateSelectBoolean,
  },
  enforceTwoFactorAuth: {
    validate: validateSelectBoolean,
  },
  sessionTimeoutMinutes: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) {
        return { isValid: false, error: "Session timeout is required" };
      }
      return { isValid: true };
    },
  },
  maxLoginAttempts: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) {
        return { isValid: false, error: "Max login attempts is required" };
      }
      if (value < 1) {
        return { isValid: false, error: "Must be at least 1" };
      }
      if (value > 10) {
        return { isValid: false, error: "Cannot exceed 10 attempts" };
      }
      return { isValid: true };
    },
  },

  // Data Protection
  termsAndConditionsEnabled: {
    validate: validateSelectBoolean,
  },
  privacyPolicyEnabled: {
    validate: validateSelectBoolean,
  },
  dataEncryptionEnabled: {
    validate: validateSelectBoolean,
  },
  auditLogEnabled: {
    validate: validateSelectBoolean,
  },
  logRetentionDays: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) {
        return { isValid: false, error: "Log retention is required" };
      }
      if (value < 1) {
        return { isValid: false, error: "Must be at least 1 day" };
      }
      if (value > 365) {
        return { isValid: false, error: "Cannot exceed 365 days" };
      }
      return { isValid: true };
    },
  },

  // API Access
  restrictApiToSuperAdmin: {
    validate: validateSelectBoolean,
  },

  // System & Maintenance
  maintenanceModeEnabled: {
    validate: validateSelectBoolean,
  },
  automaticBackupFrequency: {
    validate: (value) => ({
      isValid: !!value,
      error: value ? undefined : "Backup frequency is required",
    }),
  },
  backupRetentionDays: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) {
        return { isValid: false, error: "Backup retention is required" };
      }
      if (value < 1) {
        return { isValid: false, error: "Must be at least 1 day" };
      }
      if (value > 365) {
        return { isValid: false, error: "Cannot exceed 365 days" };
      }
      return { isValid: true };
    },
  },

  // Hold Policy
  tentativeHoldEnabled: {
    validate: validateSelectBoolean,
  },
  holdWindowMinutes: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) {
        return { isValid: false, error: "Hold window is required" };
      }
      if (value < 1) {
        return { isValid: false, error: "Must be at least 1 minute" };
      }
      if (value > 60) {
        return { isValid: false, error: "Cannot exceed 60 minutes" };
      }
      return { isValid: true };
    },
  },
  allowMultipleHoldsPerSlot: {
    validate: validateSelectBoolean,
  },
  releaseOnPaymentFail: {
    validate: validateSelectBoolean,
  },

  // Refund Policy
  fullRefundBeforeHours: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) {
        return { isValid: false, error: "Full refund hours is required" };
      }
      if (value < 0) {
        return { isValid: false, error: "Must be 0 or greater" };
      }
      if (value > 168) {
        return { isValid: false, error: "Cannot exceed 7 days (168 hours)" };
      }
      return { isValid: true };
    },
  },
  partialRefundWindowStartHours: {
    validate: (value, allValues) => {
      if (value === "" || value === null || value === undefined) {
        return { isValid: false, error: "Partial refund start is required" };
      }
      if (value < 0) {
        return { isValid: false, error: "Must be 0 or greater" };
      }
      if (allValues?.partialRefundWindowEndHours !== undefined && value <= allValues.partialRefundWindowEndHours) {
        return { isValid: false, error: "Must be greater than end hours" };
      }
      return { isValid: true };
    },
  },
  partialRefundWindowEndHours: {
    validate: (value, allValues) => {
      if (value === "" || value === null || value === undefined) {
        return { isValid: false, error: "Partial refund end is required" };
      }
      if (value < 0) {
        return { isValid: false, error: "Must be 0 or greater" };
      }
      if (allValues?.partialRefundWindowStartHours !== undefined && value >= allValues.partialRefundWindowStartHours) {
        return { isValid: false, error: "Must be less than start hours" };
      }
      return { isValid: true };
    },
  },
  partialRefundAmount: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) {
        return { isValid: false, error: "Partial refund amount is required" };
      }
      if (value < 0) {
        return { isValid: false, error: "Must be 0 or greater" };
      }
      if (value > 100) {
        return { isValid: false, error: "Cannot exceed 100%" };
      }
      return { isValid: true };
    },
  },
  noRefundWithinHours: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) {
        return { isValid: false, error: "No refund hours is required" };
      }
      if (value < 0) {
        return { isValid: false, error: "Must be 0 or greater" };
      }
      if (value > 48) {
        return { isValid: false, error: "Cannot exceed 48 hours" };
      }
      return { isValid: true };
    },
  },
  doctorCancelRefundType: {
    validate: (value) => ({
      isValid: !!value,
      error: value ? undefined : "Refund type is required",
    }),
  },
  doctorCancelPartialAmount: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) {
        return { isValid: false, error: "Amount is required" };
      }
      if (value < 0) {
        return { isValid: false, error: "Must be 0 or greater" };
      }
      if (value > 100) {
        return { isValid: false, error: "Cannot exceed 100%" };
      }
      return { isValid: true };
    },
  },
  connectivityFailureAutoRefund: {
    validate: validateSelectBoolean,
  },
  connectivityFailureRefundType: {
    validate: (value) => ({
      isValid: !!value,
      error: value ? undefined : "Refund type is required",
    }),
  },
  connectivityFailurePartialAmount: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) {
        return { isValid: false, error: "Amount is required" };
      }
      if (value < 0) {
        return { isValid: false, error: "Must be 0 or greater" };
      }
      if (value > 100) {
        return { isValid: false, error: "Cannot exceed 100%" };
      }
      return { isValid: true };
    },
  },
  hospitalCancelRefundType: {
    validate: (value) => ({
      isValid: !!value,
      error: value ? undefined : "Refund type is required",
    }),
  },
  hospitalPartialAmount: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) {
        return { isValid: false, error: "Amount is required" };
      }
      if (value < 0) {
        return { isValid: false, error: "Must be 0 or greater" };
      }
      if (value > 100) {
        return { isValid: false, error: "Cannot exceed 100%" };
      }
      return { isValid: true };
    },
  },

  // Reschedule Policy
  patientRescheduleAllowed: {
    validate: validateSelectBoolean,
  },
  maxReschedules: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) {
        return { isValid: false, error: "Max reschedules is required" };
      }
      if (value < 0) {
        return { isValid: false, error: "Must be 0 or greater" };
      }
      if (value > 10) {
        return { isValid: false, error: "Cannot exceed 10" };
      }
      return { isValid: true };
    },
  },
  minHoursBeforeForReschedule: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) {
        return { isValid: false, error: "Min hours is required" };
      }
      if (value < 0) {
        return { isValid: false, error: "Must be 0 or greater" };
      }
      if (value > 168) {
        return { isValid: false, error: "Cannot exceed 7 days (168 hours)" };
      }
      return { isValid: true };
    },
  },

  // Cancellation Monitoring
  enableMonitoring: {
    validate: validateSelectBoolean,
  },
  cancellationThreshold: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) {
        return { isValid: false, error: "Threshold is required" };
      }
      if (value < 1) {
        return { isValid: false, error: "Must be at least 1" };
      }
      if (value > 20) {
        return { isValid: false, error: "Cannot exceed 20" };
      }
      return { isValid: true };
    },
  },
  flagOnDashboard: {
    validate: validateSelectBoolean,
  },
};

// Helper function to validate all fields
export const validateAllFields = (values: any): Record<string, string> => {
  const errors: Record<string, string> = {};
  
  Object.keys(ValidationRules).forEach((fieldName) => {
    const result = ValidationRules[fieldName].validate(values[fieldName], values);
    if (!result.isValid && result.error) {
      errors[fieldName] = result.error;
    }
  });
  
  return errors;
};

// Helper function to validate a single field
export const validateField = (fieldName: string, value: any, allValues?: any): ValidationResult => {
  const rule = ValidationRules[fieldName];
  if (!rule) {
    return { isValid: true };
  }
  return rule.validate(value, allValues);
};