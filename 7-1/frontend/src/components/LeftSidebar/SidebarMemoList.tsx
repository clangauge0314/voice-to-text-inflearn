import { useParams } from 'react-router-dom'
import { useMemoStore } from '../../stores/memoStore'
import MemoSidebarItem from './MemoSidebarItem'

const SidebarMemoList = () => {
  const memos = useMemoStore((state) => state.memos)
  const { id: activeMemoId } = useParams()

  return (
    <section>
      <div className="flex items-center justify-between px-4 pb-2 pt-3">
        <p className="text-xs font-medium text-black/45">메모</p>
        {memos.length > 0 ? (
          <span className="text-[10px] tabular-nums text-black/40">{memos.length}개</span>
        ) : null}
      </div>
      {memos.length === 0 ? (
        <p className="px-4 py-3 text-xs text-black/50">아직 메모가 없습니다.</p>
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
