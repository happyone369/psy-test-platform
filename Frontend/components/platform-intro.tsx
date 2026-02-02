"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Brain, Shield, Sparkles, Clock } from "lucide-react"
import { useI18n } from "@/lib/i18n-context"

export function PlatformIntro() {
  const { t } = useI18n()
  const features = [
    {
      icon: Brain,
      title: t("专业性"),
      description: t("所有量表均来源于权威心理学研究，采用标准化评分体系"),
    },
    {
      icon: Sparkles,
      title: t("科学性"),
      description: t("基于循证心理学原理，严格遵循心理测量学标准"),
    },
    {
      icon: Clock,
      title: t("便捷性"),
      description: t("随时随地在线测评，即时生成专业报告"),
    },
    {
      icon: Shield,
      title: t("隐私保护"),
      description: t("所有测评数据严格保密，不向任何第三方透露"),
    },
  ]

  return (
    <section className="mb-12">
      <div className="mb-8 text-center">
        <h1 className="mb-4 text-2xl font-medium text-foreground md:text-3xl text-balance">
          {t("欢迎来到专业心理测验平台")}
        </h1>
        <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground text-pretty">
          {t("我们致力于为您提供科学、专业、便捷的心理测评服务。 选择适合您的量表，认真作答，获取专业的评估报告。")}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => (
          <Card
            key={feature.title}
            className="card-shadow border-0 bg-card transition-all duration-200 hover:shadow-md rounded-xl"
          >
            <CardContent className="flex flex-col items-center p-6 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
                <feature.icon className="h-6 w-6 text-primary-foreground" />
              </div>
              <h3 className="mb-2 font-medium text-foreground">{feature.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}
