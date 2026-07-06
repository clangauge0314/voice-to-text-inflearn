const HomeHero = () => {
  return (
    <section className="mb-8 max-w-3xl">
      <h1 className="text-3xl font-bold tracking-tight text-black dark:text-white md:text-4xl">
        음성을 텍스트 메모로
      </h1>
      <p className="mt-3 text-base text-black/60 dark:text-white/60 md:text-lg">
        회의·인터뷰·강의 녹음을 올리면 자동으로 글자로 바꿔 드려요.
        <br className="hidden sm:block" />
        단어별 AI 학습 메모까지 한곳에서 관리할 수 있습니다.
      </p>
      <p className="mt-2 text-sm text-black/45 dark:text-white/45">MP3 · WAV · M4A · MP4 지원</p>
    </section>
  )
}

export default HomeHero
