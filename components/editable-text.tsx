"use client"

import type React from "react"
import { useEditMode } from "./edit-mode-provider"
import { cn } from "@/lib/utils"
import type { JSX } from "react/jsx-runtime" // Declare the JSX variable

interface EditableTextProps {
  id?: string
  contentKey?: string
  defaultValue?: string
  className?: string
  children?: React.ReactNode
  as?: keyof JSX.IntrinsicElements | React.ComponentType<any>
  [key: string]: any // Allow additional props like htmlFor
}

export function EditableText({
  id,
  contentKey,
  defaultValue,
  className,
  children,
  as: Component = "span",
  ...props
}: EditableTextProps) {
  const { isEditMode, editableContent, openEditor, getTypographyStyles, typographySettings } = useEditMode()

  const key = id || contentKey || ""
  const content = editableContent[key] || defaultValue || children || ""

  const typographyStyles = getTypographyStyles(key)
  const settings = typographySettings[key]

  const handleClick = () => {
    if (isEditMode) {
      openEditor(key, content.toString())
    }
  }

  const dropCapClass = settings?.dropCap
    ? "first-letter:text-6xl first-letter:font-bold first-letter:float-left first-letter:mr-2 first-letter:mt-1"
    : ""
  const customClass = settings?.customClass || ""

  return (
    <Component
      className={cn(
        className,
        dropCapClass,
        customClass,
        isEditMode &&
          "cursor-pointer hover:outline hover:outline-2 hover:outline-yellow-400 transition-all duration-200 rounded px-1",
      )}
      style={typographyStyles}
      data-edit-key={key}
      onClick={handleClick}
      {...props}
    >
      {content}
    </Component>
  )
}
