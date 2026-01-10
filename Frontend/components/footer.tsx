import { Brain } from "lucide-react"

export function Footer() {
  return (
    <footer className="border-t border-border/40 bg-card py-8">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Brain className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-sm text-muted-foreground">专业心理测验平台</span>
          </div>
          <p className="text-center text-sm text-muted-foreground">
            © 2025 心理测验平台. 所有权利保留. 仅供参考，不作为临床诊断依据。
          </p>
        </div>
      </div>
    </footer>
  )
}
