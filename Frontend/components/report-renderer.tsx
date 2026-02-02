"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, CheckCircle2, Info, TrendingUp, Calendar } from "lucide-react"
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip } from "recharts"
import { useI18n } from "@/lib/i18n-context"

type SectionType = "hero" | "metric-cards" | "radar-chart" | "tabs" | "callout"

interface HeroSection {
  type: "hero"
  title: string
  subtitle: string
  date: string
}

interface MetricCardsSection {
  type: "metric-cards"
  metrics: Array<{
    label: string
    value: string
    status: "normal" | "warning" | "success"
    description: string
  }>
}

interface RadarChartSection {
  type: "radar-chart"
  title: string
  data: Array<{
    dimension: string
    score: number
    fullMark: number
  }>
}

interface TabsSection {
  type: "tabs"
  title: string
  tabs: Array<{
    label: string
    content: string
  }>
}

interface CalloutSection {
  type: "callout"
  variant: "info" | "warning" | "success"
  title: string
  content: string
}

type Section = HeroSection | MetricCardsSection | RadarChartSection | TabsSection | CalloutSection

interface ReportRendererProps {
  sections: Section[]
}

export function ReportRenderer({ sections }: ReportRendererProps) {
  return (
    <div className="space-y-6">
      {sections.map((section, index) => (
        <SectionRenderer key={index} section={section} />
      ))}
    </div>
  )
}

function SectionRenderer({ section }: { section: Section }) {
  switch (section.type) {
    case "hero":
      return <HeroRenderer section={section} />
    case "metric-cards":
      return <MetricCardsRenderer section={section} />
    case "radar-chart":
      return <RadarChartRenderer section={section} />
    case "tabs":
      return <TabsRenderer section={section} />
    case "callout":
      return <CalloutRenderer section={section} />
    default:
      return null
  }
}

function HeroRenderer({ section }: { section: HeroSection }) {
  const { t } = useI18n()
  return (
    <Card className="card-shadow border-0 bg-primary/50 rounded-xl overflow-hidden">
      <CardContent className="p-8 text-center">
        <Badge variant="secondary" className="mb-4 rounded-md bg-card">
          {t("心理评估报告")}
        </Badge>
        <h1 className="mb-2 text-2xl font-medium text-foreground md:text-3xl">{section.title}</h1>
        <p className="mb-4 text-muted-foreground">{section.subtitle}</p>
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>{section.date}</span>
        </div>
      </CardContent>
    </Card>
  )
}

function MetricCardsRenderer({ section }: { section: MetricCardsSection }) {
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
    <div className="grid gap-4 sm:grid-cols-3">
      {section.metrics.map((metric) => (
        <Card key={metric.label} className={`card-shadow border-0 rounded-xl ${getStatusBg(metric.status)}`}>
          <CardContent className="p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{metric.label}</span>
              {getStatusIcon(metric.status)}
            </div>
            <p className="text-2xl font-medium text-foreground">{metric.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{metric.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function RadarChartRenderer({ section }: { section: RadarChartSection }) {
  const { t } = useI18n()
  return (
    <Card className="card-shadow border-0 bg-card rounded-xl">
      <CardContent className="p-6">
        <h2 className="mb-4 text-lg font-medium text-foreground">{section.title}</h2>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={section.data}>
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 5]} tick={{ fontSize: 10 }} />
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
                formatter={(value: number) => [value.toFixed(2), t("得分")]}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

function TabsRenderer({ section }: { section: TabsSection }) {
  return (
    <Card className="card-shadow border-0 bg-card rounded-xl">
      <CardContent className="p-6">
        <h2 className="mb-4 text-lg font-medium text-foreground">{section.title}</h2>
        <Tabs defaultValue={section.tabs[0]?.label} className="w-full">
          <TabsList className="w-full justify-start rounded-lg bg-secondary">
            {section.tabs.map((tab) => (
              <TabsTrigger key={tab.label} value={tab.label} className="rounded-md">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {section.tabs.map((tab) => (
            <TabsContent key={tab.label} value={tab.label} className="mt-4">
              <div className="rounded-xl bg-secondary/50 p-4">
                <p className="leading-relaxed text-muted-foreground whitespace-pre-line">{tab.content}</p>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  )
}

function CalloutRenderer({ section }: { section: CalloutSection }) {
  const getVariantStyles = (variant: string) => {
    switch (variant) {
      case "warning":
        return {
          bg: "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800",
          text: "text-amber-800 dark:text-amber-200",
          icon: <AlertCircle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />,
        }
      case "success":
        return {
          bg: "bg-accent/50 border-accent",
          text: "text-accent-foreground",
          icon: <CheckCircle2 className="h-5 w-5 shrink-0 text-accent-foreground" />,
        }
      default:
        return {
          bg: "bg-primary/30 border-primary",
          text: "text-foreground",
          icon: <Info className="h-5 w-5 shrink-0 text-[var(--primary-text)]" />,
        }
    }
  }

  const styles = getVariantStyles(section.variant)

  return (
    <div className={`rounded-xl p-4 border ${styles.bg}`}>
      <div className="flex items-start gap-3">
        {styles.icon}
        <div>
          <h3 className={`mb-1 font-medium ${styles.text}`}>{section.title}</h3>
          <p className={`leading-relaxed ${styles.text} opacity-90`}>{section.content}</p>
        </div>
      </div>
    </div>
  )
}
