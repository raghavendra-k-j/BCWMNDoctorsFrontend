"use client"

import { useState, useRef } from "react"
import { Cropper, type CropperRef } from "react-advanced-cropper"
import "react-advanced-cropper/dist/style.css"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/ui/components/dialog"
import { Button } from "@/ui/components/button"
import { Upload, RotateCw, ZoomIn, ZoomOut } from "lucide-react"

export interface ProfilePhotoUploadDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onUpload: (croppedImage: Blob) => Promise<void>
  currentPhotoUrl?: string | null
}

export function ProfilePhotoUploadDialog({
  open,
  onOpenChange,
  onUpload,
  currentPhotoUrl,
}: ProfilePhotoUploadDialogProps) {
  const [image, setImage] = useState<string | null>(currentPhotoUrl || null)
  const [uploading, setUploading] = useState(false)
  const cropperRef = useRef<CropperRef>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = () => {
        setImage(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRotate = () => {
    if (cropperRef.current) {
      cropperRef.current.rotateImage(90)
    }
  }

  const handleZoomIn = () => {
    if (cropperRef.current) {
      cropperRef.current.zoomImage(1.2)
    }
  }

  const handleZoomOut = () => {
    if (cropperRef.current) {
      cropperRef.current.zoomImage(0.8)
    }
  }

  const handleUpload = async () => {
    if (!cropperRef.current) return

    const canvas = cropperRef.current.getCanvas()
    if (!canvas) return

    try {
      setUploading(true)

      // Convert canvas to blob
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (blob) {
            resolve(blob)
          } else {
            reject(new Error("Failed to create blob"))
          }
        }, "image/jpeg", 0.9)
      })

      await onUpload(blob)
      onOpenChange(false)
      setImage(null)
    } catch (error) {
      console.error("Upload failed:", error)
    } finally {
      setUploading(false)
    }
  }

  const handleClose = () => {
    setImage(null)
    onOpenChange(false)
  }

  return (

    

    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Upload Profile Photo</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {/* File Input */}
          {!image && (
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-neutral-300 rounded-lg p-12 hover:border-primary transition-colors">
              <Upload className="size-12 text-neutral-400 mb-4" />
              <p className="text-sm text-muted-foreground mb-4">
                Click to select an image or drag and drop
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                Select Image
              </Button>
            </div>
          )}

          {/* Cropper */}
          {image && (
            <div className="space-y-4">
              <div className="relative bg-neutral-100 rounded-lg overflow-hidden" style={{ height: "400px" }}>
                <Cropper
                  ref={cropperRef}
                  src={image}
                  className="cropper"
                  stencilProps={{
                    aspectRatio: 1,
                    movable: true,
                    resizable: true,
                  }}
                  backgroundWrapperProps={{
                    scaleImage: true,
                  }}
                />
              </div>

              {/* Cropper Controls */}
              <div className="flex items-center justify-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleRotate}
                  disabled={uploading}
                >
                  <RotateCw className="size-4" />
                  Rotate
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleZoomIn}
                  disabled={uploading}
                >
                  <ZoomIn className="size-4" />
                  Zoom In
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleZoomOut}
                  disabled={uploading}
                >
                  <ZoomOut className="size-4" />
                  Zoom Out
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setImage(null)
                    if (fileInputRef.current) {
                      fileInputRef.current.value = ""
                    }
                  }}
                  disabled={uploading}
                >
                  Change Image
                </Button>
              </div>
            </div>
          )}
        </div>  
          
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={uploading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleUpload}
            disabled={!image || uploading}
            loading={uploading}
          >
            {uploading ? "Uploading..." : "Upload Photo"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
