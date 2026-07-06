import { Loader2 } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { useMemoStore } from '../../stores/memoStore'
import MemoSidebarItem from './MemoSidebarItem'

const SidebarMemoList = () => {
  const memos = useMemoStore((state) => state.memos)
  const loading = useMemoStore((state) => state.loading)
  const { id: activeMemoId } = useParams()

  return (
    <section>
      <div className="flex items-center justify-between px-4 pb-2 pt-3">
        <p className="text-xs font-medium text-black/45 dark:text-white/45">메모</p>
        {memos.length > 0 ? (
          <span className="text-[10px] tabular-nums text-black/40 dark:text-white/40">{memos.length}개</span>
        ) : null}
      </div>
      {loading ? (
        <div className="flex items-center gap-2 px-4 py-3 text-xs text-black/50 dark:text-white/50">
          <Loader2 size={14} className="animate-spin" />
          메모를 불러오는 중…
        </div>
      ) : memos.length === 0 ? (
        <p className="px-4 py-3 text-xs text-black/50 dark:text-white/50">아직 메모가 없습니다.</p>
      ) : (
        <ul className="space-y-0.5 px-2">
          {memos.map((memo) => (
            <MemoSidebarItem key={memo.id} memo={memo} isActive={memo.id === activeMemoId} />
          ))}
        </ul>
      )}
    </section>
  )
}

export default SidebarMemoList
