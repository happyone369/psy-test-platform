"use client"

import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"
import { Brain, Target, Users, Shield, Heart, Lightbulb, Sparkles, CheckCircle2 } from "lucide-react"
import { useI18n } from "@/lib/i18n-context"

export default function AboutPage() {
  const { t } = useI18n()
  const values = [
    {
      icon: Target,
      title: t("使命"),
      description: t("让专业的心理测评工具更加普及，帮助更多人了解和关注自身心理健康。"),
    },
    {
      icon: Brain,
      title: t("专业"),
      description: t("所有量表均经过严格筛选，来源于权威心理学研究，确保评估的科学性和准确性。"),
    },
    {
      icon: Shield,
      title: t("隐私"),
      description: t("我们高度重视用户隐私，所有数据均严格保密，绝不向任何第三方透露。"),
    },
    {
      icon: Heart,
      title: t("关怀"),
      description: t("我们关注每一位用户的心理健康，提供温暖、专业的评估体验和建议。"),
    },
    {
      icon: Users,
      title: t("社区"),
      description: t("致力于构建一个相互支持、共同成长的心理健康关注者社区。"),
    },
    {
      icon: Lightbulb,
      title: t("创新"),
      description: t("持续探索心理测评的新方法和新技术，不断优化用户体验。"),
    },
  ]

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 animate-fade-in">
        <div className="container mx-auto max-w-4xl px-4 py-8">
          {/* 页面标题 */}
          <div className="mb-12 text-center">
            <div className="mb-6 flex justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-sm">
                <img src="/logo.jpg" alt={t("平台标志")} className="h-12 w-12 rounded-lg object-contain" />
              </div>
            </div>
            <h1 className="mb-4 text-2xl font-medium text-foreground md:text-3xl">{t("关于我们")}</h1>
            <p className="mx-auto max-w-2xl text-muted-foreground leading-relaxed">
              {t("专业心理测验平台致力于为大众提供科学、专业、便捷的心理测评服务。我们相信，了解自己是通往心理健康的第一步。")}
            </p>
          </div>

          {/* 平台介绍 */}
          <Card className="mb-8 card-shadow border-0 bg-card rounded-xl">
            <CardContent className="p-6 md:p-8">
              <h2 className="mb-4 text-xl font-medium text-foreground">{t("平台简介")}</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  {t("专业心理测验平台汇集了国内外权威的心理测评量表，涵盖心理健康筛查、情绪评估、人格测评、睡眠质量等多个维度，为用户提供全面、专业的心理评估服务。")}
                </p>
                <p>
                  {t("我们的团队由心理学专业人士和技术专家组成，致力于将专业的心理测评工具以简洁、友好的方式呈现给每一位用户，让心理测评变得更加便捷、易懂。")}
                </p>
                <p>
                  {t("平台所有量表均遵循心理测量学标准，评分体系科学规范，结果解读专业可靠。同时，我们也提醒用户，在线测评结果仅供参考，如有持续困扰，建议寻求专业帮助。")}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* 核心价值 */}
          <h2 className="mb-6 text-center text-xl font-medium text-foreground">{t("核心价值")}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((value) => (
              <Card
                key={value.title}
                className="card-shadow border-0 bg-card rounded-xl transition-all hover:shadow-md"
              >
                <CardContent className="p-6 text-center">
                  <div className="mb-4 flex justify-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
                      <value.icon className="h-6 w-6 text-primary-foreground" />
                    </div>
                  </div>
                  <h3 className="mb-2 font-medium text-foreground">{value.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* 联系方式 */}
          <Card className="mt-8 card-shadow border border-[var(--primary-border)] bg-white rounded-2xl">
            <CardContent className="p-6 sm:p-8">
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 rounded-full bg-[var(--primary-text)]/10 px-3 py-1 text-sm font-medium text-[var(--primary-text)]">
                    <Sparkles className="h-4 w-4" />
                    {t("解锁更多专属服务")}
                  </div>
                  <h2 className="text-xl font-bold text-foreground">{t("添加微信【FYW3986】")}</h2>
                  <p className="text-sm text-muted-foreground">
                    {t("备注「测验报告」，即可解锁 ")}
                    <span className="text-[var(--primary-text)] font-medium">{t("AI 深度解读")}</span> +{" "}
                    <span className="text-[var(--primary-text)] font-medium">{t("专属成长计划")}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1.5 text-xs text-muted-foreground">
                      <CheckCircle2 className="h-3 w-3 text-[var(--secondary-text)]" />
                      {t("1v1 私人咨询")}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1.5 text-xs text-muted-foreground">
                      <CheckCircle2 className="h-3 w-3 text-[var(--secondary-text)]" />
                      {t("心理知识库")}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1.5 text-xs text-muted-foreground">
                      <CheckCircle2 className="h-3 w-3 text-[var(--secondary-text)]" />
                      {t("社群福利")}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground/80">{t("帮你精准实现精神成长！")}</p>
                  <p className="text-xs text-muted-foreground">{t("更多信息请添加微信【FYW3986】")}</p>
                </div>
                <div className="flex-shrink-0">
                  <div className="rounded-2xl bg-white p-3 shadow-lg">
                    <img
                      src="/wechat-qr-code.png"
                      alt={t("微信二维码")}
                      className="h-36 w-36 rounded-lg sm:h-40 sm:w-40"
                    />
                  </div>
                  <p className="mt-2 text-center text-xs text-muted-foreground">{t("扫码添加微信")}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  )
}
