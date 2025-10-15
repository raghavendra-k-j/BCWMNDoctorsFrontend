"use client"

import { useState, useRef } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/ui/components/dialog"
import { Button } from "@/ui/components/button"
import { ImageCropper, type ImageCropperRef } from "./image-cropper"
import { ImageCropperControls } from "./image-cropper-controls"
import { ImageFileSelector } from "./image-file-selector"

export interface PhotoUploadDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onUpload: (croppedImage: Blob) => Promise<void>
  currentPhotoUrl?: string | null
  title?: string
  uploadButtonText?: string
}

export function PhotoUploadDialog({
  open,
  onOpenChange,
  onUpload,
  currentPhotoUrl,
  title = "Upload Profile Photo",
  uploadButtonText = "Upload Photo",
}: PhotoUploadDialogProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const cropperRef = useRef<ImageCropperRef>(null)

  const handleFileSelect = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      setSelectedImage(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleRotate = () => {
    cropperRef.current?.rotateImage(90)
  }

  const handleZoomIn = () => {
    cropperRef.current?.zoomImage(1.2)
  }

  const handleZoomOut = () => {
    cropperRef.current?.zoomImage(0.8)
  }

  const handleChangeImage = () => {
    setSelectedImage(null)
  }

  const handleUpload = async () => {
    if (!cropperRef.current) return

    try {
      setIsUploading(true)
      const blob = await cropperRef.current.getCroppedBlob()
      await onUpload(blob)
      handleClose()
    } catch (error) {
      throw error
    } finally {
      setIsUploading(false)
    }
  }

  const handleClose = () => {
    setSelectedImage(null)
    setIsUploading(false)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto py-4">
          {!selectedImage && (
            <ImageFileSelector onFileSelect={handleFileSelect} />
          )}

          {selectedImage && (
            <div className="space-y-4">
              <div
                className="relative bg-neutral-100 rounded-lg overflow-hidden"
                style={{ height: "min(400px, 50vh)" }}
              >
                <ImageCropper
                  ref={cropperRef}
                  image={selectedImage}
                  aspectRatio={1}
                  className="w-full h-full"
                />
              </div>

              <ImageCropperControls
                onRotate={handleRotate}
                onZoomIn={handleZoomIn}
                onZoomOut={handleZoomOut}
                onChangeImage={handleChangeImage}
                disabled={isUploading}
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isUploading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleUpload}
            disabled={!selectedImage || isUploading}
            loading={isUploading}
          >
            {isUploading ? "Uploading..." : uploadButtonText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
