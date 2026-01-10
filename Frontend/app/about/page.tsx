import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"
import { Brain, Target, Users, Shield, Heart, Lightbulb } from "lucide-react"

export default function AboutPage() {
  const values = [
    {
      icon: Target,
      title: "使命",
      description: "让专业的心理测评工具更加普及，帮助更多人了解和关注自身心理健康。",
    },
    {
      icon: Brain,
      title: "专业",
      description: "所有量表均经过严格筛选，来源于权威心理学研究，确保评估的科学性和准确性。",
    },
    {
      icon: Shield,
      title: "隐私",
      description: "我们高度重视用户隐私，所有数据均严格保密，绝不向任何第三方透露。",
    },
    {
      icon: Heart,
      title: "关怀",
      description: "我们关注每一位用户的心理健康，提供温暖、专业的评估体验和建议。",
    },
    {
      icon: Users,
      title: "社区",
      description: "致力于构建一个相互支持、共同成长的心理健康关注者社区。",
    },
    {
      icon: Lightbulb,
      title: "创新",
      description: "持续探索心理测评的新方法和新技术，不断优化用户体验。",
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
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary">
                <Brain className="h-10 w-10 text-primary-foreground" />
              </div>
            </div>
            <h1 className="mb-4 text-2xl font-medium text-foreground md:text-3xl">关于我们</h1>
            <p className="mx-auto max-w-2xl text-muted-foreground leading-relaxed">
              专业心理测验平台致力于为大众提供科学、专业、便捷的心理测评服务。
              我们相信，了解自己是通往心理健康的第一步。
            </p>
          </div>

          {/* 平台介绍 */}
          <Card className="mb-8 card-shadow border-0 bg-card rounded-xl">
            <CardContent className="p-6 md:p-8">
              <h2 className="mb-4 text-xl font-medium text-foreground">平台简介</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  专业心理测验平台汇集了国内外权威的心理测评量表，涵盖心理健康筛查、情绪评估、
                  人格测评、睡眠质量等多个维度，为用户提供全面、专业的心理评估服务。
                </p>
                <p>
                  我们的团队由心理学专业人士和技术专家组成，致力于将专业的心理测评工具
                  以简洁、友好的方式呈现给每一位用户，让心理测评变得更加便捷、易懂。
                </p>
                <p>
                  平台所有量表均遵循心理测量学标准，评分体系科学规范，结果解读专业可靠。
                  同时，我们也提醒用户，在线测评结果仅供参考，如有持续困扰，建议寻求专业帮助。
                </p>
              </div>
            </CardContent>
          </Card>

          {/* 核心价值 */}
          <h2 className="mb-6 text-center text-xl font-medium text-foreground">核心价值</h2>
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
          <Card className="mt-8 card-shadow border-0 bg-accent/50 rounded-xl">
            <CardContent className="p-6 text-center">
              <h2 className="mb-2 text-lg font-medium text-foreground">联系我们</h2>
              <p className="text-muted-foreground">如有任何问题或建议，欢迎通过以下方式联系我们的客服团队</p>
              <p className="mt-2 text-[var(--primary-text)]">support@psychology-test.com</p>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  )
}
