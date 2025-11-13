/**
 * Formats a file size in bytes to a human-readable string.
 * @param bytes - The file size in bytes.
 * @returns A formatted string like "500 B", "1.23 KB", or "5.21 MB".
 */
export function formatFileSize(bytes: number): string {
    if (bytes < 1024) {
        return `${bytes} B`;
    }

    const kb = bytes / 1024;
    if (kb < 1024) {
        return `${kb % 1 === 0 ? kb.toFixed(0) : kb.toFixed(2)} KB`;
    }

    const mb = kb / 1024;
    return `${mb % 1 === 0 ? mb.toFixed(0) : mb.toFixed(2)} MB`;
}
