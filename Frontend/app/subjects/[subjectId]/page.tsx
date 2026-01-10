import { notFound } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ScaleInfo } from "@/components/scale-info"
import { ScaleDimensions } from "@/components/scale-dimensions"
import { ReportExample } from "@/components/report-example"
import subjectsData from "@/data/subjects-data.json"

interface PageProps {
  params: Promise<{ subjectId: string }>
}

export default async function SubjectPage({ params }: PageProps) {
  const { subjectId } = await params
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
  return subjectsData.scales.map((scale) => ({
    subjectId: scale.id,
  }))
}
