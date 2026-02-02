import type { Locale } from "@/lib/i18n"

export async function getSubjectsData(locale: Locale) {
  return (await import(`@/data/i18n/${locale}/subjects-data.json`)).default
}

export async function getQuestionsData(locale: Locale) {
  return (await import(`@/data/i18n/${locale}/questions-data.json`)).default
}

export async function getReportsData(locale: Locale) {
  return (await import(`@/data/i18n/${locale}/reports.json`)).default
}
