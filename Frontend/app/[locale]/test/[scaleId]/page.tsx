import { notFound } from "next/navigation"
import baseSubjectsData from "@/data/i18n/zh-CN/subjects-data.json"
import { TestPage } from "@/components/test-page"
import { getQuestionsData, getSubjectsData } from "@/lib/locale-data"
import { isLocale, locales, type Locale } from "@/lib/i18n"

interface Props {
  params: Promise<{ locale: string; scaleId: string }>
}

export default async function TestPageRoute({ params }: Props) {
  const { locale, scaleId } = await params
  if (!isLocale(locale)) {
    notFound()
  }

  const subjectsData = await getSubjectsData(locale as Locale)
  const questionsData = await getQuestionsData(locale as Locale)

  const scale = subjectsData.scales.find((s) => s.id === scaleId)
  const questions = questionsData[scaleId as keyof typeof questionsData]

  if (!scale || !questions) {
    notFound()
  }

  return <TestPage scale={scale} questionsData={questions} />
}

export async function generateStaticParams() {
  return locales.flatMap((locale) =>
    baseSubjectsData.scales.map((scale) => ({
      locale,
      scaleId: scale.id,
    })),
  )
}
