import { cn } from "cn"
import type { Metadata } from "next"
import { Fredoka } from "next/font/google"
import { NuqsAdapter } from "nuqs/adapters/next/app"
import type { ReactNode } from "react"
import { QueryProvider } from "@/components/QueryProvider/QueryProvider"
import { Toaster } from "@/components/Toaster/Toaster"
import "./globals.css"

const fredoka = Fredoka({ subsets: ["latin", "latin-ext"], variable: "--font-sans" })

export const metadata: Metadata = {
  title: "BindWorks ToDo",
  description: "A simple to-do app",
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={cn("font-sans", fredoka.variable)}>
      <body>
        <NuqsAdapter>
          <QueryProvider>{children}</QueryProvider>
        </NuqsAdapter>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  )
}
