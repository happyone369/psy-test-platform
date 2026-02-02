"use client"
import { useRouter, useParams } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Clock, FileText, Users, PlayCircle } from "lucide-react"
import { useI18n } from "@/lib/i18n-context"

interface Scale {
  id: string
  name: string
  description: string
  total_items: number
  expect_finish_time: number
  category: string
  dimensions: { name: string; items: number }[]
}

interface ScaleInfoProps {
  scale: Scale
}

export function ScaleInfo({ scale }: ScaleInfoProps) {
  const { t } = useI18n()
  const router = useRouter()
  const params = useParams()
  const locale = typeof params?.locale === "string" ? params.locale : "zh-CN"
  // 模拟完成人数
  const completions = Math.floor(Math.random() * 2000) + 500

  const handleStartTest = () => {
    router.push(`/${locale}/test/${scale.id}`)
  }

  return (
    <section className="mb-8">
      <Card className="card-shadow border-0 bg-card rounded-xl overflow-hidden">
        <div className="bg-primary/50 px-6 py-8 md:px-8 md:py-10">
          <div className="flex flex-col gap-4 text-center">
            <div>
              <div className="mb-3 flex items-center justify-center gap-2">
                <Badge variant="secondary" className="rounded-md bg-card text-foreground">
                  {scale.category}
                </Badge>
              </div>
              <h1 className="mb-3 text-xl font-medium text-foreground md:text-2xl text-balance">{scale.name}</h1>
              <p className="mx-auto max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base text-pretty">
                {scale.description}
              </p>
            </div>
            <div className="flex justify-center pt-4">
              <Button
                size="lg"
                onClick={handleStartTest}
                className="btn-hover-effect rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 px-10 py-6 text-lg"
              >
                <PlayCircle className="mr-2 h-6 w-6" />
                {t("开始测评")}
              </Button>
            </div>
          </div>
        </div>

        <CardContent className="p-6 md:p-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-xl bg-secondary/50 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <FileText className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t("题目数量")}</p>
                <p className="text-lg font-medium text-foreground">{t("{{count}} 题", { count: scale.total_items })}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-secondary/50 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <Clock className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t("预计时间")}</p>
                <p className="text-lg font-medium text-foreground">
                  {t("{{count}} 分钟", { count: scale.expect_finish_time })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-secondary/50 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <Users className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t("完成人数")}</p>
                <p className="text-lg font-medium text-foreground">
                  {t("{{count}} 人", { count: completions.toLocaleString() })}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  )
}
