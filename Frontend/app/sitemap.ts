import type { MetadataRoute } from "next"
import baseSubjectsData from "@/data/i18n/zh-CN/subjects-data.json"
import baseReportsData from "@/data/i18n/zh-CN/reports.json"
import { locales } from "@/lib/i18n"

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  const now = new Date()

  const staticRoutes = ["/about"]

  const entries: MetadataRoute.Sitemap = []

  locales.forEach((locale) => {
    entries.push({
      url: `${baseUrl}/${locale}`,
      lastModified: now,
    })

    staticRoutes.forEach((route) => {
      entries.push({
        url: `${baseUrl}/${locale}${route}`,
        lastModified: now,
      })
    })

    baseSubjectsData.scales.forEach((scale) => {
      entries.push({
        url: `${baseUrl}/${locale}/subjects/${scale.id}`,
        lastModified: now,
      })
      entries.push({
        url: `${baseUrl}/${locale}/test/${scale.id}`,
        lastModified: now,
      })
    })

    baseReportsData.templates.forEach((report) => {
      entries.push({
        url: `${baseUrl}/${locale}/reports/${report.slug}`,
        lastModified: now,
      })
    })
  })

  return entries
}
