// src/pages/upload-file/validations/reportValidations.ts

import {
  ALLOWED_REPORT_FILE_EXTENSIONS_REGEX,
  ALLOWED_REPORT_FILE_TYPES,
  MAX_REPORT_FILE_SIZE,
  MIN_FACILITY_NAME_LENGTH,
  MAX_FACILITY_NAME_LENGTH,
  MAX_FILE_NAME_LENGTH,
} from "@/domain/patients/reports_upload/constants/reportconstants";

export interface ReportFormFields {
  reportType: string;
  dateOfTest: string;
  testSource: string;
  facilityName: string;
  isEditMode: boolean;
  file: File | null;
  isExistingFileRemoved?: boolean;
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
  if (file.name.length > MAX_FILE_NAME_LENGTH) {
    return "File name too long.";
  }


  if (
    !ALLOWED_REPORT_FILE_TYPES.includes(file.type) &&
    !ALLOWED_REPORT_FILE_EXTENSIONS_REGEX.test(file.name)
  ) {
    return "Allowed file types: PDF, JPG, PNG";
  }

  if (file.size <= 0) return "File is empty.";

  if (file.size > MAX_REPORT_FILE_SIZE) return "File exceeds 100 MB.";

  return null;
}

/** Validate date of test - real-time validation */
export function validateDateOfTest(dateStr: string): string | null {
  if (!dateStr) return "Please select a date of test.";

  // Parse date as local (not UTC)
  const [year, month, day] = dateStr.split("-").map(Number);
  const selected = new Date(year, month - 1, day);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (isNaN(selected.getTime())) {
    return "Invalid date format.";
  }

  if (selected.getTime() > today.getTime()) {
    return "Date of test cannot be in the future.";
  }

  return null;
}


/** Validate facility name - real-time validation */
export function validateFacilityName(name: string): string | null {
  const trimmed = name.trim();

  if (!trimmed) return "Facility name is required.";

  if (trimmed.length < MIN_FACILITY_NAME_LENGTH) {
    return `Facility name must be at least ${MIN_FACILITY_NAME_LENGTH} characters.`;
  }

  if (trimmed.length > MAX_FACILITY_NAME_LENGTH) {
    return `Facility name cannot exceed ${MAX_FACILITY_NAME_LENGTH} characters.`;
  }

  return null;
}

/** Validate report type - real-time validation */
export function validateReportType(type: string): string | null {
  if (!type) return "Report type is required.";
  return null;
}

/** Validate test source - real-time validation */
export function validateTestSource(source: string): string | null {
  if (!source) return "Please select where the test was done.";
  return null;
}

/** Validate entire form and return errors object */
export function validateReportForm(fields: ReportFormFields): ReportFormErrors {
  const errors: ReportFormErrors = {};

  const reportTypeError = validateReportType(fields.reportType);
  if (reportTypeError) errors.reportType = reportTypeError;

  const dateError = validateDateOfTest(fields.dateOfTest);
  if (dateError) errors.dateOfTest = dateError;

  const testSourceError = validateTestSource(fields.testSource);
  if (testSourceError) errors.testSource = testSourceError;

  const facilityError = validateFacilityName(fields.facilityName);
  if (facilityError) errors.facilityName = facilityError;

  if (!fields.file) {
    if (!fields.isEditMode || fields.isExistingFileRemoved) {
      errors.file = "Please upload a report file.";
    }
  }

  if (fields.file) {
    const fileError = validateReportFile(fields.file);
    if (fileError) errors.file = fileError;
  }

  return errors;
}