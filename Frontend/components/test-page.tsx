"use client"

import { useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react"
import { LoginCodeModal } from "@/components/login-code-modal"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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

interface Question {
  id: number
  text: string
  dimension: string
  reverse?: boolean
  optionA?: string
  optionB?: string
  answerType?: string
  options?: { value: number | string; label: string }[]
  conditions?: {
    minAge?: number
    maxAge?: number
    requiresPartner?: boolean
    requiresSingle?: boolean
    requiresMarried?: boolean
    requiresSexExperience?: boolean
  }
  variants?: { when: { gender?: string; relationship?: string }; text: string }[]
}

interface QuestionsData {
  instruction: string
  options: { value: number | string; label: string }[]
  questions: Question[]
}

interface TestPageProps {
  scale: Scale
  questionsData: QuestionsData
}

export function TestPage({ scale, questionsData }: TestPageProps) {
  const { t } = useI18n()
  const router = useRouter()
  const params = useParams()
  const locale = typeof params?.locale === "string" ? params.locale : "zh-CN"
  const [isVerified, setIsVerified] = useState(false)
  const [showModal, setShowModal] = useState(true)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string | number>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [srlProfile, setSrlProfile] = useState<{
    ageGroup?: "14-17" | "18-25" | "26-45"
    relationship?: "single" | "partner" | "married"
    sexExperience?: "yes" | "no"
    gender?: "female" | "male" | "nonbinary" | "unknown"
  }>({})

  const { instruction, options, questions } = questionsData
  const isSrlScale = scale.id === "srl-58-126"
  const getAgeValue = (ageGroup?: string) => {
    if (ageGroup === "14-17") return 16
    if (ageGroup === "18-25") return 21
    if (ageGroup === "26-45") return 35
    return 0
  }
  const matchesSrlConditions = (question: Question) => {
    if (!isSrlScale) return true
    const conditions = question.conditions
    if (!conditions) return true
    const ageValue = getAgeValue(srlProfile.ageGroup)
    if (conditions.minAge && ageValue < conditions.minAge) return false
    if (conditions.maxAge && ageValue > conditions.maxAge) return false
    if (conditions.requiresMarried && srlProfile.relationship !== "married") return false
    if (conditions.requiresSingle && srlProfile.relationship !== "single") return false
    if (conditions.requiresPartner && srlProfile.relationship === "single") return false
    if (conditions.requiresSexExperience && srlProfile.sexExperience !== "yes") return false
    return true
  }
  const activeQuestions = isSrlScale ? questions.filter(matchesSrlConditions) : questions
  const resolveQuestionText = (question: Question) => {
    if (!question.variants || question.variants.length === 0) return question.text
    const matchVariant = question.variants.find((variant) => {
      const when = variant.when
      if (when.gender) {
        return when.gender === srlProfile.gender
      }
      if (when.relationship) {
        if (when.relationship === "partner") return srlProfile.relationship !== "single"
        return when.relationship === srlProfile.relationship
      }
      return false
    })
    return matchVariant?.text || question.text || question.variants[0]?.text || ""
  }
  const currentQuestion = activeQuestions[currentIndex]
  const progress = activeQuestions.length > 0 ? ((currentIndex + 1) / activeQuestions.length) * 100 : 0
  const answeredCount = activeQuestions.filter((q) => answers[q.id] !== undefined).length
  const allAnswered = answeredCount === activeQuestions.length
  const isMatrixOptions =
    scale.id === "scale" && (currentQuestion?.options || options)?.length === 7
  const hasNonNumericOptions = (currentQuestion?.options || options)?.some((option) => {
    if (typeof option.value === "number") return false
    const numeric = Number(option.value)
    return Number.isNaN(numeric)
  })

  const handleVerifySuccess = () => {
    setIsVerified(true)
    setShowModal(false)
  }

  const handleCloseModal = () => {
    router.push(`/${locale}`)
  }

  const handleAnswer = (value: string | number) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: value,
    }))
  }

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
    }
  }

  const handleNext = () => {
    if (currentIndex < activeQuestions.length - 1) {
      setCurrentIndex(currentIndex + 1)
    }
  }

  const handleSubmit = () => {
    setIsSubmitting(true)
    if (typeof window !== "undefined") {
      const payload = {
        scaleId: scale.id,
        answers,
        submittedAt: Date.now(),
        meta: isSrlScale
          ? {
              profile: srlProfile,
              questionIds: activeQuestions.map((q) => q.id),
            }
          : undefined,
      }
      try {
        localStorage.setItem(`test-result:${scale.id}`, JSON.stringify(payload))
        localStorage.setItem("test-result:last", JSON.stringify(payload))
      } catch (error) {
        console.error(t("保存测评结果失败:"), error)
      }
    }
    // 模拟提交延迟
    setTimeout(() => {
      router.push(`/${locale}/result?scale=${scale.id}`)
    }, 1000)
  }

  // 未验证时显示登入码弹窗
  if (!isVerified) {
    return (
      <div className="min-h-screen bg-background">
        {showModal && <LoginCodeModal onSuccess={handleVerifySuccess} onClose={handleCloseModal} />}
      </div>
    )
  }

  if (isSrlScale && (!srlProfile.ageGroup || !srlProfile.relationship || !srlProfile.sexExperience)) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="container mx-auto max-w-2xl px-4">
          <Card className="card-shadow border-0 bg-card rounded-xl">
            <CardContent className="p-6 md:p-8 space-y-4">
              <h2 className="text-lg font-medium text-foreground">{t("请先完成适配信息")}</h2>
              <p className="text-sm text-muted-foreground">
                {t("为保证题目适配度，需要根据年龄、关系状态与性经验筛选题目范围。")}
              </p>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">{t("年龄段")}</Label>
                  <Select
                    value={srlProfile.ageGroup}
                    onValueChange={(value) => setSrlProfile((prev) => ({ ...prev, ageGroup: value as typeof prev.ageGroup }))}
                  >
                    <SelectTrigger className="rounded-lg">
                      <SelectValue placeholder={t("选择年龄段")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="14-17">{t("14-17 岁")}</SelectItem>
                      <SelectItem value="18-25">{t("18-25 岁")}</SelectItem>
                      <SelectItem value="26-45">{t("26-45 岁")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">{t("关系状态")}</Label>
                  <Select
                    value={srlProfile.relationship}
                    onValueChange={(value) =>
                      setSrlProfile((prev) => ({ ...prev, relationship: value as typeof prev.relationship }))
                    }
                  >
                    <SelectTrigger className="rounded-lg">
                      <SelectValue placeholder={t("选择关系状态")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="single">{t("单身")}</SelectItem>
                      <SelectItem value="partner">{t("有伴侣")}</SelectItem>
                      <SelectItem value="married">{t("已婚")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">{t("性经验")}</Label>
                  <Select
                    value={srlProfile.sexExperience}
                    onValueChange={(value) =>
                      setSrlProfile((prev) => ({ ...prev, sexExperience: value as typeof prev.sexExperience }))
                    }
                  >
                    <SelectTrigger className="rounded-lg">
                      <SelectValue placeholder={t("是否有性经验")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="yes">{t("有")}</SelectItem>
                      <SelectItem value="no">{t("无")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">{t("性别（可选）")}</Label>
                  <Select
                    value={srlProfile.gender}
                    onValueChange={(value) => setSrlProfile((prev) => ({ ...prev, gender: value as typeof prev.gender }))}
                  >
                    <SelectTrigger className="rounded-lg">
                      <SelectValue placeholder={t("选择性别")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="female">{t("女性")}</SelectItem>
                      <SelectItem value="male">{t("男性")}</SelectItem>
                      <SelectItem value="nonbinary">{t("非二元性别")}</SelectItem>
                      <SelectItem value="unknown">{t("不便透露")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button
                onClick={() => setCurrentIndex(0)}
                disabled={!srlProfile.ageGroup || !srlProfile.relationship || !srlProfile.sexExperience}
                className="w-full rounded-xl bg-primary py-6 text-primary-foreground hover:bg-primary/90"
              >
                {t("开始测评")}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="container mx-auto max-w-2xl px-4 text-center text-muted-foreground">
          {t("暂无可作答题目，请检查筛选条件。")}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto max-w-3xl px-4">
        {/* 头部信息 */}
        <div className="mb-6 text-center">
          <h1 className="mb-2 text-xl font-medium text-foreground md:text-2xl">{scale.name}</h1>
          <p className="text-sm text-muted-foreground">{instruction}</p>
        </div>

        {/* 进度条 */}
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              {t("第 {{current}} / {{total}} 题", {
                current: currentIndex + 1,
                total: activeQuestions.length,
              })}
            </span>
            <span className="text-muted-foreground">
              {t("已完成 {{count}} 题", { count: answeredCount })}
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* 题目卡片 */}
        <Card className="card-shadow mb-6 border-0 bg-card rounded-xl overflow-hidden">
          <div className="bg-primary/30 px-6 py-4">
            <span className="text-sm font-medium text-primary-foreground/80">{currentQuestion.dimension}</span>
          </div>
          <CardContent className="p-6 md:p-8">
            <h2 className="mb-6 text-lg font-medium text-foreground md:text-xl">
              {t("第 {{index}} 题：{{question}}", {
                index: currentIndex + 1,
                question: resolveQuestionText(currentQuestion),
              })}
            </h2>

            {/* MBTI 特殊选项格式 */}
            {currentQuestion.optionA && currentQuestion.optionB ? (
              <RadioGroup
                value={answers[currentQuestion.id]?.toString() || ""}
                onValueChange={(value) => handleAnswer(value)}
                className="space-y-3"
              >
                <div
                  className={`flex items-center space-x-3 rounded-xl border-2 p-4 transition-all cursor-pointer ${
                    answers[currentQuestion.id] === "A"
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50 hover:bg-secondary/50"
                  }`}
                  onClick={() => handleAnswer("A")}
                >
                  <RadioGroupItem value="A" id="optionA" />
                  <Label htmlFor="optionA" className="flex-1 cursor-pointer text-base">
                    A. {currentQuestion.optionA}
                  </Label>
                </div>
                <div
                  className={`flex items-center space-x-3 rounded-xl border-2 p-4 transition-all cursor-pointer ${
                    answers[currentQuestion.id] === "B"
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50 hover:bg-secondary/50"
                  }`}
                  onClick={() => handleAnswer("B")}
                >
                  <RadioGroupItem value="B" id="optionB" />
                  <Label htmlFor="optionB" className="flex-1 cursor-pointer text-base">
                    B. {currentQuestion.optionB}
                  </Label>
                </div>
              </RadioGroup>
            ) : currentQuestion.answerType === "time" ? (
              <div className="rounded-xl border-2 border-border p-4">
                <Label className="mb-2 block text-sm text-muted-foreground">{t("请输入时间（24小时制）")}</Label>
                <input
                  type="time"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-base"
                  value={answers[currentQuestion.id]?.toString() || ""}
                  onChange={(event) => handleAnswer(event.target.value)}
                />
              </div>
            ) : currentQuestion.answerType === "number_minutes" ? (
              <div className="rounded-xl border-2 border-border p-4">
                <Label className="mb-2 block text-sm text-muted-foreground">{t("请输入分钟数")}</Label>
                <input
                  type="number"
                  min={0}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-base"
                  value={answers[currentQuestion.id]?.toString() || ""}
                  onChange={(event) => handleAnswer(event.target.value)}
                />
              </div>
            ) : currentQuestion.answerType === "number_hours" ? (
              <div className="rounded-xl border-2 border-border p-4">
                <Label className="mb-2 block text-sm text-muted-foreground">{t("请输入小时数")}</Label>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-base"
                  value={answers[currentQuestion.id]?.toString() || ""}
                  onChange={(event) => handleAnswer(event.target.value)}
                />
              </div>
            ) : (
              /* 普通选项格式 */
              <RadioGroup
                value={answers[currentQuestion.id]?.toString() || ""}
                onValueChange={(value) => handleAnswer(hasNonNumericOptions ? value : Number(value))}
                className={isMatrixOptions ? "grid gap-3 sm:grid-cols-2" : "space-y-3"}
              >
                {(currentQuestion.options || options).map((option) => (
                  <div
                    key={option.value}
                    className={`flex ${isMatrixOptions ? "items-start" : "items-center"} space-x-3 rounded-xl border-2 ${isMatrixOptions ? "p-3" : "p-4"} transition-all cursor-pointer ${
                      answers[currentQuestion.id] === option.value
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50 hover:bg-secondary/50"
                    }`}
                    onClick={() => handleAnswer(option.value)}
                  >
                    <RadioGroupItem value={option.value.toString()} id={`option-${option.value}`} />
                    <Label
                      htmlFor={`option-${option.value}`}
                      className={`flex-1 cursor-pointer ${isMatrixOptions ? "text-sm" : "text-base"}`}
                    >
                      {option.label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            )}
          </CardContent>
        </Card>

        {/* 导航按钮 */}
        <div className="flex items-center justify-between gap-4">
          <Button
            variant="outline"
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="flex-1 rounded-xl py-6 bg-transparent"
          >
            <ChevronLeft className="mr-2 h-5 w-5" />
            {t("上一题")}
          </Button>

          {currentIndex === activeQuestions.length - 1 ? (
            <Button
              onClick={handleSubmit}
              disabled={!allAnswered || isSubmitting}
              className="flex-1 rounded-xl bg-accent py-6 text-accent-foreground hover:bg-accent/90"
            >
              {isSubmitting ? (
                <>
                  <span className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  {t("提交中...")}
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-5 w-5" />
                  {t("提交答卷 ({{answered}}/{{total}})", {
                    answered: answeredCount,
                    total: activeQuestions.length,
                  })}
                </>
              )}
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              className="flex-1 rounded-xl bg-primary py-6 text-primary-foreground hover:bg-primary/90"
            >
              {t("下一题")}
              <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
          )}
        </div>

        {/* 题目导航网格 */}
        <Card className="mt-6 border-0 bg-card rounded-xl">
          <CardContent className="p-4">
            <p className="mb-3 text-sm font-medium text-muted-foreground">{t("题目导航")}</p>
            <div className="flex flex-wrap gap-2">
              {activeQuestions.map((q, index) => (
                <button
                  key={q.id}
                  onClick={() => setCurrentIndex(index)}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition-all ${
                    currentIndex === index
                      ? "bg-primary text-primary-foreground"
                      : answers[q.id] !== undefined
                        ? "bg-accent text-accent-foreground"
                        : "bg-secondary text-muted-foreground hover:bg-secondary/80"
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
