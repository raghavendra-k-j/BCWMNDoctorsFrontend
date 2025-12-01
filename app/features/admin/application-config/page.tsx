import React, { useState, useEffect } from "react";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";
import { Textarea } from "@/ui/components/textarea";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/ui/components/select";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { Card, CardContent } from "@/ui/components/card";
import { validateField, validateAllFields } from "@/domain/validation/config-validations";

// Complete schema including all sections
const FULL_SCHEMA = [
  {
    section: "Regional Settings",
    fields: [
      { name: "timezone", label: "Timezone", type: "select", options: ["Asia/Kolkata", "UTC", "Europe/London"] },
      { name: "dateFormat", label: "Date Format", type: "select", options: ["DD-MM-YYYY", "MM-DD-YYYY", "YYYY-MM-DD"], defaultValue: "DD-MM-YYYY" },
      { name: "timeFormat", label: "Time Format", type: "select", options: ["24h", "12h"], defaultValue: "24h" },
    ],
  },
  {
    section: "Appointment Settings",
    fields: [
      { name: "allowOnlineBooking", label: "Allow Online Booking", type: "select", options:["Yes","No"],defaultValue:"No" },
      { name: "sendAppointmentReminders", label: "Send Reminders", type: "select", options:["Yes","No"],defaultValue:"No"  },
      { name: "reminderTimeMinutes", label: "Reminder Time (Minutes)", type: "number", defaultValue: 60 },
      { name: "bufferTimeMinutes", label: "Buffer Time (Minutes)", type: "number", defaultValue: 10 },
      { name: "defaultAppointmentDurationMinutes", label: "Default Appointment Duration (Minutes)", type: "number", defaultValue: 30 },
    ],
  },
  {
    section: "Branding & Appearance",
    fields: [
      { name: "logoUrl", label: "Logo URL", type: "text" },
      { name: "faviconUrl", label: "Favicon URL", type: "text" },
      { name: "headerText", label: "Header Text", type: "textarea" },
      { name: "footerText", label: "Footer Text", type: "textarea" },
      { name: "theme", label: "Theme", type: "select", options: ["light","dark","primary"], defaultValue: "light" },
    ],
  },
  {
    section: "Security Settings",
    fields: [
      { name: "passwordMinLength", label: "Password Min Length", type: "number", defaultValue: 8 },
      { name: "requireUppercase", label: "Require Uppercase", type: "select", options:["True","False"],defaultValue:"True" },
      { name: "requireNumbers", label: "Require Numbers", type: "select", options:["True","False"],defaultValue:"True" },
      { name: "requireSpecialCharacters", label: "Require Special Characters", type: "select", options:["Yes","No"],defaultValue:"No" },
      { name: "passwordExpiryDays", label: "Password Expiry Days", type: "select", options:["Yes","No"],defaultValue:"No"  },
      { name: "enforceTwoFactorAuth", label: "Two-Factor Auth", type: "select", options:["Yes","No"],defaultValue:"No"  },
      { name: "sessionTimeoutMinutes", label: "Session Timeout (Minutes)", type: "select", options: [15,30,60,120,240], defaultValue: 30 },
      { name: "maxLoginAttempts", label: "Max Login Attempts", type: "number", defaultValue: 5 },
    ],
  },
  {
    section: "Data Protection",
    fields: [
      { name: "termsAndConditionsEnabled", label: "Terms & Conditions Enabled", type: "select", options:["Yes","No"],defaultValue:"No" },
      { name: "privacyPolicyEnabled", label: "Privacy Policy Enabled", type: "select", options:["Yes","No"],defaultValue:"No" },
      { name: "dataEncryptionEnabled", label: "Data Encryption Enabled", type: "select", options:["Yes","No"],defaultValue:"No"  },
      { name: "auditLogEnabled", label: "Audit Log Enabled", type: "select", options:["Yes","No"],defaultValue:"No" },
      { name: "logRetentionDays", label: "Log Retention Days", type: "number", defaultValue: 90 },
    ],
  },
  {
    section: "API Access",
    fields: [
      { name: "restrictApiToSuperAdmin", label: "Restrict API to Super Admin", type: "select", options:["Yes","No"],defaultValue:"No" },
    ],
  },
  {
    section: "System & Maintenance",
    fields: [
      { name: "maintenanceModeEnabled", label: "Maintenance Mode", type: "select", options:["Yes","No"],defaultValue:"No"  },
      { name: "automaticBackupFrequency", label: "Backup Frequency", type: "select", options: ["daily","weekly","monthly"], defaultValue: "daily" },
      { name: "backupRetentionDays", label: "Backup Retention Days", type: "number", defaultValue: 30 },
    ],
  },
  {
    section: "Hold Policy",
    fields: [
      { name: "tentativeHoldEnabled", label: "Tentative Hold Enabled", type: "select", options:["Yes","No"],defaultValue:"No"  },
      { name: "holdWindowMinutes", label: "Hold Window (Minutes)", type: "number", defaultValue: 15 },
      { name: "allowMultipleHoldsPerSlot", label: "Allow Multiple Holds", type: "select", options:["Yes","No"],defaultValue:"No" },
      { name: "releaseOnPaymentFail", label: "Release on Payment Fail", type: "select", options:["Yes","No"],defaultValue:"No"  },
    ],
  },
  {
    section: "Refund Policy",
    fields: [
      { name: "fullRefundBeforeHours", label: "Patient Full Refund Before Hours", type: "number", defaultValue: 24 },
      { name: "partialRefundWindowStartHours", label: "Partial Refund Window Start", type: "number", defaultValue: 24 },
      { name: "partialRefundWindowEndHours", label: "Partial Refund Window End", type: "number", defaultValue: 4 },
      { name: "partialRefundAmount", label: "Partial Refund Amount (%)", type: "number", defaultValue: 50 },
      { name: "noRefundWithinHours", label: "No Refund Within Hours", type: "number", defaultValue: 4 },
      { name: "doctorCancelRefundType", label: "Doctor Cancel Refund Type", type: "select", options: ["full","partial","none"], defaultValue: "full" },
      { name: "doctorCancelPartialAmount", label: "Doctor Cancel Partial Amount (%)", type: "number", defaultValue: 0 },
      { name: "connectivityFailureAutoRefund", label: "Connectivity Failure Auto Refund", type: "select", options:["Yes","No"],defaultValue:"No" },
      { name: "connectivityFailureRefundType", label: "Connectivity Failure Refund Type", type: "select", options: ["full","partial","none"], defaultValue: "full" },
      { name: "connectivityFailurePartialAmount", label: "Connectivity Failure Partial Amount (%)", type: "number", defaultValue: 0 },
      { name: "hospitalCancelRefundType", label: "Hospital Cancel Refund Type", type: "select", options: ["full","partial","none"], defaultValue: "full" },
      { name: "hospitalPartialAmount", label: "Hospital Partial Amount (%)", type: "number", defaultValue: 0 },
    ],
  },
  {
    section: "Reschedule Policy",
    fields: [
      { name: "patientRescheduleAllowed", label: "Patient Reschedule Allowed", type: "select", options:["Yes","No"],defaultValue:"No"  },
      { name: "maxReschedules", label: "Max Reschedules", type: "number", defaultValue: 2 },
      { name: "minHoursBeforeForReschedule", label: "Min Hours Before Reschedule", type: "number", defaultValue: 4 },
    ],
  },
  {
    section: "Cancellation Monitoring",
    fields: [
      { name: "enableMonitoring", label: "Enable Monitoring", type: "select", options:["Yes","No"],defaultValue:"No" },
      { name: "cancellationThreshold", label: "Cancellation Threshold", type: "number", defaultValue: 3 },
      { name: "flagOnDashboard", label: "Flag on Dashboard", type: "select", options:["Yes","No"],defaultValue:"No" },
    ],
  },
];

