"use client"

import { useEditMode } from "./edit-mode-provider"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { useState, useEffect } from "react"

export function EditModal() {
  const {
    currentEditKey,
    currentEditValue,
    setCurrentEditValue,
    updateContent,
    closeEditor,
    typographySettings,
    updateTypography,
    backgroundSettings,
    updateBackground,
  } = useEditMode()

  const [tempTypography, setTempTypography] = useState(() => {
    return currentEditKey ? typographySettings[currentEditKey] || {} : {}
  })

  const [tempBackground, setTempBackground] = useState(() => {
    return currentEditKey ? backgroundSettings[currentEditKey] || {} : {}
  })

  useEffect(() => {
    if (currentEditKey) {
      const currentTypographySettings = typographySettings[currentEditKey] || {}
      const currentBackgroundSettings = backgroundSettings[currentEditKey] || {}

      setTempTypography(currentTypographySettings)
      setTempBackground(currentBackgroundSettings)
    }
  }, [currentEditKey, typographySettings, backgroundSettings])

  const handleSave = () => {
    if (currentEditKey) {
      updateContent(currentEditKey, currentEditValue)
      updateTypography(currentEditKey, tempTypography)
      updateBackground(currentEditKey, tempBackground)
      closeEditor()
    }
  }

  const handleCancel = () => {
    closeEditor()
  }

  const updateTempTypography = (key: string, value: string | boolean) => {
    setTempTypography((prev) => ({ ...prev, [key]: value }))
  }

  const updateTempBackground = (key: string, value: string) => {
    setTempBackground((prev) => ({ ...prev, [key]: value }))
  }

  const getCurrentValue = (key: string, defaultVal: string) => {
    const currentValue = tempTypography[key]
    if (currentValue) return currentValue

    if (currentEditKey && typeof window !== "undefined") {
      const element = document.querySelector(`[data-edit-key="${currentEditKey}"]`)
      if (element) {
        const computedStyle = window.getComputedStyle(element)
        const className = element.className

        switch (key) {
          case "fontFamily":
            const fontFamily = computedStyle.fontFamily.toLowerCase()
            if (fontFamily.includes("ui-sans-serif") || fontFamily.includes("system-ui")) return "font-sans"
            if (fontFamily.includes("ui-serif") || fontFamily.includes("georgia")) return "font-serif"
            if (fontFamily.includes("ui-monospace") || fontFamily.includes("menlo")) return "font-mono"
            return "font-sans"
          case "fontSize":
            if (className.includes("text-xs")) return "0.75rem"
            if (className.includes("text-sm")) return "0.875rem"
            if (className.includes("text-base")) return "1rem"
            if (className.includes("text-lg")) return "1.125rem"
            if (className.includes("text-xl") && !className.includes("text-2xl") && !className.includes("text-3xl"))
              return "1.25rem"
            if (className.includes("text-2xl")) return "1.5rem"
            if (className.includes("text-3xl")) return "1.875rem"
            if (className.includes("text-4xl")) return "2.25rem"
            if (className.includes("text-5xl")) return "3rem"
            if (className.includes("text-6xl")) return "3.75rem"
            if (className.includes("text-7xl")) return "4.5rem"
            if (className.includes("text-8xl")) return "6rem"
            if (className.includes("text-9xl")) return "8rem"

            const fontSize = computedStyle.fontSize
            const pxValue = Number.parseFloat(fontSize)
            if (pxValue <= 12) return "0.75rem"
            if (pxValue <= 14) return "0.875rem"
            if (pxValue <= 16) return "1rem"
            if (pxValue <= 18) return "1.125rem"
            if (pxValue <= 20) return "1.25rem"
            if (pxValue <= 24) return "1.5rem"
            if (pxValue <= 30) return "1.875rem"
            if (pxValue <= 36) return "2.25rem"
            if (pxValue <= 48) return "3rem"
            if (pxValue <= 60) return "3.75rem"
            if (pxValue <= 72) return "4.5rem"
            if (pxValue <= 96) return "6rem"
            return fontSize
          case "fontWeight":
            if (className.includes("font-thin")) return "100"
            if (className.includes("font-extralight")) return "200"
            if (className.includes("font-light")) return "300"
            if (className.includes("font-normal")) return "400"
            if (className.includes("font-medium")) return "500"
            if (className.includes("font-semibold")) return "600"
            if (className.includes("font-bold")) return "700"
            if (className.includes("font-extrabold")) return "800"
            if (className.includes("font-black")) return "900"
            return computedStyle.fontWeight
          case "textAlign":
            return computedStyle.textAlign
          case "lineHeight":
            const lineHeight = computedStyle.lineHeight
            if (lineHeight === "normal") return "1.5"
            return lineHeight
          case "letterSpacing":
            const letterSpacing = computedStyle.letterSpacing
            if (letterSpacing === "normal") return "0"
            return letterSpacing
          case "color":
            const color = computedStyle.color
            if (color.startsWith("rgb")) {
              const rgb = color.match(/\d+/g)
              if (rgb) {
                const hex = "#" + rgb.map((x) => Number.parseInt(x).toString(16).padStart(2, "0")).join("")
                return hex
              }
            }
            return color
          case "backgroundColor":
            const bgColor = computedStyle.backgroundColor
            if (bgColor === "rgba(0, 0, 0, 0)" || bgColor === "transparent") return "#ffffff"
            if (bgColor.startsWith("rgb")) {
              const rgb = bgColor.match(/\d+/g)
              if (rgb) {
                const hex = "#" + rgb.map((x) => Number.parseInt(x).toString(16).padStart(2, "0")).join("")
                return hex
              }
            }
            return bgColor
          case "fontStyle":
            return computedStyle.fontStyle
          case "textDecoration":
            return computedStyle.textDecoration.includes("underline")
              ? "underline"
              : computedStyle.textDecoration.includes("line-through")
                ? "line-through"
                : "none"
          case "marginTop":
          case "marginRight":
          case "marginBottom":
          case "marginLeft":
          case "paddingTop":
          case "paddingRight":
          case "paddingBottom":
          case "paddingLeft":
            return computedStyle[key as any]
          case "customClass":
            return element.className
        }
      }
    }

    return defaultVal
  }

  const getFontSizeDisplayValue = () => {
    const currentSize = getCurrentValue("fontSize", "1rem")
    if (currentSize.includes("rem")) {
      const remValue = Number.parseFloat(currentSize)
      const pxValue = Math.round(remValue * 16)
      return `${currentSize} (${pxValue}px)`
    }
    return currentSize
  }

  const removePxSuffix = (value: string) => {
    return value ? value.replace("px", "") : ""
  }

  const isMultiline = currentEditValue.includes("\n") || currentEditValue.length > 100

  const getCSSCustomProperty = (property: string) => {
    if (typeof window !== "undefined") {
      return getComputedStyle(document.documentElement).getPropertyValue(property).trim()
    }
    return ""
  }

  const primaryColor = getCSSCustomProperty("--primary") || "#059669"
  const primaryForeground = getCSSCustomProperty("--primary-foreground") || "#ffffff"

  return (
    <Dialog open={!!currentEditKey} onOpenChange={handleCancel}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Content & Styling</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="content" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="content">Konten</TabsTrigger>
            <TabsTrigger value="typography">Tipografi</TabsTrigger>
            <TabsTrigger value="background">Background</TabsTrigger>
          </TabsList>

          <TabsContent value="content" className="space-y-4">
            <div>
              <Label htmlFor="content" className="text-sm font-medium">
                Content Key: {currentEditKey}
              </Label>
            </div>

            <div>
              {isMultiline ? (
                <Textarea
                  id="content"
                  value={currentEditValue}
                  onChange={(e) => setCurrentEditValue(e.target.value)}
                  rows={6}
                  className="w-full"
                />
              ) : (
                <Input
                  id="content"
                  value={currentEditValue}
                  onChange={(e) => setCurrentEditValue(e.target.value)}
                  className="w-full"
                />
              )}
            </div>
          </TabsContent>

          <TabsContent value="typography" className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold">Font Properties</h3>
                <Separator className="flex-1" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Font Family</Label>
                  <Select
                    value={getCurrentValue("fontFamily", "font-sans")}
                    onValueChange={(value) => updateTempTypography("fontFamily", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="font-sans">Sans Serif</SelectItem>
                      <SelectItem value="font-serif">Serif</SelectItem>
                      <SelectItem value="font-mono">Monospace</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    Font Size
                    <span className="text-xs text-muted-foreground ml-2">Current: {getFontSizeDisplayValue()}</span>
                  </Label>
                  <div className="space-y-2">
                    <Select
                      value={getCurrentValue("fontSize", "1rem")}
                      onValueChange={(value) => updateTempTypography("fontSize", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0.75rem">Small - 12px</SelectItem>
                        <SelectItem value="0.875rem">Medium - 14px</SelectItem>
                        <SelectItem value="1rem">Base - 16px</SelectItem>
                        <SelectItem value="1.125rem">Large - 18px</SelectItem>
                        <SelectItem value="1.25rem">XL - 20px</SelectItem>
                        <SelectItem value="1.5rem">2XL - 24px</SelectItem>
                        <SelectItem value="1.875rem">3XL - 30px</SelectItem>
                        <SelectItem value="2.25rem">4XL - 36px</SelectItem>
                        <SelectItem value="3rem">5XL - 48px</SelectItem>
                        <SelectItem value="3.75rem">6XL - 60px</SelectItem>
                        <SelectItem value="4.5rem">7XL - 72px</SelectItem>
                        <SelectItem value="6rem">8XL - 96px</SelectItem>
                        <SelectItem value="8rem">9XL - 128px</SelectItem>
                        <SelectItem value="custom">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                    {getCurrentValue("fontSize", "1rem") === "custom" && (
                      <Input
                        placeholder="Custom size (e.g., 2.5rem or 40px)"
                        value={tempTypography.customFontSize || ""}
                        onChange={(e) => {
                          updateTempTypography("customFontSize", e.target.value)
                          updateTempTypography("fontSize", e.target.value)
                        }}
                      />
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    Font Weight
                    <span className="text-xs text-muted-foreground ml-2">
                      Current: {getCurrentValue("fontWeight", "400")}
                    </span>
                  </Label>
                  <Select
                    value={getCurrentValue("fontWeight", "400")}
                    onValueChange={(value) => updateTempTypography("fontWeight", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="100">Thin (100)</SelectItem>
                      <SelectItem value="200">Extra Light (200)</SelectItem>
                      <SelectItem value="300">Light (300)</SelectItem>
                      <SelectItem value="400">Normal (400)</SelectItem>
                      <SelectItem value="500">Medium (500)</SelectItem>
                      <SelectItem value="600">Semibold (600)</SelectItem>
                      <SelectItem value="700">Bold (700)</SelectItem>
                      <SelectItem value="800">Extra Bold (800)</SelectItem>
                      <SelectItem value="900">Black (900)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold">Text Layout</h3>
                <Separator className="flex-1" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Text Alignment</Label>
                  <Select
                    value={getCurrentValue("textAlign", "left")}
                    onValueChange={(value) => updateTempTypography("textAlign", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="left">Kiri</SelectItem>
                      <SelectItem value="center">Tengah</SelectItem>
                      <SelectItem value="right">Kanan</SelectItem>
                      <SelectItem value="justify">Justify</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    Line Height
                    <span className="text-xs text-muted-foreground ml-2">
                      Current: {getCurrentValue("lineHeight", "1.5")}
                    </span>
                  </Label>
                  <Select
                    value={getCurrentValue("lineHeight", "1.5")}
                    onValueChange={(value) => updateTempTypography("lineHeight", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select line height" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">None (1.0)</SelectItem>
                      <SelectItem value="1.25">Tight (1.25)</SelectItem>
                      <SelectItem value="1.375">Snug (1.375)</SelectItem>
                      <SelectItem value="1.5">Normal (1.5)</SelectItem>
                      <SelectItem value="1.625">Relaxed (1.625)</SelectItem>
                      <SelectItem value="2">Loose (2.0)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Letter Spacing</Label>
                  <Select
                    value={getCurrentValue("letterSpacing", "0")}
                    onValueChange={(value) => updateTempTypography("letterSpacing", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="-0.05em">Tighter</SelectItem>
                      <SelectItem value="-0.025em">Tight</SelectItem>
                      <SelectItem value="0">Normal</SelectItem>
                      <SelectItem value="0.025em">Wide</SelectItem>
                      <SelectItem value="0.05em">Wider</SelectItem>
                      <SelectItem value="0.1em">Widest</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold">Text Style</h3>
                <Separator className="flex-1" />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="italic"
                    checked={tempTypography.fontStyle === "italic"}
                    onCheckedChange={(checked) => updateTempTypography("fontStyle", checked ? "italic" : "normal")}
                    className="border-2 border-gray-300 data-[state=checked]:border-primary"
                  />
                  <Label htmlFor="italic" className="text-sm">
                    Italic
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="underline"
                    checked={tempTypography.textDecoration === "underline"}
                    onCheckedChange={(checked) =>
                      updateTempTypography("textDecoration", checked ? "underline" : "none")
                    }
                    className="border-2 border-gray-300 data-[state=checked]:border-primary"
                  />
                  <Label htmlFor="underline" className="text-sm">
                    Underline
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="strikethrough"
                    checked={tempTypography.textDecoration === "line-through"}
                    onCheckedChange={(checked) =>
                      updateTempTypography("textDecoration", checked ? "line-through" : "none")
                    }
                    className="border-2 border-gray-300 data-[state=checked]:border-primary"
                  />
                  <Label htmlFor="strikethrough" className="text-sm">
                    Strikethrough
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="dropcap"
                    checked={tempTypography.dropCap || false}
                    onCheckedChange={(checked) => updateTempTypography("dropCap", checked)}
                    className="border-2 border-gray-300 data-[state=checked]:border-primary"
                  />
                  <Label htmlFor="dropcap" className="text-sm">
                    Drop Cap
                  </Label>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold">Colors</h3>
                <Separator className="flex-1" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Text Color</Label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      value={getCurrentValue("color", "#000000")}
                      onChange={(e) => updateTempTypography("color", e.target.value)}
                      className="w-16 h-10 p-1 border rounded"
                    />
                    <Input
                      type="text"
                      value={getCurrentValue("color", "#000000")}
                      onChange={(e) => updateTempTypography("color", e.target.value)}
                      placeholder="#000000"
                      className="flex-1"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Background Color</Label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      value={getCurrentValue("backgroundColor", "#ffffff")}
                      onChange={(e) => updateTempTypography("backgroundColor", e.target.value)}
                      className="w-16 h-10 p-1 border rounded"
                    />
                    <Input
                      type="text"
                      value={getCurrentValue("backgroundColor", "#ffffff")}
                      onChange={(e) => updateTempTypography("backgroundColor", e.target.value)}
                      placeholder="#ffffff"
                      className="flex-1"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold">Spacing</h3>
                <Separator className="flex-1" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Margin (px)</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      placeholder="Top"
                      type="number"
                      value={removePxSuffix(getCurrentValue("marginTop", ""))}
                      onChange={(e) => updateTempTypography("marginTop", e.target.value ? e.target.value + "px" : "")}
                    />
                    <Input
                      placeholder="Right"
                      type="number"
                      value={removePxSuffix(getCurrentValue("marginRight", ""))}
                      onChange={(e) => updateTempTypography("marginRight", e.target.value ? e.target.value + "px" : "")}
                    />
                    <Input
                      placeholder="Bottom"
                      type="number"
                      value={removePxSuffix(getCurrentValue("marginBottom", ""))}
                      onChange={(e) =>
                        updateTempTypography("marginBottom", e.target.value ? e.target.value + "px" : "")
                      }
                    />
                    <Input
                      placeholder="Left"
                      type="number"
                      value={removePxSuffix(getCurrentValue("marginLeft", ""))}
                      onChange={(e) => updateTempTypography("marginLeft", e.target.value ? e.target.value + "px" : "")}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-sm font-medium">Padding (px)</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      placeholder="Top"
                      type="number"
                      value={removePxSuffix(getCurrentValue("paddingTop", ""))}
                      onChange={(e) => updateTempTypography("paddingTop", e.target.value ? e.target.value + "px" : "")}
                    />
                    <Input
                      placeholder="Right"
                      type="number"
                      value={removePxSuffix(getCurrentValue("paddingRight", ""))}
                      onChange={(e) =>
                        updateTempTypography("paddingRight", e.target.value ? e.target.value + "px" : "")
                      }
                    />
                    <Input
                      placeholder="Bottom"
                      type="number"
                      value={removePxSuffix(getCurrentValue("paddingBottom", ""))}
                      onChange={(e) =>
                        updateTempTypography("paddingBottom", e.target.value ? e.target.value + "px" : "")
                      }
                    />
                    <Input
                      placeholder="Left"
                      type="number"
                      value={removePxSuffix(getCurrentValue("paddingLeft", ""))}
                      onChange={(e) => updateTempTypography("paddingLeft", e.target.value ? e.target.value + "px" : "")}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold">Advanced</h3>
                <Separator className="flex-1" />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Custom CSS Class</Label>
                <Input
                  placeholder="Masukkan class CSS custom (contoh: shadow-lg rounded-md)"
                  value={getCurrentValue("customClass", "")}
                  onChange={(e) => updateTempTypography("customClass", e.target.value)}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="background" className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold">Background Settings</h3>
                <Separator className="flex-1" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Background Color</Label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      value={tempBackground.backgroundColor || "#ffffff"}
                      onChange={(e) => updateTempBackground("backgroundColor", e.target.value)}
                      className="w-16 h-10 p-1 border rounded"
                    />
                    <Input
                      type="text"
                      value={tempBackground.backgroundColor || ""}
                      onChange={(e) => updateTempBackground("backgroundColor", e.target.value)}
                      placeholder="#ffffff"
                      className="flex-1"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Opacity</Label>
                  <Select
                    value={tempBackground.opacity || "1"}
                    onValueChange={(value) => updateTempBackground("opacity", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0.1">10%</SelectItem>
                      <SelectItem value="0.2">20%</SelectItem>
                      <SelectItem value="0.3">30%</SelectItem>
                      <SelectItem value="0.5">50%</SelectItem>
                      <SelectItem value="0.7">70%</SelectItem>
                      <SelectItem value="0.8">80%</SelectItem>
                      <SelectItem value="0.9">90%</SelectItem>
                      <SelectItem value="1">100%</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Gradient Background</Label>
                <Select
                  value={tempBackground.gradient || "none"}
                  onValueChange={(value) => updateTempBackground("gradient", value === "none" ? "" : value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih gradient" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No Gradient</SelectItem>
                    <SelectItem value="linear-gradient(to right, #3b82f6, #1d4ed8)">Blue Gradient</SelectItem>
                    <SelectItem value="linear-gradient(to right, #10b981, #059669)">Green Gradient</SelectItem>
                    <SelectItem value="linear-gradient(to right, #f59e0b, #d97706)">Orange Gradient</SelectItem>
                    <SelectItem value="linear-gradient(to right, #8b5cf6, #7c3aed)">Purple Gradient</SelectItem>
                    <SelectItem value="linear-gradient(45deg, #ff6b6b, #feca57)">Sunset Gradient</SelectItem>
                    <SelectItem value="linear-gradient(135deg, #667eea, #764ba2)">Ocean Gradient</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="flex gap-2">
          <Button variant="outline" onClick={handleCancel}>
            Batal
          </Button>
          <Button onClick={handleSave}>Simpan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
