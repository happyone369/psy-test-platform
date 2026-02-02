import type React from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { I18nProvider } from "@/components/i18n-provider"
import { getMessages } from "@/lib/messages"
import { isLocale, locales, type Locale } from "@/lib/i18n"

const fallbackTitle = "Professional Psychological Testing Platform"
const fallbackDescription = "Scientific, professional psychological assessment tools to help you understand yourself better"

function buildLanguageAlternates() {
  return locales.reduce<Record<string, string>>((acc, locale) => {
    acc[locale] = `/${locale}`
    return acc
  }, {})
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) {
    notFound()
  }

  const messages = await getMessages(locale as Locale)
  const metaTitle = messages["meta.title"] as string | undefined
  const metaDescription = messages["meta.description"] as string | undefined
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"

  return {
    metadataBase: new URL(baseUrl),
    title: metaTitle ?? fallbackTitle,
    description: metaDescription ?? fallbackDescription,
    alternates: {
      languages: buildLanguageAlternates(),
    },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode
  params: Promise<{ locale: string }>
}>) {
  const { locale } = await params
  if (!isLocale(locale)) {
    notFound()
  }

  const messages = await getMessages(locale as Locale)

  return (
    <I18nProvider locale={locale as Locale} messages={messages}>
      <div lang={locale}>{children}</div>
    </I18nProvider>
  )
}