const ExcelConfigForm: React.FC = () => {
  const [formValues, setFormValues] = useState<any>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const initialValues: any = {};
    FULL_SCHEMA.forEach((section) => {
      section.fields.forEach((field) => {
        initialValues[field.name] = field.defaultValue ?? (field.type === "boolean" ? false : "");
      });
    });
    setFormValues(initialValues);
  }, []);

  const handleChange = (name: string, value: any) => {
    setFormValues((prev: any) => {
      const newValues = { ...prev, [name]: value };
      
      // Validate the field
      const validationResult = validateField(name, value, newValues);
      setErrors((prevErrors) => {
        const newErrors = { ...prevErrors };
        if (!validationResult.isValid && validationResult.error) {
          newErrors[name] = validationResult.error;
        } else {
          delete newErrors[name];
        }
        return newErrors;
      });
      
      return newValues;
    });
  };

  const handleBlur = (name: string) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    
    // Validate on blur
    const validationResult = validateField(name, formValues[name], formValues);
    if (!validationResult.isValid && validationResult.error) {
      setErrors((prev) => ({ ...prev, [name]: validationResult.error! }));
    } else {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSave = () => {
    // Validate all fields
    const allErrors = validateAllFields(formValues);
    setErrors(allErrors);
    
    // Mark all fields as touched
    const allTouched: Record<string, boolean> = {};
    FULL_SCHEMA.forEach((section) => {
      section.fields.forEach((field) => {
        allTouched[field.name] = true;
      });
    });
    setTouched(allTouched);
    
    if (Object.keys(allErrors).length === 0) {
      console.log("Saved config:", formValues);
      alert("Configuration saved successfully!");
    } else {
      alert("Please fix validation errors before saving.");
    }
  };

  const shouldShowError = (fieldName: string) => {
    return touched[fieldName] && errors[fieldName];
  };

  return (
    <AdminFixedMain>
      <AdminHeaderContainer>
        <AdminPageTitle title="Application Configuration" />
        <div className="flex items-center gap-3">
          <Button onClick={handleSave}>Save Configuration</Button>
        </div>
      </AdminHeaderContainer>

      <div className="p-6 space-y-6 overflow-auto h-[calc(100vh-4rem)]">
        {FULL_SCHEMA.map((section, si) => (
          <Card key={si}>
            <CardContent >
              <h3 className="font-semibold text-lg pb-2">{section.section}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {section.fields.map((field, fi) => (
                  <div key={fi} className="space-y-1">
                    <Label htmlFor={field.name} className="text-sm font-medium">
                      {field.label}
                    </Label>

                    {field.type === "text" && (
                      <Input
                        id={field.name}
                        value={formValues[field.name] || ""}
                        onChange={(e) => handleChange(field.name, e.target.value)}
                        onBlur={() => handleBlur(field.name)}
                      />
                    )}

                    {field.type === "textarea" && (
                      <Textarea
                        id={field.name}
                        value={formValues[field.name] || ""}
                        onChange={(e) => handleChange(field.name, e.target.value)}
                        onBlur={() => handleBlur(field.name)}
                        rows={3}
                      />
                    )}

                    {field.type === "number" && (
                      <Input
                        id={field.name}
                        type="number"
                        value={formValues[field.name]}
                        onChange={(e) => handleChange(field.name, Number(e.target.value))}
                        onBlur={() => handleBlur(field.name)}
                      />
                    )}

                    {field.type === "boolean" && (
                      <select
                        id={field.name}
                        value={formValues[field.name] ? "true" : "false"}
                        onChange={(e) => handleChange(field.name, e.target.value === "true")}
                        onBlur={() => handleBlur(field.name)}
                        className="mt-1 w-full border rounded px-3 py-2"
                      >
                        <option value="true">True</option>
                        <option value="false">False</option>
                      </select>
                    )}

                    {field.type === "select" && (
                      <Select
                        value={String(formValues[field.name])}
                        onValueChange={(value) => {
                          const convertedValue = typeof field.defaultValue === "number" ? Number(value) : value;
                          handleChange(field.name, convertedValue);
                          handleBlur(field.name);
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={`Select ${field.label}`} />
                        </SelectTrigger>
                        <SelectContent>
                          {field.options?.map((opt) => (
                            <SelectItem key={String(opt)} value={String(opt)}>
                              {opt}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}

                    {shouldShowError(field.name) && (
                      <p className="text-xs text-red-500 mt-1">{errors[field.name]}</p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </AdminFixedMain>
  );
};

export default ExcelConfigForm;