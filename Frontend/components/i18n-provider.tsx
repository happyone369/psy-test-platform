"use client"

import type React from "react"
import { I18nContext } from "@/lib/i18n-context"
import type { Locale } from "@/lib/i18n"
import type { Messages } from "@/lib/i18n-context"

interface I18nProviderProps {
  locale: Locale
  messages: Messages
  children: React.ReactNode
}

export function I18nProvider({ locale, messages, children }: I18nProviderProps) {
  return <I18nContext.Provider value={{ locale, messages }}>{children}</I18nContext.Provider>
}
