import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, Mic, Sparkles, Target } from 'lucide-react'

const highlightCards = [
  {
    icon: Sparkles,
    title: 'AI가 문맥까지 읽어요',
    description: '단어 뜻만이 아니라, 문장 속에서 어떻게 쓰이는지까지 AI가 설명해 줍니다.',
  },
  {
    icon: Mic,
    title: '듣고 바로 편집',
    description: '화자 분리, 타임스탬프, 구간 재생으로 녹음을 들으며 바로 메모를 고칠 수 있어요.',
  },
  {
    icon: BookOpen,
    title: '언어 공부에 맞춤',
    description: '회의록 저장이 아니라, 단어·표현 중심의 AI 학습 메모로 복습에 최적화되어 있습니다.',
  },
  {
    icon: Target,
    title: '필요한 만큼만 충전',
    description: '정기결제 없이 크레딧을 사서 쓰는 방식이라, 쓰는 만큼만 비용을 내시면 됩니다.',
  },
] as const

const MembershipPromo = () => {
  return (
    <div className="mt-16 space-y-14 border-t border-black/10 pt-14 pb-8 dark:border-white/10">
      <section>
        <p className="text-sm font-semibold text-black/45 dark:text-white/45">왜 우리 서비스인가요</p>
        <h2 className="mt-2 text-2xl font-bold text-black dark:text-white md:text-3xl">
          글자로만 바꿔 주는 앱이 아니에요
        </h2>
        <p className="mt-2 text-lg text-black/50 dark:text-white/50">듣고 → 이해하고 → 기억하는 흐름까지 이어집니다</p>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-black/60 dark:text-white/60">
          일반 음성 변환은 녹음을 텍스트로 바꾸는 데 그치지만, Voice to Text는 전사 결과를
          메모로 편집하고 AI 학습 메모까지 이어서 관리할 수 있습니다. 회의·강의·인터뷰
          녹음을 공부 자료로 바꾸는 데 필요한 흐름을 한곳에서 제공합니다.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {highlightCards.map((card, index) => {
            const Icon = card.icon

            return (
              <motion.div
                key={card.title}
                className="rounded-xl border border-black/15 p-5 dark:border-white/15"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.25, delay: index * 0.05 }}
              >
                <Icon size={20} className="text-black dark:text-white" />
                <h3 className="mt-3 font-semibold text-black dark:text-white">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-black/60 dark:text-white/60">{card.description}</p>
              </motion.div>
            )
          })}
        </div>
      </section>

      <section className="mb-12 rounded-xl border border-black bg-black px-8 py-10 text-white md:mb-16 md:px-12 md:py-12 dark:border-white dark:bg-white dark:text-black">
        <div className="flex flex-col gap-7 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold text-white/50 dark:text-black/50">시작하기</p>
            <h2 className="mt-2 text-2xl font-bold md:text-3xl">
              무료 크레딧으로 시작하고, 필요할 때만 충전하세요
            </h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-white/75 dark:text-black/75">
              가입하면 음성 60분과 AI 메모 10회를 무료로 드립니다. 더 필요할 때 Starter
              패키지(₩4,900)부터 부담 없이 충전할 수 있어요.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-white bg-white px-6 py-3.5 text-sm font-medium text-black transition-colors hover:bg-transparent hover:text-white dark:border-black dark:bg-black dark:text-white dark:hover:bg-transparent dark:hover:text-black"
          >
            녹음 파일 올리기
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  )
}

export default MembershipPromo
