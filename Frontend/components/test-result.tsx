"use client"

import type React from "react"
import html2canvas from "html2canvas"

import { useEffect, useState, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import {
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Download,
  BarChart3,
  Radar,
  FileText,
  Clock,
  Target,
  Award,
  Sparkles,
  Heart,
  Brain,
  Shield,
} from "lucide-react"
import {
  Bar,
  BarChart,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar as RechartsRadar,
  Cell,
} from "recharts"
import scalesData from "@/data/subjects-data.json"

interface TestResultProps {
  scaleId: string
}

interface DimensionResult {
  name: string
  score: number
  maxScore: number
  level: "low" | "normal" | "mild" | "moderate" | "severe"
  description: string
}

function convertModernColorsToRgb(element: HTMLElement) {
  const allElements = element.querySelectorAll("*")
  const elementsArray = [element, ...Array.from(allElements)] as HTMLElement[]

  elementsArray.forEach((el) => {
    const computed = window.getComputedStyle(el)
    const bgColor = computed.backgroundColor
    const textColor = computed.color
    const borderColor = computed.borderColor

    if (bgColor.includes("oklch") || bgColor.includes("oklab")) {
      el.style.backgroundColor = "#f8f7ff"
    }
    if (textColor.includes("oklch") || textColor.includes("oklab")) {
      el.style.color = "#1f2937"
    }
    if (borderColor.includes("oklch") || borderColor.includes("oklab")) {
      el.style.borderColor = "#e5e7eb"
    }
  })
}

export function TestResult({ scaleId }: TestResultProps) {
  const scale = scalesData.scales.find((s) => s.id === scaleId) || scalesData.scales[0]
  const [showContent, setShowContent] = useState(false)
  const resultRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 300)
    return () => clearTimeout(timer)
  }, [])

  // 生成模拟结果数据
  const generateResults = (): DimensionResult[] => {
    return scale.dimensions.map((dim) => {
      const score = Math.random() * 4 + 1
      let level: DimensionResult["level"]
      let description: string

      if (score < 1.5) {
        level = "low"
        description = "正常范围，状态良好"
      } else if (score < 2) {
        level = "normal"
        description = "处于正常水平"
      } else if (score < 2.5) {
        level = "mild"
        description = "轻度偏高，建议关注"
      } else if (score < 3.5) {
        level = "moderate"
        description = "中度偏高，建议调整"
      } else {
        level = "severe"
        description = "明显偏高，建议咨询"
      }

      return {
        name: dim.name,
        score: Number(score.toFixed(2)),
        maxScore: 5,
        level,
        description,
      }
    })
  }

  const [dimensionResults] = useState<DimensionResult[]>(generateResults)

  // 计算总体统计
  const totalScore = dimensionResults.reduce((sum, d) => sum + d.score, 0)
  const averageScore = totalScore / dimensionResults.length
  const positiveCount = dimensionResults.filter((d) => d.score >= 2).length
  const severeCount = dimensionResults.filter((d) => d.level === "severe" || d.level === "moderate").length

  // 获取整体评级
  const getOverallRating = () => {
    if (averageScore < 1.5)
      return {
        label: "优秀",
        color: "text-emerald-600 dark:text-emerald-400",
        bg: "bg-emerald-100 dark:bg-emerald-900/30",
      }
    if (averageScore < 2) return { label: "良好", color: "text-[var(--primary-text)]", bg: "bg-primary" }
    if (averageScore < 2.5)
      return { label: "一般", color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-100 dark:bg-amber-900/30" }
    return { label: "需关注", color: "text-rose-600 dark:text-rose-400", bg: "bg-rose-100 dark:bg-rose-900/30" }
  }

  const overallRating = getOverallRating()

  // 图表数据
  const barChartData = dimensionResults.map((d) => ({
    name: d.name.length > 4 ? d.name.slice(0, 4) + "..." : d.name,
    fullName: d.name,
    score: d.score,
    level: d.level,
  }))

  const radarChartData = dimensionResults.map((d) => ({
    dimension: d.name.length > 4 ? d.name.slice(0, 4) : d.name,
    score: (d.score / 5) * 100,
    fullMark: 100,
  }))

  const getLevelColor = (level: string) => {
    switch (level) {
      case "low":
        return "#10b981"
      case "normal":
        return "#6366f1"
      case "mild":
        return "#f59e0b"
      case "moderate":
        return "#f97316"
      case "severe":
        return "#ef4444"
      default:
        return "#6366f1"
    }
  }

  const getLevelBadge = (level: string) => {
    const config = {
      low: { label: "正常", className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
      normal: { label: "正常", className: "bg-primary text-[var(--primary-text)]" },
      mild: { label: "轻度", className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
      moderate: {
        label: "中度",
        className: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
      },
      severe: { label: "偏高", className: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400" },
    }
    return config[level as keyof typeof config] || config.normal
  }

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadJPG = async () => {
    const element = document.getElementById("full-report-content")
    if (!element) return

    try {
      // 克隆元素以避免修改原始 DOM
      const clone = element.cloneNode(true) as HTMLElement
      clone.style.position = "absolute"
      clone.style.left = "-9999px"
      clone.style.top = "0"
      clone.style.width = `${element.offsetWidth}px`
      document.body.appendChild(clone)

      convertModernColorsToRgb(clone)

      const canvas = await html2canvas(clone, {
        backgroundColor: "#ffffff",
        scale: 2,
        useCORS: true,
      })

      // 清理克隆元素
      document.body.removeChild(clone)

      const link = document.createElement("a")
      link.download = `${scale?.name || "测评报告"}_${new Date().toLocaleDateString()}.jpg`
      link.href = canvas.toDataURL("image/jpeg", 0.9)
      link.click()
    } catch (error) {
      console.error("下载失败:", error)
    }
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div id="full-report-content" className="max-w-4xl mx-auto space-y-6">
        {/* 成功动画 Hero */}
        <div
          className={`mb-8 text-center transition-all duration-700 ${showContent ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
        >
          <div className="relative inline-flex items-center justify-center mb-6">
            <div
              className="absolute inset-0 rounded-full bg-accent animate-ping opacity-20"
              style={{ width: 96, height: 96 }}
            />
            <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-accent">
              <CheckCircle2 className="h-12 w-12 text-accent-foreground" />
            </div>
          </div>
          <h1 className="mb-2 text-3xl font-bold text-foreground">测评完成</h1>
          <p className="text-muted-foreground">您的 {scale.name} 评估报告已生成</p>
          <div className="mt-4 flex items-center justify-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {new Date().toLocaleDateString("zh-CN")}
            </span>
            <span className="flex items-center gap-1">
              <Target className="h-4 w-4" />
              {scale.total_items} 题
            </span>
          </div>
        </div>

        {/* 核心指标卡片 */}
        <div
          className={`mb-8 grid gap-4 sm:grid-cols-4 transition-all duration-700 delay-100 ${showContent ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
        >
          <Card className={`card-shadow border-0 ${overallRating.bg}`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">综合评级</span>
                <Award className={`h-4 w-4 ${overallRating.color}`} />
              </div>
              <p className={`text-2xl font-bold ${overallRating.color}`}>{overallRating.label}</p>
              <p className="mt-1 text-xs text-muted-foreground">整体心理状态</p>
            </CardContent>
          </Card>

          <Card className="card-shadow border-0 bg-primary">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">平均分</span>
                <TrendingUp className="h-4 w-4 text-[var(--primary-text)]" />
              </div>
              <p className="text-2xl font-bold text-foreground">{averageScore.toFixed(2)}</p>
              <p className="mt-1 text-xs text-muted-foreground">满分 5.00</p>
            </CardContent>
          </Card>

          <Card className="card-shadow border-0 bg-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">阳性因子</span>
                <AlertCircle className="h-4 w-4 text-amber-500" />
              </div>
              <p className="text-2xl font-bold text-foreground">{positiveCount}</p>
              <p className="mt-1 text-xs text-muted-foreground">共 {dimensionResults.length} 个因子</p>
            </CardContent>
          </Card>

          <Card className="card-shadow border-0 bg-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">需关注</span>
                <Shield className="h-4 w-4 text-rose-500" />
              </div>
              <p className="text-2xl font-bold text-foreground">{severeCount}</p>
              <p className="mt-1 text-xs text-muted-foreground">建议重点关注</p>
            </CardContent>
          </Card>
        </div>

        {/* 维度详情 */}
        <Card
          className={`card-shadow border-0 mb-8 transition-all duration-700 delay-200 ${showContent ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-medium">
              <Brain className="h-5 w-5 text-[var(--primary-text)]" />
              各维度评估结果
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {dimensionResults.map((result, index) => {
              const badgeConfig = getLevelBadge(result.level)
              return (
                <div
                  key={result.name}
                  className="rounded-xl bg-secondary/50 p-4 transition-all duration-300"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-foreground">{result.name}</span>
                      <Badge variant="outline" className={`text-xs ${badgeConfig.className}`}>
                        {badgeConfig.label}
                      </Badge>
                    </div>
                    <span className="text-sm font-medium text-foreground">
                      {result.score} / {result.maxScore}
                    </span>
                  </div>
                  <Progress
                    value={(result.score / result.maxScore) * 100}
                    className="h-2 mb-2"
                    style={
                      {
                        "--progress-foreground": getLevelColor(result.level),
                      } as React.CSSProperties
                    }
                  />
                  <p className="text-sm text-muted-foreground">{result.description}</p>
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* 图表展示 */}
        <Card
          className={`card-shadow border-0 mb-8 transition-all duration-700 delay-300 ${showContent ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-medium">
              <BarChart3 className="h-5 w-5 text-[var(--primary-text)]" />
              可视化分析
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="bar" className="w-full">
              <TabsList className="grid w-full grid-cols-2 rounded-lg bg-secondary mb-4">
                <TabsTrigger value="bar" className="rounded-md">
                  <BarChart3 className="mr-2 h-4 w-4" />
                  柱状图
                </TabsTrigger>
                <TabsTrigger value="radar" className="rounded-md">
                  <Radar className="mr-2 h-4 w-4" />
                  雷达图
                </TabsTrigger>
              </TabsList>

              <TabsContent value="bar">
                <div className="h-[320px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barChartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} angle={-45} textAnchor="end" height={60} />
                      <YAxis domain={[0, 5]} tick={{ fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          border: "1px solid var(--border)",
                          borderRadius: "8px",
                        }}
                        formatter={(value: number) => [value.toFixed(2), "得分"]}
                        labelFormatter={(label, payload) => payload[0]?.payload?.fullName || label}
                      />
                      <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                        {barChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={getLevelColor(entry.level)} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </TabsContent>

              <TabsContent value="radar">
                <div className="h-[320px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarChartData}>
                      <PolarGrid stroke="var(--border)" />
                      <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 11 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                      <RechartsRadar
                        name="得分"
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
                        formatter={(value: number) => [`${value.toFixed(1)}%`, "得分百分比"]}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* 专业建议 */}
        <Card
          className={`card-shadow border-0 mb-8 transition-all duration-700 delay-400 ${showContent ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-medium">
              <Sparkles className="h-5 w-5 text-[var(--primary-text)]" />
              专业分析与建议
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="analysis" className="w-full">
              <TabsList className="w-full justify-start rounded-lg bg-secondary mb-4">
                <TabsTrigger value="analysis" className="rounded-md">
                  <FileText className="mr-2 h-4 w-4" />
                  结果分析
                </TabsTrigger>
                <TabsTrigger value="suggestions" className="rounded-md">
                  <Heart className="mr-2 h-4 w-4" />
                  调整建议
                </TabsTrigger>
                <TabsTrigger value="notes" className="rounded-md">
                  <AlertCircle className="mr-2 h-4 w-4" />
                  注意事项
                </TabsTrigger>
              </TabsList>

              <TabsContent value="analysis">
                <div className="space-y-4">
                  <div className="rounded-xl bg-secondary/50 p-4">
                    <h4 className="font-medium text-foreground mb-2">整体评估</h4>
                    <p className="text-muted-foreground leading-relaxed">
                      根据您的测评结果，您的 {scale.name} 综合评级为「{overallRating.label}」， 平均因子分为{" "}
                      {averageScore.toFixed(2)}。在 {dimensionResults.length} 个评估维度中， 有 {positiveCount}{" "}
                      个维度得分达到阳性标准，其中 {severeCount} 个维度需要重点关注。
                    </p>
                  </div>
                  {severeCount > 0 && (
                    <div className="rounded-xl bg-amber-50 dark:bg-amber-900/20 p-4 border border-amber-200 dark:border-amber-800">
                      <h4 className="font-medium text-amber-800 dark:text-amber-200 mb-2">重点关注维度</h4>
                      <ul className="space-y-2">
                        {dimensionResults
                          .filter((d) => d.level === "severe" || d.level === "moderate")
                          .map((d) => (
                            <li key={d.name} className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
                              <AlertCircle className="h-4 w-4 shrink-0" />
                              <span>
                                {d.name}（得分 {d.score}）：{d.description}
                              </span>
                            </li>
                          ))}
                      </ul>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="suggestions">
                <div className="rounded-xl bg-accent/50 p-4">
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent-foreground" />
                      <div>
                        <p className="font-medium text-foreground">保持规律作息</p>
                        <p className="text-sm text-muted-foreground">建立稳定的睡眠和饮食规律，为身心健康打下基础</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent-foreground" />
                      <div>
                        <p className="font-medium text-foreground">适度运动锻炼</p>
                        <p className="text-sm text-muted-foreground">每周进行 3-5 次中等强度运动，如快走、游泳或瑜伽</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent-foreground" />
                      <div>
                        <p className="font-medium text-foreground">学习放松技巧</p>
                        <p className="text-sm text-muted-foreground">尝试深呼吸、渐进性肌肉放松或正念冥想来缓解压力</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent-foreground" />
                      <div>
                        <p className="font-medium text-foreground">维护社交关系</p>
                        <p className="text-sm text-muted-foreground">保持与家人朋友的联系，适当参加社交活动</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent-foreground" />
                      <div>
                        <p className="font-medium text-foreground">定期自我关注</p>
                        <p className="text-sm text-muted-foreground">
                          建议每 1-3 个月进行一次自我评估，持续关注心理健康状态
                        </p>
                      </div>
                    </li>
                  </ul>
                </div>
              </TabsContent>

              <TabsContent value="notes">
                <div className="space-y-4">
                  <div className="rounded-xl bg-amber-50 dark:bg-amber-900/20 p-4 border border-amber-200 dark:border-amber-800">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                      <div>
                        <h4 className="font-medium text-amber-800 dark:text-amber-200 mb-1">免责声明</h4>
                        <p className="text-amber-700 dark:text-amber-300 text-sm leading-relaxed">
                          本测评结果仅供参考，不能替代专业的心理咨询或医学诊断。如您有持续的心理困扰或症状明显，请及时咨询专业的心理咨询师或精神科医生。
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-xl bg-secondary/50 p-4">
                    <h4 className="font-medium text-foreground mb-2">量表说明</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">{scale.description}</p>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* 微信引导区域 */}
        <div
          className={`mt-8 transition-all duration-700 delay-600 ${showContent ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
        >
          <Card className="border-[var(--primary-border)] bg-gradient-to-r from-[var(--primary-bg)] to-[var(--secondary-bg)] overflow-hidden">
            <CardContent className="p-6 sm:p-8">
              <div className="flex flex-col md:flex-row items-center gap-6">
                {/* 左侧文字区域 */}
                <div className="flex-1 text-center md:text-left space-y-4">
                  <div className="inline-flex items-center gap-2 bg-[var(--primary-text)]/10 text-[var(--primary-text)] px-3 py-1 rounded-full text-sm font-medium">
                    <Sparkles className="h-4 w-4" />
                    解锁更多专属服务
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-foreground">添加微信【FYW3986】</h3>
                  <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                    备注「测验报告」，即可解锁{" "}
                    <span className="text-[var(--primary-text)] font-medium">AI 深度解读</span> +{" "}
                    <span className="text-[var(--primary-text)] font-medium">专属成长计划</span>
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                    <span className="inline-flex items-center gap-1 bg-background/80 px-3 py-1.5 rounded-full text-xs text-muted-foreground">
                      <CheckCircle2 className="h-3 w-3 text-[var(--secondary-text)]" />
                      1v1 私人咨询
                    </span>
                    <span className="inline-flex items-center gap-1 bg-background/80 px-3 py-1.5 rounded-full text-xs text-muted-foreground">
                      <CheckCircle2 className="h-3 w-3 text-[var(--secondary-text)]" />
                      心理知识库
                    </span>
                    <span className="inline-flex items-center gap-1 bg-background/80 px-3 py-1.5 rounded-full text-xs text-muted-foreground">
                      <CheckCircle2 className="h-3 w-3 text-[var(--secondary-text)]" />
                      社群福利
                    </span>
                  </div>
                  <p className="text-muted-foreground/80 text-xs">帮你精准实现精神成长！</p>
                </div>

                {/* 右侧二维码区域 */}
                <div className="flex-shrink-0">
                  <div className="bg-white p-3 rounded-2xl shadow-lg">
                    <img src="/wechat-qr-code.png" alt="微信二维码" className="w-36 h-36 sm:w-40 sm:h-40 rounded-lg" />
                  </div>
                  <p className="text-center text-xs text-muted-foreground mt-2">扫码添加微信</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 保存下载按钮 */}
        <div
          className={`mt-6 flex justify-center transition-all duration-700 delay-700 ${showContent ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
        >
          <Button
            onClick={handleDownloadJPG}
            className="gap-2 rounded-xl bg-[var(--primary-text)] text-white hover:bg-[var(--primary-text)]/90 px-8 py-3"
          >
            <Download className="h-4 w-4" />
            下载报告 JPG
          </Button>
        </div>
      </div>
    </div>
  )
}
