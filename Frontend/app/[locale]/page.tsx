import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { PlatformIntro } from "@/components/platform-intro"
import { ScaleList } from "@/components/scale-list"

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 animate-fade-in">
        <div className="container mx-auto max-w-6xl px-4 py-8">
          <PlatformIntro />
          <ScaleList />
        </div>
      </main>
      <Footer />
    </div>
  )
}
