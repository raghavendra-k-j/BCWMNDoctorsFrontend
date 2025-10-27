import type { BrowserFile } from '../types/browser-file';

/**
 * Extracts browser file details from a File object.
 * @param file - The File object to extract details from.
 * @returns An object containing the file name, extension, size in bytes, and the original file.
 */
export function getBrowserFileDetails(file: File): BrowserFile {
    const name = file.name;
    const extension = name.includes('.') ? name.split('.').pop()! : null;
    const sizeInBytes = file.size;

    return {
        name,
        extension,
        sizeInBytes,
        file,
    };
}