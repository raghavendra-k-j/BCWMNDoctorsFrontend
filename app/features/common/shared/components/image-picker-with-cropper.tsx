import { formatFileSize } from "@/core/utils/file-size-fmt";
import { blobToFile } from "@/core/utils/file-utils";
import { commonNamespace } from "@/i18n/namespaces";
import { toast } from "@/ui/components/toast";
import { createContext, useContext, useState, type ReactNode } from "react";
import { useDropzone } from "react-dropzone";
import { useTranslation } from "react-i18next";
import { CameraCaptureDialog } from "../../../shared/components/camera-capture/camera-capture-dialog";
import { ImageCropperDialog } from "../../../shared/components/image-cropper";

interface ImagePickerWithCropperRenderProps {
    open: () => void;
    openCamera: () => void;
    getInputProps: () => any;
    getRootProps: () => any;
    isDragActive: boolean;
}

interface ImagePickerWithCropperProps {
    onImageSelected: (file: File) => void;
    aspectRatio?: number;
    extensions?: string[];
    maxFileSizeInBytes?: number;
    children?: React.ReactNode;
    render?: (props: ImagePickerWithCropperRenderProps) => React.ReactNode;
}

interface ImagePickerWithCropperHook {
    open: () => void;
    openCamera: () => void;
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
    render,
    maxFileSizeInBytes,
}: ImagePickerWithCropperProps) {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isCropperOpen, setIsCropperOpen] = useState(false);
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const { t } = useTranslation(commonNamespace);

    const accept: Record<string, string[]> = extensions
        ? extensions.reduce((acc, ext) => {
            const normalizedExt = ext.replace('.', '');
            const mime = `image/${normalizedExt === 'jpg' ? 'jpeg' : normalizedExt}`;
            if (!acc[mime]) {
                acc[mime] = [];
            }
            acc[mime].push(ext);
            return acc;
        }, {} as Record<string, string[]>)
        : { 'image/*': [] };

    const onFileDrop = (acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (file) {
            setSelectedFile(file);
            setIsCropperOpen(true);
        }
    };

    const onDropRejected = (fileRejections: any[]) => {
        fileRejections.forEach(({ file, errors }) => {
            errors.forEach((error: any) => {
                if (error.code === 'file-too-large') {
                    const uploadedSize = formatFileSize(file.size);
                    const maxSize = formatFileSize(maxFileSizeInBytes!);
                    toast.error(t('file_upload_error_size_exceeded', { uploadedSize, maxSize }));
                } else if (error.code === 'file-invalid-type') {
                    const uploadedType = file.type;
                    const allowedTypes = extensions ? extensions.join(', ') : 'all images';
                    toast.error(t('file_upload_error_type_not_allowed', { uploadedType, allowedTypes }));
                } else {
                    toast.error("File rejected: " + error.message);
                }
            });
        });
    };

    const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
        onDrop: onFileDrop,
        onDropRejected,
        maxFiles: 1,
        multiple: false,
        accept,
        maxSize: maxFileSizeInBytes,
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

    const openCamera = () => {
        setIsCameraOpen(true);
    };

    const handleCameraCapture = (file: File) => {
        setSelectedFile(file);
        setIsCropperOpen(true);
    };

    const hookValue: ImagePickerWithCropperHook = {
        open,
        openCamera,
        getInputProps,
        getRootProps,
        isDragActive,
    };

    const content = render
        ? render({ open, openCamera, getInputProps, getRootProps, isDragActive })
        : children;

    return (
        <ImagePickerWithCropperContext.Provider value={hookValue}>
            {content}
            <CameraCaptureDialog
                open={isCameraOpen}
                onOpenChange={setIsCameraOpen}
                onCapture={handleCameraCapture}
            />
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