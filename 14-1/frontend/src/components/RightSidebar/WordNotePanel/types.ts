import type { MemoWord } from '../../../stores/memoStore'

export interface WordNoteEditorRenderProps {
  memoId: string
  wordIndex: number
  word: MemoWord
  speakerLabel: string
  isOpen: boolean
  isHighlighted: boolean
  isActive: boolean
  onToggle: () => void
  editorRef?: (el: HTMLElement | null) => void
}
