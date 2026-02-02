import fs from "node:fs/promises"
import path from "node:path"
import { ProxyAgent, setGlobalDispatcher } from "undici"

const ROOT = path.resolve(process.cwd())
const SOURCE_LOCALE = "zh-CN"
const TARGET_LOCALES = ["zh-TW", "en"]

async function loadEnvFromFile() {
  try {
    const envPath = path.join(ROOT, ".env.local")
    const content = await fs.readFile(envPath, "utf-8")
    const lines = content.split(/\r?\n/)
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith("#")) {
        continue
      }
      const index = trimmed.indexOf("=")
      if (index === -1) {
        continue
      }
      const key = trimmed.slice(0, index).trim()
      const value = trimmed.slice(index + 1).trim().replace(/^['"]|['"]$/g, "")
      if (!process.env[key] && value) {
        process.env[key] = value
      }
    }
  } catch (error) {
    if (error?.code !== "ENOENT") {
      console.warn("Failed to read .env.local")
    }
  }
}

await loadEnvFromFile()

const API_KEY = process.env.GEMINI_API_KEY
const API_URL =
  process.env.GEMINI_API_URL ?? "https://api.evolink.ai/v1beta/models/gemini-3-pro-preview:generateContent"
const MODEL = process.env.GEMINI_MODEL ?? "gemini-3-pro-preview"
const PROGRESS_FILE = path.join(ROOT, "data", "i18n", ".translate-progress.json")
const SKIP_LIST_FILE = path.join(ROOT, "data", "i18n", "skip-files.txt")

const proxyUrl = process.env.HTTPS_PROXY || process.env.HTTP_PROXY || process.env.ALL_PROXY
if (proxyUrl) {
  setGlobalDispatcher(new ProxyAgent(proxyUrl))
}

if (!API_KEY) {
  console.error("Missing GEMINI_API_KEY in environment.")
  process.exit(1)
}

async function callGemini(prompt, options = {}) {
  const temperature = options.temperature ?? 0.2
  const headers = {
    Authorization: `Bearer ${API_KEY}`,
    "Content-Type": "application/json",
  }

  const isChatCompletions = API_URL.includes("/v1/chat/completions")
  const body = isChatCompletions
    ? {
        model: MODEL,
        temperature,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      }
    : {
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature,
          responseMimeType: "application/json",
        },
      }

  const response = await fetch(API_URL, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const detail = await response.text()
    throw new Error(`Gemini API error ${response.status}: ${detail}`)
  }

  const payload = await response.json()
  const text = isChatCompletions
    ? payload?.choices?.[0]?.message?.content
    : payload?.candidates?.[0]?.content?.parts?.[0]?.text
  if (!text) {
    throw new Error("Gemini response missing content.")
  }
  return text
}

function extractJson(text) {
  const trimmed = text.trim()
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i)
  if (fenced?.[1]) {
    return fenced[1].trim()
  }
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    return trimmed
  }
  const match = trimmed.match(/(\{[\\s\\S]*\}|\[[\\s\\S]*\])/)
  if (!match) {
    throw new Error("Could not extract JSON from Gemini response.")
  }
  return match[1]
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function callWithRetry(prompt, options = {}) {
  const maxRetries = options.maxRetries ?? Number(process.env.TRANSLATE_MAX_RETRIES ?? 5)
  const baseDelay = Number(process.env.TRANSLATE_RETRY_BASE_MS ?? 1200)
  const maxDelay = Number(process.env.TRANSLATE_RETRY_MAX_MS ?? 10000)
  let lastError

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      return await callGemini(prompt, options)
    } catch (error) {
      lastError = error
      const wait = Math.min(baseDelay * 2 ** attempt, maxDelay)
      await sleep(wait)
    }
  }

  throw lastError
}

function collectStrings(value, set) {
  if (typeof value === "string") {
    set.add(value)
    return
  }
  if (Array.isArray(value)) {
    value.forEach((item) => collectStrings(item, set))
    return
  }
  if (value && typeof value === "object") {
    Object.values(value).forEach((item) => collectStrings(item, set))
  }
}

