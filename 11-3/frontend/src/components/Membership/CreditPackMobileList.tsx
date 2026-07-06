import { formatAiNotes, formatMinutes } from '../../stores/usageStore'
import { usePlanPayment } from '../../hooks/usePlanPayment'
import {
  bestValuePackId,
  creditPacks,
  formatPrice,
  pricePerAiNote,
  pricePerAudioMinute,
} from './creditPacks'

const CreditPackMobileList = () => {
  const { requestPlanPayment, isPaying } = usePlanPayment()

  return (
    <ul className="space-y-3 md:hidden">
      {creditPacks.map((pack) => {
        const isRecommended = pack.recommended === true
        const isBestValue = pack.id === bestValuePackId

        return (
          <li
            key={pack.id}
            className={`rounded-xl border p-4 ${
              isRecommended ? 'border-black bg-black/3' : 'border-black/15'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-black">{pack.name}</span>
                  {pack.tagline && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] ${
                        isRecommended
                          ? 'bg-black text-white'
                          : 'bg-black/8 text-black/60'
                      }`}
                    >
                      {pack.tagline}
                    </span>
                  )}
                  {isBestValue && (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] text-emerald-800">
                      음성 가성비
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-black/50">{pack.description}</p>
              </div>
              <span className="shrink-0 text-lg font-bold tabular-nums text-black">
                {formatPrice(pack.price)}
              </span>
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              <div>
                <dt className="text-black/45">음성</dt>
                <dd className="font-medium tabular-nums text-black">
                  {formatMinutes(pack.audioMinutes)}
                </dd>
              </div>
              <div>
                <dt className="text-black/45">AI 메모</dt>
                <dd className="font-medium tabular-nums text-black">
                  {formatAiNotes(pack.aiNotes)}
                </dd>
              </div>
              <div>
                <dt className="text-black/45">음성 단가</dt>
                <dd className="font-medium tabular-nums text-black">
                  ₩{pricePerAudioMinute(pack).toLocaleString('ko-KR')}/분
                </dd>
              </div>
              <div>
                <dt className="text-black/45">AI 단가</dt>
                <dd className="font-medium tabular-nums text-black">
                  ₩{pricePerAiNote(pack).toLocaleString('ko-KR')}/회
                </dd>
              </div>
            </dl>

            <button
              type="button"
              disabled={isPaying}
              onClick={() => void requestPlanPayment(pack.id)}
              className={`mt-4 w-full rounded-lg border py-2.5 text-sm font-medium transition-colors disabled:opacity-50 ${
                isRecommended
                  ? 'border-black bg-black text-white'
                  : 'border-black/20 text-black'
              }`}
            >
              충전하기
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export default CreditPackMobileList
