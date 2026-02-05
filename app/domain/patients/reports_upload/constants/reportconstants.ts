// src/pages/upload-file/constants/reportConstants.ts

export const MAX_REPORT_FILE_SIZE = 100 * 1024 * 1024; // 100 MB

export const ALLOWED_REPORT_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
];

export const ALLOWED_REPORT_FILE_EXTENSIONS_REGEX =
  /\.(pdf|jpe?g|png)$/i;



