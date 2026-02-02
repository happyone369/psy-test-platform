import { notFound } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ScaleInfo } from "@/components/scale-info"
import { ScaleDimensions } from "@/components/scale-dimensions"
import { ReportExample } from "@/components/report-example"
import baseSubjectsData from "@/data/i18n/zh-CN/subjects-data.json"
import { getSubjectsData } from "@/lib/locale-data"
import { isLocale, locales, type Locale } from "@/lib/i18n"

interface PageProps {
  params: Promise<{ locale: string; subjectId: string }>
}

export default async function SubjectPage({ params }: PageProps) {
  const { locale, subjectId } = await params
  if (!isLocale(locale)) {
    notFound()
  }

  const subjectsData = await getSubjectsData(locale as Locale)
  const scale = subjectsData.scales.find((s) => s.id === subjectId)

  if (!scale) {
    notFound()
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 animate-fade-in">
        <div className="container mx-auto max-w-6xl px-4 py-8">
          <ScaleInfo scale={scale} />
          <ScaleDimensions scale={scale} />
          <ReportExample scale={scale} />
        </div>
      </main>
      <Footer />
    </div>
  )
}

export async function generateStaticParams() {
  return locales.flatMap((locale) =>
    baseSubjectsData.scales.map((scale) => ({
      locale,
      subjectId: scale.id,
    })),
  )
}
