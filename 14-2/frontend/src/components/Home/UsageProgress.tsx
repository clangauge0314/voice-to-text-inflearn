import { motion } from 'framer-motion'
import {
  formatAiNotes,
  formatMinutes,
  useUsageStore,
} from '../../stores/usageStore'
import { useAuthStore } from '../../stores/authStore'

const UsageProgress = () => {
  const user = useAuthStore((state) => state.user)
  const usedMinutes = useUsageStore((state) => state.usedMinutes)
  const totalMinutes = useUsageStore((state) => state.getTotalMinutes())
  const usedAiNotes = useUsageStore((state) => state.usedAiNotes)
  const totalAiNotes = useUsageStore((state) => state.totalAiNotes)
  const usagePercent = useUsageStore((state) => state.getUsagePercent())
  const aiUsagePercent = useUsageStore((state) => state.getAiUsagePercent())
  const remainingMinutes = useUsageStore((state) => state.getRemainingMinutes())
  const remainingAiNotes = useUsageStore((state) => state.getRemainingAiNotes())

  return (
    <section className="mb-8 rounded-lg border border-black/20 p-5 dark:border-white/20">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-black dark:text-white">크레딧 사용량</h2>
        <p className="mt-1 text-sm text-black/50 dark:text-white/50">
          {user ? (
            <span className="font-medium text-black/70 dark:text-white/70">{user.name}</span>
          ) : (
            '비로그인 · 기본 크레딧'
          )}
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-sm font-medium text-black/80 dark:text-white/80">음성 변환</span>
            <span className="text-sm tabular-nums text-black/55 dark:text-white/55">
              {formatMinutes(usedMinutes)} / {formatMinutes(totalMinutes)}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
            <motion.div
              className="h-full rounded-full bg-black dark:bg-white"
              initial={false}
              animate={{ width: `${usagePercent}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
          <p className="mt-2 text-sm text-black/50 dark:text-white/50">
            보유 음성분석 시간{' '}
            <span className="font-medium text-black/70 dark:text-white/70">{formatMinutes(remainingMinutes)}</span>
          </p>
        </div>

        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-sm font-medium text-black/80 dark:text-white/80">AI 학습 메모</span>
            <span className="text-sm tabular-nums text-black/55 dark:text-white/55">
              {formatAiNotes(usedAiNotes)} / {formatAiNotes(totalAiNotes)}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
            <motion.div
              className="h-full rounded-full bg-black/60 dark:bg-white/60"
              initial={false}
              animate={{ width: `${aiUsagePercent}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
          <p className="mt-2 text-sm text-black/50 dark:text-white/50">
            보유 AI 학습 메모{' '}
            <span className="font-medium text-black/70 dark:text-white/70">{formatAiNotes(remainingAiNotes)}</span>
          </p>
        </div>
      </div>
    </section>
  )
}

export default UsageProgress
