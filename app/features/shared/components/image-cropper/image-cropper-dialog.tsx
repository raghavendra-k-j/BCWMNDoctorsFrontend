import { Button } from "@/ui/components/button"
import { ButtonGroup } from "@/ui/components/button-group"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle
} from "@/ui/components/dialog"
import { VisuallyHidden } from "@radix-ui/react-visually-hidden"
import { Check, RotateCcw, RotateCw, ZoomIn, ZoomOut } from "lucide-react"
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
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="w-full max-w-xl p-4 h-full max-h-[400px] flex flex-col"
            >
                <VisuallyHidden>
                    <DialogHeader>
                        <DialogTitle>Crop Image</DialogTitle>
                        <DialogDescription>Adjust the image cropping area and click Done when satisfied.</DialogDescription>
                    </DialogHeader>
                </VisuallyHidden>
                <div className="flex-1 border border-default rounded overflow-hidden">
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

                <div className="flex flex-row justify-between items-center">
                    <ButtonGroup>
                        <Button onClick={handleZoomOut} variant="outline" size="icon" title="Zoom Out" disabled={isCropping}>
                            <ZoomOut className="size-4" />
                        </Button>
                        <Button onClick={handleZoomIn} variant="outline" size="icon" title="Zoom In" disabled={isCropping}>
                            <ZoomIn className="size-4" />
                        </Button>
                        <Button onClick={handleRotateLeft} variant="outline" size="icon" title="Rotate Left" disabled={isCropping}>
                            <RotateCcw className="size-4" />
                        </Button>
                        <Button onClick={handleRotateRight} variant="outline" size="icon" title="Rotate Right" disabled={isCropping}>
                            <RotateCw className="size-4" />
                        </Button>
                    </ButtonGroup>
                    <div className="flex flex-row gap-2">
                        <Button variant="outline" onClick={handleCancel} disabled={isCropping}>
                            Cancel
                        </Button>
                        <Button onClick={handleDone} loading={isCropping}>
                            Done
                            <Check className="size-4" />
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}