import {
  formatAiNotes,
  formatMinutes,
  useUsageStore,
} from '../../stores/usageStore'

const MembershipHero = () => {
  const remainingMinutes = useUsageStore((state) => state.remainingMinutes)
  const remainingAiNotes = useUsageStore((state) => state.remainingAiNotes)

  return (
    <section className="mb-8 max-w-3xl">
      <h1 className="text-3xl font-bold tracking-tight text-black dark:text-white md:text-4xl">크레딧 충전</h1>
      <p className="mt-3 text-base text-black/60 dark:text-white/60 md:text-lg">
        정기결제 없이 필요한 만큼만 충전합니다. 음성 시간과 AI 메모는 각각 별도로 차감됩니다.
      </p>
      <p className="mt-2 text-sm text-black/45 dark:text-white/45">
        현재 보유: 음성 {formatMinutes(remainingMinutes)} · AI 메모{' '}
        {formatAiNotes(remainingAiNotes)}
      </p>
    </section>
  )
}

export default MembershipHero
