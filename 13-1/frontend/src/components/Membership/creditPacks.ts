export type CreditPackId = 'nano' | 'starter' | 'plus' | 'standard' | 'pro' | 'power'

export interface CreditPackRow {
  id: CreditPackId
  name: string
  tagline?: string
  price: number
  audioMinutes: number
  aiNotes: number
  description: string
  recommended?: boolean
}

export const creditPacks: CreditPackRow[] = [
  {
    id: 'nano',
    name: 'Nano',
    tagline: '초소량',
    price: 2900,
    audioMinutes: 90,
    aiNotes: 15,
    description: '짧은 파일 테스트용',
  },
  {
    id: 'starter',
    name: 'Starter',
    tagline: '입문',
    price: 4900,
    audioMinutes: 180,
    aiNotes: 30,
    description: '가볍게 시작하기',
  },
  {
    id: 'plus',
    name: 'Plus',
    tagline: '주간 학습',
    price: 7900,
    audioMinutes: 300,
    aiNotes: 55,
    description: '일주일 꾸준히 쓰기',
  },
  {
    id: 'standard',
    name: 'Standard',
    tagline: '추천',
    price: 11900,
    audioMinutes: 480,
    aiNotes: 90,
    description: '가장 많이 선택하는 용량',
    recommended: true,
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: '집중 작업',
    price: 16900,
    audioMinutes: 760,
    aiNotes: 145,
    description: '회의·강의 병행 사용',
  },
  {
    id: 'power',
    name: 'Power',
    tagline: '대용량',
    price: 23900,
    audioMinutes: 1200,
    aiNotes: 250,
    description: '긴 녹음·대량 AI 메모',
  },
]

export const formatPrice = (won: number) => `₩${won.toLocaleString('ko-KR')}`

export const pricePerAudioMinute = (pack: CreditPackRow) =>
  Math.round(pack.price / pack.audioMinutes)

export const pricePerAiNote = (pack: CreditPackRow) => Math.round(pack.price / pack.aiNotes)

export const bestValuePackId = creditPacks.reduce<CreditPackId>((bestId, pack) => {
  const bestPack = creditPacks.find((item) => item.id === bestId)
  if (!bestPack) return pack.id
  return pricePerAudioMinute(pack) < pricePerAudioMinute(bestPack) ? pack.id : bestId
}, creditPacks[0].id)
