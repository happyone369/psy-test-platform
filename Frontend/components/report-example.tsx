"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { BarChart, FileText, TrendingUp, AlertCircle, CheckCircle2 } from "lucide-react"
import {
  Bar,
  BarChart as RechartsBarChart,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts"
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

interface ReportExampleProps {
  scale: Scale
}

export function ReportExample({ scale }: ReportExampleProps) {
  const { t } = useI18n()
  // 生成模拟数据
  const chartData = scale.dimensions.map((dimension) => ({
    name: dimension.name.length > 4 ? dimension.name.slice(0, 4) + "..." : dimension.name,
    fullName: dimension.name,
    score: Math.random() * 3 + 1,
    fullMark: 5,
  }))

  const radarData = scale.dimensions.map((dimension) => ({
    dimension: dimension.name.length > 4 ? dimension.name.slice(0, 4) : dimension.name,
    score: Math.random() * 80 + 20,
    fullMark: 100,
  }))

  // 模拟指标数据
  const metrics = [
    {
      label: t("总分"),
      value: Math.floor(Math.random() * 50 + 100).toString(),
      status: "normal" as const,
      description: t("处于正常范围"),
    },
    {
      label: t("阳性项目数"),
      value: Math.floor(Math.random() * 20 + 10).toString(),
      status: "warning" as const,
      description: t("轻度偏高"),
    },
    {
      label: t("综合评级"),
      value: t("良好"),
      status: "success" as const,
      description: t("整体状态良好"),
    },
  ]

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle2 className="h-4 w-4 text-accent-foreground" />
      case "warning":
        return <AlertCircle className="h-4 w-4 text-amber-500" />
      default:
        return <TrendingUp className="h-4 w-4 text-[var(--primary-text)]" />
    }
  }

  const getStatusBg = (status: string) => {
    switch (status) {
      case "success":
        return "bg-accent"
      case "warning":
        return "bg-amber-100 dark:bg-amber-900/30"
      default:
        return "bg-primary"
    }
  }

  return (
    <section>
      <Card className="card-shadow border-0 bg-card rounded-xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
              <FileText className="h-5 w-5 text-[var(--primary-text)]" />
              {t("报告示例")}
            </CardTitle>
            <Badge variant="outline" className="rounded-md">
              {t("仅供参考")}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {t("以下为模拟生成的报告示例，实际报告将基于您的作答结果生成。")}
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 指标卡片 */}
          <div className="grid gap-4 sm:grid-cols-3">
            {metrics.map((metric) => (
              <div key={metric.label} className={`rounded-xl p-4 ${getStatusBg(metric.status)}`}>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{metric.label}</span>
                  {getStatusIcon(metric.status)}
                </div>
                <p className="text-2xl font-medium text-foreground">{metric.value}</p>
                <p className="mt-1 text-xs text-muted-foreground">{metric.description}</p>
              </div>
            ))}
          </div>

          {/* 图表 Tabs */}
          <Tabs defaultValue="bar" className="w-full">
            <TabsList className="grid w-full grid-cols-2 rounded-lg bg-secondary">
              <TabsTrigger value="bar" className="rounded-md">
                <BarChart className="mr-2 h-4 w-4" />
                {t("柱状图")}
              </TabsTrigger>
              <TabsTrigger value="radar" className="rounded-md">
                <TrendingUp className="mr-2 h-4 w-4" />
                {t("雷达图")}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="bar" className="mt-4">
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsBarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} angle={-45} textAnchor="end" height={60} />
                    <YAxis domain={[0, 5]} tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                      }}
                      formatter={(value: number) => [value.toFixed(2), t("得分")]}
                      labelFormatter={(label, payload) => payload[0]?.payload?.fullName || label}
                    />
                    <Bar dataKey="score" fill="var(--primary-text)" radius={[4, 4, 0, 0]} />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>

            <TabsContent value="radar" className="mt-4">
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="var(--border)" />
                    <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 11 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                    <Radar
                      name={t("得分")}
                      dataKey="score"
                      stroke="var(--primary-text)"
                      fill="var(--primary)"
                      fillOpacity={0.6}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                      }}
                      formatter={(value: number) => [value.toFixed(1), t("得分")]}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>
          </Tabs>

          {/* 分析建议 Tabs */}
          <Tabs defaultValue="analysis" className="w-full">
            <TabsList className="w-full justify-start rounded-lg bg-secondary">
              <TabsTrigger value="analysis" className="rounded-md">
                {t("症状分析")}
              </TabsTrigger>
              <TabsTrigger value="suggestions" className="rounded-md">
                {t("建议措施")}
              </TabsTrigger>
              <TabsTrigger value="notes" className="rounded-md">
                {t("注意事项")}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="analysis" className="mt-4">
              <div className="rounded-xl bg-secondary/50 p-4">
                <p className="leading-relaxed text-muted-foreground">
                  {t(
                    "根据您的测评结果，您在各维度上的得分整体处于正常范围。部分维度略高于平均水平，这可能表明您近期面临一定的压力，建议关注自身情绪变化，适当进行放松训练。",
                  )}
                </p>
              </div>
            </TabsContent>

            <TabsContent value="suggestions" className="mt-4">
              <div className="rounded-xl bg-secondary/50 p-4">
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-foreground" />
                    <span>{t("保持规律的作息时间")}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-foreground" />
                    <span>{t("进行适度的体育锻炼")}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-foreground" />
                    <span>{t("学习放松技巧如深呼吸、冥想")}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-foreground" />
                    <span>{t("与亲友保持良好的社交联系")}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-foreground" />
                    <span>{t("如症状持续，建议寻求专业帮助")}</span>
                  </li>
                </ul>
              </div>
            </TabsContent>

            <TabsContent value="notes" className="mt-4">
              <div className="rounded-xl bg-amber-50 dark:bg-amber-900/20 p-4 border border-amber-200 dark:border-amber-800">
                <div className="flex items-start gap-3">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                  <p className="leading-relaxed text-amber-800 dark:text-amber-200">
                    {t("本报告仅供参考，不能作为临床诊断依据。如您有持续的心理困扰，请及时咨询专业心理咨询师或精神科医生。")}
                  </p>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </section>
  )
}
