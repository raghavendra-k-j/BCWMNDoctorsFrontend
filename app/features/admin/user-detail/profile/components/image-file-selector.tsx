import { Button } from "@/ui/components/button"
import { Upload } from "lucide-react"
import { useRef } from "react"

export interface ImageFileSelectorProps {
  onFileSelect: (file: File) => void
  accept?: string
}

export function ImageFileSelector({
  onFileSelect,
  accept = "image/*",
}: ImageFileSelectorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onFileSelect(file)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="flex flex-col items-center justify-center border-2 border-dashed border-neutral-300 rounded-lg p-12 hover:border-primary transition-colors">
      <Upload className="size-12 text-neutral-400 mb-4" />
      <p className="text-sm text-secondary mb-4">
        Click to select an image or drag and drop
      </p>
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
        aria-label="Select image file"
      />
      <Button type="button" variant="outline" onClick={handleClick}>
        Select Image
      </Button>
    </div>
  )
}
