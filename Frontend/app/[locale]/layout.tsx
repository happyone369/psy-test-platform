import type React from "react"
import { notFound } from "next/navigation"

const locales = ["zh-CN", "zh-TW", "en"] as const

export default function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode
  params: { locale: string }
}>) {
  if (!locales.includes(params.locale as (typeof locales)[number])) {
    notFound()
  }

  return <>{children}</>
}
