export interface Memo {
  id: string
  title: string
  preview: string
  updatedAt: string
  duration?: number
  language?: string
  segmentCount?: number
  wordCount?: number
  speakers?: string[]
  content: string
  transcriptId: string
  uploadId: string
  audioUrl?: string
}

const SAMPLE_AUDIO_URL = 'https://download.samplelib.com/mp3/sample-6s.mp3'

export const DUMMY_MEMOS: Memo[] = [
  {
    id: 'memo-1',
    title: 'DIALOGUE',
    preview: 'tell you basically what what...',
    updatedAt: '2026. 06. 28.',
    duration: 325,
    language: 'en',
    segmentCount: 12,
    wordCount: 156,
    content: '',
    transcriptId: 'transcript-1',
    uploadId: 'upload-1',
    audioUrl: SAMPLE_AUDIO_URL,
  },
  {
    id: 'memo-2',
    title: '팀 회의',
    preview: '안녕하세요, 오늘 회의를…',
    updatedAt: '2026. 06. 27.',
    duration: 512,
    language: 'ko',
    segmentCount: 18,
    wordCount: 240,
    content: '',
    transcriptId: 'transcript-2',
    uploadId: 'upload-2',
    audioUrl: SAMPLE_AUDIO_URL,
  },
  {
    id: 'memo-3',
    title: '강의 필기',
    preview: '이번 주제는 React…',
    updatedAt: '2026. 06. 26.',
    duration: 180,
    language: 'ko',
    segmentCount: 8,
    wordCount: 92,
    content: '',
    transcriptId: 'transcript-3',
    uploadId: 'upload-3',
    audioUrl: SAMPLE_AUDIO_URL,
  },
]

export function getMemoById(id: string, memos: Memo[]): Memo | undefined {
  return memos.find((memo) => memo.id === id)
}
