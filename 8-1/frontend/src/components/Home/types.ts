export type ProcessStep =
  | 'idle'
  | 'sending'
  | 'cloudinary'
  | 'transcribing'
  | 'saving-memo'
  | 'complete'

export const PROGRESS = {
  SEND_MAX: 17,
  CLOUDINARY_MAX: 33,
  TRANSCRIBE: 50,
  MEMO: 83,
  COMPLETE: 100,
} as const
