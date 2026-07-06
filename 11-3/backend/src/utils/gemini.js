import { GoogleGenerativeAI } from '@google/generative-ai'
import { buildWordNoteAiContext } from './memoContext.js'

const DEFAULT_MODEL = 'gemini-2.5-flash'
const MIN_NOTE_LENGTH = 80
const RETRY_MIN_LENGTH = 180

function getApiKey() {
  const apiKey = process.env.GOOGLE_AI_API_KEY?.trim()
  if (!apiKey) {
    throw new Error('GOOGLE_AI_API_KEY가 설정되지 않았습니다.')
  }
  return apiKey
}

function getModelName() {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL
}

function formatTimestamp(seconds) {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0) {
    return null
  }

  const minutes = Math.floor(seconds / 60)
  const remaining = Math.floor(seconds % 60)
  return `${minutes}:${remaining.toString().padStart(2, '0')}`
}

function buildWordNotePrompt(context, { retry = false } = {}) {
  const lines = [
    '당신은 언어 학습자를 돕는 전문 튜터입니다. 아래 전사 맥락을 바탕으로 대상 단어/구에 대한 한국어 학습 메모를 작성하세요.',
    '',
    '[전체 전사]',
    context.fullTranscript || '(전사 없음)',
    '',
    '[해당 문장]',
    context.segmentText || '(문장 없음)',
    '',
    '[대상 단어/구]',
    context.targetWord,
  ]

  if (context.speaker) {
    lines.push('', `[화자] ${context.speaker}`)
  }

  const timeStart = formatTimestamp(context.start)
  const timeEnd = formatTimestamp(context.end)
  if (timeStart || timeEnd) {
    lines.push('', `[구간 시간] ${timeStart ?? '?'} – ${timeEnd ?? '?'}`)
  }

  if (context.language) {
    lines.push('', `[언어] ${context.language}`)
  }

  lines.push(
    '',
    '작성 규칙:',
    '- 반드시 한국어 평문 단락으로 작성합니다.',
    '- 마크다운, 불릿, 번호 목록을 사용하지 마세요.',
    '- 충분히 길게 작성합니다 (최소 150자 이상, 보통 250~500자).',
    '- 문장 전체 의미와 대상 표현의 뜻·용법·뉘앙스를 설명하세요.',
    '- 화행(말하는 의도)과 맥락을 포함하세요.',
    '- 전사에 없는 내용을 추측하지 마세요.',
  )

  if (retry) {
    lines.push(
      '',
      '이전 응답이 너무 짧았습니다. 위 규칙을 지키며 더 길고 상세하게 다시 작성하세요.',
    )
  }

  return lines.join('\n')
}

async function requestNote(model, prompt) {
  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 8192,
      thinkingConfig: { thinkingBudget: 0 },
    },
  })

  const response = result.response
  const note = response.text()?.trim() ?? ''
  const finishReason = response.candidates?.[0]?.finishReason ?? null

  return { note, finishReason }
}

export async function generateWordNoteWithGemini(contextInput) {
  const context = buildWordNoteAiContext(contextInput)
  const genAI = new GoogleGenerativeAI(getApiKey())
  const model = genAI.getGenerativeModel({ model: getModelName() })

  const prompt = buildWordNotePrompt(context)
  let { note, finishReason } = await requestNote(model, prompt)

  if (!note) {
    throw new Error('AI가 메모를 생성하지 못했습니다.')
  }

  const needsRetry = note.length < RETRY_MIN_LENGTH || finishReason === 'MAX_TOKENS'

  if (needsRetry) {
    const retryPrompt = buildWordNotePrompt(context, { retry: true })
    const retryResult = await requestNote(model, retryPrompt)

    if (retryResult.note && retryResult.note.length > note.length) {
      note = retryResult.note
      finishReason = retryResult.finishReason
    }
  }

  if (!note) {
    throw new Error('AI가 메모를 생성하지 못했습니다.')
  }

  if (note.length < MIN_NOTE_LENGTH) {
    throw new Error('AI 메모가 너무 짧게 생성되었습니다. 다시 시도해주세요.')
  }

  return { note, context }
}
