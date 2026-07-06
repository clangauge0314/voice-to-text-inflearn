interface MemoBasicAudioProps {
  src?: string
  title?: string
}

const MemoBasicAudio = ({ src, title }: MemoBasicAudioProps) => {
  if (!src) {
    return (
      <p className="rounded-lg border border-black/15 bg-black/3 px-4 py-3 text-sm text-black/50 dark:border-white/15 dark:bg-white/5 dark:text-white/50">
        오디오 파일이 없습니다.
      </p>
    )
  }

  return (
    <div className="w-full min-w-0 rounded-lg border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-black">
      {title ? (
        <p className="mb-2 truncate text-sm font-medium text-black/70 dark:text-white/70">{title}</p>
      ) : null}
      <audio controls preload="metadata" className="w-full" src={src}>
        브라우저가 오디오 재생을 지원하지 않습니다.
      </audio>
    </div>
  )
}

export default MemoBasicAudio
