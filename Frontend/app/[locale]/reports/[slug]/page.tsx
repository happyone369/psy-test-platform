import { notFound } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ReportRenderer } from "@/components/report-renderer"
import baseReportsData from "@/data/i18n/zh-CN/reports.json"
import { getReportsData } from "@/lib/locale-data"
import { isLocale, locales, type Locale } from "@/lib/i18n"

interface PageProps {
  params: Promise<{ locale: string; slug: string }>
}

export default async function ReportPage({ params }: PageProps) {
  const { locale, slug } = await params
  if (!isLocale(locale)) {
    notFound()
  }

  const reportsData = await getReportsData(locale as Locale)
  const report = reportsData.templates.find((t) => t.slug === slug)

  if (!report) {
    notFound()
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 animate-fade-in">
        <div className="container mx-auto max-w-4xl px-4 py-8">
          <ReportRenderer sections={report.sections} />
        </div>
      </main>
      <Footer />
    </div>
  )
}

export async function generateStaticParams() {
  return locales.flatMap((locale) =>
    baseReportsData.templates.map((template) => ({
      locale,
      slug: template.slug,
    })),
  )
}
