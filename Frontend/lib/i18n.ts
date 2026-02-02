export const locales = ["zh-CN", "zh-TW", "en"] as const
export type Locale = (typeof locales)[number]

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale)
}
