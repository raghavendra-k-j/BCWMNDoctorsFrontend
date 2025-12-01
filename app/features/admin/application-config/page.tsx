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

// Complete schema including all sections
const FULL_SCHEMA = [
  {
    section: "Regional Settings",
    fields: [
      { name: "timezone", label: "Timezone", type: "select", options: ["Asia/Kolkata", "UTC", "Europe/London"], defaultValue: "Asia/Kolkata" },
      { name: "dateFormat", label: "Date Format", type: "select", options: ["DD-MM-YYYY", "MM-DD-YYYY", "YYYY-MM-DD"], defaultValue: "DD-MM-YYYY" },
      { name: "timeFormat", label: "Time Format", type: "select", options: ["24h", "12h"], defaultValue: "24h" },
    ],
  },
  {
    section: "Appointment Settings",
    fields: [
      { name: "allowOnlineBooking", label: "Allow Online Booking", type: "boolean", defaultValue: true },
      { name: "sendAppointmentReminders", label: "Send Reminders", type: "boolean", defaultValue: true },
      { name: "reminderTimeMinutes", label: "Reminder Time", type: "number", defaultValue: 60 },
      { name: "bufferTimeMinutes", label: "Buffer Time", type: "number", defaultValue: 10 },
      { name: "defaultAppointmentDurationMinutes", label: "Default Appointment Duration", type: "number", defaultValue: 30 },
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
      { name: "requireUppercase", label: "Require Uppercase", type: "boolean", defaultValue: true },
      { name: "requireNumbers", label: "Require Numbers", type: "boolean", defaultValue: true },
      { name: "requireSpecialCharacters", label: "Require Special Characters", type: "boolean", defaultValue: false },
      { name: "passwordExpiryDays", label: "Password Expiry Days", type: "number", defaultValue: 90 },
      { name: "enforceTwoFactorAuth", label: "Two-Factor Auth", type: "boolean", defaultValue: false },
      { name: "sessionTimeoutMinutes", label: "Session Timeout", type: "select", options: [15,30,60,120,240], defaultValue: 30 },
      { name: "maxLoginAttempts", label: "Max Login Attempts", type: "number", defaultValue: 5 },
    ],
  },
  {
    section: "Data Protection",
    fields: [
      { name: "termsAndConditionsEnabled", label: "Terms & Conditions Enabled", type: "boolean", defaultValue: true },
      { name: "privacyPolicyEnabled", label: "Privacy Policy Enabled", type: "boolean", defaultValue: true },
      { name: "dataEncryptionEnabled", label: "Data Encryption Enabled", type: "boolean", defaultValue: true },
      { name: "auditLogEnabled", label: "Audit Log Enabled", type: "boolean", defaultValue: true },
      { name: "logRetentionDays", label: "Log Retention Days", type: "number", defaultValue: 90 },
    ],
  },
  {
    section: "API Access",
    fields: [
      { name: "restrictApiToSuperAdmin", label: "Restrict API to Super Admin", type: "boolean", defaultValue: true },
    ],
  },
  {
    section: "System & Maintenance",
    fields: [
      { name: "maintenanceModeEnabled", label: "Maintenance Mode", type: "boolean", defaultValue: false },
      { name: "automaticBackupFrequency", label: "Backup Frequency", type: "select", options: ["daily","weekly","monthly"], defaultValue: "daily" },
      { name: "backupRetentionDays", label: "Backup Retention Days", type: "number", defaultValue: 30 },
    ],
  },
  {
    section: "Hold Policy",
    fields: [
      { name: "tentativeHoldEnabled", label: "Tentative Hold Enabled", type: "boolean", defaultValue: true },
      { name: "holdWindowMinutes", label: "Hold Window (Minutes)", type: "number", defaultValue: 15 },
      { name: "allowMultipleHoldsPerSlot", label: "Allow Multiple Holds", type: "boolean", defaultValue: false },
      { name: "releaseOnPaymentFail", label: "Release on Payment Fail", type: "boolean", defaultValue: true },
    ],
  },
  {
    section: "Refund Policy",
    fields: [
      { name: "fullRefundBeforeHours", label: "Patient Full Refund Before Hours", type: "number", defaultValue: 24 },
      { name: "partialRefundWindowStartHours", label: "Partial Refund Window Start", type: "number", defaultValue: 24 },
      { name: "partialRefundWindowEndHours", label: "Partial Refund Window End", type: "number", defaultValue: 4 },
      { name: "partialRefundAmount", label: "Partial Refund Amount", type: "number", defaultValue: 50 },
      { name: "noRefundWithinHours", label: "No Refund Within Hours", type: "number", defaultValue: 4 },
      { name: "doctorCancelRefundType", label: "Doctor Cancel Refund Type", type: "select", options: ["full","partial","none"], defaultValue: "full" },
      { name: "doctorCancelPartialAmount", label: "Doctor Cancel Partial Amount", type: "number", defaultValue: 0 },
      { name: "connectivityFailureAutoRefund", label: "Connectivity Failure Auto Refund", type: "boolean", defaultValue: true },
      { name: "connectivityFailureRefundType", label: "Connectivity Failure Refund Type", type: "select", options: ["full","partial","none"], defaultValue: "full" },
      { name: "connectivityFailurePartialAmount", label: "Connectivity Failure Partial Amount", type: "number", defaultValue: 0 },
      { name: "hospitalCancelRefundType", label: "Hospital Cancel Refund Type", type: "select", options: ["full","partial","none"], defaultValue: "full" },
      { name: "hospitalPartialAmount", label: "Hospital Partial Amount", type: "number", defaultValue: 0 },
    ],
  },
  {
    section: "Reschedule Policy",
    fields: [
      { name: "patientRescheduleAllowed", label: "Patient Reschedule Allowed", type: "boolean", defaultValue: true },
      { name: "maxReschedules", label: "Max Reschedules", type: "number", defaultValue: 2 },
      { name: "minHoursBeforeForReschedule", label: "Min Hours Before Reschedule", type: "number", defaultValue: 4 },
    ],
  },
  {
    section: "Cancellation Monitoring",
    fields: [
      { name: "enableMonitoring", label: "Enable Monitoring", type: "boolean", defaultValue: true },
      { name: "cancellationThreshold", label: "Cancellation Threshold", type: "number", defaultValue: 3 },
      { name: "flagOnDashboard", label: "Flag on Dashboard", type: "boolean", defaultValue: true },
    ],
  },
];

