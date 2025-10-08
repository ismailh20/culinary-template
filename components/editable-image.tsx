"use client"

import type React from "react"

import { useState, useRef } from "react"
import { useEditMode } from "./edit-mode-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Edit, Upload, ImageIcon } from "lucide-react"

interface EditableImageProps {
  src: string
  alt: string
  className?: string
  id: string
}

export function EditableImage({ src, alt, className, id }: EditableImageProps) {
  const { isEditMode, updateContent, content } = useEditMode()
  const [isOpen, setIsOpen] = useState(false)
  const [newImageUrl, setNewImageUrl] = useState("")
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const currentSrc = (content && content[`image-${id}`]) || src

  const handleSave = () => {
    if (newImageUrl.trim()) {
      updateContent(`image-${id}`, newImageUrl.trim())
      setNewImageUrl("")
      setIsOpen(false)
    }
  }

  const handleFileUpload = (file: File) => {
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        updateContent(`image-${id}`, result)
        setIsOpen(false)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      handleFileUpload(files[0])
    }
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFileUpload(files[0])
    }
  }

  if (!isEditMode) {
    return <img src={currentSrc || "/placeholder.svg"} alt={alt} className={className} />
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <div className="relative group cursor-pointer">
          <img src={currentSrc || "/placeholder.svg"} alt={alt} className={className} />
          <div className="absolute inset-0 bg-yellow-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
            <div className="bg-yellow-500 text-white px-3 py-1 rounded-md text-sm font-medium flex items-center gap-2">
              <Edit className="w-4 h-4" />
              Edit Gambar
            </div>
          </div>
        </div>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Gambar</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
              isDragging ? "border-primary bg-primary/5" : "border-gray-300 hover:border-primary/50"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <ImageIcon className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p className="text-sm text-gray-600 mb-2">Drag & drop gambar di sini atau</p>
            <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="mb-2">
              <Upload className="w-4 h-4 mr-2" />
              Pilih File
            </Button>
            <p className="text-xs text-gray-500">Mendukung: JPG, PNG, GIF (Max 10MB)</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileInputChange}
              className="hidden"
            />
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Atau</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="image-url">URL Gambar</Label>
            <Input
              id="image-url"
              placeholder="Masukkan URL gambar..."
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
            />
          </div>

          <div className="text-sm text-muted-foreground">
            <p>URL saat ini: {currentSrc}</p>
          </div>

          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={!newImageUrl.trim()} className="flex-1">
              <Upload className="w-4 h-4 mr-2" />
              Simpan URL
            </Button>
            <Button variant="outline" onClick={() => setIsOpen(false)} className="flex-1">
              Batal
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
