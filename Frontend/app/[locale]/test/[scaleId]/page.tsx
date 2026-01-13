import { notFound } from "next/navigation"
import subjectsData from "@/data/subjects-data.json"
import questionsData from "@/data/questions-data.json"
import { TestPage } from "@/components/test-page"

interface Props {
  params: { locale: string; scaleId: string }
}

const locales = ["zh-CN", "zh-TW", "en"] as const

export default function TestPageRoute({ params }: Props) {
  const { scaleId } = params

  const scale = subjectsData.scales.find((s) => s.id === scaleId)
  const questions = questionsData[scaleId as keyof typeof questionsData]

  if (!scale || !questions) {
    notFound()
  }

  return <TestPage scale={scale} questionsData={questions} />
}

export async function generateStaticParams() {
  return locales.flatMap((locale) =>
    subjectsData.scales.map((scale) => ({
      locale,
      scaleId: scale.id,
    })),
  )
}