function replaceStrings(value, map) {
  if (typeof value === "string") {
    return map.get(value) ?? value
  }
  if (Array.isArray(value)) {
    return value.map((item) => replaceStrings(item, map))
  }
  if (value && typeof value === "object") {
    const next = {}
    for (const [key, item] of Object.entries(value)) {
      next[key] = replaceStrings(item, map)
    }
    return next
  }
  return value
}

function tryParseArray(text) {
  const jsonText = extractJson(text)
  let parsed
  try {
    parsed = JSON.parse(jsonText)
  } catch (error) {
    throw new Error("Could not parse JSON array.")
  }
  if (!Array.isArray(parsed)) {
    throw new Error("Expected JSON array.")
  }
  return parsed
}

function normalizeSingleTranslation(text) {
  const trimmed = text.trim()
  if (!trimmed) {
    return trimmed
  }
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    try {
      return JSON.parse(trimmed)
    } catch (error) {
      return trimmed
    }
  }
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(extractJson(trimmed))
      if (Array.isArray(parsed)) {
        return String(parsed[0] ?? "")
      }
      if (parsed && typeof parsed === "object") {
        const value = parsed.text ?? parsed.translation ?? parsed.result
        if (typeof value === "string") {
          return value
        }
      }
    } catch (error) {
      return trimmed
    }
  }
  return trimmed
}

async function translateStrings(strings, targetLocale) {
  const results = []
  const chunkSize = Number(process.env.TRANSLATE_JSON_CHUNK_SIZE ?? 6)
  const delayMs = Number(process.env.TRANSLATE_DELAY_MS ?? 800)
  for (let i = 0; i < strings.length; i += chunkSize) {
    const chunk = strings.slice(i, i + chunkSize)
    const promptBase = [
      `Translate the following ${chunk.length} Chinese (zh-CN) strings to ${targetLocale}.`,
      "Requirements:",
      "- Preserve placeholders like {{count}}, {{index}}, {{total}}.",
      "- Preserve punctuation and keep each string concise.",
      "- Return ONLY a valid JSON array of strings in the SAME order.",
      "- Do not include any explanations or extra text.",
      `Strings: ${JSON.stringify(chunk)}`,
    ].join("\n")

    let translated
    const retryPrompt = [
      promptBase,
      "IMPORTANT: Return a valid JSON array only. Use double quotes, escape any quotes inside strings.",
    ].join("\n")

    const attempts = [
      { prompt: promptBase, temperature: 0.2 },
      { prompt: retryPrompt, temperature: 0 },
      { prompt: retryPrompt, temperature: 0 },
    ]

    let lastError
    for (let attemptIndex = 0; attemptIndex < attempts.length; attemptIndex += 1) {
      try {
        const attempt = attempts[attemptIndex]
        const responseText = await callWithRetry(attempt.prompt, { temperature: attempt.temperature })
        translated = tryParseArray(responseText)
        break
      } catch (error) {
        lastError = error
        await sleep(1200 * (attemptIndex + 1))
      }
    }

    if (!translated) {
      const fallback = []
      for (const item of chunk) {
        const singlePrompt = [
          `Translate the following Chinese (zh-CN) string to ${targetLocale}.`,
          "Requirements:",
          "- Preserve placeholders like {{count}}, {{index}}, {{total}}.",
          "- Return ONLY the translated string, no extra text.",
          `String: ${JSON.stringify(item)}`,
        ].join("\n")
        const responseText = await callWithRetry(singlePrompt, { temperature: 0 })
        fallback.push(normalizeSingleTranslation(responseText))
        await sleep(delayMs)
      }
      results.push(...fallback)
      continue
    }

    if (translated.length !== chunk.length) {
      const fallback = []
      for (const item of chunk) {
        const singlePrompt = [
          `Translate the following Chinese (zh-CN) string to ${targetLocale}.`,
          "Requirements:",
          "- Preserve placeholders like {{count}}, {{index}}, {{total}}.",
          "- Return ONLY the translated string, no extra text.",
          `String: ${JSON.stringify(item)}`,
        ].join("\n")
        const responseText = await callWithRetry(singlePrompt, { temperature: 0 })
        fallback.push(normalizeSingleTranslation(responseText))
        await sleep(delayMs)
      }
      results.push(...fallback)
      continue
    }

    results.push(...translated)
    if (delayMs > 0) {
      await sleep(delayMs)
    }
  }
  return results
}

