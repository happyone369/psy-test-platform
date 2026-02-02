"use client"

"use client"

import { useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react"
import { useI18n } from "@/lib/i18n-context"

export default function TestPreviewPage() {
  const { t } = useI18n()
  const router = useRouter()
  const params = useParams()
  const locale = typeof params?.locale === "string" ? params.locale : "zh-CN"
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // 直接内嵌示例数据用于预览
  const scale = {
    id: "scl-90",
    name: t("症状自评量表（SCL-90）"),
    description: t("SCL-90是世界上最著名的心理健康测试量表之一"),
  }

  const questionsData = {
    instruction: t("以下问题描述了您最近一周的感受，请根据实际情况选择最符合的选项"),
    options: [
      { value: 1, label: t("没有 - 从来没有这种感觉") },
      { value: 2, label: t("很轻 - 偶尔有，程度很轻") },
      { value: 3, label: t("中等 - 有时有，程度中等") },
      { value: 4, label: t("偏重 - 经常有，程度较重") },
      { value: 5, label: t("严重 - 总是有，程度严重") },
    ],
    questions: [
      { id: 1, text: t("头痛"), dimension: t("躯体化") },
      { id: 2, text: t("神经过敏，心中不踏实"), dimension: t("焦虑") },
      { id: 3, text: t("头脑中有不必要的想法或字句盘旋"), dimension: t("强迫症状") },
      { id: 4, text: t("头昏或昏倒"), dimension: t("躯体化") },
      { id: 5, text: t("对异性的兴趣减退"), dimension: t("抑郁") },
      { id: 6, text: t("对旁人责备求全"), dimension: t("敌对") },
      { id: 7, text: t("感到别人能控制你的思想"), dimension: t("精神病性") },
      { id: 8, text: t("责怪别人制造麻烦"), dimension: t("偏执") },
      { id: 9, text: t("忘性大"), dimension: t("强迫症状") },
      { id: 10, text: t("担心自己的衣饰整齐及仪态的端正"), dimension: t("强迫症状") },
    ],
  }

  const { instruction, options, questions } = questionsData
  const currentQuestion = questions[currentIndex]
  const progress = ((currentIndex + 1) / questions.length) * 100
  const answeredCount = Object.keys(answers).length
  const allAnswered = answeredCount === questions.length

  const handleAnswer = (value: number) => {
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
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1)
    }
  }

  const handleSubmit = () => {
    setIsSubmitting(true)
    setTimeout(() => {
      router.push(`/${locale}/result?scale=${scale.id}`)
    }, 1000)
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
                total: questions.length,
              })}
            </span>
            <span className="text-muted-foreground">{t("已完成 {{count}} 题", { count: answeredCount })}</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* 题目卡片 */}
        <Card className="mb-6 border-0 bg-card rounded-xl overflow-hidden shadow-sm">
          <div className="bg-primary/30 px-6 py-4">
            <span className="text-sm font-medium text-foreground/80">{currentQuestion.dimension}</span>
          </div>
          <CardContent className="p-6 md:p-8">
            <h2 className="mb-6 text-lg font-medium text-foreground md:text-xl">
              {t("{{index}}. {{question}}", {
                index: currentQuestion.id,
                question: currentQuestion.text,
              })}
            </h2>

            <RadioGroup
              value={answers[currentQuestion.id]?.toString() || ""}
              onValueChange={(value) => handleAnswer(Number(value))}
              className="space-y-3"
            >
              {options.map((option) => (
                <div
                  key={option.value}
                  className={`flex items-center space-x-3 rounded-xl border-2 p-4 transition-all cursor-pointer ${
                    answers[currentQuestion.id] === option.value
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50 hover:bg-secondary/50"
                  }`}
                  onClick={() => handleAnswer(option.value)}
                >
                  <RadioGroupItem value={option.value.toString()} id={`option-${option.value}`} />
                  <Label htmlFor={`option-${option.value}`} className="flex-1 cursor-pointer text-base">
                    {option.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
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

          {currentIndex === questions.length - 1 ? (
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
                    total: questions.length,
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
              {questions.map((q, index) => (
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
                  {q.id}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
