import { useVirtualizer } from '@tanstack/react-virtual'
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  type RefObject,
  type ReactNode,
} from 'react'
import type { MemoWord } from '../../../stores/memoStore'
import { formatSpeakerLabel } from '../../../utils/transcriptToMemo'
import type { WordNoteEditorRenderProps } from './types'

export const VIRTUAL_SCROLL_THRESHOLD = 200

const COLLAPSED_ROW_HEIGHT = 56
const OPEN_ROW_HEIGHT = 196
const ROW_GAP = 8

export interface VirtualWordNoteListHandle {
  scrollToIndex: (index: number, behavior: ScrollBehavior) => void
}

interface VirtualWordNoteListProps {
  memoId: string
  scrollContainerRef: RefObject<HTMLDivElement | null>
  words: MemoWord[]
  speakers: string[]
  openIndices: Set<number>
  activeWordIndex: number
  selectedIndexSet: Set<number>
  renderEditor: (props: WordNoteEditorRenderProps) => ReactNode
  onToggleWord: (index: number) => void
  itemRefs: RefObject<Map<number, HTMLElement>>
}

const VirtualWordNoteList = forwardRef<VirtualWordNoteListHandle, VirtualWordNoteListProps>(
  (
    {
      memoId,
      scrollContainerRef,
      words,
      speakers: _speakers,
      openIndices,
      activeWordIndex,
      selectedIndexSet,
      renderEditor,
      onToggleWord,
      itemRefs,
    },
    ref,
  ) => {
    const virtualizer = useVirtualizer({
      count: words.length,
      getScrollElement: () => scrollContainerRef.current,
      estimateSize: (index) =>
        openIndices.has(index) ? OPEN_ROW_HEIGHT : COLLAPSED_ROW_HEIGHT,
      gap: ROW_GAP,
      overscan: 6,
    })

    useEffect(() => {
      virtualizer.measure()
    }, [openIndices, virtualizer])

    useImperativeHandle(
      ref,
      () => ({
        scrollToIndex: (index: number, behavior: ScrollBehavior) => {
          virtualizer.scrollToIndex(index, { align: 'center', behavior })
        },
      }),
      [virtualizer],
    )

    return (
      <div className="relative w-full" style={{ height: `${virtualizer.getTotalSize()}px` }}>
        {virtualizer.getVirtualItems().map((virtualRow) => {
          const index = virtualRow.index
          const word = words[index]

          return (
            <div
              key={virtualRow.key}
              data-index={index}
              ref={virtualizer.measureElement}
              className="absolute top-0 left-0 w-full"
              style={{ transform: `translateY(${virtualRow.start}px)` }}
            >
              {renderEditor({
                memoId,
                wordIndex: index,
                word,
                speakerLabel: word.speaker ? formatSpeakerLabel(word.speaker) : '',
                isOpen: openIndices.has(index),
                isHighlighted: selectedIndexSet.has(index),
                isActive: index === activeWordIndex,
                onToggle: () => onToggleWord(index),
                editorRef: (el) => {
                  if (el) {
                    itemRefs.current?.set(index, el)
                  } else {
                    itemRefs.current?.delete(index)
                  }
                },
              })}
            </div>
          )
        })}
      </div>
    )
  },
)

VirtualWordNoteList.displayName = 'VirtualWordNoteList'

export default VirtualWordNoteList
