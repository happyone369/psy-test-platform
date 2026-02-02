"use client"

import type React from "react"
import { useState } from "react"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { validCodes } from "@/lib/valid-codes"
import { useI18n } from "@/lib/i18n-context"

interface LoginCodeModalProps {
  onSuccess: () => void
  onClose: () => void
}

export function LoginCodeModal({ onSuccess, onClose }: LoginCodeModalProps) {
  const { t } = useI18n()
  const [code, setCode] = useState("")
  const [error, setError] = useState(false)

  // 过滤非数字/字母字符，限制6位
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const filtered = e.target.value
      .replace(/[^a-zA-Z0-9]/g, "")
      .toUpperCase()
      .slice(0, 6)
    setCode(filtered)
    setError(false)
  }

  const handleSubmit = () => {
    if (validCodes.includes(code)) {
      onSuccess()
    } else {
      setError(true)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && code.length === 6) {
      handleSubmit()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20">
      <div className="relative w-[320px] rounded-xl bg-white p-6 shadow-md dark:bg-gray-900">
        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 transition-colors hover:text-gray-600 dark:hover:text-gray-300"
          aria-label={t("关闭")}
        >
          <X className="h-5 w-5" />
        </button>

        {/* 标题 */}
        <h2 className="mb-6 text-center text-xl font-medium text-gray-900 dark:text-gray-100">
          {t("请输入登入码")}
        </h2>

        {/* 输入框 */}
        <div className="mb-4">
          <Input
            type="text"
            placeholder={t("6 位数字 / 字母")}
            value={code}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            className="text-center text-lg tracking-widest"
            maxLength={6}
            autoFocus
          />
          {error && <p className="mt-2 text-center text-sm text-red-500">{t("登入码无效，请重新输入")}</p>}
        </div>

        {/* 确认按钮 */}
        <Button
          onClick={handleSubmit}
          disabled={code.length !== 6}
          className="w-full rounded-lg bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {t("确认")}
        </Button>
      </div>
    </div>
  )
}
