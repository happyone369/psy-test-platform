"use client"

import { createContext, useContext } from "react"
import type { Locale } from "@/lib/i18n"

export type Messages = Record<string, unknown>

export interface I18nContextValue {
  locale: Locale
  messages: Messages
}

export const I18nContext = createContext<I18nContextValue | null>(null)

function resolveMessage(messages: Messages, key: string) {
  const parts = key.split(".")
  let current: unknown = messages

  for (const part of parts) {
    if (typeof current !== "object" || current === null) {
      return undefined
    }
    current = (current as Record<string, unknown>)[part]
  }

  return current
}

function interpolateMessage(message: string, vars?: Record<string, string | number>) {
  if (!vars) {
    return message
  }

  return message.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    if (vars[key] === undefined) {
      return match
    }
    return String(vars[key])
  })
}

export function useI18n() {
  const context = useContext(I18nContext)

  if (!context) {
    throw new Error("I18nProvider is missing in the component tree.")
  }

  const t = (key: string, vars?: Record<string, string | number>) => {
    const value = resolveMessage(context.messages, key)
    if (typeof value === "string") {
      return interpolateMessage(value, vars)
    }
    return key
  }

  return {
    ...context,
    t,
  }
}
