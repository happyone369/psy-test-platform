"use client"

import Link from "next/link"
import { usePathname, useParams, useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useI18n } from "@/lib/i18n-context"

export function Navbar() {
  const { t } = useI18n()
  const pathname = usePathname()
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const locale = typeof params?.locale === "string" ? params.locale : "zh-CN"

  const showAboutLink = pathname === `/${locale}` || pathname === `/${locale}/`

  const handleLocaleChange = (value: string) => {
    const basePath = pathname.replace(/^\/(zh-CN|zh-TW|en)/, "") || "/"
    const query = searchParams?.toString()
    const nextPath = `/${value}${basePath}${query ? `?${query}` : ""}`
    router.push(nextPath)
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href={`/${locale}`} className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white shadow-sm">
            <img src="/logo.jpg" alt={t("平台标志")} className="h-7 w-7 rounded-md object-contain" />
          </div>
          <span className="text-lg font-medium text-foreground">{t("心理测验平台")}</span>
        </Link>
        <nav className="flex items-center gap-2">
          {showAboutLink && (
            <Button variant="ghost" size="sm" asChild className="btn-hover-effect">
              <Link href={`/${locale}/about`}>{t("关于我们")}</Link>
            </Button>
          )}
          <Select value={locale} onValueChange={handleLocaleChange}>
            <SelectTrigger className="h-9 w-[96px] rounded-lg text-xs">
              <SelectValue placeholder={t("语言")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="zh-CN">{t("简体")}</SelectItem>
              <SelectItem value="zh-TW">{t("繁體")}</SelectItem>
              <SelectItem value="en">{t("English")}</SelectItem>
            </SelectContent>
          </Select>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}
