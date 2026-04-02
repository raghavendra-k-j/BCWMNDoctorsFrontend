// src/pages/upload-file/constants/reportConstants.ts

export const MAX_REPORT_FILE_SIZE = 100 * 1024 * 1024; // 100 MB

export const ALLOWED_REPORT_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
];

export const ALLOWED_REPORT_FILE_EXTENSIONS_REGEX =
  /\.(pdf|jpe?g|png)$/i;

export const MIN_FACILITY_NAME_LENGTH = 2;
export const MAX_FACILITY_NAME_LENGTH = 200;
export const MAX_FILE_NAME_LENGTH = 100;

