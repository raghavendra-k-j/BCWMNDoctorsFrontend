export function blobToFile(blob: Blob, fileName: string): File {
    return new File([blob], fileName, { type: blob.type });
}

export function fileTypeFromExtension(extension: string): FileType {
    return fileExtensionToTypeMap[extension] || "unknown";
}

/**
 * Extracts the extension from a URL/path and returns the file type.
 * e.g., "https://example.com/file.jpg" => "image"
 */
export function getFileTypeFromUrl(url: string | null | undefined): FileType {
    if (!url) return "unknown";
    const extension = url.split('.').pop()?.toLowerCase() || "";
    return fileTypeFromExtension(extension);
}

export function fileMimeTypeFromExtension(extension: string): string {
    return fileExtensionMimeTypeMap[extension] || "";
}

export type FileType = "image" | "pdf" | "unknown";
export const fileExtensionToTypeMap: Record<string, FileType> = {
    "jpg": "image",
    "jpeg": "image",
    "png": "image",
    "gif": "image",
    "webp": "image",
    "pdf": "pdf",
}


export const fileExtensionMimeTypeMap: Record<string, string> = {
    "jpg": "image/jpeg",
    "jpeg": "image/jpeg",
    "png": "image/png",
    "gif": "image/gif",
    "webp": "image/webp",
    "pdf": "application/pdf",
}

/**
 * Builds the accept object for file upload from a list of extensions.
 * e.g., ['jpg', 'jpeg', 'png', 'pdf'] => { 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'], 'application/pdf': ['.pdf'] }
 */
export function buildAcceptFromExtensions(extensions: string[]): Record<string, string[]> {
    const accept: Record<string, string[]> = {};

    for (const ext of extensions) {
        const normalizedExt = ext.replace('.', '').toLowerCase();
        const mime = fileExtensionMimeTypeMap[normalizedExt];
        if (mime) {
            if (!accept[mime]) {
                accept[mime] = [];
            }
            const dotExt = `.${normalizedExt}`;
            if (!accept[mime].includes(dotExt)) {
                accept[mime].push(dotExt);
            }
        }
    }

    return accept;
}