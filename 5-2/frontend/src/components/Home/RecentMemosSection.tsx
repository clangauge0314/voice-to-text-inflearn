import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { useMemoStore } from '../../stores/memoStore'

const formatUpdatedAt = (value: string) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

const RecentMemosSection = () => {
  const memos = useMemoStore((state) => state.memos)
  const recentMemos = memos.slice(0, 3)

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-black md:text-lg">최근 메모</h2>
        <span className="text-sm text-black/45">{memos.length}개</span>
      </div>

      {recentMemos.length === 0 ? (
        <p className="py-5 text-base text-black/50">
          아직 메모가 없어요. 위에서 녹음 파일을 올려 보세요.
        </p>
      ) : (
        <ul className="divide-y divide-black/10">
          {recentMemos.map((memo) => (
            <li key={memo.id}>
              <Link
                to={`/memo/${memo.id}`}
                className="group flex items-center justify-between gap-4 py-4 transition-colors hover:bg-black/2"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-black">{memo.title}</p>
                  <p className="mt-1 truncate text-sm text-black/60">{memo.preview}</p>
                  <p className="mt-1 text-xs text-black/45">{formatUpdatedAt(memo.updatedAt)}</p>
                </div>
                <ChevronRight
                  size={18}
                  className="shrink-0 text-black/30 transition-colors group-hover:text-black"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default RecentMemosSection
