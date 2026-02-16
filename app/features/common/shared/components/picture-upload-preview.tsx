import React from "react";
import { useDisplayUrl } from "@/features/common/shared/hooks/use-display-url";
import { useDropzone } from "react-dropzone";


interface ImageUploadPreviewProps {
    src: string | File | null;
    alt: string;
    className?: string;
    onClick?: (event: React.MouseEvent<HTMLImageElement>) => void;
}


export function ImageUploadPreview({ src, alt, className, onClick }: ImageUploadPreviewProps) {
    const displayUrl = useDisplayUrl(src);

    if (!displayUrl) return null;

    return (
        <img src={displayUrl} alt={alt} className={className} onClick={onClick} />
    );
}


export type ImageUploadContainerRenderProps = {
    open: () => void;
    getInputProps: () => any;
    getRootProps: () => any;
    isDragActive: boolean;
};

export type ImageUploadContainerProps = {
    className?: string;
    onFileSelected: (file: File) => void;
    render: (props: ImageUploadContainerRenderProps) => React.ReactNode;
    accept?: Record<string, string[]>;
    maxSize?: number;
}

export function ImageUploadContainer(props: ImageUploadContainerProps) {
    const onFileDrop = (acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (!file) return;
        props.onFileSelected(file);
    };
    const { getInputProps, getRootProps, isDragActive, open } = useDropzone({
        onDrop: onFileDrop,
        maxFiles: 1,
        multiple: false,
        accept: props.accept,
        maxSize: props.maxSize,
    });
    return props.render({ open, getInputProps, getRootProps, isDragActive });
}
