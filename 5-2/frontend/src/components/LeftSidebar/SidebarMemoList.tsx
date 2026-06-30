import { NavLink } from 'react-router-dom'
import { useMemoStore } from '../../stores/memoStore'

const memoLinkClassName = ({ isActive }: { isActive: boolean }) =>
  `block truncate rounded-md px-3 py-2 text-sm text-black transition-colors hover:bg-black/5 ${
    isActive ? 'bg-black/5' : ''
  }`

const SidebarMemoList = () => {
  const memos = useMemoStore((state) => state.memos)

  return (
    <section>
      <p className="px-4 pb-2 pt-3 text-xs font-medium text-black/45">메모</p>
      {memos.length === 0 ? (
        <p className="px-4 py-3 text-sm text-black/45">아직 메모가 없습니다.</p>
      ) : (
        <ul className="space-y-0.5 px-2">
          {memos.map((memo) => (
            <li key={memo.id}>
              <NavLink to={`/memo/${memo.id}`} className={memoLinkClassName}>
                {memo.title}
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default SidebarMemoList
