import { cn } from "cn"
import type { Metadata } from "next"
import { Fredoka } from "next/font/google"
import type { ReactNode } from "react"
import "./globals.css"

const fredoka = Fredoka({ subsets: ["latin", "latin-ext"], variable: "--font-sans" })

export const metadata: Metadata = {
  title: "BindWorks ToDo",
  description: "A simple to-do app",
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={cn("font-sans", fredoka.variable)}>
      <body>{children}</body>
    </html>
  )
}
