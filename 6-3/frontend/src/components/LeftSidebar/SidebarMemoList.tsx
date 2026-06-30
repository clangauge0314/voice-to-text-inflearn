import { useParams } from 'react-router-dom'
import { useMemoStore } from '../../stores/memoStore'
import MemoSidebarItem from './MemoSidebarItem'

const SidebarMemoList = () => {
  const memos = useMemoStore((state) => state.memos)
  const { id: activeMemoId } = useParams()

  return (
    <section>
      <p className="px-4 pb-2 pt-3 text-xs font-medium text-black/45">메모</p>
      <ul className="space-y-0.5 px-2">
        {memos.map((memo) => (
          <MemoSidebarItem key={memo.id} memo={memo} isActive={memo.id === activeMemoId} />
        ))}
      </ul>
    </section>
  )
}

export default SidebarMemoList
