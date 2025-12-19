// src/pages/upload-file/constants/reportConstants.ts

export const MAX_REPORT_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_REPORT_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export const ALLOWED_REPORT_FILE_EXTENSIONS_REGEX =
  /\.(pdf|jpe?g|png|docx?|txt)$/i;

export const REPORT_TYPE_OPTIONS = [
  { value: "test", label: "Test Report" },
  { value: "scan", label: "Scan Report" },
  { value: "other", label: "Other" },
];

export const REPORT_TYPE_LABELS: Record<string, string> = {
  test: "Test Report",
  scan: "Scan Report",
  other: "Other",
};
