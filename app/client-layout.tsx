"use client";

import React, { useState, Suspense } from "react";
import { EditModeProvider } from "@/components/edit-mode-provider";
import { EditModeToggle } from "@/components/edit-mode-toggle";
import { EditModal } from "@/components/edit-modal";
import { ThemeProvider } from "next-themes";
import { useSearchParams } from "next/navigation";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useSearchParams();
  const isEdit = params.get("edit") === "true";
  console.log(isEdit, "isEdit");

  return (
    <>
      {isEdit ? (
        <EditModeProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
            disableTransitionOnChange
          >
            {children}
            <EditModeToggle />
            <EditModal />
          </ThemeProvider>
        </EditModeProvider>
      ) : (
        <Suspense fallback={<div>Loading...</div>}>
          <EditModeProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="light"
              enableSystem
              disableTransitionOnChange
            >
              {children}
            </ThemeProvider>
          </EditModeProvider>
        </Suspense>
      )}
    </>
  );
}
