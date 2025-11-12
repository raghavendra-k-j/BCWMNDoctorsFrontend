import { DataState } from "@/ui/utils/data-state";
import { action, computed, makeObservable, observable } from "mobx";

export type FileValidationOptions = {
    maxSizeMB?: number;
    allowedExtensions?: string[];
    required?: boolean;
};

export class FileUploadState {
    currentUrl: string | null = null;
    initialUrl: string | null = null;
    selectedFile: File | null = null;
    uploadState: DataState<void> = DataState.init();

    private options: FileValidationOptions;

    constructor(initialUrl: string | null = null, options: FileValidationOptions = {}) {
        this.currentUrl = initialUrl;
        this.initialUrl = initialUrl;
        this.options = {
            maxSizeMB: 10,
            allowedExtensions: [],
            required: false,
            ...options,
        };

        makeObservable(this, {
            currentUrl: observable,
            initialUrl: observable,
            selectedFile: observable.ref,
            uploadState: observable.ref,
            hasChanges: computed,
            hasFile: computed,
            isUploading: computed,
            selectFile: action,
            updateFile: action,
            removeFile: action,
            reset: action,
            captureInitialState: action,
        });
    }

    get hasChanges(): boolean {
        return this.currentUrl !== this.initialUrl;
    }

    get hasFile(): boolean {
        return this.currentUrl !== null || this.selectedFile !== null;
    }

    get isUploading(): boolean {
        return this.uploadState.isLoading;
    }

    validate(file: File): { valid: boolean; error?: string } {
        // Size validation
        const maxBytes = this.options.maxSizeMB! * 1024 * 1024;
        if (file.size > maxBytes) {
            return {
                valid: false,
                error: `File size must be less than ${this.options.maxSizeMB}MB`,
            };
        }

        // Extension validation
        if (this.options.allowedExtensions && this.options.allowedExtensions.length > 0) {
            const extension = file.name.split(".").pop()?.toLowerCase();
            if (!extension || !this.options.allowedExtensions.includes(extension)) {
                return {
                    valid: false,
                    error: `Allowed file types: ${this.options.allowedExtensions.join(", ")}`,
                };
            }
        }

        return { valid: true };
    }

    selectFile(file: File): { valid: boolean; error?: string } {
        const validation = this.validate(file);
        if (!validation.valid) {
            return validation;
        }
        this.selectedFile = file;
        return { valid: true };
    }

    updateFile(url: string) {
        this.currentUrl = url;
        this.selectedFile = null;
    }

    removeFile() {
        this.currentUrl = null;
        this.selectedFile = null;
    }

    reset() {
        this.currentUrl = this.initialUrl;
        this.selectedFile = null;
        this.uploadState = DataState.init();
    }

    captureInitialState() {
        this.initialUrl = this.currentUrl;
    }
}

// image-upload-state.ts (only for images that need cropping)
export class ImageUploadState extends FileUploadState {
    isEditorOpen: boolean = false;

    constructor(initialUrl: string | null = null, options: FileValidationOptions = {}) {
        super(initialUrl, {
            maxSizeMB: 10,
            allowedExtensions: ["jpg", "jpeg", "png", "webp"],
            ...options,
        });

        makeObservable(this, {
            isEditorOpen: observable,
            setEditorOpen: action,
        });
    }

    override selectFile(file: File) {
        const result = super.selectFile(file);
        if (result.valid) {
            this.isEditorOpen = true;
        }
        return result;
    }

    setEditorOpen(open: boolean) {
        this.isEditorOpen = open;
        if (!open) {
            this.selectedFile = null;
        }
    }
}
