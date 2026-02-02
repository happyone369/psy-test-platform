import type { Locale } from "@/lib/i18n"
import type { Messages } from "@/lib/i18n-context"

export async function getMessages(locale: Locale): Promise<Messages> {
  return (await import(`@/messages/${locale}.json`)).default
}