const ExcelConfigForm: React.FC = () => {
  const [formValues, setFormValues] = useState<any>({});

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
    setFormValues((prev: any) => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    console.log("Saved config:", formValues);
  };

  return (
    <AdminFixedMain>
      <AdminHeaderContainer>
        <AdminPageTitle title="Application Configuration" />
        <div className="flex items-center gap-3">
          <Button onClick={handleSave}>Save</Button>
        </div>
      </AdminHeaderContainer>

      <div className="p-6 space-y-6 overflow-auto h-[calc(100vh-4rem)]">
        {FULL_SCHEMA.map((section, si) => (
          <Card key={si}>
            <CardContent className="space-y-4">
              <h3 className="font-semibold text-lg">{section.section}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {section.fields.map((field, fi) => (
                  <div key={fi}>
                    <Label htmlFor={field.name}>{field.label}</Label>

                    {field.type === "text" && (
                      <Input
                        id={field.name}
                        value={formValues[field.name]}
                        onChange={(e) => handleChange(field.name, e.target.value)}
                        className="mt-1"
                      />
                    )}

                    {field.type === "textarea" && (
                      <Textarea
                        id={field.name}
                        value={formValues[field.name]}
                        onChange={(e) => handleChange(field.name, e.target.value)}
                        className="mt-1"
                      />
                    )}

                    {field.type === "number" && (
                      <Input
                        id={field.name}
                        type="number"
                        value={formValues[field.name]}
                        onChange={(e) => handleChange(field.name, Number(e.target.value))}
                        className="mt-1"
                      />
                    )}

                    {field.type === "boolean" && (
                      <select
                        id={field.name}
                        value={formValues[field.name] ? "true" : "false"}
                        onChange={(e) => handleChange(field.name, e.target.value === "true")}
                        className="mt-1 w-full border rounded px-2 py-1"
                      >
                        <option value="true">True</option>
                        <option value="false">False</option>
                      </select>
                    )}

                    {field.type === "select" && (
                      <Select
                        value={String(formValues[field.name])}
                        onValueChange={(value) =>
                          handleChange(
                            field.name,
                            typeof field.defaultValue === "number" ? Number(value) : value
                          )
                        }
                      >
                        <SelectTrigger className="mt-1">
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
