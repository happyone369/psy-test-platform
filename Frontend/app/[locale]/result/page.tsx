import { TestResult } from "@/components/test-result"
import { getQuestionsData, getSubjectsData } from "@/lib/locale-data"
import { isLocale, type Locale } from "@/lib/i18n"
import { notFound } from "next/navigation"

export default async function ResultPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams?: { scale?: string }
}) {
  const { locale } = await params
  if (!isLocale(locale)) {
    notFound()
  }

  const scaleId = searchParams?.scale || "scl-90"
  const subjectsData = await getSubjectsData(locale as Locale)
  const questionsData = await getQuestionsData(locale as Locale)

  return <TestResult scaleId={scaleId} scalesData={subjectsData} questionsData={questionsData} />
}
