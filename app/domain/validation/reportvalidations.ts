// src/pages/upload-file/validations/reportValidations.ts

import {
  ALLOWED_REPORT_FILE_EXTENSIONS_REGEX,
  ALLOWED_REPORT_FILE_TYPES,
  MAX_REPORT_FILE_SIZE,
} from "@/domain/patients/reports_upload/constants/reportconstants";

export interface ReportFormFields {
  reportType: string;
  dateOfTest: string;
  testSource: string;
  facilityName: string;
  isEditMode: boolean;
  file: File | null;
}

export interface ReportFormErrors {
  reportType?: string;
  dateOfTest?: string;
  testSource?: string;
  facilityName?: string;
  file?: string;
}

/** Validate individual file */
export function validateReportFile(file: File | null): string | null {
  if (!file) return "Please select a file.";

  if (
    !ALLOWED_REPORT_FILE_TYPES.includes(file.type) &&
    !ALLOWED_REPORT_FILE_EXTENSIONS_REGEX.test(file.name)
  ) {
    return "Allowed file types: PDF, JPG, PNG, DOC, DOCX";
  }

  if (file.size <= 0) return "File is empty.";

  if (file.size > MAX_REPORT_FILE_SIZE) return "File exceeds 10 MB.";

  return null;
}

/** Validate entire form and return errors object */
export function validateReportForm(fields: ReportFormFields): ReportFormErrors {
  const errors: ReportFormErrors = {};

  if (!fields.reportType) errors.reportType = "Report type is required.";

  // ---- Date of Test Validation ----
  if (!fields.dateOfTest) {
    errors.dateOfTest = "Please select a date of test.";
  } else {
    const selected = new Date(fields.dateOfTest);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Avoid timezone issues

    if (selected > today) {
      errors.dateOfTest = "Date of test cannot be in the future.";
    }
  }
  // ----------------------------------

  if (!fields.testSource) errors.testSource = "Please select where the test was done.";
  if (!fields.facilityName.trim()) errors.facilityName = "Facility name is required.";

  if (!fields.isEditMode && !fields.file)
    errors.file = "Please upload a report file.";

  if (fields.file) {
    const fileError = validateReportFile(fields.file);
    if (fileError) errors.file = fileError;
  }

  return errors;
}
