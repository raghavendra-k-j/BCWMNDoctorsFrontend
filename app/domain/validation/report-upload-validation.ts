// src/utils/fileValidation.ts

export interface RowValidationResult {
  reportTypeErrors: string[];
  fileErrors: string[];
  isValid: boolean;
}

export function validateReportType(reportType: string | null): string[] {
  const errors: string[] = [];
  if (!reportType) {
    errors.push("Select report type.");
  }
  return errors;
}

export interface FileValidationResult {
  isValid: boolean;
  errors: string[];
}

export function validateUploadedFiles(files: File[]): FileValidationResult {
  const errors: string[] = [];

  if (!files || files.length === 0) {
    errors.push("Please upload at least one file.");
  }

  files.forEach((file) => {
    // Only PDF allowed
    if (file.type !== "application/pdf") {
      errors.push(`"${file.name}" is not a PDF file.`);
    }

    // Max size 50 MB
    const maxSize = 50 * 1024 * 1024; // 50 MB in bytes
    if (file.size > maxSize) {
      errors.push(`"${file.name}" exceeds the 50MB limit.`);
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
  };
}

export function validateCompleteRow(
  reportType: string | null,
  files: File[]
): RowValidationResult {
  const reportTypeErrors = validateReportType(reportType);
  const fileValidation = validateUploadedFiles(files);

  return {
    reportTypeErrors,
    fileErrors: fileValidation.errors,
    isValid: reportTypeErrors.length === 0 && fileValidation.isValid,
  };
}
