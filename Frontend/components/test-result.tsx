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
  Moon,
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
import { useI18n } from "@/lib/i18n-context"

interface TestResultProps {
  scaleId: string
  scalesData: {
    scales: Array<{
      id: string
      name: string
      description: string
      total_items: number
      expect_finish_time: number
      category: string
      dimensions?: Array<{ name: string; items: number }>
    }>
  }
  questionsData: Record<string, { questions: Array<Record<string, unknown>> }>
}

interface DimensionResult {
  name: string
  score: number
  maxScore: number
  level: "low" | "normal" | "mild" | "moderate" | "severe"
  description: string
}

type Translator = (key: string, vars?: Record<string, string | number>) => string

const getMbtiTypeDescriptions = (t: Translator): Record<string, { title: string; summary: string }> => ({
  ISTJ: { title: t("检查员型"), summary: t("务实、可靠，重视秩序与规则，擅长系统化推进任务。") },
  ISFJ: { title: t("照顾者型"), summary: t("温和细致，注重责任与承诺，乐于守护他人需求。") },
  INFJ: { title: t("博爱型"), summary: t("理想主义且有洞察力，重视价值与意义，富有使命感。") },
  INTJ: { title: t("专家型"), summary: t("独立且有战略眼光，偏好规划与优化，追求高效与系统。") },
  ISTP: { title: t("冒险家型"), summary: t("冷静务实，喜欢动手解决问题，擅长即时应对与修复。") },
  ISFP: { title: t("艺术家型"), summary: t("温和敏感，重视当下体验与美感，追求自由与和谐。") },
  INFP: { title: t("哲学家型"), summary: t("内省理想，重视价值与真实感受，具强烈同理心。") },
  INTP: { title: t("学者型"), summary: t("逻辑严谨，喜欢探索原理与系统，偏好独立思考。") },
  ESTP: { title: t("挑战者型"), summary: t("行动导向，善于掌握现场节奏，敢于尝试与冒险。") },
  ESFP: { title: t("表演者型"), summary: t("热情开朗，重视人际互动与体验，享受即刻反馈。") },
  ENFP: { title: t("公关型"), summary: t("富有想象力与感染力，善于激励他人，追求可能性。") },
  ENTP: { title: t("智多星型"), summary: t("点子多、反应快，喜欢辩证与创新，擅长解决难题。") },
  ESTJ: { title: t("管家型"), summary: t("组织力强，重视效率与规则，擅长推动执行。") },
  ESFJ: { title: t("主人型"), summary: t("热心体贴，重视关系与秩序，善于照顾群体需要。") },
  ENFJ: { title: t("教导型"), summary: t("善于引导与激励他人，重视价值与共识。") },
  ENTJ: { title: t("统帅型"), summary: t("目标明确，擅长组织与决策，追求成果与影响力。") },
})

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