async function translateJsonFile(inputPath, outputPath, targetLocale) {
  const raw = await fs.readFile(inputPath, "utf-8")
  const data = JSON.parse(raw)
  const strings = new Set()
  collectStrings(data, strings)
  const list = Array.from(strings)
  if (list.length === 0) {
    await fs.mkdir(path.dirname(outputPath), { recursive: true })
    await fs.writeFile(outputPath, JSON.stringify(data, null, 2) + "\n", "utf-8")
    return
  }

  const translated = await translateStrings(list, targetLocale)
  const map = new Map(list.map((value, index) => [value, translated[index]]))
  const output = replaceStrings(data, map)

  await fs.mkdir(path.dirname(outputPath), { recursive: true })
  await fs.writeFile(outputPath, JSON.stringify(output, null, 2) + "\n", "utf-8")
}

function chunkText(text, maxSize) {
  const chunks = []
  let start = 0
  while (start < text.length) {
    const end = Math.min(text.length, start + maxSize)
    chunks.push(text.slice(start, end))
    start = end
  }
  return chunks
}

async function translateTextFile(inputPath, outputPath, targetLocale) {
  const text = await fs.readFile(inputPath, "utf-8")
  const maxChunk = Number(process.env.TRANSLATE_TEXT_CHUNK_SIZE ?? 1500)
  const chunks = chunkText(text, maxChunk)
  const translatedChunks = []

  for (const chunk of chunks) {
    const prompt = [
      `Translate the following Chinese (zh-CN) text to ${targetLocale}.`,
      "Requirements:",
      "- Preserve punctuation and line breaks.",
      "- Return plain text only.",
      chunk,
    ].join("\n")

    const responseText = await callWithRetry(prompt, { temperature: 0.1 })
    translatedChunks.push(responseText.trim())
    await sleep(400)
  }

  const translated = translatedChunks.join("")

  await fs.mkdir(path.dirname(outputPath), { recursive: true })
  await fs.writeFile(outputPath, translated + "\n", "utf-8")
}

async function translateMessages() {
  const sourcePath = path.join(ROOT, "messages", `${SOURCE_LOCALE}.json`)
  for (const target of TARGET_LOCALES) {
    const outputPath = path.join(ROOT, "messages", `${target}.json`)
    await translateJsonFile(sourcePath, outputPath, target)
  }
}

