"use client";

import React, { Suspense } from "react";
import { EditModeProvider } from "@/components/edit-mode-provider";
import { EditModeToggle } from "@/components/edit-mode-toggle";
import { EditModal } from "@/components/edit-modal";
import { ThemeProvider } from "next-themes";
import { useSearchParams } from "next/navigation";

function InnerClientLayout({ children }: { children: React.ReactNode }) {
  const params = useSearchParams();
  const isEdit = params.get("edit") === "true";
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
      )}
    </>
  );
}

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <InnerClientLayout>{children}</InnerClientLayout>
    </Suspense>
  );
}
