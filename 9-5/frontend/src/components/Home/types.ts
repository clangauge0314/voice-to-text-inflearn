export type ProcessStep =
  | 'idle'
  | 'sending'
  | 'cloudinary'
  | 'transcribing'
  | 'creating-memo'
  | 'complete'

export const PROGRESS = {
  SEND_MAX: 17,
  CLOUDINARY_MAX: 33,
  TRANSCRIBE: 66,
  MEMO: 90,
  COMPLETE: 100,
} as const
