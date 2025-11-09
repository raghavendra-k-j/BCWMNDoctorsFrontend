import { blobToFile } from "@/core/utils/file-utils";
import { createContext, useContext, useState, type ReactNode } from "react";
import { useDropzone } from "react-dropzone";
import { ImageCropperDialog } from "../image-cropper";

interface ImagePickerWithCropperProps {
    onImageSelected: (file: File) => void;
    aspectRatio?: number;
    extensions?: string[];
    children: ReactNode;
}

interface ImagePickerWithCropperHook {
    open: () => void;
    getInputProps: () => any;
    getRootProps: () => any;
    isDragActive: boolean;
}

const ImagePickerWithCropperContext = createContext<ImagePickerWithCropperHook | null>(null);

export const useImagePickerWithCropper = (): ImagePickerWithCropperHook => {
    const context = useContext(ImagePickerWithCropperContext);
    if (!context) {
        throw new Error("useImagePickerWithCropper must be used within ImagePickerWithCropper");
    }
    return context;
};

export function ImagePickerWithCropper({
    onImageSelected,
    aspectRatio = 1,
    extensions,
    children,
}: ImagePickerWithCropperProps) {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isCropperOpen, setIsCropperOpen] = useState(false);

    const accept: Record<string, string[]> = extensions ? { 'image/jpeg': [], 'image/png': [] } : { 'image/*': [] };

    const onFileDrop = (acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (file) {
            setSelectedFile(file);
            setIsCropperOpen(true);
        }
    };

    const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
        onDrop: onFileDrop,
        maxFiles: 1,
        multiple: false,
        accept,
        noClick: true,
        noDrag: false,
    });

    const handleOpenChange = (open: boolean) => {
        setIsCropperOpen(open);
        if (!open) {
            setSelectedFile(null);
        }
    };

    const handleCropComplete = (blob: Blob) => {
        const file = blobToFile(blob, selectedFile!.name);
        onImageSelected(file);
        setSelectedFile(null);
        setIsCropperOpen(false);
    };

    const hookValue: ImagePickerWithCropperHook = {
        open,
        getInputProps,
        getRootProps,
        isDragActive,
    };

    return (
        <ImagePickerWithCropperContext.Provider value={hookValue}>
            {children}
            <ImageCropperDialog
                open={isCropperOpen}
                onOpenChange={handleOpenChange}
                image={selectedFile!}
                aspectRatio={aspectRatio}
                onCropComplete={handleCropComplete}
            />
        </ImagePickerWithCropperContext.Provider>
    );
}