export function TestResult({ scaleId, scalesData, questionsData }: TestResultProps) {
  const { t, locale } = useI18n()
  const scale = scalesData.scales.find((s) => s.id === scaleId) || scalesData.scales[0]
  const [showContent, setShowContent] = useState(false)
  const [dimensionResults, setDimensionResults] = useState<DimensionResult[]>([])
  const [resultSource, setResultSource] = useState<"computed" | "sample">("sample")
  const [mbtiType, setMbtiType] = useState<string | null>(null)
  const [sdsSummary, setSdsSummary] = useState<{
    rawScore: number
    standardScore: number
    level: string
    description: string
    riskNote?: string
    dimensionNotes?: { name: string; note: string }[]
  } | null>(null)
  const [epqSummary, setEpqSummary] = useState<{
    e: number
    n: number
    p: number
    l: number
    notes: string[]
    levels: { e: string; n: string; p: string }
    validityNote?: string
  } | null>(null)
  const [bsriSummary, setBsriSummary] = useState<{
    masculinity: number
    femininity: number
    neutralPositive: number
    neutralNegative: number
    type: string
    typeDescription: string
    validityNote?: string
  } | null>(null)
  const [darkTriadSummary, setDarkTriadSummary] = useState<{
    mach: number
    narcissism: number
    psychopathy: number
    total: number
    riskLevel: string
    notes: string[]
  } | null>(null)
  const [animalSummary, setAnimalSummary] = useState<{
    type: string
    counts: Record<string, number>
    description: string
  } | null>(null)
  const [discSummary, setDiscSummary] = useState<{
    dominant: string
    secondary?: string
    counts: { D: number; I: number; S: number; C: number }
    note: string
  } | null>(null)
  const [studyHabitSummary, setStudyHabitSummary] = useState<{
    total: number
    level: string
    note: string
  } | null>(null)
  const [resilienceSummary, setResilienceSummary] = useState<{
    total: number
    level: string
    note: string
  } | null>(null)
  const [examAnxietySummary, setExamAnxietySummary] = useState<{
    total: number
    level: string
    note: string
  } | null>(null)
  const [eqSummary, setEqSummary] = useState<{
    total: number
    level: string
    note: string
    dimensionNotes: { name: string; score: number; level: string; note: string }[]
  } | null>(null)
  const [mentalSelfSummary, setMentalSelfSummary] = useState<{
    aScore: number
    bScore: number
    cScore: number
    notes: string[]
  } | null>(null)
  const [loveStyleSummary, setLoveStyleSummary] = useState<{
    dominant: string
    secondary?: string
    scores: { name: string; score: number }[]
    note: string
  } | null>(null)
  const [partnerSummary, setPartnerSummary] = useState<{
    attachmentType: string
    avoidance: number
    anxiety: number
    motiveLabel: string
    standardLabel: string
    note: string
    motiveAdvice: string
    standardAdvice: string
    motiveScores: { name: string; score: number }[]
    standardScores: { name: string; score: number }[]
  } | null>(null)
  const [timeMgmtSummary, setTimeMgmtSummary] = useState<{
    valueScore: number
    monitorScore: number
    efficacyScore: number
    subScores: { name: string; score: number }[]
    totalAvg: number
    note: string
  } | null>(null)
  const [temperamentSummary, setTemperamentSummary] = useState<{
    dominant: string
    secondary?: string
    scores: { name: string; score: number }[]
    note: string
    norms: { name: string; male: string; female: string }[]
  } | null>(null)
  const [hollandSummary, setHollandSummary] = useState<{
    code: string
    dominant: string
    secondary?: string
    scores: { name: string; score: number }[]
    note: string
    majors: string[]
  } | null>(null)
  const [subjectInterestSummary, setSubjectInterestSummary] = useState<{
    note: string
    top: { name: string; score: number; level: string }[]
    bottom: { name: string; score: number; level: string }[]
  } | null>(null)
  const [familyOriginSummary, setFamilyOriginSummary] = useState<{
    total: number
    level: string
    note: string
    relativeScore: number
    dimensionNotes: { name: string; score: number; level: string }[]
  } | null>(null)
  const [srlSummary, setSrlSummary] = useState<{
    total: number
    maxTotal: number
    level: string
    note: string
    relativeScore: number
    dimensionNotes: { name: string; score: number; maxScore: number; level: string }[]
  } | null>(null)
  const [vulnerabilitySummary, setVulnerabilitySummary] = useState<{
    total: number
    level: string
    note: string
    relativeScore: number
    dimensionNotes: { name: string; score: number; maxScore: number; level: string }[]
  } | null>(null)
  const [neixaoSummary, setNeixaoSummary] = useState<{
    total: number
    level: string
    note: string
    dimensionNotes: { name: string; score: number; level: string }[]
  } | null>(null)
  const [tcmSummary, setTcmSummary] = useState<{
    mainType: string
    mainNote: string
    strong: string[]
    tendencies: string[]
    scores: { name: string; score: number }[]
    advice: string[]
  } | null>(null)
  const [yaleSummary, setYaleSummary] = useState<{
    obsession: number
    compulsion: number
    total: number
    level: string
    note: string
    obsessionNote: string
    compulsionNote: string
  } | null>(null)
  const [msmtSummary, setMsmtSummary] = useState<{
    total: number
    level: string
    note: string
    dimensionNotes: { name: string; score: number; note: string }[]
  } | null>(null)
  const [mhsSummary, setMhsSummary] = useState<{
    overall: string
    note: string
    domains: { name: string; score: number; note: string }[]
  } | null>(null)
  const [aqSummary, setAqSummary] = useState<{
    total: number
    level: string
    note: string
  } | null>(null)
  const [mhrspSummary, setMhrspSummary] = useState<{
    total: number
    issues: string[]
    note: string
  } | null>(null)
  const [collegeMhsSummary, setCollegeMhsSummary] = useState<{
    total: number
    index: number
    level: string
    note: string
    groups: { name: string; score: number; note?: string }[]
  } | null>(null)
  const [lpasSummary, setLpasSummary] = useState<{
    control: number
    jealousy: number
    dependency: number
    insecurity: number
    total: number
    level: string
    type: string
    note: string
    validityNote?: string
    advice?: string[]
  } | null>(null)
  const [hamdSummary, setHamdSummary] = useState<{
    total: number
    level: string
    note: string
    naNote?: string
  } | null>(null)
  const [hamaSummary, setHamaSummary] = useState<{
    total: number
    psychic: number
    somatic: number
    level: string
    note: string
  } | null>(null)
  const [wangSummary, setWangSummary] = useState<{
    totalAvg: number
    level: string
    note: string
    highlights: { name: string; score: number }[]
  } | null>(null)
  const [kolbSummary, setKolbSummary] = useState<{
    ce: number
    ro: number
    ac: number
    ae: number
    style: string
    note: string
  } | null>(null)
  const [aisSummary, setAisSummary] = useState<{
    total: number
    night: number
    day: number
    level: string
    note: string
  } | null>(null)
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
        description = t("正常范围，状态良好")
      } else if (score < 2) {
        level = "normal"
        description = t("处于正常水平")
      } else if (score < 2.5) {
        level = "mild"
        description = t("轻度偏高，建议关注")
      } else if (score < 3.5) {
        level = "moderate"
        description = t("中度偏高，建议调整")
      } else {
        level = "severe"
        description = t("明显偏高，建议咨询")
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

  const getLevelInfo = (score: number) => {
    if (score < 1.5) {
      return { level: "low" as const, description: t("正常范围，状态良好") }
    }
    if (score < 2) {
      return { level: "normal" as const, description: t("处于正常水平") }
    }
    if (score < 2.5) {
      return { level: "mild" as const, description: t("轻度偏高，建议关注") }
    }
    if (score < 3.5) {
      return { level: "moderate" as const, description: t("中度偏高，建议调整") }
    }
    return { level: "severe" as const, description: t("明显偏高，建议咨询") }
  }

  type SrlProfile = {
    ageGroup?: "14-17" | "18-25" | "26-45"
    relationship?: "single" | "partner" | "married"
    sexExperience?: "yes" | "no"
    gender?: "female" | "male" | "nonbinary" | "unknown"
  }

  const getSrlAgeValue = (ageGroup?: string) => {
    if (ageGroup === "14-17") return 16
    if (ageGroup === "18-25") return 21
    if (ageGroup === "26-45") return 35
    return 0
  }

  const filterSrlQuestions = (profile?: SrlProfile) => {
    const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
    if (!scaleQuestions) return []
    if (!profile) return scaleQuestions.questions
    const ageValue = getSrlAgeValue(profile.ageGroup)
    return scaleQuestions.questions.filter((question) => {
      const conditions = (question as {
        conditions?: {
          minAge?: number
          maxAge?: number
          requiresPartner?: boolean
          requiresSingle?: boolean
          requiresMarried?: boolean
          requiresSexExperience?: boolean
        }
      }).conditions
      if (!conditions) return true
      if (conditions.minAge && ageValue < conditions.minAge) return false
      if (conditions.maxAge && ageValue > conditions.maxAge) return false
      if (conditions.requiresMarried && profile.relationship !== "married") return false
      if (conditions.requiresSingle && profile.relationship !== "single") return false
      if (conditions.requiresPartner && profile.relationship === "single") return false
      if (conditions.requiresSexExperience && profile.sexExperience !== "yes") return false
      return true
    })
  }

  const getNumericOptions = (options?: { value: number | string; label: string }[]) =>
    (options || [])
      .map((option) => (typeof option.value === "number" ? option.value : Number(option.value)))
      .filter((value) => Number.isFinite(value))

  const computeGenericDimensionResults = (answers: Record<string, string | number>) => {
    const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
    if (!scaleQuestions) {
      return null
    }

    const dimensionMap = new Map<string, number[]>()
    let answeredCount = 0
    const globalOptions = getNumericOptions(scaleQuestions.options)
    const defaultMaxScore = globalOptions.length > 0 ? Math.max(...globalOptions) : 5

    scaleQuestions.questions.forEach((question) => {
      const rawValue = answers[String(question.id)]
      if (rawValue === undefined || rawValue === null || rawValue === "") {
        return
      }
      const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
      if (!Number.isFinite(numericValue)) {
        return
      }

      const optionValues = getNumericOptions(question.options || scaleQuestions.options)
      let scoredValue = numericValue
      if (question.reverse && optionValues.length > 0) {
        const minValue = Math.min(...optionValues)
        const maxValue = Math.max(...optionValues)
        scoredValue = maxValue + minValue - numericValue
      }

      if (!dimensionMap.has(question.dimension)) {
        dimensionMap.set(question.dimension, [])
      }
      dimensionMap.get(question.dimension)?.push(scoredValue)
      answeredCount += 1
    })

    if (answeredCount === 0) {
      return null
    }

    return scale.dimensions.map((dim) => {
      const values = dimensionMap.get(dim.name) || []
      if (values.length === 0) {
        return {
          name: dim.name,
          score: 0,
          maxScore: defaultMaxScore,
          level: "normal" as const,
          description: t("未作答"),
        }
      }
      const sum = values.reduce((total, value) => total + value, 0)
      const avg = sum / values.length
      const levelInfo = getLevelInfo(avg)
      return {
        name: dim.name,
        score: Number(avg.toFixed(2)),
        maxScore: defaultMaxScore,
        level: levelInfo.level,
        description: t("均分 {{value}}", { value: avg.toFixed(2) }),
      }
    })
  }

  const computeResultsFromAnswers = (answers: Record<string, string | number>, profile?: SrlProfile) => {
    const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
    if (!scaleQuestions) {
      return null
    }

    if (scaleId === "college_mental_health_self_test") {
      const groups = [
        { name: "类型一", ids: [1, 8, 15, 22, 29, 36, 43, 50, 57, 64] },
        { name: "类型二", ids: [2, 9, 16, 23, 30, 37, 44, 51, 58, 65] },
        { name: "类型三", ids: [3, 10, 17, 24, 31, 38, 45, 52, 59, 66] },
        { name: "类型四", ids: [4, 11, 18, 25, 32, 39, 46, 53, 60, 67] },
        { name: "类型五", ids: [5, 12, 19, 26, 33, 40, 47, 54, 61, 68] },
        { name: "类型六", ids: [6, 13, 20, 27, 34, 41, 48, 55, 62, 69] },
      ]
      const nonScored = { name: "类型七（不计分）", ids: [7, 14, 21, 28, 35, 42, 49, 56, 63, 70] }

      const scoreOf = (id: number) => {
        const rawValue = answers[String(id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        return Number.isFinite(numericValue) ? numericValue : 0
      }

      const groupScores = groups.map((group) => ({
        name: group.name,
        score: group.ids.reduce((sum, id) => sum + scoreOf(id), 0),
      }))
      const total = groupScores.reduce((sum, group) => sum + group.score, 0)
      const index = total * 3
      const nonScoredScore = nonScored.ids.reduce((sum, id) => sum + scoreOf(id), 0)

      let level = "良好"
      let note = "良好"
      if (index >= 33 && index <= 47) {
        level = "较好"
        note = "较好。但要检查个别过高得分题"
      } else if (index >= 48 && index <= 61) {
        level = "一般"
        note = "一般。要找原因，并调整健康状况"
      } else if (index >= 62 && index <= 76) {
        level = "有心理疾病征兆"
        note = "有心理疾病征兆"
      } else if (index >= 77) {
        level = "已经患有心理疾病"
        note = "已经患有心理疾病"
      }

      setCollegeMhsSummary({
        total,
        index,
        level,
        note,
        groups: [...groupScores, { name: nonScored.name, score: nonScoredScore, note: "不计分" }],
      })

      return [
        {
          name: "综合评估",
          score: total,
          maxScore: 120,
          level: "normal",
          description: t("总分 {{score}}/120", { score: total }),
        },
      ]
    }

    if (scaleId === "sds-2") {
      const numericOptions = (scaleQuestions.options || [])
        .map((opt) => Number(opt.value))
        .filter((value) => Number.isFinite(value))
      if (numericOptions.length === 0) {
        return null
      }

      const minValue = Math.min(...numericOptions)
      const maxValue = Math.max(...numericOptions)
      let rawScore = 0
      let answeredCount = 0
      let riskNote = ""
      const dimensionMap = new Map<string, number[]>()

      scaleQuestions.questions.forEach((question) => {
        const key = String(question.id)
        const rawValue = answers[key]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) {
          return
        }

        if (question.id === 18 && numericValue >= 3) {
          riskNote = "第18题选择了较高频率选项，提示需要重点关注自杀意念风险。"
        }

        const adjustedValue = question.reverse ? maxValue + minValue - numericValue : numericValue
        rawScore += adjustedValue
        answeredCount += 1
        if (!dimensionMap.has(question.dimension)) {
          dimensionMap.set(question.dimension, [])
        }
        dimensionMap.get(question.dimension)?.push(adjustedValue)
      })

      if (answeredCount === 0) {
        return null
      }

      const standardScore = Math.round(rawScore * 1.25)
      let level = "无抑郁倾向"
      let description =
        "近一周抑郁症状不明显，情绪总体稳定，建议保持规律作息与健康生活方式。"
      if (standardScore >= 53 && standardScore <= 62) {
        level = "轻度抑郁"
        description =
          "可能出现轻度抑郁症状（如情绪波动、兴趣下降），建议关注情绪变化并进行自我调节。"
      } else if (standardScore >= 63 && standardScore <= 72) {
        level = "中度抑郁"
        description =
          "抑郁症状较明显，可能影响日常效率与睡眠，建议尽快寻求专业心理支持。"
      } else if (standardScore > 72) {
        level = "重度抑郁"
        description =
          "抑郁症状严重，可能伴随明显功能受损，建议立即进行专业评估与干预。"
      }

      const dimensionNotes = scale.dimensions
        .map((dim) => {
          const values = dimensionMap.get(dim.name) || []
          if (values.length === 0) return null
          const avgScore = values.reduce((sum, value) => sum + value, 0) / values.length
          const percent = (avgScore / maxValue) * 100
          let note = ""
          if (percent >= 60) {
            if (dim.name === "情绪维度") {
              note = "情绪低落、易怒或焦虑感较明显，建议练习情绪调节。"
            } else if (dim.name === "认知维度") {
              note = "自我否定或悲观想法偏多，建议进行认知重构或寻求支持。"
            } else if (dim.name === "躯体维度") {
              note = "睡眠、体重或躯体不适较突出，建议关注作息与身体状况。"
            } else if (dim.name === "动力维度") {
              note = "行动力与兴趣减退明显，建议从小目标逐步恢复动力。"
            }
          }
          return note ? { name: dim.name, note } : null
        })
        .filter(Boolean) as { name: string; note: string }[]

      setSdsSummary({
        rawScore,
        standardScore,
        level,
        description,
        riskNote: riskNote || undefined,
        dimensionNotes,
      })

      return scale.dimensions.map((dim) => {
        const values = dimensionMap.get(dim.name) || []
        if (values.length === 0) {
          return {
            name: dim.name,
            score: 0,
            maxScore: maxValue,
            level: "low" as const,
            description: "未检测到该维度作答",
          }
        }

        const avgScore = values.reduce((sum, value) => sum + value, 0) / values.length
        return {
          name: dim.name,
          score: Number(avgScore.toFixed(2)),
          maxScore: maxValue,
          level: "normal" as const,
          description: t("平均分 {{avg}} / {{max}}", { avg: avgScore.toFixed(2), max: maxValue }),
        }
      })
    }

    if (scaleId === "word-_-_epq") {
      const yesSet = (nums: number[]) => new Set(nums)
      const noSet = (nums: number[]) => new Set(nums)

      const eYes = yesSet([1, 5, 9, 13, 16, 22, 29, 32, 35, 40, 43, 46, 49, 53, 56, 61, 72, 76, 85])
      const eNo = noSet([26, 37])
      const nYes = yesSet([3, 6, 11, 14, 18, 20, 24, 28, 30, 34, 36, 42, 47, 51, 54, 59, 63, 66, 67, 70, 74, 78, 82, 84])
      const pYes = yesSet([19, 23, 27, 38, 41, 44, 57, 58, 65, 69, 73, 77])
      const pNo = noSet([2, 8, 10, 17, 33, 50, 62, 80])
      const lYes = yesSet([12, 31, 48, 68, 79, 81])
      const lNo = noSet([4, 7, 15, 21, 25, 39, 45, 52, 55, 60, 64, 71, 75, 83])

      let e = 0
      let n = 0
      let p = 0
      let l = 0
      let answeredCount = 0

      const scoreYesNo = (id: number, value: number, yesSet: Set<number>, noSet: Set<number>) => {
        if (yesSet.has(id) && value === 1) return 1
        if (noSet.has(id) && value === 0) return 1
        return 0
      }

      const questions = questionsData[scaleId as keyof typeof questionsData]?.questions || []
      questions.forEach((question) => {
        const raw = answers[String(question.id)]
        const numericValue = typeof raw === "number" ? raw : Number(raw)
        if (!Number.isFinite(numericValue)) return
        answeredCount += 1
        e += scoreYesNo(question.id, numericValue, eYes, eNo)
        n += scoreYesNo(question.id, numericValue, nYes, new Set())
        p += scoreYesNo(question.id, numericValue, pYes, pNo)
        l += scoreYesNo(question.id, numericValue, lYes, lNo)
      })

      if (answeredCount === 0) {
        return null
      }

      const notes: string[] = []
      if (e > 15) notes.push("外向倾向明显，偏好社交与刺激。")
      if (e < 8) notes.push("内向倾向明显，更偏好独处与秩序。")
      if (n > 14) notes.push("情绪性较高，容易焦虑或情绪波动。")
      if (n < 9) notes.push("情绪较稳定，抗压性较好。")
      if (p > 8) notes.push("精神质偏高，可能更独立或不受常规约束。")
      if (l > 18) notes.push("掩饰分偏高，作答可能存在社会期许偏差。")

      const level = (value: number, high: number, low?: number) => {
        if (value > high) return "偏高"
        if (typeof low === "number" && value < low) return "偏低"
        return "一般"
      }

      const validityNote = l > 18 ? "L分高于18，结果可能受社会期许影响，请谨慎解读。" : undefined

      setEpqSummary({
        e,
        n,
        p,
        l,
        notes,
        levels: {
          e: level(e, 15, 8),
          n: level(n, 14, 9),
          p: level(p, 8),
        },
        validityNote,
      })

      return [
        { name: "外向(E)", score: e, maxScore: 21, level: "normal", description: t("E 分 {{score}}/21", { score: e }) },
        { name: "神经质(N)", score: n, maxScore: 24, level: "normal", description: t("N 分 {{score}}/24", { score: n }) },
        { name: "精神质(P)", score: p, maxScore: 20, level: "normal", description: t("P 分 {{score}}/20", { score: p }) },
        { name: "掩饰(L)", score: l, maxScore: 20, level: "normal", description: t("L 分 {{score}}/20", { score: l }) },
      ]
    }

    if (scaleId === "60") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      const numericOptions = (scaleQuestions.options || [])
        .map((opt) => Number(opt.value))
        .filter((value) => Number.isFinite(value))
      if (numericOptions.length === 0) {
        return null
      }

      let masculinity = 0
      let femininity = 0
      let neutralPositive = 0
      let neutralNegative = 0
      let maleCount = 0
      let femaleCount = 0
      let neutralPosCount = 0
      let neutralNegCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) {
          return
        }

        if (question.dimension === "男性化特质") {
          masculinity += numericValue
          maleCount += 1
        } else if (question.dimension === "女性化特质") {
          femininity += numericValue
          femaleCount += 1
        } else if (question.dimension === "社会期望") {
          if (question.id % 2 === 1) {
            neutralPositive += numericValue
            neutralPosCount += 1
          } else {
            neutralNegative += numericValue
            neutralNegCount += 1
          }
        }
      })

      if (maleCount === 0 || femaleCount === 0) {
        return null
      }

      const mAvg = masculinity / maleCount
      const fAvg = femininity / femaleCount

      let type = "未分化型"
      if (mAvg >= 4 && fAvg >= 4) type = "双性化型"
      else if (mAvg >= 4 && fAvg < 4) type = "性别刻板型"
      else if (mAvg < 4 && fAvg >= 4) type = "交叉性别型"

      const typeDescriptions: Record<string, string> = {
        双性化型: "兼具理性与共情特质，能在任务与关系间取得平衡，适应性通常较强。",
        性别刻板型: "一类特质显著强于另一类，优势突出但可能在弱项维度受限。",
        交叉性别型: "特质组合与社会刻板印象相反，具有独特优势但可能遇到外界误读。",
        未分化型: "两类特质均偏低，建议通过练习决策与共情能力来提升适应性。",
      }

      let validityNote = ""
      if (neutralPosCount > 0 && neutralNegative > 0) {
        if (neutralPositive < 35 || neutralNegative > 45) {
          validityNote = "社会期望效验提示作答可能存在不真实倾向，结果参考性有限。"
        }
      }

      setBsriSummary({
        masculinity: Number(mAvg.toFixed(2)),
        femininity: Number(fAvg.toFixed(2)),
        neutralPositive,
        neutralNegative,
        type,
        typeDescription: typeDescriptions[type] || "",
        validityNote: validityNote || undefined,
      })

      return [
        {
          name: "男性化特质",
          score: Number(mAvg.toFixed(2)),
          maxScore: 7,
          level: "normal",
          description: t("平均分 {{avg}}", { avg: mAvg.toFixed(2) }),
        },
        {
          name: "女性化特质",
          score: Number(fAvg.toFixed(2)),
          maxScore: 7,
          level: "normal",
          description: t("平均分 {{avg}}", { avg: fAvg.toFixed(2) }),
        },
      ]
    }

    if (scaleId === "60-2") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      let mach = 0
      let narcissism = 0
      let psychopathy = 0
      let machCount = 0
      let narCount = 0
      let psyCount = 0
      let answeredCount = 0
      const psychopathyRiskIds = new Set([37, 39, 45, 53])
      let psychopathyRiskHits = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) {
          return
        }

        answeredCount += 1
        if (question.dimension === "马基雅维利主义") {
          mach += numericValue
          machCount += 1
        } else if (question.dimension === "自恋") {
          narcissism += numericValue
          narCount += 1
        } else if (question.dimension === "精神病态") {
          psychopathy += numericValue
          psyCount += 1
          if (psychopathyRiskIds.has(question.id) && numericValue >= 5) {
            psychopathyRiskHits += 1
          }
        }
      })

      if (answeredCount === 0 || machCount === 0 || narCount === 0 || psyCount === 0) {
        return null
      }

      const machPercent = (mach / (machCount * 7)) * 100
      const narPercent = (narcissism / (narCount * 7)) * 100
      const psyPercent = (psychopathy / (psyCount * 7)) * 100
      const total = mach + narcissism + psychopathy
      const totalPercent = (total / 420) * 100

      const levelOf = (percent: number) => {
        if (percent >= 71) return "高"
        if (percent >= 41) return "中"
        return "低"
      }

      let riskLevel = "低风险"
      if (totalPercent >= 71) riskLevel = "高风险"
      else if (totalPercent >= 41) riskLevel = "中风险"

      const notes: string[] = [
        t("马基雅维利主义：{{level}}强度（{{score}}分）", { level: t(levelOf(machPercent)), score: mach }),
        t("自恋：{{level}}强度（{{score}}分）", { level: t(levelOf(narPercent)), score: narcissism }),
        t("精神病态：{{level}}强度（{{score}}分）", { level: t(levelOf(psyPercent)), score: psychopathy }),
        t("整体风险：{{level}}（{{score}}分）", { level: t(riskLevel), score: total }),
      ]

      if (psychopathyRiskHits >= 3) {
        notes.push("精神病态维度关键题高分较多，提示情感淡漠风险显著。")
      }

      setDarkTriadSummary({
        mach,
        narcissism,
        psychopathy,
        total,
        riskLevel,
        notes,
      })

      return [
        { name: "马基雅维利主义", score: mach, maxScore: machCount * 7, level: "normal", description: t("得分 {{score}}", { score: mach }) },
        { name: "自恋", score: narcissism, maxScore: narCount * 7, level: "normal", description: t("得分 {{score}}", { score: narcissism }) },
        { name: "精神病态", score: psychopathy, maxScore: psyCount * 7, level: "normal", description: t("得分 {{score}}", { score: psychopathy }) },
      ]
    }

    if (scaleId === "tcm_constitution") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      const numericOptions = (scaleQuestions.options || [])
        .map((opt) => Number(opt.value))
        .filter((value) => Number.isFinite(value))
      if (numericOptions.length === 0) {
        return null
      }

      const minValue = Math.min(...numericOptions)
      const maxValue = Math.max(...numericOptions)
      const dimensionMap = new Map<string, number[]>()

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) {
          return
        }

        const adjustedValue = question.reverse ? maxValue + minValue - numericValue : numericValue
        if (!dimensionMap.has(question.dimension)) {
          dimensionMap.set(question.dimension, [])
        }
        dimensionMap.get(question.dimension)?.push(adjustedValue)
      })

      const transformScores = scale.dimensions.map((dim) => {
        const values = dimensionMap.get(dim.name) || []
        if (values.length === 0) {
          return { name: dim.name, score: 0 }
        }
        const raw = values.reduce((sum, value) => sum + value, 0)
        const transform = ((raw - values.length) / (values.length * 4)) * 100
        return { name: dim.name, score: Number(transform.toFixed(1)) }
      })

      const scoreMap = new Map(transformScores.map((item) => [item.name, item.score]))
      const pingheScore = scoreMap.get("平和质") || 0
      const biasedScores = transformScores.filter((item) => item.name !== "平和质")
      const strong = biasedScores.filter((item) => item.score >= 40).map((item) => item.name)
      const tendencies = biasedScores.filter((item) => item.score >= 30 && item.score < 40).map((item) => item.name)

      let mainType = "平和质"
      let mainNote = "整体体质较均衡，适应力较好，建议保持规律作息与适度运动。"

      if (pingheScore >= 60 && strong.length === 0 && tendencies.length === 0) {
        mainType = "平和质"
        mainNote = "整体体质较均衡，适应力较好，建议保持规律作息与适度运动。"
      } else if (pingheScore >= 60 && strong.length === 0) {
        mainType = "基本是平和质"
        mainNote = "整体偏平和，但仍存在轻度偏颇倾向，建议关注相关体质调养。"
      } else if (strong.length > 0) {
        const top = strong
          .map((name) => ({ name, score: scoreMap.get(name) || 0 }))
          .sort((a, b) => b.score - a.score)[0]
        if (top) {
          mainType = top.name
        }
      } else {
        const top = biasedScores.sort((a, b) => b.score - a.score)[0]
        if (top) {
          mainType = top.name
        }
      }

      const typeNotes: Record<string, string> = {
        平和质: "整体较为均衡，适应力较好，建议保持规律作息与适度运动。",
        气虚质: "易疲乏、气短或免疫力偏弱，建议规律作息与温和锻炼。",
        阳虚质: "畏寒、四肢发凉倾向明显，注意保暖与温阳饮食。",
        阴虚质: "内热、口干或便秘倾向，建议养阴润燥、避免熬夜。",
        痰湿质: "体内湿痰偏重，易困乏或体形偏胖，建议清淡饮食。",
        湿热质: "易口苦、油腻感或痘痘，建议清淡少辛、适度排汗。",
        血瘀质: "面色晦暗或易疼痛，建议促进血液循环与适量运动。",
        气郁质: "情绪易郁结、焦虑或叹气，建议情绪疏导与放松。",
        特禀质: "过敏或先天敏感倾向，注意规避过敏原与增强体质。",
        基本是平和质: "整体偏平和，但仍存在轻度偏颇倾向，建议关注相关体质调养。",
      }

      const typeAdvice: Record<string, string[]> = {
        平和质: [
          "保持规律作息，避免长期熬夜或过度劳累。",
          "维持均衡饮食与适度运动，避免大起大落的生活节奏。",
        ],
        气虚质: [
          "作息规律、保证睡眠，避免过劳与情绪内耗。",
          "饮食以温补健脾为主，少食生冷。",
          "运动以慢走、太极、瑜伽等温和活动为主。",
        ],
        阳虚质: [
          "注意保暖，避免久处空调或湿冷环境。",
          "饮食偏温阳（如姜、葱、羊肉等），少食寒凉。",
          "适度运动出微汗，有助于阳气升发。",
        ],
        阴虚质: [
          "减少熬夜与高强度消耗，保证充足睡眠。",
          "饮食以滋阴润燥为主，少辛辣油炸。",
          "保持情绪平稳，避免过度焦虑和烦躁。",
        ],
        痰湿质: [
          "饮食清淡少甜腻，控制精制糖与油炸。",
          "规律运动促进代谢，避免久坐不动。",
          "保持环境通风干燥，减少潮湿刺激。",
        ],
        湿热质: [
          "少辛辣油腻，减少烧烤与重口味。",
          "多补水并适度出汗，帮助湿热代谢。",
          "规律作息，避免长期熬夜导致内热。",
        ],
        血瘀质: [
          "避免久坐久站，适度运动促进循环。",
          "注意保暖，避免寒凉导致血行不畅。",
          "饮食可适量加入活血食材（如山楂、黑木耳）。",
        ],
        气郁质: [
          "保持规律作息与情绪疏导，适当倾诉与放松。",
          "增加户外活动或呼吸放松练习。",
          "饮食清淡，避免长期情绪压抑。",
        ],
        特禀质: [
          "尽量避开已知过敏原与刺激环境。",
          "增强体质与免疫力，避免过度劳累。",
          "饮食清淡，少食易诱发过敏的食物。",
        ],
        基本是平和质: [
          "维持规律作息与适度运动。",
          "关注倾向体质的饮食与生活细节。",
        ],
      }

      if (typeNotes[mainType]) {
        mainNote = typeNotes[mainType]
      }

      const adviceTargets = strong.length > 0 ? strong : tendencies
      const advice = (adviceTargets.length > 0 ? adviceTargets : [mainType])
        .flatMap((name) => typeAdvice[name] || [])
        .filter(Boolean)
      const uniqueAdvice = Array.from(new Set(advice)).slice(0, 4)

      setTcmSummary({
        mainType,
        mainNote,
        strong,
        tendencies,
        scores: transformScores,
        advice: uniqueAdvice,
      })

      return transformScores.map((item) => {
        if (item.name === "平和质") {
          return {
            name: item.name,
            score: item.score,
            maxScore: 100,
            level: "normal" as const,
            description: t("转化分 {{score}}", { score: item.score }),
          }
        }
        let level: DimensionResult["level"] = "low"
        let label = "未偏颇"
        if (item.score >= 60) {
          level = "severe"
          label = "明显偏颇"
        } else if (item.score >= 40) {
          level = "moderate"
          label = "偏颇"
        } else if (item.score >= 30) {
          level = "mild"
          label = "倾向"
        }
        return {
          name: item.name,
          score: item.score,
          maxScore: 100,
          level,
          description: t("{{label}}（转化分 {{score}}）", { label: t(label), score: item.score }),
        }
      })
    }

    if (scaleId === "yale_brown_ocd") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      let obsession = 0
      let compulsion = 0
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) {
          return
        }
        answeredCount += 1
        if (question.id <= 5) {
          obsession += numericValue
        } else {
          compulsion += numericValue
        }
      })

      if (answeredCount === 0) {
        return null
      }

      const total = obsession + compulsion
      let level = "亚临床"
      let note = "强迫症状轻微或处于亚临床范围，建议保持自我观察。"
      if (total >= 8 && total <= 15) {
        level = "轻度"
        note = "强迫症状轻度，可能影响部分日常效率，建议关注压力来源。"
      } else if (total >= 16 && total <= 23) {
        level = "中度"
        note = "强迫症状中度，可能对生活造成明显影响，建议考虑专业评估。"
      } else if (total >= 24 && total <= 31) {
        level = "重度"
        note = "强迫症状明显，可能干扰学习、工作或社交，建议尽快寻求专业支持。"
      } else if (total >= 32) {
        level = "极重"
        note = "强迫症状严重，建议尽快联系专业心理或医疗资源。"
      }

      setYaleSummary({
        obsession,
        compulsion,
        total,
        level,
        note,
        obsessionNote: (() => {
          if (obsession <= 4) return "强迫思维影响轻微，对日常影响较小。"
          if (obsession <= 9) return "强迫思维开始干扰注意力与效率，建议关注频率与触发因素。"
          if (obsession <= 14) return "强迫思维较明显，可能造成明显困扰，建议增加放松与认知调节。"
          return "强迫思维突出，容易反复侵入，建议尽快寻求专业评估。"
        })(),
        compulsionNote: (() => {
          if (compulsion <= 4) return "强迫行为影响轻微，对日常影响较小。"
          if (compulsion <= 9) return "强迫行为开始占用时间，建议关注行为频率与可替代方式。"
          if (compulsion <= 14) return "强迫行为较明显，可能影响生活节奏，建议进行行为管理。"
          return "强迫行为突出，可能明显妨碍生活，建议尽快寻求专业支持。"
        })(),
      })

      return [
        {
          name: "强迫思维",
          score: obsession,
          maxScore: 20,
          level: "normal",
          description: t("分量表分 {{score}}", { score: obsession }),
        },
        {
          name: "强迫行为",
          score: compulsion,
          maxScore: 20,
          level: "normal",
          description: t("分量表分 {{score}}", { score: compulsion }),
        },
      ]
    }

    if (scaleId === "msmt") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      const dimensionScores = new Map<string, number>()
      let total = 0
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) {
          return
        }
        answeredCount += 1
        total += numericValue
        dimensionScores.set(question.dimension, (dimensionScores.get(question.dimension) || 0) + numericValue)
      })

      if (answeredCount === 0) {
        return null
      }

      const dimensionAdvice: Record<string, string> = {
        动机太弱: "学习主动性偏低，建议设定短期目标并建立外部督促机制。",
        动机太强: "学习压力偏高，建议放缓节奏并关注身心平衡。",
        学习兴趣: "兴趣动机不足，建议找到与兴趣相关的学习连接点。",
        学习目标: "目标管理困难，建议拆分目标并设置可达的阶段任务。",
      }

      const dimensionNotes = scale.dimensions.map((dim) => {
        const score = dimensionScores.get(dim.name) || 0
        const note = score >= 3 ? dimensionAdvice[dim.name] || "该维度存在一定困扰。" : "该维度整体稳定。"
        return { name: dim.name, score, note }
      })

      const issuesCount = dimensionNotes.filter((item) => item.score >= 3).length
      let level = "无明显困扰"
      let note = "四个维度均较稳定，可保持当前学习节奏。"
      if (issuesCount === 1) {
        level = "轻度困扰"
        note = "有一个维度需要关注，建议针对薄弱项做小调整。"
      } else if (issuesCount === 2) {
        level = "中度困扰"
        note = "有两个维度存在困扰，建议适度调整学习方式与节奏。"
      } else if (issuesCount >= 3) {
        level = "较高困扰"
        note = "多个维度存在困扰，建议系统优化目标、习惯与支持环境。"
      }

      setMsmtSummary({
        total,
        level,
        note,
        dimensionNotes,
      })

      return scale.dimensions.map((dim) => {
        const score = dimensionScores.get(dim.name) || 0
        let level: DimensionResult["level"] = "low"
        if (score >= 4) level = "severe"
        else if (score >= 3) level = "moderate"
        else if (score >= 1) level = "mild"
        return {
          name: dim.name,
          score,
          maxScore: 5,
          level,
          description: t("得分 {{score}}/{{max}}", { score, max: 5 }),
        }
      })
    }

    if (scaleId === "scale") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      const scoreMap: Record<number, number> = {
        1: 1,
        2: 2,
        3: 3,
        4: 4,
        5: 5,
        6: 2,
        7: 1,
      }

      const dimensionScores = new Map<string, number>()
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) {
          return
        }
        answeredCount += 1
        const converted = scoreMap[numericValue] ?? 0
        dimensionScores.set(question.dimension, converted)
      })

      if (answeredCount === 0) {
        return null
      }

      const healthLabel = (score: number) => {
        if (score >= 5) return "高健康"
        if (score >= 4) return "较好健康"
        if (score >= 3) return "一般健康"
        if (score >= 2) return "亚健康"
        return "疾病"
      }

      const healthNote = (score: number) => {
        if (score >= 5) return "状态稳定，功能良好"
        if (score >= 4) return "整体较稳，偶有波动"
        if (score >= 3) return "需要适度关注"
        if (score >= 2) return "存在一定困扰"
        return "需重点关注"
      }

      const levelOf = (score: number): DimensionResult["level"] => {
        if (score >= 5) return "low"
        if (score >= 4) return "normal"
        if (score >= 3) return "mild"
        if (score >= 2) return "moderate"
        return "severe"
      }

      const domainGroups = [
        { name: "认知领域", items: ["感知觉", "注意", "记忆", "智力", "学习和工作"] },
        { name: "思维与语言", items: ["思维过程", "思维内容", "思维的自主性", "语言表达", "语言理解"] },
        { name: "情绪领域", items: ["焦虑体验", "愉快体验", "情绪反应"] },
        { name: "意志行为", items: ["行为", "活动", "兴趣", "人际交往", "健康关注"] },
        { name: "个性特征", items: ["自信与自尊", "安全与信任", "责任感", "活泼性", "仁慈心", "需要满足"] },
      ]

      const domains = domainGroups.map((group) => {
        const values = group.items.map((name) => dimensionScores.get(name) || 0)
        const sum = values.reduce((acc, value) => acc + value, 0)
        const avg = values.length > 0 ? sum / values.length : 0
        return {
          name: group.name,
          score: Number(avg.toFixed(2)),
          note: healthNote(avg),
        }
      })

      let overall = "整体稳定"
      let note = "多项维度保持在健康范围，可继续保持规律作息与支持性环境。"
      const lowDomains = domains.filter((item) => item.score < 2.5)
      const midDomains = domains.filter((item) => item.score >= 2.5 && item.score < 3.5)
      if (lowDomains.length >= 2) {
        overall = "需要重点关注"
        note = "多个领域出现明显困扰，建议尽快评估并建立支持与干预计划。"
      } else if (lowDomains.length === 1) {
        overall = "需要关注"
        note = "存在一个重点薄弱领域，建议针对性调整与支持。"
      } else if (midDomains.length >= 2) {
        overall = "需适度关注"
        note = "部分领域有波动，建议关注情绪与行为习惯的优化。"
      }

      setMhsSummary({
        overall,
        note,
        domains,
      })

      return scale.dimensions.map((dim) => {
        const score = dimensionScores.get(dim.name) || 0
        return {
          name: dim.name,
          score,
          maxScore: 5,
          level: levelOf(score),
          description: t("{{label}}：{{note}}（得分 {{score}}）", {
            label: t(healthLabel(score)),
            note: t(healthNote(score)),
            score,
          }),
        }
      })
    }

    if (scaleId === "scale-3") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      const numericOptions = (scaleQuestions.options || [])
        .map((opt) => Number(opt.value))
        .filter((value) => Number.isFinite(value))
      if (numericOptions.length === 0) {
        return null
      }

      const minValue = Math.min(...numericOptions)
      const maxValue = Math.max(...numericOptions)
      let total = 0
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) {
          return
        }
        answeredCount += 1
        const adjustedValue = question.reverse ? maxValue + minValue - numericValue : numericValue
        total += adjustedValue
      })

      if (answeredCount === 0) {
        return null
      }

      let level = "心理适应能力很差"
      let note = "逆境适应能力较弱，遇到压力时更容易失衡，建议提升恢复节奏。"
      if (total >= 81) {
        level = "心理适应能力很强"
        note = "面对挫折有很强的恢复力与弹性，能保持积极行动。"
      } else if (total >= 61) {
        level = "心理适应能力较强"
        note = "多数压力情境下恢复力较好，仍可保持稳定发挥。"
      } else if (total >= 41) {
        level = "心理适应能力一般"
        note = "在压力情境下偶有波动，建议加强应对策略与支持系统。"
      } else if (total >= 21) {
        level = "心理适应能力较差"
        note = "压力下容易受影响，建议降低负荷并练习恢复方法。"
      }

      setAqSummary({
        total,
        level,
        note,
      })

      return [
        {
          name: "逆境适应能力",
          score: total,
          maxScore: 100,
          level: "normal",
          description: t("总分 {{score}}/100", { score: total }),
        },
      ]
    }

    if (scaleId === "mhrsp") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      const dimensionScores = new Map<string, number>()
      let total = 0
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) {
          return
        }
        answeredCount += 1
        total += numericValue
        dimensionScores.set(question.dimension, (dimensionScores.get(question.dimension) || 0) + numericValue)
      })

      if (answeredCount === 0) {
        return null
      }

      const issues = scale.dimensions
        .map((dim) => ({ name: dim.name, score: dimensionScores.get(dim.name) || 0 }))
        .filter((item) => item.score >= 10)
        .map((item) => item.name)

      let note = "各维度未见明显异常表现，建议继续观察与支持。"
      if (issues.length === 1) {
        note = "存在一个维度需要关注，建议针对性了解成因并给予支持。"
      } else if (issues.length >= 2) {
        note = "多个维度分数偏高，建议尽快进一步评估并制定干预计划。"
      }

      setMhrspSummary({
        total,
        issues,
        note,
      })

      return scale.dimensions.map((dim) => {
        const score = dimensionScores.get(dim.name) || 0
        const level: DimensionResult["level"] = score >= 10 ? "moderate" : "low"
        const description = score >= 10 ? "存在一定问题" : "未见明显问题"
        return {
          name: dim.name,
          score,
          maxScore: 20,
          level,
          description: t("{{desc}}（得分 {{score}}/20）", { desc: t(description), score }),
        }
      })
    }

    if (scaleId === "37") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      const buckets: Record<string, number[]> = {
        控制欲望: [],
        嫉妒强度: [],
        情感依赖: [],
        关系不安全感: [],
      }

      let answeredCount = 0
      const validityIds = new Set([10, 20, 28, 36])
      let validityHigh = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) return
        answeredCount += 1
        if (buckets[question.dimension]) {
          buckets[question.dimension].push(numericValue)
        }
        if (validityIds.has(question.id) && numericValue >= 6) {
          validityHigh += 1
        }
      })

      if (answeredCount === 0) {
        return null
      }

      const avg = (values: number[]) => {
        if (values.length === 0) return 0
        return values.reduce((sum, value) => sum + value, 0) / values.length
      }

      const control = avg(buckets["控制欲望"])
      const jealousy = avg(buckets["嫉妒强度"])
      const dependency = avg(buckets["情感依赖"])
      const insecurity = avg(buckets["关系不安全感"])
      const total = (control + jealousy + dependency + insecurity) / 4

      let level = "安全级"
      let note = "占有欲处于安全范围，关系边界较稳定。"
      if (total >= 4.5) {
        level = "高危级"
        note = "占有欲明显偏高，关系易出现控制与冲突，建议尽快调整建议或寻求支持。"
      } else if (total >= 3.5) {
        level = "风险级"
        note = "占有欲中度偏高，部分维度突出，可能引发关系紧张。"
      } else if (total >= 2.5) {
        level = "关注级"
        note = "占有欲轻度偏高，建议关注沟通方式与边界感。"
      }

      let type = "安全型"
      const highDimensions = [
        { name: "控制欲望", score: control },
        { name: "嫉妒强度", score: jealousy },
        { name: "情感依赖", score: dependency },
        { name: "关系不安全感", score: insecurity },
      ].filter((item) => item.score >= 4.5)

      if (total >= 4.5 && highDimensions.length >= 2) {
        type = "偏执型"
      } else if (total >= 3.5 && highDimensions.length > 0) {
        const top = highDimensions.sort((a, b) => b.score - a.score)[0]
        if (top?.name === "控制欲望") type = "控制型"
        else if (top?.name === "嫉妒强度") type = "嫉妒型"
        else if (top?.name === "情感依赖") type = "依赖型"
        else type = "偏执型"
      } else if (total >= 2.5) {
        type = "关注型"
      }

      let validityNote = ""
      if (validityHigh >= 3 && level !== "高危级") {
        level = "高危级"
        validityNote = "效验题高分较多，已上调为高危级，建议谨慎解读并关注极端行为风险。"
      } else {
        const maxDim = Math.max(control, jealousy, dependency, insecurity)
        if (total < 3.5 && maxDim >= 5.5) {
          validityNote = "维度分与总分不一致，结果参考有限，建议复测。"
        }
      }

      const typeAdvice: Record<string, string[]> = {
        安全型: [
          "保持边界感，持续进行情绪与需求沟通。",
          "固定安排“二人时间 + 各自时间”，平衡独立与亲密。",
        ],
        关注型: [
          "记录触发占有欲的情境，练习用“描述感受”替代指责。",
          "建立可执行的沟通规则（如晚归提前说明）。",
        ],
        控制型: [
          "减少查岗与监控行为，用“每天10分钟沟通”替代追问。",
          "约定边界与尊重隐私，给予伴侣一定自主空间。",
          "当焦虑升高时先暂停行动，做呼吸放松再沟通。",
        ],
        嫉妒型: [
          "把“对方正常互动≠不爱我”写成提醒卡片反复练习。",
          "遇到不安时先表达感受，再讨论事实而非猜测。",
          "培养自我价值感（记录每日3件优点/成就）。",
        ],
        依赖型: [
          "每周安排1次独立活动，培养个人兴趣与社交。",
          "把“需求与请求”分开表达，减少讨好与过度迎合。",
          "学习情绪自我调节（写情绪日记或冥想）。",
        ],
        偏执型: [
          "立即停止监控、威胁等高风险行为，确保关系安全。",
          "尽快寻求专业心理支持，优先处理创伤与不安全感。",
          "与可信任的人建立支持网络，避免把全部情绪压在伴侣身上。",
        ],
      }

      setLpasSummary({
        control: Number(control.toFixed(2)),
        jealousy: Number(jealousy.toFixed(2)),
        dependency: Number(dependency.toFixed(2)),
        insecurity: Number(insecurity.toFixed(2)),
        total: Number(total.toFixed(2)),
        level,
        type,
        note,
        validityNote: validityNote || undefined,
        advice: typeAdvice[type] || [],
      })

      const toLevel = (value: number): DimensionResult["level"] => {
        if (value >= 5.5) return "severe"
        if (value >= 4.5) return "moderate"
        if (value >= 3.5) return "mild"
        return "low"
      }

      return [
        { name: "控制欲望", score: Number(control.toFixed(2)), maxScore: 7, level: toLevel(control), description: "维度均分" },
        { name: "嫉妒强度", score: Number(jealousy.toFixed(2)), maxScore: 7, level: toLevel(jealousy), description: "维度均分" },
        { name: "情感依赖", score: Number(dependency.toFixed(2)), maxScore: 7, level: toLevel(dependency), description: "维度均分" },
        { name: "关系不安全感", score: Number(insecurity.toFixed(2)), maxScore: 7, level: toLevel(insecurity), description: "维度均分" },
      ]
    }

    if (scaleId === "scale-8") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      const maxPerItem = new Map<number, number>()
      scaleQuestions.questions.forEach((question) => {
        const values = (question.options || [])
          .map((opt) => Number(opt.value))
          .filter((value) => Number.isFinite(value))
        maxPerItem.set(question.id, values.length > 0 ? Math.max(...values) : 0)
      })

      const factorMap: Record<string, number[]> = {
        "焦虑/躯体化": [10, 11, 12, 15, 17],
        体重: [16],
        认识障碍: [2, 3, 9, 19, 20, 21],
        日夜变化: [18],
        阻滞: [1, 7, 8, 14],
        睡眠障碍: [4, 5, 6],
        绝望感: [22, 23, 24],
      }

      const factorScores = new Map<string, number>()
      Object.keys(factorMap).forEach((key) => factorScores.set(key, 0))

      let total = 0
      let answeredCount = 0
      let hasNa = false

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        if (rawValue === "na") {
          hasNa = true
          return
        }
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) return
        answeredCount += 1
        total += numericValue
        for (const [factor, ids] of Object.entries(factorMap)) {
          if (ids.includes(question.id)) {
            factorScores.set(factor, (factorScores.get(factor) || 0) + numericValue)
            break
          }
        }
      })

      if (answeredCount === 0) {
        return null
      }

      let level = "正常"
      let note = "抑郁症状总体较轻或未见明显异常。"
      if (total > 35) {
        level = "严重抑郁"
        note = "症状严重，建议尽快进行专业评估与干预。"
      } else if (total >= 21) {
        level = "可确诊抑郁"
        note = "抑郁症状明显，建议寻求专业帮助。"
      } else if (total >= 8) {
        level = "可能有抑郁"
        note = "存在抑郁倾向，建议关注情绪变化与支持系统。"
      }

      setHamdSummary({
        total,
        level,
        note,
        naNote: hasNa ? "性症状选择不适用，未计入总分。" : undefined,
      })

      return scale.dimensions.map((dim) => {
        const ids = factorMap[dim.name] || []
        const score = factorScores.get(dim.name) || 0
        const maxScore = ids.reduce((sum, id) => sum + (maxPerItem.get(id) || 0), 0) || 1
        const level: DimensionResult["level"] = score >= maxScore * 0.6 ? "moderate" : "normal"
        return {
          name: dim.name,
          score,
          maxScore,
          level,
          description: t("得分 {{score}}/{{max}}", { score, max: maxScore }),
        }
      })
    }

    if (scaleId === "scale-10") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      const dimensionScores = new Map<string, number[]>()
      let totalScore = 0
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) return
        answeredCount += 1
        totalScore += numericValue
        if (!dimensionScores.has(question.dimension)) {
          dimensionScores.set(question.dimension, [])
        }
        dimensionScores.get(question.dimension)?.push(numericValue)
      })

      if (answeredCount === 0) {
        return null
      }

      const totalAvg = totalScore / answeredCount
      let level = "良好"
      let note = "总体心理健康状况较稳定。"
      if (totalAvg >= 4) {
        level = "较重"
        note = "总体心理问题较明显，建议尽快寻求专业支持。"
      } else if (totalAvg >= 3) {
        level = "中等"
        note = "心理问题较为突出，建议尽快调整与获得支持。"
      } else if (totalAvg >= 2) {
        level = "轻度"
        note = "存在轻度心理困扰，可通过自我调节与支持改善。"
      }

      const highlights = scale.dimensions
        .map((dim) => {
          const values = dimensionScores.get(dim.name) || []
          const avg = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0
          return { name: dim.name, score: Number(avg.toFixed(2)) }
        })
        .filter((item) => item.score >= 3)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)

      setWangSummary({
        totalAvg: Number(totalAvg.toFixed(2)),
        level,
        note,
        highlights,
      })

      return scale.dimensions.map((dim) => {
        const values = dimensionScores.get(dim.name) || []
        const avg = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0
        let level: DimensionResult["level"] = "low"
        if (avg >= 4) level = "severe"
        else if (avg >= 3) level = "moderate"
        else if (avg >= 2) level = "mild"
        return {
          name: dim.name,
          score: Number(avg.toFixed(2)),
          maxScore: 5,
          level,
          description: t("均分 {{avg}}", { avg: avg.toFixed(2) }),
        }
      })
    }

    if (scaleId === "scale-11") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      let ce = 0
      let ro = 0
      let ac = 0
      let ae = 0
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        if (!rawValue) return
        const value = String(rawValue).toUpperCase()
        answeredCount += 1
        if (value === "A") ce += 1
        else if (value === "B") ro += 1
        else if (value === "C") ac += 1
        else if (value === "D") ae += 1
      })

      if (answeredCount === 0) {
        return null
      }

      const x = ac - ce
      const y = ae - ro

      let style = "分散型"
      let note = "偏好具体经验与省思观察，富有想象力，善于从不同角度看问题。"

      if (x >= 0 && y >= 0) {
        style = "聚合型"
        note = "偏好抽象概念与主动实验，擅长解决问题并将理论应用于实践。"
      } else if (x >= 0 && y < 0) {
        style = "同化型"
        note = "偏好抽象概念与省思观察，善于建立理论框架与系统思考。"
      } else if (x < 0 && y >= 0) {
        style = "适应型"
        note = "偏好具体经验与主动实验，喜欢行动与实践，适应力强。"
      }

      setKolbSummary({ ce, ro, ac, ae, style, note })

      return [
        { name: "具体经验", score: ce, maxScore: 12, level: "normal", description: "选项次数" },
        { name: "省思观察", score: ro, maxScore: 12, level: "normal", description: "选项次数" },
        { name: "抽象概念", score: ac, maxScore: 12, level: "normal", description: "选项次数" },
        { name: "主动实验", score: ae, maxScore: 12, level: "normal", description: "选项次数" },
      ]
    }

    if (scaleId === "scale-13") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      let night = 0
      let day = 0
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) return
        answeredCount += 1
        if (question.dimension === "夜间睡眠障碍") night += numericValue
        else if (question.dimension === "日间功能损害") day += numericValue
      })

      if (answeredCount === 0) {
        return null
      }

      const total = night + day
      let level = "无失眠倾向"
      let note = "睡眠状态总体良好，可保持规律作息。"
      if (total >= 15) {
        level = "重度失眠"
        note = "失眠症状明显，建议尽快就医评估并干预。"
      } else if (total >= 7) {
        level = "轻中度失眠"
        note = "存在明显睡眠问题，建议调整作息并考虑专业咨询。"
      } else if (total >= 4) {
        level = "可疑失眠"
        note = "有轻微睡眠困扰，建议优化睡眠习惯并观察。"
      }

      setAisSummary({
        total,
        night,
        day,
        level,
        note,
      })

      return [
        {
          name: "夜间睡眠障碍",
          score: night,
          maxScore: 15,
          level: "normal",
          description: t("得分 {{score}}/{{max}}", { score: night, max: 15 }),
        },
        {
          name: "日间功能损害",
          score: day,
          maxScore: 9,
          level: "normal",
          description: t("得分 {{score}}/{{max}}", { score: day, max: 9 }),
        },
      ]
    }

    if (scaleId === "hama") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      let psychic = 0
      let somatic = 0
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) return
        answeredCount += 1
        if (question.dimension === "精神性焦虑") psychic += numericValue
        else if (question.dimension === "躯体性焦虑") somatic += numericValue
      })

      if (answeredCount === 0) {
        return null
      }

      const total = psychic + somatic
      let level = "无明显焦虑"
      let note = "总体焦虑水平较低，建议保持规律作息与稳定情绪管理。"
      if (total >= 30) {
        level = "严重焦虑"
        note = "焦虑症状显著，已明显影响身心状态，建议尽快进行专业评估。"
      } else if (total >= 22) {
        level = "明显焦虑"
        note = "焦虑症状较突出，可能影响日常功能，建议及时寻求支持。"
      } else if (total >= 15) {
        level = "肯定有焦虑"
        note = "已出现较明显焦虑表现，建议关注压力来源并进行调节。"
      } else if (total >= 8) {
        level = "可能有焦虑"
        note = "存在一定焦虑迹象，可尝试改善睡眠与放松训练。"
      }

      setHamaSummary({
        total,
        psychic,
        somatic,
        level,
        note,
      })

      return [
        {
          name: "精神性焦虑",
          score: psychic,
          maxScore: 28,
          level: "normal",
          description: t("得分 {{score}}/{{max}}", { score: psychic, max: 28 }),
        },
        {
          name: "躯体性焦虑",
          score: somatic,
          maxScore: 28,
          level: "normal",
          description: t("得分 {{score}}/{{max}}", { score: somatic, max: 28 }),
        },
      ]
    }

    if (scaleId === "scale-5") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      let aScore = 0
      let bScore = 0
      let cScore = 0
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        if (!rawValue) return
        const value = String(rawValue).trim().toUpperCase()
        let score = 0
        if (value === "A") score = 2
        else if (value === "B") score = 1
        else if (value === "C") score = 0
        else return
        answeredCount += 1
        if (question.dimension === "A类") aScore += score
        else if (question.dimension === "B类") bScore += score
        else if (question.dimension === "C类") cScore += score
      })

      if (answeredCount === 0) {
        return null
      }

      const notes: string[] = []
      if (aScore <= 4 && bScore <= 4) {
        notes.push("心理非常健康，神经也非常正常。")
      } else if (aScore <= 7 && bScore <= 7) {
        notes.push("心理健康情况一般，可算是比较正常。")
      } else if (aScore <= 10 || bScore <= 10) {
        notes.push("神经有些疲倦，建议减轻压力并进行放松。")
      }
      if (aScore >= 11) {
        notes.push("A类得分偏高，可能有神经衰弱倾向，请关注自身状态。")
      }
      if (bScore >= 11) {
        notes.push("B类得分偏高，建议尽早进行心理咨询或辅导。")
      }
      if (cScore >= 4) {
        notes.push("C类得分偏高，可能存在较强妄想倾向，建议及时寻求专业帮助。")
      }
      if (notes.length === 0) {
        notes.push("结果介于正常范围与轻度压力之间，建议保持规律作息。")
      }

      setMentalSelfSummary({ aScore, bScore, cScore, notes })

      const avgA = aScore / 11
      const avgB = bScore / 6
      const avgC = cScore / 3
      const aInfo = getLevelInfo(avgA)
      const bInfo = getLevelInfo(avgB)
      const cInfo = getLevelInfo(avgC)

      return [
        {
          name: "A类",
          score: Number(avgA.toFixed(2)),
          maxScore: 2,
          level: aInfo.level,
          description: t("得分 {{score}}/{{max}}", { score: aScore, max: 22 }),
        },
        {
          name: "B类",
          score: Number(avgB.toFixed(2)),
          maxScore: 2,
          level: bInfo.level,
          description: t("得分 {{score}}/{{max}}", { score: bScore, max: 12 }),
        },
        {
          name: "C类",
          score: Number(avgC.toFixed(2)),
          maxScore: 2,
          level: cInfo.level,
          description: t("得分 {{score}}/{{max}}", { score: cScore, max: 6 }),
        },
      ]
    }

    if (scaleId === "scale-9") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      const dimensionMap = new Map<string, number[]>()
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) return
        answeredCount += 1
        if (!dimensionMap.has(question.dimension)) {
          dimensionMap.set(question.dimension, [])
        }
        dimensionMap.get(question.dimension)?.push(numericValue)
      })

      if (answeredCount === 0) {
        return null
      }

      const scores = scale.dimensions.map((dim) => {
        const values = dimensionMap.get(dim.name) || []
        const sum = values.reduce((total, value) => total + value, 0)
        return { name: dim.name, score: sum }
      })

      const sorted = [...scores].sort((a, b) => b.score - a.score)
      const dominant = sorted[0]?.name || "奉献之爱"
      const secondary = sorted[1]?.name
      const notes: Record<string, string> = {
        情欲之爱: "重视外在吸引与浪漫体验，容易快速投入关系。",
        游戏之爱: "偏轻松自由的相处模式，享受过程但不愿被束缚。",
        友情之爱: "关系建立在信任与陪伴上，重视稳定与互相理解。",
        现实之爱: "择偶更讲现实条件与长期规划，强调实际匹配度。",
        激情之爱: "投入度高、占有欲强，情绪起伏易受关系影响。",
        奉献之爱: "倾向无私付出，重视对方幸福与关系责任。",
      }

      setLoveStyleSummary({
        dominant,
        secondary,
        scores,
        note: notes[dominant] || "主要爱情倾向清晰，可结合实际情况理解关系需求。",
      })

      return scores.map((item) => ({
        name: item.name,
        score: item.score,
        maxScore: 35,
        level: "normal",
        description: t("得分 {{score}}/{{max}}", { score: item.score, max: 35 }),
      }))
    }

    if (scaleId === "0129") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      const dimensionMap = new Map<string, number[]>()
      let answeredCount = 0

      const getMinMax = (question: { options?: { value: number | string }[] }) => {
        const opts = (question.options || scaleQuestions.options || [])
          .map((opt) => Number(opt.value))
          .filter((value) => Number.isFinite(value))
        if (opts.length === 0) return null
        return { min: Math.min(...opts), max: Math.max(...opts) }
      }

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) return
        const minMax = getMinMax(question)
        if (!minMax) return
        const adjustedValue = question.reverse ? minMax.max + minMax.min - numericValue : numericValue
        answeredCount += 1
        if (!dimensionMap.has(question.dimension)) {
          dimensionMap.set(question.dimension, [])
        }
        dimensionMap.get(question.dimension)?.push(adjustedValue)
      })

      if (answeredCount === 0) {
        return null
      }

      const sumBy = (name: string) => (dimensionMap.get(name) || []).reduce((sum, value) => sum + value, 0)
      const avoidance = sumBy("恋爱依恋回避")
      const anxiety = sumBy("恋爱依恋焦虑")

      const avoidHigh = avoidance > 68
      const anxHigh = anxiety > 68
      let attachmentType = "安全型"
      if (!avoidHigh && anxHigh) attachmentType = "焦虑型"
      else if (avoidHigh && !anxHigh) attachmentType = "拒绝型"
      else if (avoidHigh && anxHigh) attachmentType = "恐惧型"

      const attachmentNotes: Record<string, string> = {
        安全型: "依恋相对稳定，既能亲近也能保持适度独立。",
        焦虑型: "更需要安全感与确认，关系中可能更敏感。",
        拒绝型: "倾向保持距离，重视独立与边界感。",
        恐惧型: "既渴望亲近又害怕受伤，关系中易矛盾拉扯。",
      }
      const motiveAdviceMap: Record<string, string> = {
        情感型: "重视爱与归属感，适合能提供情感支持、愿意深度沟通的伴侣。",
        情欲型: "看重浪漫与吸引力，适合重视亲密与表达、愿意共同经营激情的伴侣。",
        婚姻型: "以长期稳定为核心，适合价值观一致、愿意承诺与规划未来的伴侣。",
        社会型: "受外界期望影响较多，适合能共同面对社会压力、关系节奏稳定的伴侣。",
        游戏型: "偏好轻松有趣的相处，适合幽默灵活、不过度束缚的伴侣。",
        混合型择偶动机: "动机多元且分散，建议优先明确最看重的需求再进入关系。",
      }
      const standardAdviceMap: Record<string, string> = {
        才智: "重视能力与思维契合，适合能交流成长、认知对话顺畅的伴侣。",
        外貌: "重视外在吸引力，适合审美一致、愿意经营仪式感的伴侣。",
        家庭背景: "看重现实与稳定性，适合家庭价值观接近、生活方式匹配的伴侣。",
        个性品质: "重视性格与价值观，适合性格互补、沟通顺畅的伴侣。",
        混合型择偶标准: "标准多元，建议先排序优先级，避免在选择中犹豫不决。",
      }

      const motiveNames = ["情感型", "情欲型", "婚姻型", "社会型", "游戏型"]
      const standardNames = ["才智", "外貌", "家庭背景", "个性品质"]
      const motiveScores = motiveNames.map((name) => ({ name, score: sumBy(name) }))
      const standardScores = standardNames.map((name) => ({ name, score: sumBy(name) }))

      const pickTopLabel = (items: { name: string; score: number }[], mixedLabel: string) => {
        const max = Math.max(...items.map((item) => item.score))
        const tops = items.filter((item) => item.score === max).map((item) => item.name)
        if (tops.length === 1) return tops[0]
        if (tops.length === 2) return tops.join("、")
        return mixedLabel
      }

      const motiveLabel = pickTopLabel(motiveScores, "混合型择偶动机")
      const standardLabel = pickTopLabel(standardScores, "混合型择偶标准")

      setPartnerSummary({
        attachmentType,
        avoidance,
        anxiety,
        motiveLabel,
        standardLabel,
        note: attachmentNotes[attachmentType] || "",
        motiveAdvice: motiveAdviceMap[motiveLabel] || "择偶动机多元，可结合现实情况进一步澄清需求。",
        standardAdvice: standardAdviceMap[standardLabel] || "择偶标准多元，可结合实际关系体验调整权重。",
        motiveScores,
        standardScores,
      })

      return [
        {
          name: "恋爱依恋回避",
          score: avoidance,
          maxScore: 105,
          level: avoidHigh ? "severe" : "normal",
          description: t("得分 {{score}}/{{max}}", { score: avoidance, max: 105 }),
        },
        {
          name: "恋爱依恋焦虑",
          score: anxiety,
          maxScore: 105,
          level: anxHigh ? "severe" : "normal",
          description: t("得分 {{score}}/{{max}}", { score: anxiety, max: 105 }),
        },
        ...motiveScores.map((item) => ({
          name: item.name,
          score: item.score,
          maxScore: 15,
          level: "normal" as const,
          description: t("得分 {{score}}/{{max}}", { score: item.score, max: 15 }),
        })),
        ...standardScores.map((item) => ({
          name: item.name,
          score: item.score,
          maxScore: 15,
          level: "normal" as const,
          description: t("得分 {{score}}/{{max}}", { score: item.score, max: 15 }),
        })),
      ]
    }

    if (scaleId === "scale-14") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      const numericOptions = (scaleQuestions.options || [])
        .map((opt) => Number(opt.value))
        .filter((value) => Number.isFinite(value))
      if (numericOptions.length === 0) {
        return null
      }
      const minValue = Math.min(...numericOptions)
      const maxValue = Math.max(...numericOptions)

      let valueTotal = 0
      let monitorTotal = 0
      let efficacyTotal = 0
      let valueCount = 0
      let monitorCount = 0
      let efficacyCount = 0
      const subTotals: Record<string, { total: number; count: number }> = {}

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) return
        const adjustedValue = question.reverse ? maxValue + minValue - numericValue : numericValue
        const sub = question.dimension
        if (!subTotals[sub]) {
          subTotals[sub] = { total: 0, count: 0 }
        }
        subTotals[sub].total += adjustedValue
        subTotals[sub].count += 1
        if (question.dimension.startsWith("时间价值感")) {
          valueTotal += adjustedValue
          valueCount += 1
        } else if (question.dimension.startsWith("时间监控观")) {
          monitorTotal += adjustedValue
          monitorCount += 1
        } else if (question.dimension.startsWith("时间效能感")) {
          efficacyTotal += adjustedValue
          efficacyCount += 1
        }
      })

      const totalCount = valueCount + monitorCount + efficacyCount
      if (totalCount == 0) {
        return null
      }

      const valueAvg = valueCount ? valueTotal / valueCount : 0
      const monitorAvg = monitorCount ? monitorTotal / monitorCount : 0
      const efficacyAvg = efficacyCount ? efficacyTotal / efficacyCount : 0
      const totalAvg = Number(((valueAvg + monitorAvg + efficacyAvg) / 3).toFixed(2))
      const subScores = Object.entries(subTotals).map(([name, meta]) => ({
        name,
        score: Number((meta.total / meta.count).toFixed(2)),
      }))

      let note = "时间管理倾向良好，能较好规划并执行目标。"
      if (totalAvg < 2.5) {
        note = "时间管理倾向偏弱，建议加强计划性与执行复盘。"
      } else if (totalAvg < 3.5) {
        note = "时间管理倾向一般，可通过设定优先级与复盘提升效率。"
      }

      setTimeMgmtSummary({
        valueScore: Number(valueAvg.toFixed(2)),
        monitorScore: Number(monitorAvg.toFixed(2)),
        efficacyScore: Number(efficacyAvg.toFixed(2)),
        subScores,
        totalAvg,
        note,
      })

      return [
        {
          name: "时间价值感",
          score: Number(valueAvg.toFixed(2)),
          maxScore: maxValue,
          level: getLevelInfo(valueAvg).level,
          description: t("平均 {{avg}}/{{max}}", { avg: valueAvg.toFixed(2), max: maxValue }),
        },
        {
          name: "时间监控观",
          score: Number(monitorAvg.toFixed(2)),
          maxScore: maxValue,
          level: getLevelInfo(monitorAvg).level,
          description: t("平均 {{avg}}/{{max}}", { avg: monitorAvg.toFixed(2), max: maxValue }),
        },
        {
          name: "时间效能感",
          score: Number(efficacyAvg.toFixed(2)),
          maxScore: maxValue,
          level: getLevelInfo(efficacyAvg).level,
          description: t("平均 {{avg}}/{{max}}", { avg: efficacyAvg.toFixed(2), max: maxValue }),
        },
      ]
    }

    if (scaleId === "scale-15") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      const dimensionMap = new Map<string, number[]>()
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) return
        answeredCount += 1
        if (!dimensionMap.has(question.dimension)) {
          dimensionMap.set(question.dimension, [])
        }
        dimensionMap.get(question.dimension)?.push(numericValue)
      })

      if (answeredCount === 0) {
        return null
      }

      const scores = scale.dimensions.map((dim) => {
        const values = dimensionMap.get(dim.name) || []
        const sum = values.reduce((total, value) => total + value, 0)
        return { name: dim.name, score: sum }
      })
      const sorted = [...scores].sort((a, b) => b.score - a.score)
      const dominant = sorted[0]?.name || "多血质"
      const secondary = sorted[1]?.name
      const notes: Record<string, string> = {
        胆汁质: "行动力强、反应快，但情绪易急躁，建议学会情绪调节。",
        多血质: "活泼外向、适应力强，但注意提升持续专注与自律。",
        粘液质: "沉稳可靠、耐性强，但可尝试更灵活与主动表达。",
        抑郁质: "细腻敏感、思考深入，但需关注情绪压力与自我支持。",
      }
      const normTable: Record<string, { male: number[][]; female: number[][] }> = {
        胆汁质: {
          male: [[15, 40], [41, 47], [48, 54], [55, 61], [62, 75]],
          female: [[15, 41], [42, 47], [48, 54], [55, 60], [61, 75]],
        },
        多血质: {
          male: [[15, 37], [38, 44], [45, 52], [53, 59], [60, 75]],
          female: [[15, 37], [38, 44], [45, 52], [53, 59], [60, 75]],
        },
        粘液质: {
          male: [[15, 42], [43, 48], [49, 55], [56, 61], [62, 75]],
          female: [[15, 41], [42, 47], [48, 54], [55, 60], [61, 75]],
        },
        抑郁质: {
          male: [[15, 43], [44, 49], [50, 56], [57, 62], [63, 75]],
          female: [[15, 44], [45, 50], [51, 56], [57, 62], [63, 75]],
        },
      }
      const normLabels = ["很不明显", "比较不明显", "中等", "比较明显", "很明显"]
      const getLevel = (type: string, score: number, gender: "male" | "female") => {
        const ranges = normTable[type]?.[gender] || []
        for (let i = 0; i < ranges.length; i += 1) {
          const [min, max] = ranges[i]
          if (score >= min && score <= max) {
            return normLabels[i]
          }
        }
        return "未知"
      }
      const norms = scores.map((item) => ({
        name: item.name,
        male: getLevel(item.name, item.score, "male"),
        female: getLevel(item.name, item.score, "female"),
      }))

      setTemperamentSummary({
        dominant,
        secondary,
        scores,
        note: notes[dominant] || "气质类型分布较均衡，可结合日常体验理解优势。",
        norms,
      })

      return scores.map((item) => ({
        name: item.name,
        score: item.score,
        maxScore: 75,
        level: "normal" as const,
        description: t("得分 {{score}}/{{max}}", { score: item.score, max: 75 }),
      }))
    }

    if (scaleId === "scale-16") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      const dimensionMap = new Map<string, number[]>()
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) return
        answeredCount += 1
        if (!dimensionMap.has(question.dimension)) {
          dimensionMap.set(question.dimension, [])
        }
        dimensionMap.get(question.dimension)?.push(numericValue)
      })

      if (answeredCount === 0) {
        return null
      }

      const scores = scale.dimensions.map((dim) => {
        const values = dimensionMap.get(dim.name) || []
        const sum = values.reduce((total, value) => total + value, 0)
        return { name: dim.name, score: sum }
      })

      const allZero = scores.every((item) => item.score === 0)
      const allEqualNonZero =
        scores.length > 0 && scores.every((item) => item.score === scores[0].score) && scores[0].score !== 0
      const sorted = [...scores].sort((a, b) => b.score - a.score)
      const top = sorted.slice(0, 3).map((item) => item.name.match(/[A-Z]/)?.[0] || "").join("")
      const dominant = sorted[0]?.name || "现实型(R)"
      const secondary = sorted[1]?.name
      const notes: Record<string, string> = {
        "现实型(R)": "偏好动手操作与具体事务，适合实践与技能导向方向。",
        "研究型(I)": "偏好分析与探索，适合研究与逻辑推理导向方向。",
        "艺术型(A)": "偏好创意与表达，适合艺术与创新导向方向。",
        "社会型(S)": "偏好助人沟通，适合教育与服务导向方向。",
        "管理型(E)": "偏好领导与影响，适合管理与商业导向方向。",
        "传统型(C)": "偏好规则与秩序，适合事务处理与数据管理方向。",
      }
      const majorMap: Record<string, string[]> = {
        "艺术型(A)": [
          "艺术学类",
          "新闻传播",
          "汉语言文学",
          "艺术教育",
          "装潢设计与工艺教育",
          "广播电视工程",
        ],
        "传统型(C)": [
          "会计学",
          "财务管理",
          "经济学类",
          "法学类",
          "图书馆学",
          "档案学",
        ],
        "管理型(E)": [
          "工商管理",
          "公共管理",
          "市场营销",
          "管理科学与工程",
          "人力资源管理",
          "金融与国际贸易",
        ],
        "研究型(I)": [
          "理学类",
          "工学类",
          "基础医学",
          "心理学",
          "统计学",
          "教育技术学",
        ],
        "现实型(R)": [
          "工学类",
          "土建类",
          "测绘类",
          "交通运输",
          "应用电子技术教育",
          "运动人体科学",
        ],
        "社会型(S)": [
          "教育学类",
          "心理学/应用心理学",
          "社会学/社会工作",
          "护理学",
          "公共事业管理",
          "旅游管理",
        ],
      }

      if (allZero) {
        setHollandSummary({
          code: "",
          dominant: "未形成明显兴趣倾向",
          scores,
          note: "全部作答为“否”，尚未体现明显职业兴趣倾向，可尝试重新作答或结合实际兴趣再判断。",
          majors: [],
        })
      } else if (allEqualNonZero) {
        setHollandSummary({
          code: "",
          dominant: "兴趣广泛/均衡型",
          scores,
          note: "六维度得分一致，兴趣覆盖较广，建议结合学科优势与职业体验深入辨别。",
          majors: [],
        })
      } else {
        setHollandSummary({
          code: top || "RIA",
          dominant,
          secondary,
          scores,
          note: notes[dominant] || "职业兴趣倾向较均衡，可结合学科优势再选择。",
          majors: majorMap[dominant] || [],
        })
      }

      return scores.map((item) => ({
        name: item.name,
        score: item.score,
        maxScore: 8,
        level: "normal" as const,
        description: t("得分 {{score}}/{{max}}", { score: item.score, max: 8 }),
      }))
    }

    if (scaleId === "scale-4") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      const dimensionMap = new Map<string, number[]>()
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) return
        answeredCount += 1
        if (!dimensionMap.has(question.dimension)) {
          dimensionMap.set(question.dimension, [])
        }
        dimensionMap.get(question.dimension)?.push(numericValue)
      })

      if (answeredCount === 0) {
        return null
      }

      const scores = scale.dimensions.map((dim) => {
        const values = dimensionMap.get(dim.name) || []
        const sum = values.reduce((total, value) => total + value, 0)
        return { name: dim.name, score: sum }
      })

      const getInterestLevel = (score: number) => {
        if (score >= 37) return "很感兴趣"
        if (score >= 28) return "较感兴趣"
        if (score >= 19) return "兴趣一般"
        return "不太感兴趣"
      }

      const scoreValues = scores.map((item) => item.score)
      const maxScore = Math.max(...scoreValues)
      const minScore = Math.min(...scoreValues)
      const note =
        maxScore - minScore >= 12
          ? "学科兴趣差异较明显，可优先关注优势学科并结合实际体验确认方向。"
          : "学科兴趣分布较均衡，可结合学习体验与长期目标进一步聚焦。"

      const sorted = [...scores].sort((a, b) => b.score - a.score)
      const top = sorted.slice(0, 3).map((item) => ({
        name: item.name,
        score: item.score,
        level: getInterestLevel(item.score),
      }))
      const bottom = sorted.slice(-3).reverse().map((item) => ({
        name: item.name,
        score: item.score,
        level: getInterestLevel(item.score),
      }))

      setSubjectInterestSummary({ note, top, bottom })

      return scores.map((item) => {
        const levelLabel = getInterestLevel(item.score)
        const level: DimensionResult["level"] =
          levelLabel === "很感兴趣"
            ? "low"
            : levelLabel === "较感兴趣"
              ? "normal"
              : levelLabel === "兴趣一般"
                ? "mild"
                : "severe"
        return {
          name: item.name,
          score: item.score,
          maxScore: 45,
          level,
          description: t("{{label}}（{{score}}/{{max}}）", {
            label: t(levelLabel),
            score: item.score,
            max: 45,
          }),
        }
      })
    }

    if (scaleId === "srl-58-126") {
      const activeQuestions = filterSrlQuestions(profile)
      if (activeQuestions.length === 0) {
        return null
      }

      const dimensionMap = new Map<string, number[]>()
      let answeredCount = 0

      activeQuestions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) return
        answeredCount += 1
        if (!dimensionMap.has(question.dimension)) {
          dimensionMap.set(question.dimension, [])
        }
        dimensionMap.get(question.dimension)?.push(numericValue)
      })

      if (answeredCount === 0) {
        return null
      }

      const dimensionNotes = scale.dimensions.map((dim) => {
        const values = dimensionMap.get(dim.name) || []
        const sum = values.reduce((total, value) => total + value, 0)
        const maxScore = values.length * 5
        const ratio = maxScore > 0 ? sum / maxScore : 0
        let level = "轻度"
        if (ratio > 0.8) level = "重度"
        else if (ratio > 0.6) level = "较重"
        else if (ratio > 0.4) level = "中度"
        return { name: dim.name, score: sum, maxScore, level }
      })

      const total = dimensionNotes.reduce((sum, item) => sum + item.score, 0)
      const maxTotal = dimensionNotes.reduce((sum, item) => sum + item.maxScore, 0)
      const relativeScore = maxTotal > 0 ? Number(((total / maxTotal) * 100).toFixed(1)) : 0
      let level = "轻度"
      let note = "性压抑水平较低，可能对生活影响有限。"
      if (relativeScore > 80) {
        level = "重度"
        note = "压抑程度较高，建议尽快寻求专业支持或进行系统调整。"
      } else if (relativeScore > 60) {
        level = "较重"
        note = "压抑程度偏高，可能已影响情绪或关系体验，建议重点关注。"
      } else if (relativeScore > 40) {
        level = "中度"
        note = "压抑程度中等，建议结合生活体验进行自我调节。"
      }

      setSrlSummary({
        total,
        maxTotal,
        level,
        note,
        relativeScore,
        dimensionNotes,
      })

      return dimensionNotes.map((item) => {
        const ratio = item.maxScore > 0 ? item.score / item.maxScore : 0
        const levelLabel = ratio > 0.8 ? "severe" : ratio > 0.6 ? "moderate" : ratio > 0.4 ? "mild" : "low"
        return {
          name: item.name,
          score: item.score,
          maxScore: item.maxScore,
          level: levelLabel,
          description: t("{{label}}（{{score}}/{{max}}）", {
            label: t(item.level),
            score: item.score,
            max: item.maxScore,
          }),
        }
      })
    }

    if (scaleId === "40") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      const dimensionMap = new Map<string, number[]>()
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) return
        answeredCount += 1
        if (!dimensionMap.has(question.dimension)) {
          dimensionMap.set(question.dimension, [])
        }
        dimensionMap.get(question.dimension)?.push(numericValue)
      })

      if (answeredCount === 0) {
        return null
      }

      const maxMap: Record<string, number> = {
        原生家庭烙印: 50,
        自我价值感: 40,
        边界建立与维护: 40,
        情绪调节与表达: 35,
        社会支持与求助: 35,
      }

      const getLevel = (ratio: number) => {
        if (ratio <= 0.4) return "低脆弱性"
        if (ratio <= 0.7) return "中脆弱性"
        return "高脆弱性"
      }

      const dimensionNotes = scale.dimensions.map((dim) => {
        const values = dimensionMap.get(dim.name) || []
        const sum = values.reduce((total, value) => total + value, 0)
        const maxScore = maxMap[dim.name] || values.length * 5
        const ratio = maxScore > 0 ? sum / maxScore : 0
        return { name: dim.name, score: sum, maxScore, level: getLevel(ratio) }
      })

      const total = dimensionNotes.reduce((sum, item) => sum + item.score, 0)
      const relativeScore = Number(((total / 200) * 100).toFixed(1))
      let level = "低脆弱性"
      let note = "人际适应能力较好，仅有轻微困扰，可通过自我调节改善。"
      if (total >= 81 && total <= 140) {
        level = "中脆弱性"
        note = "人际脆弱性较明显，部分维度已影响关系质量，建议重点调整。"
      } else if (total >= 141) {
        level = "高脆弱性"
        note = "人际脆弱性较高，易受伤或回避社交，建议寻求专业支持。"
      }

      setVulnerabilitySummary({
        total,
        level,
        note,
        relativeScore,
        dimensionNotes,
      })

      return dimensionNotes.map((item) => {
        const ratio = item.maxScore > 0 ? item.score / item.maxScore : 0
        const levelLabel = ratio <= 0.4 ? "low" : ratio <= 0.7 ? "mild" : "severe"
        return {
          name: item.name,
          score: item.score,
          maxScore: item.maxScore,
          level: levelLabel,
          description: t("{{label}}（{{score}}/{{max}}）", {
            label: t(item.level),
            score: item.score,
            max: item.maxScore,
          }),
        }
      })
    }

    if (scaleId === "115") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      const dimensionMap = new Map<string, number[]>()
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) return
        answeredCount += 1
        if (!dimensionMap.has(question.dimension)) {
          dimensionMap.set(question.dimension, [])
        }
        dimensionMap.get(question.dimension)?.push(numericValue)
      })

      if (answeredCount === 0) {
        return null
      }

      const maxMap: Record<string, number> = {
        家庭氛围与父母关系: 100,
        父母教养方式与言语对待: 125,
        身体与行为对待: 100,
        隐私与边界侵犯: 75,
        情感忽视与责任强加: 100,
        个人成长与人际影响: 75,
      }

      const getDimensionLevel = (ratio: number) => {
        if (ratio <= 0.4) return "轻度影响"
        if (ratio <= 0.7) return "中度影响"
        return "重度影响"
      }

      const scores = scale.dimensions.map((dim) => {
        const values = dimensionMap.get(dim.name) || []
        const sum = values.reduce((total, value) => total + value, 0)
        return { name: dim.name, score: sum, maxScore: maxMap[dim.name] || 0 }
      })

      const total = scores.reduce((sum, item) => sum + item.score, 0)
      const relativeScore = total > 0 ? Number(((total / 575) * 100).toFixed(1)) : 0

      let level = "一级预警（轻度影响）"
      let note = "原生家庭影响较轻，可通过自我反思与积极体验巩固良好状态。"
      if (total >= 231 && total <= 380) {
        level = "二级预警（中度影响）"
        note = "影响已较明显，建议主动自我调节并建立稳定支持系统。"
      } else if (total >= 381 && total <= 480) {
        level = "三级预警（较重度影响）"
        note = "影响较重，建议寻求专业支持，系统梳理原生家庭创伤。"
      } else if (total >= 481) {
        level = "四级预警（重度影响）"
        note = "影响程度很高，建议尽快进行专业心理治疗与支持介入。"
      }

      setFamilyOriginSummary({
        total,
        level,
        note,
        relativeScore,
        dimensionNotes: scores.map((item) => {
          const maxScore = item.maxScore || 1
          const ratio = item.score / maxScore
          return {
            name: item.name,
            score: item.score,
            level: getDimensionLevel(ratio),
          }
        }),
      })

      return scores.map((item) => {
        const ratio = item.score / (item.maxScore || 1)
        const label = getDimensionLevel(ratio)
        const level: DimensionResult["level"] =
          label === "轻度影响" ? "low" : label === "中度影响" ? "mild" : "severe"
        return {
          name: item.name,
          score: item.score,
          maxScore: item.maxScore || 0,
          level,
          description: t("{{label}}（{{score}}/{{max}}）", {
            label: t(label),
            score: item.score,
            max: item.maxScore || 0,
          }),
        }
      })
    }

    if (scaleId === "scale-2") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      let totalScore = 0
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        if (!rawValue) return
        const value = String(rawValue).trim().toUpperCase()
        const isOdd = Number(question.id) % 2 === 1
        let score = 0
        if (value === "A") score = isOdd ? 2 : 0
        else if (value === "B") score = 1
        else if (value === "C") score = isOdd ? 0 : 2
        totalScore += score
        answeredCount += 1
      })

      if (answeredCount === 0) {
        return null
      }

      let level = "需改进"
      let note = "学习习惯问题较多，建议从作息、计划与复盘开始系统调整。"
      if (totalScore >= 27) {
        level = "非常好"
        note = "学习习惯稳定高效，可继续保持并巩固优势。"
      } else if (totalScore >= 22) {
        level = "较好"
        note = "学习习惯整体良好，保持节奏即可进一步提升。"
      } else if (totalScore >= 16) {
        level = "一般"
        note = "学习习惯有一定波动，建议优化时间管理与专注策略。"
      }

      setStudyHabitSummary({
        total: totalScore,
        level,
        note,
      })

      const normalizedScore = Number(((totalScore / 32) * 5).toFixed(2))
      return [
        {
          name: "综合评估",
          score: normalizedScore,
          maxScore: 5,
          level: level === "非常好" ? "low" : level === "较好" ? "normal" : level === "一般" ? "mild" : "severe",
          description: t("总分 {{score}}/32 · {{level}}", { score: totalScore, level: t(level) }),
        },
      ]
    }

    if (scaleId === "scale-7") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      let totalScore = 0
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        if (!rawValue) return
        const value = String(rawValue).trim().toUpperCase()
        const isFirstGroup = question.id >= 1 && question.id <= 4
        let score = 0
        if (isFirstGroup) {
          if (value === "A") score = 2
          else if (value === "B") score = 1
        } else {
          if (value === "B") score = 2
          else if (value === "C") score = 1
        }
        totalScore += score
        answeredCount += 1
      })

      if (answeredCount === 0) {
        return null
      }

      let level = "抗挫能力较弱"
      let note = "面对挫折时容易受影响，建议加强自我调节与支持系统。"
      if (totalScore >= 19) {
        level = "抗挫能力很强"
        note = "面对挫折保持稳定与行动力，能将挑战转化为成长机会。"
      } else if (totalScore >= 9) {
        level = "抗挫能力一般"
        note = "具备一定恢复力，但在部分情境中仍需加强应对策略。"
      }

      setResilienceSummary({
        total: totalScore,
        level,
        note,
      })

      return [
        {
          name: "综合评估",
          score: totalScore,
          maxScore: 28,
          level: level === "抗挫能力很强" ? "low" : level === "抗挫能力一般" ? "normal" : "severe",
          description: t("总分 {{score}}/28 · {{level}}", { score: totalScore, level: t(level) }),
        },
      ]
    }

    if (scaleId === "scale-12") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      let totalScore = 0
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) return
        totalScore += numericValue
        answeredCount += 1
      })

      if (answeredCount === 0) {
        return null
      }

      let level = "镇定"
      let note = "考前与考中焦虑水平较低，可保持现有节奏与准备方式。"
      if (totalScore >= 75) {
        level = "重度焦虑"
        note = "焦虑强度高，易影响发挥，建议尽快寻求专业支持。"
      } else if (totalScore >= 50) {
        level = "中度焦虑"
        note = "焦虑感较强，可能影响表现，建议进行减压与辅导。"
      } else if (totalScore >= 25) {
        level = "轻度焦虑"
        note = "有一定紧张感，通常处于可控范围，可通过调整作息缓解。"
      } else if (totalScore >= 13) {
        level = "区间未定义"
        note = "原文未定义该区间等级，建议结合实际感受与近期状态综合解读。"
      }

      setExamAnxietySummary({
        total: totalScore,
        level,
        note,
      })

      return [
        {
          name: "综合评估",
          score: totalScore,
          maxScore: 99,
          level: level.includes("重度")
            ? "severe"
            : level.includes("中度")
              ? "moderate"
              : level.includes("轻度")
                ? "mild"
                : "normal",
          description: t("总分 {{score}}/99 · {{level}}", { score: totalScore, level: t(level) }),
        },
      ]
    }

    if (scaleId === "scale-6") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      const reverseItems = new Set([5, 28, 33])
      const dimensionScores = new Map<string, number>()
      let totalScore = 0
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) return

        const score = reverseItems.has(question.id) ? 6 - numericValue : numericValue
        totalScore += score
        answeredCount += 1
        dimensionScores.set(question.dimension, (dimensionScores.get(question.dimension) || 0) + score)
      })

      if (answeredCount === 0) {
        return null
      }

      const ranges = new Map([
        ["情绪感知", { low: [0, 30], mid: [30, 45], high: [45, 60] }],
        ["自我情绪管理", { low: [0, 20], mid: [20, 30], high: [30, 40] }],
        ["他人情绪管理", { low: [0, 10], mid: [10, 20], high: [20, 30] }],
        ["情绪运用与表达", { low: [0, 15], mid: [15, 25], high: [25, 35] }],
      ])

      const getDimLevel = (name: string, score: number) => {
        const range = ranges.get(name)
        if (!range) return "未分级"
        if (score < range.mid[0]) return "低"
        if (score < range.high[0]) return "中"
        return "高"
      }

      const getDimNote = (name: string, levelLabel: string) => {
        const notes: Record<string, Record<string, string>> = {
          情绪感知: {
            低: "建议加强情绪识别与命名练习，提升对自我情绪的觉察。",
            中: "已能基本识别情绪，可增加对细微情绪变化的敏感度。",
            高: "情绪觉察能力强，能清晰分辨自身情绪波动。",
          },
          自我情绪管理: {
            低: "建议练习情绪调节策略，如放松训练与认知重评。",
            中: "具备一定调节能力，可在压力情境中加强稳定性。",
            高: "调节能力成熟，能在高压情境保持稳定。",
          },
          他人情绪管理: {
            低: "可多练习同理倾听与情绪共情，提高人际理解力。",
            中: "能理解他人情绪，适合继续强化支持性沟通。",
            高: "人际情绪理解力强，能有效支持他人。",
          },
          情绪运用与表达: {
            低: "建议练习积极表达与情绪转化，提升行动驱动力。",
            中: "能较好运用情绪促进任务，可加强表达清晰度。",
            高: "情绪运用与表达成熟，能有效转化为行动。",
          },
        }
        return notes[name]?.[levelLabel] || "建议结合实际情境进行解读。"
      }

      const dimensionNotes = scale.dimensions.map((dim) => {
        const score = dimensionScores.get(dim.name) || 0
        const levelLabel = getDimLevel(dim.name, score)
        return {
          name: dim.name,
          score,
          level: levelLabel,
          note: getDimNote(dim.name, levelLabel),
        }
      })

      let level = "低"
      let note = "情绪识别与管理能力偏弱，建议循序提升自我觉察与情绪调节策略。"
      if (totalScore >= 145) {
        level = "极高"
        note = "情绪觉察清晰，调节与人际应对能力强，能稳定处理压力与关系。"
      } else if (totalScore >= 125) {
        level = "高"
        note = "整体情商水平较高，情绪管理与人际互动表现稳健。"
      } else if (totalScore >= 90) {
        level = "一般"
        note = "情商处于一般水平，容易受情境影响，建议持续训练情绪调节能力。"
      }

      setEqSummary({
        total: totalScore,
        level,
        note,
        dimensionNotes,
      })

      return scale.dimensions.map((dim) => {
        const score = dimensionScores.get(dim.name) || 0
        const maxScore = dim.items * 5
        const avg = dim.items > 0 ? score / dim.items : 0
        const levelInfo = getLevelInfo(avg)
        const avgLabel = avg.toFixed(2)
        return {
          name: dim.name,
          score: Number(avgLabel),
          maxScore: 5,
          level: levelInfo.level,
          description: t("均分 {{avg}}（{{score}}/{{max}}）", {
            avg: avgLabel,
            score,
            max: maxScore,
          }),
        }
      })
    }

    if (scaleId === "1") {
      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) {
        return null
      }

      const numericOptions = (scaleQuestions.options || [])
        .map((opt) => Number(opt.value))
        .filter((value) => Number.isFinite(value))
      if (numericOptions.length === 0) {
        return null
      }

      const minValue = Math.min(...numericOptions)
      const maxValue = Math.max(...numericOptions)
      const dimensionMap = new Map<string, number[]>()
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) return
        const adjustedValue = question.reverse ? maxValue + minValue - numericValue : numericValue
        answeredCount += 1
        if (!dimensionMap.has(question.dimension)) {
          dimensionMap.set(question.dimension, [])
        }
        dimensionMap.get(question.dimension)?.push(adjustedValue)
      })

      if (answeredCount === 0) {
        return null
      }

      const getBand = (score: number) => {
        if (score <= 23) {
          return { level: "良好", note: "内耗水平较低，状态相对稳定。" }
        }
        if (score <= 35) {
          return { level: "中等", note: "存在一定内耗迹象，可关注压力来源并适当调整。" }
        }
        return { level: "偏高", note: "内耗较明显，建议重点关注情绪与压力调节。" }
      }

      const dimensionResults = scale.dimensions.map((dim) => {
        const values = dimensionMap.get(dim.name) || []
        const sum = values.reduce((total, value) => total + value, 0)
        const avg = values.length > 0 ? sum / values.length : 0
        const band = getBand(sum)
        return {
          name: dim.name,
          score: Number(avg.toFixed(2)),
          maxScore: maxValue,
          level: sum <= 23 ? "normal" : sum <= 35 ? "mild" : "severe",
          description: t("总分 {{score}}/50 · {{level}}", { score: sum, level: t(band.level) }),
        }
      })

      const total = Array.from(dimensionMap.values()).reduce(
        (sum, values) => sum + values.reduce((sub, value) => sub + value, 0),
        0
      )
      const overallBand = getBand(total / 5)

      setNeixaoSummary({
        total,
        level: overallBand.level,
        note: overallBand.note,
        dimensionNotes: dimensionResults.map((result) => ({
          name: result.name,
          score: Number((result.score * 10).toFixed(0)),
          level: result.description.split("·")[1]?.trim() || "",
        })),
      })

      return dimensionResults
    }

    if (scaleId === "disc") {
      const counts = { D: 0, I: 0, S: 0, C: 0 }
      let answeredCount = 0

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        if (!rawValue) return
        const value = String(rawValue).trim().toUpperCase()
        if (value === "D" || value === "I" || value === "S" || value === "C") {
          counts[value] += 1
          answeredCount += 1
        }
      })

      if (answeredCount === 0) {
        return null
      }

      const totalQuestions = scaleQuestions.questions.length || answeredCount
      const typeNames: Record<string, string> = {
        D: "支配型",
        I: "影响型",
        S: "稳健型",
        C: "谨慎型",
      }
      const descriptions: Record<string, string> = {
        D: "目标导向、果断直接，偏好掌控节奏并快速推动结果。",
        I: "外向热情、善于感染他人，喜欢互动与表达观点。",
        S: "温和稳定、重视关系与支持，倾向稳步推进。",
        C: "理性谨慎、注重细节与规范，强调准确与质量。",
      }
      const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1])
      const dominantKey = (sorted[0]?.[0] || "D") as keyof typeof counts
      const secondaryKey = sorted[1]?.[0] as keyof typeof counts | undefined
      const dominantLabel = t("{{name}}（{{code}}）", { name: t(typeNames[dominantKey]), code: dominantKey })
      const secondaryLabel = secondaryKey
        ? t("{{name}}（{{code}}）", { name: t(typeNames[secondaryKey]), code: secondaryKey })
        : undefined

      setDiscSummary({
        dominant: dominantLabel,
        secondary: secondaryLabel,
        counts,
        note: descriptions[dominantKey],
      })

      const toScore = (count: number) => Number(((count / totalQuestions) * 5).toFixed(2))

      return [
        {
          name: "支配(D)",
          score: toScore(counts.D),
          maxScore: 5,
          level: "normal",
          description: t("选择 {{count}}/{{total}}", { count: counts.D, total: totalQuestions }),
        },
        {
          name: "影响(I)",
          score: toScore(counts.I),
          maxScore: 5,
          level: "normal",
          description: t("选择 {{count}}/{{total}}", { count: counts.I, total: totalQuestions }),
        },
        {
          name: "稳健(S)",
          score: toScore(counts.S),
          maxScore: 5,
          level: "normal",
          description: t("选择 {{count}}/{{total}}", { count: counts.S, total: totalQuestions }),
        },
        {
          name: "谨慎(C)",
          score: toScore(counts.C),
          maxScore: 5,
          level: "normal",
          description: t("选择 {{count}}/{{total}}", { count: counts.C, total: totalQuestions }),
        },
      ]
    }

    if (scaleId === "animal_plasticity_fun") {
      const counts = { 柔和型: 0, 锐利型: 0, 梦幻型: 0, 简约型: 0 }
      const typeMap = ["柔和型", "锐利型", "梦幻型", "简约型"]
      const descriptions: Record<string, string> = {
        柔和型: "偏好温暖柔和的表达，注重亲和与舒适感。",
        锐利型: "风格干练有力，喜欢清晰边界与明确结构。",
        梦幻型: "想象力丰富，倾向浪漫与创意表达。",
        简约型: "追求简洁与实用，强调清晰与秩序感。",
      }

      const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
      if (!scaleQuestions) return null

      scaleQuestions.questions.forEach((question) => {
        const rawValue = answers[String(question.id)]
        const numericValue = typeof rawValue === "number" ? rawValue : Number(rawValue)
        if (!Number.isFinite(numericValue)) return
        const index = numericValue - 1
        const type = typeMap[index]
        if (type) counts[type] += 1
      })

      const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1])
      const top = sorted[0]?.[0] || "柔和型"
      setAnimalSummary({ type: top, counts, description: descriptions[top] || "" })

      return [
        { name: "柔和型", score: counts["柔和型"], maxScore: 10, level: "normal", description: "选择次数" },
        { name: "锐利型", score: counts["锐利型"], maxScore: 10, level: "normal", description: "选择次数" },
        { name: "梦幻型", score: counts["梦幻型"], maxScore: 10, level: "normal", description: "选择次数" },
        { name: "简约型", score: counts["简约型"], maxScore: 10, level: "normal", description: "选择次数" },
      ]
    }

    if (scaleId === "挫折能力测试") {
      const questions = scaleQuestions.questions || []
      let totalScore = 0
      let answeredCount = 0
      const firstPart = new Map([
        ["A", 2],
        ["B", 1],
        ["C", 0],
      ])
      const secondPart = new Map([
        ["A", 0],
        ["B", 2],
        ["C", 1],
      ])

      questions.forEach((question) => {
        const raw = answers[String(question.id)]
        if (!raw) return
        const value = String(raw).trim().toUpperCase()
        const scoreMap = question.id <= 4 ? firstPart : secondPart
        const score = scoreMap.get(value)
        if (score === undefined) return
        totalScore += score
        answeredCount += 1
      })

      if (answeredCount === 0) {
        return null
      }

      const maxScore = questions.length * 2
      let level: DimensionResult["level"] = "normal"
      let description = "抗挫折能力一般"

      if (totalScore >= 19) {
        level = "low"
        description = "抗挫折能力很强"
      } else if (totalScore >= 9) {
        level = "mild"
        description = "有一定抗挫折能力，但对某些挫折抵抗力偏弱"
      } else {
        level = "severe"
        description = "抗挫折能力较弱，建议加强"
      }

      const dimensionName = scale.dimensions[0]?.name || "综合评估"
      return [
        {
          name: dimensionName,
          score: totalScore,
          maxScore,
          level,
          description,
        },
      ]
    }

    return computeGenericDimensionResults(answers)
  }

  const computeMbtiResults = (answers: Record<string, string | number>) => {
    const scaleQuestions = questionsData[scaleId as keyof typeof questionsData]
    if (!scaleQuestions) {
      return null
    }

    const counts: Record<string, number> = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 }
    let answeredCount = 0

    scaleQuestions.questions.forEach((question) => {
      const raw = answers[String(question.id)]
      if (!raw) return
      const value = String(raw).trim().toUpperCase()
      const dimension =
        value === "A" ? (question as { dimensionA?: string }).dimensionA : (question as { dimensionB?: string }).dimensionB
      if (dimension && counts[dimension] !== undefined) {
        counts[dimension] += 1
        answeredCount += 1
      }
    })

    if (answeredCount === 0) {
      return null
    }

    const pick = (a: string, b: string, tieTo: string) => {
      if (counts[a] > counts[b]) return a
      if (counts[a] < counts[b]) return b
      return tieTo
    }

    const type = [
      pick("E", "I", "I"),
      pick("S", "N", "N"),
      pick("T", "F", "F"),
      pick("J", "P", "P"),
    ].join("")

    const makeResult = (label: string, a: string, b: string, tieTo: string) => {
      const total = counts[a] + counts[b]
      const dominant = pick(a, b, tieTo)
      return {
        name: label,
        score: counts[dominant],
        maxScore: total,
        level: "normal" as const,
        description: t("倾向 {{dominant}}（{{left}}:{{right}}）", {
          dominant,
          left: counts[a],
          right: counts[b],
        }),
      }
    }

    return {
      type,
      results: [
        makeResult("外向(E)-内向(I)", "E", "I", "I"),
        makeResult("感觉(S)-直觉(N)", "S", "N", "N"),
        makeResult("思考(T)-情感(F)", "T", "F", "F"),
        makeResult("判断(J)-认知(P)", "J", "P", "P"),
      ],
    }
  }

  useEffect(() => {
    const storageKey = `test-result:${scaleId}`
    let raw = typeof window !== "undefined" ? localStorage.getItem(storageKey) : null
    if (!raw && typeof window !== "undefined") {
      const fallbackRaw = localStorage.getItem("test-result:last")
      if (fallbackRaw) {
        try {
          const fallbackParsed = JSON.parse(fallbackRaw) as { scaleId?: string }
          if (fallbackParsed?.scaleId === scaleId) {
            raw = fallbackRaw
          }
        } catch (error) {
          console.error("读取最近测评结果失败:", error)
        }
      }
    }
    if (!raw) {
      setDimensionResults(generateResults())
      setResultSource("sample")
      setMbtiType(null)
      setSdsSummary(null)
      setEpqSummary(null)
      setBsriSummary(null)
      setDarkTriadSummary(null)
      setAnimalSummary(null)
      setDiscSummary(null)
      setNeixaoSummary(null)
      setStudyHabitSummary(null)
      setEqSummary(null)
      setResilienceSummary(null)
      setExamAnxietySummary(null)
      setMentalSelfSummary(null)
      setLoveStyleSummary(null)
      setPartnerSummary(null)
      setTimeMgmtSummary(null)
      setTemperamentSummary(null)
      setHollandSummary(null)
      setTcmSummary(null)
      setYaleSummary(null)
      setMsmtSummary(null)
      setMhsSummary(null)
      setAqSummary(null)
      setMhrspSummary(null)
      setCollegeMhsSummary(null)
      setLpasSummary(null)
      setHamdSummary(null)
      setHamaSummary(null)
      setWangSummary(null)
      setKolbSummary(null)
      setAisSummary(null)
      setSubjectInterestSummary(null)
      setFamilyOriginSummary(null)
      setSrlSummary(null)
      setVulnerabilitySummary(null)
      return
    }

    try {
      const parsed = JSON.parse(raw) as {
        answers?: Record<string, string | number>
        meta?: { profile?: SrlProfile }
      }
      setMhsSummary(null)
      setAqSummary(null)
      setMhrspSummary(null)
      setCollegeMhsSummary(null)
      setLpasSummary(null)
      setHamdSummary(null)
      setHamaSummary(null)
      setWangSummary(null)
      setKolbSummary(null)
      setAisSummary(null)
      setSubjectInterestSummary(null)
      setFamilyOriginSummary(null)
      setSrlSummary(null)
      setVulnerabilitySummary(null)
      setDiscSummary(null)
      setNeixaoSummary(null)
      setStudyHabitSummary(null)
      setEqSummary(null)
      setResilienceSummary(null)
      setExamAnxietySummary(null)
      setMentalSelfSummary(null)
      setLoveStyleSummary(null)
      setPartnerSummary(null)
      setTimeMgmtSummary(null)
      setTemperamentSummary(null)
      setHollandSummary(null)
      if (scaleId === "MBTI职业性格测试_最佳完整版_全") {
        const computed = parsed.answers ? computeMbtiResults(parsed.answers) : null
        if (computed) {
          setDimensionResults(computed.results)
          setMbtiType(computed.type)
          setResultSource("computed")
          setSdsSummary(null)
          setEpqSummary(null)
        } else {
          setDimensionResults(generateResults())
          setMbtiType(null)
          setResultSource("sample")
          setSdsSummary(null)
          setEpqSummary(null)
        }
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      } else if (scaleId === "sds-2") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setSdsSummary(null)
        }
        setMbtiType(null)
        setEpqSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      } else if (scaleId === "word-_-_epq") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setEpqSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setBsriSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      } else if (scaleId === "60") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setBsriSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setDarkTriadSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      } else if (scaleId === "60-2") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setDarkTriadSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setAnimalSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      } else if (scaleId === "animal_plasticity_fun") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setAnimalSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      } else if (scaleId === "1") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setNeixaoSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setDiscSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      } else if (scaleId === "disc") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setDiscSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      } else if (scaleId === "tcm_constitution") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setTcmSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      } else if (scaleId === "yale_brown_ocd") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setYaleSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setTcmSummary(null)
        setMsmtSummary(null)
      } else if (scaleId === "msmt") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setMsmtSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
      } else if (scaleId === "mhrsp") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setMhrspSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
        setMhsSummary(null)
        setAqSummary(null)
        setLpasSummary(null)
      } else if (scaleId === "37") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setLpasSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
        setMhsSummary(null)
        setAqSummary(null)
        setMhrspSummary(null)
        setHamdSummary(null)
      } else if (scaleId === "scale-8") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setHamdSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
        setMhsSummary(null)
        setAqSummary(null)
        setMhrspSummary(null)
        setLpasSummary(null)
        setWangSummary(null)
      } else if (scaleId === "scale-2") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setStudyHabitSummary(null)
      setEqSummary(null)
      setResilienceSummary(null)
      setExamAnxietySummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setDiscSummary(null)
        setNeixaoSummary(null)
        setMentalSelfSummary(null)
        setLoveStyleSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      } else if (scaleId === "scale-5") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setMentalSelfSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setDiscSummary(null)
        setNeixaoSummary(null)
        setStudyHabitSummary(null)
      setEqSummary(null)
      setResilienceSummary(null)
      setExamAnxietySummary(null)
        setLoveStyleSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      } else if (scaleId === "scale-9") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setLoveStyleSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setDiscSummary(null)
        setNeixaoSummary(null)
        setStudyHabitSummary(null)
      setEqSummary(null)
      setResilienceSummary(null)
      setExamAnxietySummary(null)
        setMentalSelfSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      } else if (scaleId === "0129") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setPartnerSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setDiscSummary(null)
        setStudyHabitSummary(null)
      setEqSummary(null)
      setResilienceSummary(null)
      setExamAnxietySummary(null)
        setMentalSelfSummary(null)
        setLoveStyleSummary(null)
        setNeixaoSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      } else if (scaleId === "scale-14") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setTimeMgmtSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setDiscSummary(null)
        setStudyHabitSummary(null)
      setEqSummary(null)
      setResilienceSummary(null)
      setExamAnxietySummary(null)
        setMentalSelfSummary(null)
        setLoveStyleSummary(null)
        setPartnerSummary(null)
        setNeixaoSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      } else if (scaleId === "scale-15") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setTemperamentSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setDiscSummary(null)
        setStudyHabitSummary(null)
      setEqSummary(null)
      setResilienceSummary(null)
      setExamAnxietySummary(null)
        setMentalSelfSummary(null)
        setLoveStyleSummary(null)
        setPartnerSummary(null)
        setTimeMgmtSummary(null)
        setNeixaoSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      } else if (scaleId === "scale-16") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setHollandSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setDiscSummary(null)
        setStudyHabitSummary(null)
      setEqSummary(null)
      setResilienceSummary(null)
      setExamAnxietySummary(null)
        setMentalSelfSummary(null)
        setLoveStyleSummary(null)
        setPartnerSummary(null)
        setTimeMgmtSummary(null)
        setTemperamentSummary(null)
        setNeixaoSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      } else if (scaleId === "srl-58-126") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setSrlSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setDiscSummary(null)
        setStudyHabitSummary(null)
      setEqSummary(null)
      setResilienceSummary(null)
      setExamAnxietySummary(null)
        setMentalSelfSummary(null)
        setLoveStyleSummary(null)
        setPartnerSummary(null)
        setTimeMgmtSummary(null)
        setTemperamentSummary(null)
        setNeixaoSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      } else if (scaleId === "scale-4") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setSubjectInterestSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setDiscSummary(null)
        setStudyHabitSummary(null)
      setEqSummary(null)
      setResilienceSummary(null)
      setExamAnxietySummary(null)
        setMentalSelfSummary(null)
        setLoveStyleSummary(null)
        setPartnerSummary(null)
        setTimeMgmtSummary(null)
        setTemperamentSummary(null)
        setNeixaoSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      } else if (scaleId === "40") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setVulnerabilitySummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setDiscSummary(null)
        setStudyHabitSummary(null)
      setEqSummary(null)
      setResilienceSummary(null)
      setExamAnxietySummary(null)
        setMentalSelfSummary(null)
        setLoveStyleSummary(null)
        setPartnerSummary(null)
        setTimeMgmtSummary(null)
        setTemperamentSummary(null)
        setNeixaoSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      } else if (scaleId === "115") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setFamilyOriginSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setDiscSummary(null)
        setStudyHabitSummary(null)
      setEqSummary(null)
      setResilienceSummary(null)
      setExamAnxietySummary(null)
        setMentalSelfSummary(null)
        setLoveStyleSummary(null)
        setPartnerSummary(null)
        setTimeMgmtSummary(null)
        setTemperamentSummary(null)
        setNeixaoSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      } else if (scaleId === "scale-10") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setWangSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
        setMhsSummary(null)
        setAqSummary(null)
        setMhrspSummary(null)
        setLpasSummary(null)
        setHamdSummary(null)
        setHamaSummary(null)
        setKolbSummary(null)
      } else if (scaleId === "scale-11") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setKolbSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
        setMhsSummary(null)
        setAqSummary(null)
        setMhrspSummary(null)
        setLpasSummary(null)
        setHamdSummary(null)
        setHamaSummary(null)
        setWangSummary(null)
        setAisSummary(null)
      } else if (scaleId === "scale-13") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setAisSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
        setMhsSummary(null)
        setAqSummary(null)
        setMhrspSummary(null)
        setLpasSummary(null)
        setHamdSummary(null)
        setHamaSummary(null)
        setWangSummary(null)
        setKolbSummary(null)
      } else if (scaleId === "hama") {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
          setHamaSummary(null)
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setDiscSummary(null)
        setStudyHabitSummary(null)
        setEqSummary(null)
      setResilienceSummary(null)
      setExamAnxietySummary(null)
        setNeixaoSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      } else {
        const computed = parsed.answers ? computeResultsFromAnswers(parsed.answers, parsed.meta?.profile) : null
        if (computed) {
          setDimensionResults(computed)
          setResultSource("computed")
        } else {
          setDimensionResults(generateResults())
          setResultSource("sample")
        }
        setMbtiType(null)
        setSdsSummary(null)
        setEpqSummary(null)
        setBsriSummary(null)
        setDarkTriadSummary(null)
        setAnimalSummary(null)
        setTcmSummary(null)
        setYaleSummary(null)
        setMsmtSummary(null)
      }
    } catch (error) {
      console.error("读取作答结果失败:", error)
      setDimensionResults(generateResults())
      setResultSource("sample")
      setMbtiType(null)
      setSdsSummary(null)
      setEpqSummary(null)
      setBsriSummary(null)
      setDarkTriadSummary(null)
      setAnimalSummary(null)
      setDiscSummary(null)
      setStudyHabitSummary(null)
      setEqSummary(null)
      setResilienceSummary(null)
      setExamAnxietySummary(null)
      setNeixaoSummary(null)
      setMentalSelfSummary(null)
      setLoveStyleSummary(null)
      setPartnerSummary(null)
      setTimeMgmtSummary(null)
      setTemperamentSummary(null)
      setHollandSummary(null)
      setTcmSummary(null)
      setYaleSummary(null)
      setMsmtSummary(null)
      setMhsSummary(null)
      setAqSummary(null)
      setMhrspSummary(null)
      setLpasSummary(null)
      setHamdSummary(null)
      setHamaSummary(null)
      setWangSummary(null)
      setKolbSummary(null)
      setAisSummary(null)
      setSubjectInterestSummary(null)
      setFamilyOriginSummary(null)
      setSrlSummary(null)
      setVulnerabilitySummary(null)
    }
  }, [scaleId, scale])

  // 计算总体统计
  const totalScore = dimensionResults.reduce((sum, d) => sum + d.score, 0)
  const averageScore = dimensionResults.length > 0 ? totalScore / dimensionResults.length : 0
  const maxScoreDisplay =
    dimensionResults.length > 0 ? Math.max(...dimensionResults.map((d) => d.maxScore || 0)) : 5
  const normalizedAverageScore = maxScoreDisplay > 0 ? (averageScore / maxScoreDisplay) * 5 : averageScore
  const positiveCount = dimensionResults.filter((d) => d.score >= 2).length
  const severeCount = dimensionResults.filter((d) => d.level === "severe" || d.level === "moderate").length
  const dimensionAnnotationMap: Record<string, string> = {
    家庭氛围与父母关系: t("反映家庭互动氛围与亲密度，对情绪安全感有直接影响。"),
    父母教养方式与言语对待: t("反映教养方式与语言对待对自我评价与压力感的影响。"),
    身体与行为对待: t("反映身体层面的对待方式及其对安全感与防御的影响。"),
    隐私与边界侵犯: t("反映边界感与隐私被尊重的程度，影响自我保护与信任感。"),
    情感忽视与责任强加: t("反映情感支持缺失与责任过度，易带来内疚与过度承担。"),
    个人成长与人际影响: t("反映原生经验对自我成长、人际信任与关系模式的影响。"),
    原生家庭烙印: t("反映早期家庭经验对关系模式与信任感的持续影响。"),
    自我价值感: t("反映自我评价与自我肯定程度，对自信与行动力有影响。"),
    边界建立与维护: t("反映设定界限与表达需求的能力，影响关系质量。"),
    情绪调节与表达: t("反映情绪觉察与表达能力，影响压力应对与冲突处理。"),
    社会支持与求助: t("反映向外寻求支持的意愿与能力，影响恢复速度。"),
    情绪感知: t("反映对自身情绪的识别与觉察能力。"),
    自我情绪管理: t("反映对情绪的调节与稳定能力。"),
    他人情绪管理: t("反映理解他人情绪与给予支持的能力。"),
    情绪运用与表达: t("反映将情绪转化为行动与有效表达的能力。"),
  }
  const getDimensionAnnotation = (result: DimensionResult) => {
    if (dimensionAnnotationMap[result.name]) {
      return dimensionAnnotationMap[result.name]
    }
    const name = result.name
    const keywordRules: Array<{ match: RegExp; note: string }> = [
      { match: /综合评估|总评|总体|整体/i, note: t("反映整体状态水平，用于判断当前总体趋势与风险。") },
      { match: /情绪|情感/i, note: t("反映情绪体验与稳定性，影响压力应对与日常功能。") },
      { match: /认知|思维|注意|记忆|学习/i, note: t("反映认知加工与学习效率，影响专注与任务完成质量。") },
      { match: /人际|社交|沟通|关系/i, note: t("反映人际互动与沟通质量，影响支持系统与关系稳定性。") },
      { match: /睡眠|作息/i, note: t("反映睡眠与作息质量，影响恢复力与情绪稳定。") },
      { match: /焦虑|压力|紧张/i, note: t("反映焦虑与压力水平，影响身心反应与表现。") },
      { match: /抑郁|低落|悲观/i, note: t("反映低落情绪与动力水平，影响兴趣与行动力。") },
      { match: /行为|行动|执行|习惯/i, note: t("反映行为执行与习惯强度，影响目标达成与自控。") },
      { match: /自我|价值|自尊/i, note: t("反映自我评价与价值感，影响自信与决策能力。") },
      { match: /动机|兴趣|目标/i, note: t("反映动机与兴趣取向，影响学习与选择方向。") },
      { match: /身体|生理|躯体/i, note: t("反映躯体反应强度，可能与压力或情绪相关。") },
    ]
    const matched = keywordRules.find((rule) => rule.match.test(name))
    if (matched) {
      return matched.note
    }
    return t("该维度用于观察「{{name}}」相关表现，帮助理解当前状态差异与调整方向。", { name })
  }
  const hasHighRisk =
    severeCount > 0 ||
    (examAnxietySummary && /(中度|重度)/.test(examAnxietySummary.level)) ||
    (familyOriginSummary && /(三级|四级)/.test(familyOriginSummary.level)) ||
    (vulnerabilitySummary && /(较高|明显)/.test(vulnerabilitySummary.level)) ||
    (srlSummary && /高/.test(srlSummary.level))
  const focusDimensions = [...dimensionResults]
    .sort((a, b) => {
      const weight = (level: DimensionResult["level"]) =>
        level === "severe" ? 4 : level === "moderate" ? 3 : level === "mild" ? 2 : level === "normal" ? 1 : 0
      return weight(b.level) - weight(a.level)
    })
    .filter((item) => item.level !== "low" && item.level !== "normal")
    .slice(0, 2)
  const focusHint =
    focusDimensions.length > 0
      ? t("建议优先关注：{{items}}。", { items: focusDimensions.map((item) => t(item.name)).join("、") })
      : ""
  const focusHintFallback = t("记录触发压力的情境与想法，找到可控的应对方式。")

  const adjustmentSuggestions = (() => {
    if (scaleId === "scale-12" && examAnxietySummary) {
      const base = [
        {
          title: t("考前节奏管理"),
          description: t("将复习任务拆分为小段，配合固定作息与休息间隔。"),
        },
        {
          title: t("模拟训练"),
          description: t("通过小测或模拟考试降低不确定性，提高熟悉度。"),
        },
      ]
      if (examAnxietySummary.level.includes("中度") || examAnxietySummary.level.includes("重度")) {
        base.push({
          title: t("重点减压"),
          description: t("优先安排放松训练或短期咨询，避免焦虑累积影响发挥。"),
        })
      }
      return base
    }

    if (scaleId === "scale-7" && resilienceSummary) {
      return [
        {
          title: t("挫折复盘"),
          description: t("用“事实-感受-下一步”结构记录挫折经历，建立可复用策略。"),
        },
        {
          title: t("行动恢复"),
          description: resilienceSummary.level.includes("较弱")
            ? t("从小目标开始恢复行动力，逐步增加挑战强度。")
            : t("保持现有抗压方式，并定期自我复盘巩固优势。"),
        },
      ]
    }

    if (scaleId === "scale-6" && eqSummary) {
      const topDims = eqSummary.dimensionNotes.filter((item) => item.level !== "高").slice(0, 2)
      return [
        {
          title: t("情绪觉察训练"),
          description: t("每日记录 1-2 次情绪变化与触发因素，提升自我识别能力。"),
        },
        ...(topDims.length > 0
          ? topDims.map((item) => ({
              title: t("{{name}}强化", { name: t(item.name) }),
              description: t(item.note),
            }))
          : [
              {
                title: t("优势保持"),
                description: t("整体情绪能力较稳，可继续保持稳定节奏并强化人际互动。"),
              },
            ]),
      ]
    }

    if (scaleId === "scale-2" && studyHabitSummary) {
      return [
        {
          title: t("学习计划"),
          description: t("为每日任务设定固定时段与优先级，避免临时突击。"),
        },
        {
          title: t("复盘与修正"),
          description: t("每周进行一次学习复盘，整理错题与薄弱环节。"),
        },
        {
          title: t("专注环境"),
          description: studyHabitSummary.level.includes("一般") || studyHabitSummary.level.includes("需改进")
            ? t("减少干扰源，设定番茄钟或短时深度学习段。")
            : t("保持现有节奏，并尝试稳定作息与轻度运动。"),
        },
      ]
    }

    if (scaleId === "scale-4" && subjectInterestSummary) {
      return [
        {
          title: t("兴趣验证"),
          description: t("通过课程体验、社团或项目实践验证兴趣是否稳定。"),
        },
        {
          title: t("优势对齐"),
          description: t("结合高分学科维度设定下一阶段学习方向。"),
        },
      ]
    }

    if (scaleId === "115" && familyOriginSummary) {
      return [
        {
          title: t("情绪界限"),
          description: t("明确个人边界与情绪责任，减少自我压抑与过度承担。"),
        },
        {
          title: t("支持系统"),
          description: familyOriginSummary.level.includes("三级") || familyOriginSummary.level.includes("四级")
            ? t("建议寻求专业支持，系统梳理原生家庭影响。")
            : t("与可信任的人沟通，建立稳定支持网络。"),
        },
      ]
    }

    if (scaleId === "40" && vulnerabilitySummary) {
      return [
        {
          title: t("关系边界"),
          description: t("练习清晰表达需求与拒绝，减少讨好与自我否定。"),
        },
        {
          title: t("自我价值"),
          description: vulnerabilitySummary.level.includes("较高")
            ? t("建议优先修复自我价值感与安全感。")
            : t("持续巩固自我价值感与支持系统。"),
        },
      ]
    }

    if (scaleId === "srl-58-126" && srlSummary) {
      return [
        {
          title: t("情绪支持"),
          description: srlSummary.level.includes("高")
            ? t("建议尽快寻求专业支持并建立稳定沟通环境。")
            : t("关注情绪反应与关系体验，建立安全沟通。"),
        },
        {
          title: t("自我调节"),
          description: t("通过日常记录与触发点识别，减少回避与压抑行为。"),
        },
      ]
    }

    return [
      {
        title: t("保持规律作息"),
        description: t("建立稳定的睡眠和饮食规律，为身心健康打下基础。"),
      },
      {
        title: t("适度运动锻炼"),
        description: t("每周进行 3-5 次中等强度运动，如快走、游泳或瑜伽。"),
      },
      {
        title: t("情绪与压力记录"),
        description: focusHint || t("记录触发压力的情境，找到可控的应对方式。"),
      },
      {
        title: t("支持系统"),
        description: t("保持与家人朋友的联系，必要时寻求专业支持。"),
      },
      {
        title: t("复测与自我追踪"),
        description: t("建议每 4-8 周进行一次复测，记录情绪、睡眠与压力变化，观察调整效果。"),
      },
    ]
  })()

  const clinicalAdviceSections = (() => [
    {
      title: t("即时风险提示"),
      items: [
        hasHighRisk
          ? t("当前存在需要重点关注的维度或分级偏高，若已影响学习/工作/睡眠/人际功能，请尽快寻求专业支持。")
          : t("若出现持续痛苦、情绪失控、睡眠明显受损或功能下降，建议尽早寻求专业支持。"),
        t("如出现自伤意念、持续绝望或强烈冲动，请立即联系身边可信任的人或专业机构，避免独自承担。"),
        t("若症状突然加重或伴随明显躯体反应（心悸、胸闷、惊恐等），请优先就医评估。"),
      ],
    },
    {
      title: t("生活作息与身心调节"),
      items: [
        t("保持固定睡眠与起床时间，优先保证 7-9 小时睡眠，避免连续熬夜。"),
        t("每周安排 3-5 次中等强度运动（快走/慢跑/游泳），帮助释放压力与改善情绪。"),
        t("饮食尽量规律，减少高咖啡因与高糖摄入，保证水分补充。"),
      ],
    },
    {
      title: t("情绪调节与压力管理"),
      items: [
        t("使用深呼吸、正念或渐进性肌肉放松，尤其在紧张或焦虑升高时。"),
        t("{{hint}}可在 1-2 周内观察变化。", { hint: focusHint || focusHintFallback }),
        t("将压力源拆分为可处理的小块，并为每一块设定时间窗口。"),
      ],
    },
    {
      title: t("认知与行为调整"),
      items: [
        t("将目标拆成可执行的小步骤，完成后给予正向反馈，降低挫败感。"),
        t("练习用更客观的视角看待结果，减少“非黑即白”与灾难化想法。"),
        t("在重要任务前进行 5-10 分钟预演，提高掌控感与信心。"),
      ],
    },
    {
      title: t("人际与支持系统"),
      items: [
        t("与家人、朋友或老师保持沟通，明确自己需要的支持方式（倾听/建议/陪伴）。"),
        t("建立稳定支持名单（至少 2-3 人），出现压力时有可联系对象。"),
        t("避免长期独自承受压力，必要时与专业人士建立定期沟通机制。"),
      ],
    },
    {
      title: t("追踪与再测"),
      items: [
        t("建议每 4-8 周复测一次，观察分数变化与症状趋势。"),
        t("记录睡眠、情绪波动与压力事件，形成“变化日志”以便对照。"),
        t("若分数持续升高或症状恶化，应优先考虑专业支持。"),
      ],
    },
    {
      title: t("专业咨询指引"),
      items: [
        t("如果困扰持续 2-4 周仍未改善，可考虑心理咨询或医学评估。"),
        t("出现明显功能受损（学习/工作下降、人际严重退缩）时，建议尽快咨询。"),
        t("本测评不替代临床诊断，建议结合专业意见综合判断。"),
      ],
    },
  ])()

  // 获取整体评级
  const getOverallRating = () => {
    if (dimensionResults.length === 0) {
      return { label: t("暂无"), color: "text-muted-foreground", bg: "bg-muted/50" }
    }
    if (scaleId === "scale") {
      if (normalizedAverageScore >= 4.2)
        return {
          label: t("优秀"),
          color: "text-emerald-600 dark:text-emerald-400",
          bg: "bg-emerald-100 dark:bg-emerald-900/30",
        }
      if (normalizedAverageScore >= 3.5)
        return { label: t("良好"), color: "text-[var(--primary-text)]", bg: "bg-primary" }
      if (normalizedAverageScore >= 2.5)
        return {
          label: t("一般"),
          color: "text-amber-600 dark:text-amber-400",
          bg: "bg-amber-100 dark:bg-amber-900/30",
        }
      return {
        label: t("需关注"),
        color: "text-rose-600 dark:text-rose-400",
        bg: "bg-rose-100 dark:bg-rose-900/30",
      }
    }
    if (normalizedAverageScore < 1.5)
      return {
        label: t("优秀"),
        color: "text-emerald-600 dark:text-emerald-400",
        bg: "bg-emerald-100 dark:bg-emerald-900/30",
      }
    if (normalizedAverageScore < 2)
      return { label: t("良好"), color: "text-[var(--primary-text)]", bg: "bg-primary" }
    if (normalizedAverageScore < 2.5)
      return { label: t("一般"), color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-100 dark:bg-amber-900/30" }
    return { label: t("需关注"), color: "text-rose-600 dark:text-rose-400", bg: "bg-rose-100 dark:bg-rose-900/30" }
  }

  const overallRating = getOverallRating()

  // 图表数据
  const barChartData = dimensionResults.map((d) => {
    const translatedName = t(d.name)
    return {
      name: translatedName.length > 4 ? `${translatedName.slice(0, 4)}...` : translatedName,
      fullName: translatedName,
      score: d.score,
      level: d.level,
    }
  })

  const radarChartData = dimensionResults.map((d) => {
    const translatedName = t(d.name)
    return {
      dimension: translatedName.length > 4 ? translatedName.slice(0, 4) : translatedName,
      score: d.maxScore ? (d.score / d.maxScore) * 100 : 0,
      fullMark: 100,
    }
  })

  const mbtiProfile = mbtiType ? getMbtiTypeDescriptions(t)[mbtiType] : null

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
      low: {
        label: t("正常"),
        className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
      },
      normal: { label: t("正常"), className: "bg-primary text-[var(--primary-text)]" },
      mild: {
        label: t("轻度"),
        className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
      },
      moderate: {
        label: t("中度"),
        className: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
      },
      severe: {
        label: t("偏高"),
        className: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
      },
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
      link.download = `${scale?.name || t("测评报告")}_${new Date().toLocaleDateString(locale)}.jpg`
      link.href = canvas.toDataURL("image/jpeg", 0.9)
      link.click()
    } catch (error) {
      console.error(t("下载失败:"), error)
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
          <h1 className="mb-2 text-3xl font-bold text-foreground">{t("测评完成")}</h1>
          <p className="text-muted-foreground">{t("您的 {{name}} 评估报告已生成", { name: scale.name })}</p>
          <div className="mt-4 flex items-center justify-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {new Date().toLocaleDateString(locale)}
            </span>
            <span className="flex items-center gap-1">
              <Target className="h-4 w-4" />
              {t("{{count}} 题", { count: scale.total_items })}
            </span>
            <Badge variant="secondary" className="rounded-md bg-secondary/70 text-foreground">
              {resultSource === "computed" ? t("根据作答计算") : t("示例结果")}
            </Badge>
            {mbtiType && (
              <Badge variant="secondary" className="rounded-md bg-primary text-[var(--primary-text)]">
                {t("MBTI 类型：{{type}}", { type: mbtiType })}
              </Badge>
            )}
          </div>
        </div>

        {mbtiProfile && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Brain className="h-5 w-5 text-[var(--primary-text)]" />
                {t("MBTI 类型解读")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <div className="text-xl font-semibold text-foreground">
                  {mbtiType} · {mbtiProfile.title}
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{mbtiProfile.summary}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {discSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <BarChart3 className="h-5 w-5 text-[var(--primary-text)]" />
                {t("DISC 报告摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("主导风格：{{value}}", { value: t(discSummary.dominant) })}
                  {discSummary.secondary ? t("｜次高倾向：{{value}}", { value: t(discSummary.secondary) }) : ""}
                </p>
                <p className="text-sm text-muted-foreground">
                  D {discSummary.counts.D} · I {discSummary.counts.I} · S {discSummary.counts.S} · C {discSummary.counts.C}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(discSummary.note)}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {neixaoSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Brain className="h-5 w-5 text-[var(--primary-text)]" />
                {t("内耗量表摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("总分 {{total}} · {{level}}", {
                    total: neixaoSummary.total,
                    level: t(neixaoSummary.level),
                  })}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(neixaoSummary.note)}
                </div>
                <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
                  {neixaoSummary.dimensionNotes.map((item) => (
                    <p key={item.name}>
                      {t("{{name}}（{{score}}/50）：{{level}}", {
                        name: t(item.name),
                        score: item.score,
                        level: t(item.level),
                      })}
                    </p>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {studyHabitSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Target className="h-5 w-5 text-[var(--primary-text)]" />
                {t("学习习惯摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("总分 {{total}}/32 · {{level}}", {
                    total: studyHabitSummary.total,
                    level: t(studyHabitSummary.level),
                  })}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("分级区间：≥27 非常好，22–26 较好，16–21 一般，≤15 需改进")}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(studyHabitSummary.note)}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {resilienceSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Shield className="h-5 w-5 text-[var(--primary-text)]" />
                {t("抗挫能力摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("总分 {{total}}/28 · {{level}}", {
                    total: resilienceSummary.total,
                    level: t(resilienceSummary.level),
                  })}
                </p>
                <p className="text-sm text-muted-foreground">{t("分级区间：≥19 强，9–18 一般，≤8 弱")}</p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(resilienceSummary.note)}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {examAnxietySummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Brain className="h-5 w-5 text-[var(--primary-text)]" />
                {t("考试焦虑摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("总分 {{total}}/99 · {{level}}", {
                    total: examAnxietySummary.total,
                    level: t(examAnxietySummary.level),
                  })}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("分级区间：0–12 镇定，25–49 轻度，50–74 中度，75–99 重度")}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(examAnxietySummary.note)}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {eqSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Sparkles className="h-5 w-5 text-[var(--primary-text)]" />
                {t("情商量表摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("总分 {{total}}/165 · {{level}}", {
                    total: eqSummary.total,
                    level: t(eqSummary.level),
                  })}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("分级区间：0–89 低，90–124 一般，125–144 高，145+ 极高")}
                </p>
                <p className="text-sm text-muted-foreground">{t("反向题：第5、28、33题（反向计分）")}</p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(eqSummary.note)}
                </div>
                <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
                  {eqSummary.dimensionNotes.map((item) => (
                    <p key={item.name}>
                      {t("{{name}}：{{score}} · {{level}} · {{note}}", {
                        name: t(item.name),
                        score: item.score,
                        level: t(item.level),
                        note: t(item.note),
                      })}
                    </p>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {mentalSelfSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <FileText className="h-5 w-5 text-[var(--primary-text)]" />
                {t("心理健康自测摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("A类 {{a}} · B类 {{b}} · C类 {{c}}", {
                    a: mentalSelfSummary.aScore,
                    b: mentalSelfSummary.bScore,
                    c: mentalSelfSummary.cScore,
                  })}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {mentalSelfSummary.notes.map((note, index) => (
                    <p key={`${note}-${index}`}>{t(note)}</p>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {loveStyleSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Heart className="h-5 w-5 text-[var(--primary-text)]" />
                {t("爱情类型摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("主导类型：{{value}}", { value: t(loveStyleSummary.dominant) })}
                  {loveStyleSummary.secondary
                    ? t("｜次高类型：{{value}}", { value: t(loveStyleSummary.secondary) })
                    : ""}
                </p>
                <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
                  {t(loveStyleSummary.note)}
                </div>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {loveStyleSummary.scores.map((item) => (
                    <p key={item.name}>
                      {t("{{name}}：{{score}}/35", { name: t(item.name), score: item.score })}
                    </p>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {partnerSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Heart className="h-5 w-5 text-[var(--primary-text)]" />
                {t("恋爱伴侣画像摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("依恋类型：{{type}}（回避 {{avoid}} · 焦虑 {{anxiety}}）", {
                    type: t(partnerSummary.attachmentType),
                    avoid: partnerSummary.avoidance,
                    anxiety: partnerSummary.anxiety,
                  })}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("择偶动机：{{motive}}｜择偶标准：{{standard}}", {
                    motive: t(partnerSummary.motiveLabel),
                    standard: t(partnerSummary.standardLabel),
                  })}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(partnerSummary.note)}
                </div>
                <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
                  <p>{t("动机建议：{{value}}", { value: t(partnerSummary.motiveAdvice) })}</p>
                  <p>{t("标准建议：{{value}}", { value: t(partnerSummary.standardAdvice) })}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {timeMgmtSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Clock className="h-5 w-5 text-[var(--primary-text)]" />
                {t("时间管理倾向摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("总体均分 {{value}}", { value: timeMgmtSummary.totalAvg })}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("时间价值感 {{value}} · 时间监控观 {{monitor}} · 时间效能感 {{efficacy}}", {
                    value: timeMgmtSummary.valueScore,
                    monitor: timeMgmtSummary.monitorScore,
                    efficacy: timeMgmtSummary.efficacyScore,
                  })}
                </p>
                {timeMgmtSummary.subScores.length > 0 && (
                  <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
                    {timeMgmtSummary.subScores.map((item) => (
                      <p key={item.name}>
                        {t("{{name}}：{{score}}", { name: t(item.name), score: item.score })}
                      </p>
                    ))}
                  </div>
                )}
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(timeMgmtSummary.note)}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {temperamentSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Sparkles className="h-5 w-5 text-[var(--primary-text)]" />
                {t("气质类型摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("主导类型：{{value}}", { value: t(temperamentSummary.dominant) })}
                  {temperamentSummary.secondary ? t("｜次高：{{value}}", { value: t(temperamentSummary.secondary) }) : ""}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(temperamentSummary.note)}
                </div>
                <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
                  {temperamentSummary.scores.map((item) => (
                    <p key={item.name}>
                      {t("{{name}}：{{score}}/75", { name: t(item.name), score: item.score })}
                    </p>
                  ))}
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                  {temperamentSummary.norms.map((item) => (
                    <p key={item.name}>
                      {t("{{name}} 常模：男 {{male}}｜女 {{female}}", {
                        name: t(item.name),
                        male: item.male,
                        female: item.female,
                      })}
                    </p>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {hollandSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Target className="h-5 w-5 text-[var(--primary-text)]" />
                {t("霍兰德兴趣摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("兴趣代码：{{code}}", { code: hollandSummary.code })}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("主导类型：{{value}}", { value: t(hollandSummary.dominant) })}
                  {hollandSummary.secondary ? t("｜次高：{{value}}", { value: t(hollandSummary.secondary) }) : ""}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(hollandSummary.note)}
                </div>
                <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
                  {hollandSummary.scores.map((item) => (
                    <p key={item.name}>
                      {t("{{name}}：{{score}}/8", { name: t(item.name), score: item.score })}
                    </p>
                  ))}
                </div>
                {hollandSummary.majors.length > 0 && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                    <p>{t("对应专业建议：{{value}}", { value: hollandSummary.majors.map((major) => t(major)).join("、") })}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {subjectInterestSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Target className="h-5 w-5 text-[var(--primary-text)]" />
                {t("学科兴趣摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-3">
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(subjectInterestSummary.note)}
                </div>
                <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
                  <p className="font-medium text-foreground">{t("兴趣较高学科")}</p>
                  {subjectInterestSummary.top.map((item) => (
                    <p key={item.name}>
                      {t("{{name}}：{{score}}/45（{{level}}）", {
                        name: t(item.name),
                        score: item.score,
                        level: t(item.level),
                      })}
                    </p>
                  ))}
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                  <p className="font-medium text-foreground">{t("兴趣较低学科")}</p>
                  {subjectInterestSummary.bottom.map((item) => (
                    <p key={item.name}>
                      {t("{{name}}：{{score}}/45（{{level}}）", {
                        name: t(item.name),
                        score: item.score,
                        level: t(item.level),
                      })}
                    </p>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {familyOriginSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Shield className="h-5 w-5 text-[var(--primary-text)]" />
                {t("原生家庭影响摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-3">
                <p className="text-sm text-muted-foreground">
                  {t("总分 {{total}} · {{level}} · 相对得分 {{score}}%", {
                    total: familyOriginSummary.total,
                    level: t(familyOriginSummary.level),
                    score: familyOriginSummary.relativeScore,
                  })}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(familyOriginSummary.note)}
                </div>
                <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
                  {familyOriginSummary.dimensionNotes.map((item) => (
                    <p key={item.name}>
                      {t("{{name}}：{{score}}（{{level}}）", {
                        name: t(item.name),
                        score: item.score,
                        level: t(item.level),
                      })}
                    </p>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {srlSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Shield className="h-5 w-5 text-[var(--primary-text)]" />
                {t("性压抑测评摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-3">
                <p className="text-sm text-muted-foreground">
                  {t("总分 {{total}}/{{max}} · {{level}} · 相对得分 {{score}}%", {
                    total: srlSummary.total,
                    max: srlSummary.maxTotal,
                    level: t(srlSummary.level),
                    score: srlSummary.relativeScore,
                  })}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(srlSummary.note)}
                </div>
                <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
                  {srlSummary.dimensionNotes.map((item) => (
                    <p key={item.name}>
                      {t("{{name}}：{{score}}/{{max}}（{{level}}）", {
                        name: t(item.name),
                        score: item.score,
                        max: item.maxScore,
                        level: t(item.level),
                      })}
                    </p>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {vulnerabilitySummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Shield className="h-5 w-5 text-[var(--primary-text)]" />
                {t("人际脆弱性摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-3">
                <p className="text-sm text-muted-foreground">
                  {t("总分 {{total}} · {{level}} · 相对得分 {{score}}%", {
                    total: vulnerabilitySummary.total,
                    level: t(vulnerabilitySummary.level),
                    score: vulnerabilitySummary.relativeScore,
                  })}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(vulnerabilitySummary.note)}
                </div>
                <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
                  {vulnerabilitySummary.dimensionNotes.map((item) => (
                    <p key={item.name}>
                      {t("{{name}}：{{score}}/{{max}}（{{level}}）", {
                        name: t(item.name),
                        score: item.score,
                        max: item.maxScore,
                        level: t(item.level),
                      })}
                    </p>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {sdsSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Heart className="h-5 w-5 text-[var(--primary-text)]" />
                {t("SDS 报告摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <div className="text-xl font-semibold text-foreground">
                  {t("{{level}}（标准分 {{score}}）", {
                    level: t(sdsSummary.level),
                    score: sdsSummary.standardScore,
                  })}
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{t(sdsSummary.description)}</p>
                <p className="text-sm text-muted-foreground">
                  {t("总粗分 {{score}}（满分 80）", { score: sdsSummary.rawScore })}
                </p>
                {sdsSummary.riskNote && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                    {t("{{note}} 如有持续困扰或强烈冲动，请立即寻求专业帮助。", {
                      note: t(sdsSummary.riskNote),
                    })}
                  </div>
                )}
                {sdsSummary.dimensionNotes && sdsSummary.dimensionNotes.length > 0 && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                    {sdsSummary.dimensionNotes.map((item) => (
                      <p key={item.name}>
                        {t("{{name}}：{{note}}", { name: t(item.name), note: t(item.note) })}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {epqSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Brain className="h-5 w-5 text-[var(--primary-text)]" />
                {t("EPQ 报告摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  E={epqSummary.e} · N={epqSummary.n} · P={epqSummary.p} · L={epqSummary.l}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("外向(E)：{{e}}｜神经质(N)：{{n}}｜精神质(P)：{{p}}", {
                    e: t(epqSummary.levels.e),
                    n: t(epqSummary.levels.n),
                    p: t(epqSummary.levels.p),
                  })}
                </p>
                {epqSummary.notes.length > 0 && (
                  <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
                    {epqSummary.notes.map((note, index) => (
                      <p key={`${note}-${index}`}>{t(note)}</p>
                    ))}
                  </div>
                )}
                {epqSummary.validityNote && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                    {t(epqSummary.validityNote)}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {bsriSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Sparkles className="h-5 w-5 text-[var(--primary-text)]" />
                {t("贝姆心理性别报告摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("男性化 {{mas}}｜女性化 {{fem}}｜类型：{{type}}", {
                    mas: bsriSummary.masculinity,
                    fem: bsriSummary.femininity,
                    type: t(bsriSummary.type),
                  })}
                </p>
                {bsriSummary.typeDescription && (
                  <p className="text-sm leading-relaxed text-muted-foreground">{t(bsriSummary.typeDescription)}</p>
                )}
                {bsriSummary.validityNote && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                    {t(bsriSummary.validityNote)}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {darkTriadSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Shield className="h-5 w-5 text-[var(--primary-text)]" />
                {t("黑暗三角报告摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("总分 {{total}} · 风险等级：{{level}}", {
                    total: darkTriadSummary.total,
                    level: t(darkTriadSummary.riskLevel),
                  })}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {darkTriadSummary.notes.map((note, index) => (
                    <p key={`${note}-${index}`}>{t(note)}</p>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {animalSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Sparkles className="h-5 w-5 text-[var(--primary-text)]" />
                {t("动物塑性测评摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("你的风格倾向：{{value}}", { value: t(animalSummary.type) })}
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground">{t(animalSummary.description)}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {tcmSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Shield className="h-5 w-5 text-[var(--primary-text)]" />
                {t("中医体质报告摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("主导体质：{{value}}", { value: t(tcmSummary.mainType) })}
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground">{t(tcmSummary.mainNote)}</p>
                {tcmSummary.strong.length > 0 && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                    {t("偏颇体质：{{value}}", { value: tcmSummary.strong.map((item) => t(item)).join("、") })}
                  </div>
                )}
                {tcmSummary.tendencies.length > 0 && (
                  <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
                    {t("倾向体质：{{value}}", { value: tcmSummary.tendencies.map((item) => t(item)).join("、") })}
                  </div>
                )}
                {tcmSummary.advice.length > 0 && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                    {tcmSummary.advice.map((item, index) => (
                      <p key={`${item}-${index}`}>{t(item)}</p>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {yaleSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Brain className="h-5 w-5 text-[var(--primary-text)]" />
                {t("Y-BOCS 报告摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("强迫思维 {{obsession}} · 强迫行为 {{compulsion}} · 总分 {{total}}", {
                    obsession: yaleSummary.obsession,
                    compulsion: yaleSummary.compulsion,
                    total: yaleSummary.total,
                  })}
                </p>
                <div className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-700">
                  <p>{t("强迫思维：{{value}}", { value: t(yaleSummary.obsessionNote) })}</p>
                  <p>{t("强迫行为：{{value}}", { value: t(yaleSummary.compulsionNote) })}</p>
                </div>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t("{{level}}：{{note}}", { level: t(yaleSummary.level), note: t(yaleSummary.note) })}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {msmtSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Target className="h-5 w-5 text-[var(--primary-text)]" />
                {t("MSMT 报告摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("总分 {{total}} · {{level}}", {
                    total: msmtSummary.total,
                    level: t(msmtSummary.level),
                  })}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(msmtSummary.note)}
                </div>
                <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
                  {msmtSummary.dimensionNotes.map((item) => (
                    <p key={item.name}>
                      {t("{{name}}（{{score}}/5）：{{note}}", {
                        name: t(item.name),
                        score: item.score,
                        note: t(item.note),
                      })}
                    </p>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {mhsSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <FileText className="h-5 w-5 text-[var(--primary-text)]" />
                {t("儿少心理健康报告摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("总评：{{value}}", { value: t(mhsSummary.overall) })}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(mhsSummary.note)}
                </div>
                <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
                  {mhsSummary.domains.map((item) => (
                    <p key={item.name}>
                      {t("{{name}}（平均 {{score}}）：{{note}}", {
                        name: t(item.name),
                        score: item.score,
                        note: t(item.note),
                      })}
                    </p>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {collegeMhsSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Brain className="h-5 w-5 text-[var(--primary-text)]" />
                {t("大学生心理健康报告摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("总分 {{total}} · 心理症状指数 {{index}} · {{level}}", {
                    total: collegeMhsSummary.total,
                    index: collegeMhsSummary.index,
                    level: t(collegeMhsSummary.level),
                  })}
                </p>
                <p className="text-sm text-muted-foreground">{t("分级依据：心理症状指数（3X）")}</p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(collegeMhsSummary.note)}
                </div>
                <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
                  {collegeMhsSummary.groups.map((item) => (
                    <p key={item.name}>
                      {t("{{name}}：{{score}}", { name: t(item.name), score: item.score })}
                      {item.note ? t("（{{note}}）", { note: t(item.note) }) : ""}
                    </p>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {aqSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Shield className="h-5 w-5 text-[var(--primary-text)]" />
                {t("逆商（AQ）报告摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("总分 {{total}} · {{level}}", { total: aqSummary.total, level: t(aqSummary.level) })}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(aqSummary.note)}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {mhrspSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Brain className="h-5 w-5 text-[var(--primary-text)]" />
                {t("小学生心理健康评定报告摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("总分 {{total}} · 高分维度 {{count}}", {
                    total: mhrspSummary.total,
                    count: mhrspSummary.issues.length,
                  })}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(mhrspSummary.note)}
                </div>
                {mhrspSummary.issues.length > 0 && (
                  <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
                    {t("需要关注：{{value}}", { value: mhrspSummary.issues.map((item) => t(item)).join("、") })}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {lpasSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Heart className="h-5 w-5 text-[var(--primary-text)]" />
                {t("恋爱占有欲报告摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("总分 {{total}} · {{level}} · {{type}}", {
                    total: lpasSummary.total,
                    level: t(lpasSummary.level),
                    type: t(lpasSummary.type),
                  })}
                </p>
                <p className="text-sm text-muted-foreground">
                  C {lpasSummary.control} · J {lpasSummary.jealousy} · D {lpasSummary.dependency} · I {lpasSummary.insecurity}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(lpasSummary.note)}
                </div>
                {lpasSummary.advice && lpasSummary.advice.length > 0 && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                    {lpasSummary.advice.map((item, index) => (
                      <p key={`${item}-${index}`}>{t(item)}</p>
                    ))}
                  </div>
                )}
                {lpasSummary.validityNote && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                    {t(lpasSummary.validityNote)}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {hamdSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Heart className="h-5 w-5 text-[var(--primary-text)]" />
                {t("汉密尔顿抑郁量表摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("总分 {{total}} · {{level}}", { total: hamdSummary.total, level: t(hamdSummary.level) })}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(hamdSummary.note)}
                </div>
                {hamdSummary.naNote && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                    {t(hamdSummary.naNote)}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {hamaSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Shield className="h-5 w-5 text-[var(--primary-text)]" />
                {t("汉密尔顿焦虑量表摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("总分 {{total}} · {{level}}", { total: hamaSummary.total, level: t(hamaSummary.level) })}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("精神性 {{psychic}} · 躯体性 {{somatic}}", {
                    psychic: hamaSummary.psychic,
                    somatic: hamaSummary.somatic,
                  })}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(hamaSummary.note)}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {wangSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Brain className="h-5 w-5 text-[var(--primary-text)]" />
                {t("王极盛心理健康量表摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("总均分 {{total}} · {{level}}", { total: wangSummary.totalAvg, level: t(wangSummary.level) })}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(wangSummary.note)}
                </div>
                {wangSummary.highlights.length > 0 && (
                  <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
                    {wangSummary.highlights.map((item) => (
                      <p key={item.name}>
                        {t("{{name}}（均分 {{score}}）：需要重点关注", {
                          name: t(item.name),
                          score: item.score,
                        })}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {kolbSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Brain className="h-5 w-5 text-[var(--primary-text)]" />
                {t("学习风格报告摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("具体经验 {{ce}} · 省思观察 {{ro}} · 抽象概念 {{ac}} · 主动实验 {{ae}}", {
                    ce: kolbSummary.ce,
                    ro: kolbSummary.ro,
                    ac: kolbSummary.ac,
                    ae: kolbSummary.ae,
                  })}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t("{{style}}：{{note}}", {
                    style: t(kolbSummary.style),
                    note: t(kolbSummary.note),
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {aisSummary && (
          <Card className="card-shadow border-0 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-medium text-foreground">
                <Moon className="h-5 w-5 text-[var(--primary-text)]" />
                {t("阿森斯失眠量表摘要")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {t("总分 {{total}} · {{level}}", { total: aisSummary.total, level: t(aisSummary.level) })}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("夜间睡眠 {{night}} · 日间功能 {{day}}", {
                    night: aisSummary.night,
                    day: aisSummary.day,
                  })}
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t(aisSummary.note)}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 核心指标卡片 */}
        <div
          className={`mb-8 grid gap-4 sm:grid-cols-4 transition-all duration-700 delay-100 ${showContent ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
        >
          <Card className={`card-shadow border-0 ${overallRating.bg}`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">{t("综合评级")}</span>
                <Award className={`h-4 w-4 ${overallRating.color}`} />
              </div>
              <p className={`text-2xl font-bold ${overallRating.color}`}>{overallRating.label}</p>
              <p className="mt-1 text-xs text-muted-foreground">{t("整体心理状态")}</p>
            </CardContent>
          </Card>

          <Card className="card-shadow border-0 bg-primary">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">{t("平均分")}</span>
                <TrendingUp className="h-4 w-4 text-[var(--primary-text)]" />
              </div>
              <p className="text-2xl font-bold text-foreground">{averageScore.toFixed(2)}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t("满分 {{score}}", { score: maxScoreDisplay.toFixed(2) })}
              </p>
            </CardContent>
          </Card>

          <Card className="card-shadow border-0 bg-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">{t("阳性因子")}</span>
                <AlertCircle className="h-4 w-4 text-amber-500" />
              </div>
              <p className="text-2xl font-bold text-foreground">{positiveCount}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t("共 {{count}} 个因子", { count: dimensionResults.length })}
              </p>
            </CardContent>
          </Card>

          <Card className="card-shadow border-0 bg-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">{t("需关注")}</span>
                <Shield className="h-4 w-4 text-rose-500" />
              </div>
              <p className="text-2xl font-bold text-foreground">{severeCount}</p>
              <p className="mt-1 text-xs text-muted-foreground">{t("建议重点关注")}</p>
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
              {t("各维度评估结果")}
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
                      <span className="font-medium text-foreground">{t(result.name)}</span>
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
                  <p className="text-sm text-muted-foreground">{t(result.description)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{t(getDimensionAnnotation(result))}</p>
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
              {t("可视化分析")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {dimensionResults.length > 0 && dimensionResults.every((item) => item.score === 0) && (
              <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                {t("当前结果全部为 0 分，图表会显示为零轴状态。")}
              </div>
            )}
            <Tabs defaultValue="bar" className="w-full">
              <TabsList className="grid w-full grid-cols-2 rounded-lg bg-secondary mb-4">
                <TabsTrigger value="bar" className="rounded-md">
                  <BarChart3 className="mr-2 h-4 w-4" />
                  {t("柱状图")}
                </TabsTrigger>
                <TabsTrigger value="radar" className="rounded-md">
                  <Radar className="mr-2 h-4 w-4" />
                  {t("雷达图")}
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
                        formatter={(value: number) => [value.toFixed(2), t("得分")]}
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
                        formatter={(value: number) => [`${value.toFixed(1)}%`, t("得分百分比")]}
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
              {t("专业分析与建议")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="analysis" className="w-full">
              <TabsList className="w-full justify-start rounded-lg bg-secondary mb-4">
                <TabsTrigger value="analysis" className="rounded-md">
                  <FileText className="mr-2 h-4 w-4" />
                  {t("结果分析")}
                </TabsTrigger>
                <TabsTrigger value="suggestions" className="rounded-md">
                  <Heart className="mr-2 h-4 w-4" />
                  {t("调整建议")}
                </TabsTrigger>
                <TabsTrigger value="notes" className="rounded-md">
                  <AlertCircle className="mr-2 h-4 w-4" />
                  {t("注意事项")}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="analysis">
                <div className="space-y-4">
                  <div className="rounded-xl bg-secondary/50 p-4">
                    <h4 className="font-medium text-foreground mb-2">{t("整体评估")}</h4>
                    {scaleId === "40" && vulnerabilitySummary ? (
                      <p className="text-muted-foreground leading-relaxed">
                        {t("根据您的测评结果，您的人际脆弱性为「{{level}}」，总分 {{total}}/200，相对得分 {{score}}%。", {
                          level: t(vulnerabilitySummary.level),
                          total: vulnerabilitySummary.total,
                          score: vulnerabilitySummary.relativeScore,
                        })}{" "}
                        {t(vulnerabilitySummary.note)}
                      </p>
                    ) : (
                      <p className="text-muted-foreground leading-relaxed">
                        {t(
                          "根据您的测评结果，您的 {{name}} 综合评级为「{{rating}}」，平均因子分为 {{score}}。在 {{count}} 个评估维度中，有 {{positive}} 个维度得分达到阳性标准，其中 {{severe}} 个维度需要重点关注。",
                          {
                            name: scale.name,
                            rating: overallRating.label,
                            score: averageScore.toFixed(2),
                            count: dimensionResults.length,
                            positive: positiveCount,
                            severe: severeCount,
                          },
                        )}
                      </p>
                    )}
                  </div>
                  {severeCount > 0 && (
                    <div className="rounded-xl bg-amber-50 dark:bg-amber-900/20 p-4 border border-amber-200 dark:border-amber-800">
                      <h4 className="font-medium text-amber-800 dark:text-amber-200 mb-2">
                        {t("重点关注维度")}
                      </h4>
                      <ul className="space-y-2">
                        {dimensionResults
                          .filter((d) => d.level === "severe" || d.level === "moderate")
                          .map((d) => (
                            <li key={d.name} className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
                              <AlertCircle className="h-4 w-4 shrink-0" />
                              <span>
                                {t("{{name}}（得分 {{score}}）：{{desc}}", {
                                  name: t(d.name),
                                  score: d.score,
                                  desc: t(d.description),
                                })}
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
                    {adjustmentSuggestions.map((item) => (
                      <li key={item.title} className="flex items-start gap-3">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent-foreground" />
                        <div>
                          <p className="font-medium text-foreground">{item.title}</p>
                          <p className="text-sm text-muted-foreground">{item.description}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </TabsContent>

              <TabsContent value="notes">
                <div className="space-y-4">
                  <div className="rounded-xl bg-amber-50 dark:bg-amber-900/20 p-4 border border-amber-200 dark:border-amber-800">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                      <div>
                        <h4 className="font-medium text-amber-800 dark:text-amber-200 mb-1">{t("免责声明")}</h4>
                        <p className="text-amber-700 dark:text-amber-300 text-sm leading-relaxed">
                          {t(
                            "本测评结果仅供参考，不能替代专业的心理咨询或医学诊断。如您有持续的心理困扰或症状明显，请及时咨询专业的心理咨询师或精神科医生。",
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-xl bg-secondary/50 p-4">
                    <h4 className="font-medium text-foreground mb-2">{t("量表说明")}</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">{scale.description}</p>
                  </div>
                  <div className="rounded-xl bg-secondary/50 p-4">
                    <h4 className="font-medium text-foreground mb-2">{t("沟通建议")}</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {t("如为在校生，建议与老师或辅导员进行更深层的沟通，结合学业与兴趣倾向做进一步规划。")}
                    </p>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* 临床建议 */}
        <Card
          className={`card-shadow border-0 mb-8 transition-all duration-700 delay-450 ${showContent ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-medium">
              <Brain className="h-5 w-5 text-[var(--primary-text)]" />
              {t("临床建议")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {clinicalAdviceSections.map((section) => (
                <div key={section.title} className="rounded-xl bg-secondary/50 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[var(--primary-text)]" />
                    <span className="font-medium text-foreground">{section.title}</span>
                  </div>
                  <ul className="space-y-2">
                    {section.items.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--primary-text)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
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
                    {t("解锁更多专属服务")}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-foreground">{t("添加微信【FYW3986】")}</h3>
                  <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                    {t("备注「测验报告」，即可解锁")}{" "}
                    <span className="text-[var(--primary-text)] font-medium">{t("AI 深度解读")}</span> +{" "}
                    <span className="text-[var(--primary-text)] font-medium">{t("专属成长计划")}</span>
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                    <span className="inline-flex items-center gap-1 bg-background/80 px-3 py-1.5 rounded-full text-xs text-muted-foreground">
                      <CheckCircle2 className="h-3 w-3 text-[var(--secondary-text)]" />
                      {t("1v1 私人咨询")}
                    </span>
                    <span className="inline-flex items-center gap-1 bg-background/80 px-3 py-1.5 rounded-full text-xs text-muted-foreground">
                      <CheckCircle2 className="h-3 w-3 text-[var(--secondary-text)]" />
                      {t("心理知识库")}
                    </span>
                    <span className="inline-flex items-center gap-1 bg-background/80 px-3 py-1.5 rounded-full text-xs text-muted-foreground">
                      <CheckCircle2 className="h-3 w-3 text-[var(--secondary-text)]" />
                      {t("社群福利")}
                    </span>
                  </div>
                  <p className="text-muted-foreground/80 text-xs">{t("帮你精准实现精神成长！")}</p>
                </div>

                {/* 右侧二维码区域 */}
                <div className="flex-shrink-0">
                  <div className="bg-white p-3 rounded-2xl shadow-lg">
                    <img src="/wechat-qr-code.png" alt={t("微信二维码")} className="w-36 h-36 sm:w-40 sm:h-40 rounded-lg" />
                  </div>
                  <p className="text-center text-xs text-muted-foreground mt-2">{t("扫码添加微信")}</p>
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
            {t("下载报告 JPG")}
          </Button>
        </div>
      </div>
    </div>
  )
}
