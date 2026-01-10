import { notFound } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ReportRenderer } from "@/components/report-renderer"
import reportsData from "@/data/reports.json"

interface PageProps {
  params: Promise<{ slug: string }>
}

export default async function ReportPage({ params }: PageProps) {
  const { slug } = await params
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
  return reportsData.templates.map((template) => ({
    slug: template.slug,
  }))
}