async function translateDataFolder() {
  const sourceRoot = path.join(ROOT, "data", "i18n", SOURCE_LOCALE)
  const dataScope = process.env.TRANSLATE_DATA_SCOPE ?? "all"
  const maxFiles = Number(process.env.TRANSLATE_MAX_FILES ?? 0)
  const continueOnError = process.env.TRANSLATE_CONTINUE_ON_ERROR !== "false"
  const onlyFile = process.env.TRANSLATE_ONLY_FILE?.trim()
  let processedCount = 0
  const coreFiles = new Set(["subjects-data.json", "questions-data.json", "reports.json", "scale-id-map.json"])

  let progress = {}
  try {
    const raw = await fs.readFile(PROGRESS_FILE, "utf-8")
    progress = JSON.parse(raw)
  } catch (error) {
    if (error?.code !== "ENOENT") {
      console.warn("Failed to read translation progress.")
    }
  }

  let skipList = new Set()
  try {
    const skipText = await fs.readFile(SKIP_LIST_FILE, "utf-8")
    skipList = new Set(
      skipText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
    )
  } catch (error) {
    if (error?.code !== "ENOENT") {
      console.warn("Failed to read skip list.")
    }
  }
  const inlineSkip = process.env.TRANSLATE_SKIP_LIST
  if (inlineSkip) {
    inlineSkip
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .forEach((item) => skipList.add(item))
  }

  const progressKey = (target) => `${target}::${dataScope}`
  const isDone = (target, relPath) => {
    const entry = progress[progressKey(target)]
    return entry?.done?.includes(relPath) || entry?.skipped?.includes(relPath)
  }
  const markDone = async (target, relPath) => {
    const key = progressKey(target)
    if (!progress[key]) {
      progress[key] = { done: [], skipped: [] }
    }
    if (!progress[key].done.includes(relPath)) {
      progress[key].done.push(relPath)
      await fs.writeFile(PROGRESS_FILE, JSON.stringify(progress, null, 2) + "\n", "utf-8")
    }
  }
  const markSkipped = async (target, relPath) => {
    const key = progressKey(target)
    if (!progress[key]) {
      progress[key] = { done: [], skipped: [] }
    }
    if (!progress[key].skipped.includes(relPath)) {
      progress[key].skipped.push(relPath)
      await fs.writeFile(PROGRESS_FILE, JSON.stringify(progress, null, 2) + "\n", "utf-8")
    }
  }

  const shouldStop = () => maxFiles > 0 && processedCount >= maxFiles

  const translateFile = async (sourcePath, targetPath, target, relPath) => {
    if (shouldStop()) return
    if (onlyFile && relPath !== onlyFile) return
    if (isDone(target, relPath)) return
    if (skipList.has(relPath)) {
      await markSkipped(target, relPath)
      return
    }
    try {
      if (sourcePath.endsWith(".json")) {
        await translateJsonFile(sourcePath, targetPath, target)
      } else if (sourcePath.endsWith(".txt")) {
        await translateTextFile(sourcePath, targetPath, target)
      } else {
        await fs.mkdir(path.dirname(targetPath), { recursive: true })
        await fs.copyFile(sourcePath, targetPath)
      }
      processedCount += 1
      await markDone(target, relPath)
    } catch (error) {
      console.error(`Failed to translate ${relPath}:`, error)
      if (!continueOnError) {
        throw error
      }
    }
  }

  for (const target of TARGET_LOCALES) {
    const targetRoot = path.join(ROOT, "data", "i18n", target)
    const entries = await fs.readdir(sourceRoot, { withFileTypes: true })

    for (const entry of entries) {
      if (entry.name === "i18n") continue
      const sourcePath = path.join(sourceRoot, entry.name)
      const targetPath = path.join(targetRoot, entry.name)

      if (entry.isDirectory()) {
        if (dataScope === "core" && entry.name !== "Test Scale Data") {
          continue
        }
        const nested = await fs.readdir(sourcePath, { withFileTypes: true })
        for (const nestedEntry of nested) {
          const nestedSource = path.join(sourcePath, nestedEntry.name)
          const nestedTarget = path.join(targetPath, nestedEntry.name)
          if (nestedEntry.isDirectory()) {
            continue
          }
          if (dataScope === "core" && entry.name === "Test Scale Data") {
            continue
          }
          const relPath = path.relative(sourceRoot, nestedSource)
          await translateFile(nestedSource, nestedTarget, target, relPath)
          if (shouldStop()) return
        }
      } else if (entry.name.endsWith(".json")) {
        if (dataScope === "core" && !coreFiles.has(entry.name)) {
          continue
        }
        const relPath = path.relative(sourceRoot, sourcePath)
        await translateFile(sourcePath, targetPath, target, relPath)
      } else if (entry.name.endsWith(".txt")) {
        if (dataScope === "core") {
          continue
        }
        const relPath = path.relative(sourceRoot, sourcePath)
        await translateFile(sourcePath, targetPath, target, relPath)
      } else {
        if (dataScope === "core") {
          continue
        }
        const relPath = path.relative(sourceRoot, sourcePath)
        await translateFile(sourcePath, targetPath, target, relPath)
      }
      if (shouldStop()) return
    }
  }
}

async function main() {
  const mode = process.env.TRANSLATE_TARGET ?? "all"
  if (mode === "all" || mode === "messages") {
    console.log("Translating messages...")
    await translateMessages()
  }
  if (mode === "all" || mode === "data") {
    console.log("Translating data files...")
    await translateDataFolder()
  }
  console.log("Done.")
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
