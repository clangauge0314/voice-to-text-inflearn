import { formatAiNotes, formatMinutes } from '../../stores/usageStore'
import { usePlanPayment } from '../../hooks/usePlanPayment'
import {
  bestValuePackId,
  creditPacks,
  formatPrice,
  pricePerAiNote,
  pricePerAudioMinute,
} from './creditPacks'

const CreditPackTable = () => {
  const { requestPlanPayment, isPaying } = usePlanPayment()

  return (
    <div className="mb-6 hidden overflow-hidden rounded-xl border border-black/15 md:block dark:border-white/15">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-black/10 bg-black/3 dark:border-white/10 dark:bg-white/5">
            <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-black/55 dark:text-white/55">
              상품
            </th>
            <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-black/55 dark:text-white/55">
              가격
            </th>
            <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-black/55 dark:text-white/55">
              음성
            </th>
            <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-black/55 dark:text-white/55">
              AI 메모
            </th>
            <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-black/55 dark:text-white/55">
              음성 단가
            </th>
            <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-black/55 dark:text-white/55">
              AI 단가
            </th>
            <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-black/55 dark:text-white/55" />
          </tr>
        </thead>
        <tbody>
          {creditPacks.map((pack) => {
            const isRecommended = pack.recommended === true
            const isBestValue = pack.id === bestValuePackId

            return (
              <tr
                key={pack.id}
                className={`border-b border-black/8 last:border-0 dark:border-white/8 ${
                  isRecommended ? 'bg-black/4 dark:bg-white/5' : 'hover:bg-black/2 dark:hover:bg-white/5'
                }`}
              >
                <td className="px-5 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-black dark:text-white">{pack.name}</span>
                    {pack.tagline && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] ${
                          isRecommended
                            ? 'bg-black text-white dark:bg-white dark:text-black'
                            : 'bg-black/8 text-black/60 dark:bg-white/10 dark:text-white/60'
                        }`}
                      >
                        {pack.tagline}
                      </span>
                    )}
                    {isBestValue && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        음성 가성비
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-black/50 dark:text-white/50">{pack.description}</p>
                </td>
                <td className="px-5 py-4 font-semibold tabular-nums text-black dark:text-white">
                  {formatPrice(pack.price)}
                </td>
                <td className="px-5 py-4 tabular-nums text-black/80 dark:text-white/80">
                  {formatMinutes(pack.audioMinutes)}
                </td>
                <td className="px-5 py-4 tabular-nums text-black/80 dark:text-white/80">
                  {formatAiNotes(pack.aiNotes)}
                </td>
                <td className="px-5 py-4 tabular-nums text-black/70 dark:text-white/70">
                  ₩{pricePerAudioMinute(pack).toLocaleString('ko-KR')}/분
                </td>
                <td className="px-5 py-4 tabular-nums text-black/70 dark:text-white/70">
                  ₩{pricePerAiNote(pack).toLocaleString('ko-KR')}/회
                </td>
                <td className="px-5 py-4 text-right">
                  <button
                    type="button"
                    disabled={isPaying}
                    onClick={() => void requestPlanPayment(pack.id)}
                    className={`inline-flex min-w-22 items-center justify-center rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors disabled:opacity-50 ${
                      isRecommended
                        ? 'border-black bg-black text-white hover:bg-white hover:text-black dark:border-white dark:bg-white dark:text-black dark:hover:bg-black dark:hover:text-white'
                        : 'border-black/20 text-black hover:border-black hover:bg-black hover:text-white dark:border-white/20 dark:text-white dark:hover:border-white dark:hover:bg-white dark:hover:text-black'
                    }`}
                  >
                    충전
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default CreditPackTable
