"use client"

import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { TestResult } from "@/components/test-result"

function ResultContent() {
  const searchParams = useSearchParams()
  const scaleId = searchParams.get("scale") || "scl-90"

  return <TestResult scaleId={scaleId} />
}

export default function ResultPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-muted-foreground">载入中...</div>
        </div>
      }
    >
      <ResultContent />
    </Suspense>
  )
}
