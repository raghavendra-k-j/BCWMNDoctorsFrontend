import { Button } from "@/ui/components/button"
import { ButtonGroup } from "@/ui/components/button-group"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle
} from "@/ui/components/dialog"
import { TooltipView } from "@/ui/components/tooltip/tooltip"
import { VisuallyHidden } from "@radix-ui/react-visually-hidden"
import { Check, RefreshCw, RotateCcw, RotateCw, ZoomIn, ZoomOut } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { Cropper, type CropperRef } from "react-advanced-cropper"
import "react-advanced-cropper/dist/style.css"

export interface ImageCropperDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    image: File | string
    aspectRatio?: number
    onCropComplete: (blob: Blob) => void
}

export function ImageCropperDialog({
    open,
    onOpenChange,
    image,
    aspectRatio = 1,
    onCropComplete,
}: ImageCropperDialogProps) {
    const cropperRef = useRef<CropperRef>(null);
    const [isCropping, setIsCropping] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);

    useEffect(() => {
        if (open) {
            setErrorMessage(null)
        }
    }, [open]);

    useEffect(() => {
        if (image) {
            if (image instanceof File) {
                const url = URL.createObjectURL(image)
                setImageUrl(url)
                return () => {
                    URL.revokeObjectURL(url)
                }
            } else {
                setImageUrl(image)
            }
        }
    }, [image]);

    const handleDone = async () => {
        if (cropperRef.current) {
            setErrorMessage(null)
            setIsCropping(true)
            try {
                const canvas = cropperRef.current.getCanvas()
                if (canvas) {
                    canvas.toBlob(
                        (blob) => {
                            if (blob) {
                                onCropComplete(blob)
                                onOpenChange(false)
                            }
                            setIsCropping(false)
                        },
                        "image/jpeg",
                        0.9
                    )
                } else {
                    setIsCropping(false)
                }
            } catch (error) {
                console.error("Failed to crop image:", error)
                setErrorMessage("Oops! Something went wrong while cropping your image. Please try again.")
                setIsCropping(false)
            }
        }
    }

    const handleCancel = () => {
        onOpenChange(false)
    }

    const handleRotateLeft = () => {
        cropperRef.current?.rotateImage(-90)
    }

    const handleRotateRight = () => {
        cropperRef.current?.rotateImage(90)
    }

    const handleZoomIn = () => {
        cropperRef.current?.zoomImage(1.1)
    }

    const handleZoomOut = () => {
        cropperRef.current?.zoomImage(0.9)
    }

    const handleResetZoom = () => {
        cropperRef.current?.reset()
    }
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="w-full max-w-xl p-4 h-full max-h-[400px] flex flex-col"
                onOpenAutoFocus={(e) => e.preventDefault()}
            >
                <VisuallyHidden>
                    <DialogHeader>
                        <DialogTitle>Crop Image</DialogTitle>
                        <DialogDescription>Adjust the image cropping area and click Done when satisfied.</DialogDescription>
                    </DialogHeader>
                </VisuallyHidden>
                <div className="flex-1 min-h-0 border border-default rounded overflow-hidden relative">
                    <Cropper
                        ref={cropperRef}
                        src={imageUrl || ""}
                        className="w-full h-full"
                        style={{ maxHeight: "100%" }}
                        stencilProps={{
                            aspectRatio,
                            movable: true,
                            resizable: true,
                        }}
                        backgroundWrapperProps={{
                            move: true,
                            scaleImage: true,
                        }}
                    />
                </div>
                {errorMessage && (
                    <div className="border border-destructive text-destructive text-sm p-2 rounded line-clamp-2">
                        {errorMessage}
                    </div>
                )}

                <div className="flex flex-col gap-2 sm:flex-row sm:justify-between sm:items-center">
                    <div className="flex flex-row items-center justify-center gap-2 sm:justify-start">
                        <ButtonGroup>
                            <TooltipView trigger={
                                <Button onClick={handleZoomOut} variant="outline" size="icon" disabled={isCropping}>
                                    <ZoomOut className="size-4" />
                                </Button>
                            } content="Zoom Out" />
                            <TooltipView trigger={
                                <Button onClick={handleZoomIn} variant="outline" size="icon" disabled={isCropping}>
                                    <ZoomIn className="size-4" />
                                </Button>
                            } content="Zoom In" />
                        </ButtonGroup>
                        <ButtonGroup>
                            <TooltipView trigger={
                                <Button onClick={handleRotateLeft} variant="outline" size="icon" disabled={isCropping}>
                                    <RotateCcw className="size-4" />
                                </Button>
                            } content="Rotate Left" />
                            <TooltipView trigger={
                                <Button onClick={handleRotateRight} variant="outline" size="icon" disabled={isCropping}>
                                    <RotateCw className="size-4" />
                                </Button>
                            } content="Rotate Right" />
                        </ButtonGroup>
                        <TooltipView trigger={
                            <Button onClick={handleResetZoom} variant="outline" size="icon" disabled={isCropping}>
                                <RefreshCw className="size-4" />
                            </Button>
                        } content="Reset Image" />
                    </div>
                    <div className="flex flex-row justify-center gap-2 sm:justify-end">
                        <Button className="flex-1 sm:flex-none" variant="outline" onClick={handleCancel} disabled={isCropping}>
                            Cancel
                        </Button>
                        <Button className="flex-1 sm:flex-none" onClick={handleDone} loading={isCropping}>
                            Done
                            <Check className="size-4" />
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}