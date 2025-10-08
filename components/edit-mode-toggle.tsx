"use client"

import { useEditMode } from "./edit-mode-provider"
import { Button } from "@/components/ui/button"
import { Edit3, Eye } from "lucide-react"

export function EditModeToggle() {
  const { isEditMode, toggleEditMode } = useEditMode()

  return (
    <div className="fixed top-4 right-4 z-50">
      <Button
        onClick={toggleEditMode}
        variant={isEditMode ? "default" : "outline"}
        size="sm"
        className="flex items-center gap-2"
      >
        {isEditMode ? (
          <>
            <Eye className="w-4 h-4" />
            Preview
          </>
        ) : (
          <>
            <Edit3 className="w-4 h-4" />
            Edit Mode
          </>
        )}
      </Button>
    </div>
  )
}
