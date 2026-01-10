import { notFound } from "next/navigation"
import subjectsData from "@/data/subjects-data.json"
import questionsData from "@/data/questions-data.json"
import { TestPage } from "@/components/test-page"

interface Props {
  params: Promise<{ scaleId: string }>
}

export default async function TestPageRoute({ params }: Props) {
  const { scaleId } = await params

  const scale = subjectsData.scales.find((s) => s.id === scaleId)
  const questions = questionsData[scaleId as keyof typeof questionsData]

  if (!scale || !questions) {
    notFound()
  }

  return <TestPage scale={scale} questionsData={questions} />
}

export async function generateStaticParams() {
  return subjectsData.scales.map((scale) => ({
    scaleId: scale.id,
  }))
}
