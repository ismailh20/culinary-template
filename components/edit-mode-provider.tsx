"use client"

import type React from "react"

import { createContext, useContext, useState, type ReactNode } from "react"

interface EditableContent {
  [key: string]: string
}

interface TypographySettings {
  fontFamily?: string
  fontSize?: string
  fontWeight?: string
  lineHeight?: string
  letterSpacing?: string
  textAlign?: string
  fontStyle?: string
  textDecoration?: string
  color?: string
  backgroundColor?: string
  marginTop?: string
  marginBottom?: string
  marginLeft?: string
  marginRight?: string
  paddingTop?: string
  paddingBottom?: string
  paddingLeft?: string
  paddingRight?: string
  dropCap?: boolean
  customClass?: string
}

interface BackgroundSettings {
  backgroundColor?: string
  opacity?: string
  gradient?: string
}

interface TypographyStore {
  [key: string]: TypographySettings
}

interface BackgroundStore {
  [key: string]: BackgroundSettings
}

interface EditModeContextType {
  isEditMode: boolean
  toggleEditMode: () => void
  editableContent: EditableContent
  updateContent: (key: string, value: string) => void
  openEditor: (key: string, currentValue: string) => void
  closeEditor: () => void
  currentEditKey: string | null
  currentEditValue: string
  setCurrentEditValue: (value: string) => void
  typographySettings: TypographyStore
  updateTypography: (key: string, settings: TypographySettings) => void
  getTypographyStyles: (key: string) => React.CSSProperties
  backgroundSettings: BackgroundStore
  updateBackground: (key: string, settings: BackgroundSettings) => void
}

const EditModeContext = createContext<EditModeContextType | undefined>(undefined)

const defaultContent: EditableContent = {
  // Hero Section
  // "hero.title": "Festival Kuliner Nusantara 2024",
  // "hero.description":
  //   "Nikmati kelezatan kuliner tradisional Indonesia yang dipersembahkan oleh chef-chef terbaik nusantara dalam satu tempat yang menakjubkan.",
  // "hero.date": "15-17 Desember 2024",
  // "hero.location": "Jakarta Convention Center",
  // "hero.button": "Pesan Tiket Sekarang",

  // Guest Stars Section
  "guests.title": "Chef Bintang Tamu",
  "guests.description":
    "Bertemu dengan para chef terbaik Indonesia yang akan memukau Anda dengan keahlian kuliner mereka",
  "guests.chef1.name": "Chef Renatta Moeloek",
  "guests.chef1.category": "Professional Traditional Food",
  "guests.chef1.day": "Hari 1",
  "guests.chef1.stage": "Main Stage",
  "guests.chef1.time": "14:00 - 16:00",
  "guests.chef2.name": "Chef Arnold Poernomo",
  "guests.chef2.category": "Modern Indonesian Cuisine",
  "guests.chef2.day": "Hari 2",
  "guests.chef2.stage": "Culinary Theater",
  "guests.chef2.time": "10:00 - 12:00",
  "guests.chef3.name": "Chef Bara Pattiradjawane",
  "guests.chef3.category": "Professional Traditional Food",
  "guests.chef3.day": "Hari 3",
  "guests.chef3.stage": "Heritage Kitchen",
  "guests.chef3.time": "16:00 - 18:00",

  // Venue Section
  "venue.title": "Informasi Venue",
  "venue.description": "Lokasi strategis dengan fasilitas lengkap untuk pengalaman festival yang tak terlupakan",
  "venue.address.title": "Alamat Lengkap",
  "venue.capacity.title": "Kapasitas Venue",
  "venue.facilities.title": "Fasilitas Tersedia",
  "venue.facility1.title": "Valet Parking",
  "venue.facility2.title": "Food Court",
  "venue.facility3.title": "VIP Lounge",
}

export function EditModeProvider({ children }: { children: ReactNode }) {
  const [isEditMode, setIsEditMode] = useState(false)
  const [editableContent, setEditableContent] = useState<EditableContent>(defaultContent)
  const [currentEditKey, setCurrentEditKey] = useState<string | null>(null)
  const [currentEditValue, setCurrentEditValue] = useState("")
  const [typographySettings, setTypographySettings] = useState<TypographyStore>({})
  const [backgroundSettings, setBackgroundSettings] = useState<BackgroundStore>({})

  const toggleEditMode = () => {
    setIsEditMode(!isEditMode)
    if (currentEditKey) {
      closeEditor()
    }
  }

  const updateContent = (key: string, value: string) => {
    setEditableContent((prev) => ({
      ...prev,
      [key]: value,
    }))
  }

  const openEditor = (key: string, currentValue: string) => {
    setCurrentEditKey(key)
    setCurrentEditValue(currentValue)
  }

  const closeEditor = () => {
    setCurrentEditKey(null)
    setCurrentEditValue("")
  }

  const updateTypography = (key: string, settings: TypographySettings) => {
    setTypographySettings((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...settings },
    }))
  }

  const getTypographyStyles = (key: string): React.CSSProperties => {
    const settings = typographySettings[key]
    if (!settings) return {}

    const styles: React.CSSProperties = {}

    if (settings.fontFamily) {
      switch (settings.fontFamily) {
        case "font-sans":
          styles.fontFamily =
            'ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"'
          break
        case "font-serif":
          styles.fontFamily = 'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif'
          break
        case "font-mono":
          styles.fontFamily = 'ui-monospace, SFMono-Regular, "SF Mono", Consolas, "Liberation Mono", Menlo, monospace'
          break
        default:
          styles.fontFamily = settings.fontFamily
      }
    }

    if (settings.fontSize) styles.fontSize = settings.fontSize
    if (settings.fontWeight) styles.fontWeight = settings.fontWeight
    if (settings.lineHeight) styles.lineHeight = settings.lineHeight
    if (settings.letterSpacing) styles.letterSpacing = settings.letterSpacing
    if (settings.textAlign) styles.textAlign = settings.textAlign as any
    if (settings.fontStyle) styles.fontStyle = settings.fontStyle as any
    if (settings.textDecoration) styles.textDecoration = settings.textDecoration
    if (settings.color) styles.color = settings.color
    if (settings.backgroundColor) styles.backgroundColor = settings.backgroundColor
    if (settings.marginTop) styles.marginTop = settings.marginTop
    if (settings.marginBottom) styles.marginBottom = settings.marginBottom
    if (settings.marginLeft) styles.marginLeft = settings.marginLeft
    if (settings.marginRight) styles.marginRight = settings.marginRight
    if (settings.paddingTop) styles.paddingTop = settings.paddingTop
    if (settings.paddingBottom) styles.paddingBottom = settings.paddingBottom
    if (settings.paddingLeft) styles.paddingLeft = settings.paddingLeft
    if (settings.paddingRight) styles.paddingRight = settings.paddingRight

    return styles
  }

  const updateBackground = (key: string, settings: BackgroundSettings) => {
    setBackgroundSettings((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...settings },
    }))
  }

  return (
    <EditModeContext.Provider
      value={{
        isEditMode,
        toggleEditMode,
        editableContent,
        updateContent,
        openEditor,
        closeEditor,
        currentEditKey,
        currentEditValue,
        setCurrentEditValue,
        typographySettings,
        updateTypography,
        getTypographyStyles,
        backgroundSettings,
        updateBackground,
      }}
    >
      {children}
    </EditModeContext.Provider>
  )
}

export function useEditMode() {
  const context = useContext(EditModeContext)
  if (context === undefined) {
    throw new Error("useEditMode must be used within an EditModeProvider")
  }
  return context
}
