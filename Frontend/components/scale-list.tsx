"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Users, Clock, FileText } from "lucide-react"
import subjectsData from "@/data/subjects-data.json"

export function ScaleList() {
  const [selectedCategory, setSelectedCategory] = useState("全部")
  const params = useParams()
  const locale = typeof params?.locale === "string" ? params.locale : "zh-CN"
  const { scales, categories } = subjectsData

  const filteredScales =
    selectedCategory === "全部" ? scales : scales.filter((scale) => scale.category === selectedCategory)

  // 虚拟完成人数
  const totalCompletions = 9998

  return (
    <section>
      <Card className="card-shadow border-0 bg-card rounded-xl">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-xl font-medium text-foreground">心理量表清单</CardTitle>
              <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>
                  已有{" "}
                  <span className="font-medium text-[var(--primary-text)]">{totalCompletions.toLocaleString()}</span>{" "}
                  人完成测评
                </span>
              </div>
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full sm:w-[180px] rounded-lg">
                <SelectValue placeholder="选择分类" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {/* 桌面端表格 */}
          <div className="hidden md:block overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="font-medium">量表名称</TableHead>
                  <TableHead className="font-medium text-center w-24">题目数</TableHead>
                  <TableHead className="font-medium text-center w-32">预计时间</TableHead>
                  <TableHead className="font-medium text-center w-24">分类</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredScales.map((scale) => (
                  <TableRow key={scale.id} className="group transition-colors hover:bg-primary/30">
                    <TableCell>
                      <Link
                        href={`/${locale}/subjects/${scale.id}`}
                        className="font-medium text-[var(--primary-text)] hover:underline"
                      >
                        {scale.name}
                      </Link>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1 text-muted-foreground">
                        <FileText className="h-4 w-4" />
                        <span>{scale.total_items}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1 text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>{scale.expect_finish_time} 分钟</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="secondary" className="rounded-md bg-primary text-primary-foreground">
                        {scale.category}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* 移动端卡片列表 */}
          <div className="space-y-3 md:hidden">
            {filteredScales.map((scale) => (
              <Link
                key={scale.id}
                href={`/${locale}/subjects/${scale.id}`}
                className="block rounded-xl bg-secondary/50 p-4 transition-all hover:bg-primary/30"
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <h3 className="font-medium text-[var(--primary-text)] leading-snug">{scale.name}</h3>
                  <Badge variant="secondary" className="shrink-0 rounded-md bg-primary text-primary-foreground text-xs">
                    {scale.category}
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <FileText className="h-3.5 w-3.5" />
                    <span>{scale.total_items} 题</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{scale.expect_finish_time} 分钟</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {filteredScales.length === 0 && (
            <div className="py-12 text-center text-muted-foreground">暂无该分类的量表</div>
          )}
        </CardContent>
      </Card>
    </section>
  )
}
