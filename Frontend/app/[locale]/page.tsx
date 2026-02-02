import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { PlatformIntro } from "@/components/platform-intro"
import { ScaleList } from "@/components/scale-list"
import { getSubjectsData } from "@/lib/locale-data"
import { isLocale, type Locale } from "@/lib/i18n"
import { notFound } from "next/navigation"

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) {
    notFound()
  }

  const subjectsData = await getSubjectsData(locale as Locale)
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 animate-fade-in">
        <div className="container mx-auto max-w-6xl px-4 py-8">
          <PlatformIntro />
          <ScaleList locale={locale} scales={subjectsData.scales} categories={subjectsData.categories} />
        </div>
      </main>
      <Footer />
    </div>
  )
}
