"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Progress } from "@/components/ui/progress"
import { Layers } from "lucide-react"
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

interface ScaleDimensionsProps {
  scale: Scale
}

export function ScaleDimensions({ scale }: ScaleDimensionsProps) {
  const { t } = useI18n()
  const hasDimensions = scale.total_items > 0 && scale.dimensions.length > 0 && scale.dimensions.some((d) => d.items > 0)
  const maxItems = hasDimensions ? Math.max(...scale.dimensions.map((d) => d.items)) : 0

  if (!hasDimensions) {
    return (
      <section className="mb-8">
        <Card className="card-shadow border-0 bg-card rounded-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
              <Layers className="h-5 w-5 text-[var(--primary-text)]" />
              {t("评估维度")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-muted-foreground">{t("题库维度信息尚未补齐。")}</p>
          </CardContent>
        </Card>
      </section>
    )
  }

  return (
    <section className="mb-8">
      <Card className="card-shadow border-0 bg-card rounded-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
            <Layers className="h-5 w-5 text-[var(--primary-text)]" />
            {t("评估维度")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {scale.dimensions.map((dimension, index) => (
              <AccordionItem key={dimension.name} value={`item-${index}`} className="border-border/50">
                <AccordionTrigger className="hover:no-underline py-4">
                  <div className="flex flex-1 items-center justify-between pr-4">
                    <span className="font-medium text-foreground">{dimension.name}</span>
                    <span className="text-sm text-muted-foreground">{t("{{count}} 题", { count: dimension.items })}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 pb-2">
                    <div className="flex items-center gap-4">
                      <Progress value={(dimension.items / maxItems) * 100} className="h-2 flex-1" />
                      <span className="text-sm text-muted-foreground w-16 text-right">
                        {((dimension.items / scale.total_items) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {t("该维度包含 {{count}} 道题目，占总题目的 {{percent}}%。 通过这些题目评估您在该维度上的表现。", {
                        count: dimension.items,
                        percent: ((dimension.items / scale.total_items) * 100).toFixed(1),
                      })}
                    </p>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </section>
  )
}
