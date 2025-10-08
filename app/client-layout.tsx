"use client"

import type React from "react"
import { Suspense } from "react"
import { EditModeProvider } from "@/components/edit-mode-provider"
import { EditModeToggle } from "@/components/edit-mode-toggle"
import { EditModal } from "@/components/edit-modal"
import { ThemeProvider } from "next-themes"

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <EditModeProvider>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          {children}
          <EditModeToggle />
          <EditModal />
        </ThemeProvider>
      </EditModeProvider>
    </Suspense>
  )
}
