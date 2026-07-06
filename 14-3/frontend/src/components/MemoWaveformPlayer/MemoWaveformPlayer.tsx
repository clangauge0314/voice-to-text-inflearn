import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import WaveformPlayer from '@arraypress/waveform-player'
import { Pause, Play, Volume2 } from 'lucide-react'
import '@arraypress/waveform-player/dist/waveform-player.css'
import { useMemoPlaybackStore } from '../../stores/memoPlaybackStore'
import { useThemeStore } from '../../stores/themeStore'
import { formatTimestamp } from '../../utils/memoFormat'

interface MemoWaveformPlayerProps {
  src?: string
  title?: string
  seekTime?: number
  seekRef?: MutableRefObject<((time: number) => void) | null>
  onTimeUpdate?: (seconds: number) => void
}

const MemoWaveformPlayer = ({ src, title, seekTime, seekRef, onTimeUpdate }: MemoWaveformPlayerProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<WaveformPlayer | null>(null)
  const volumeRef = useRef(1)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [hasError, setHasError] = useState(false)

  volumeRef.current = volume

  const currentTime = useMemoPlaybackStore((state) => state.currentTime)
  const isPlaying = useMemoPlaybackStore((state) => state.isPlaying)
  const pauseSignal = useMemoPlaybackStore((state) => state.pauseSignal)
  const setCurrentTime = useMemoPlaybackStore((state) => state.setCurrentTime)
  const setIsPlaying = useMemoPlaybackStore((state) => state.setIsPlaying)
  const theme = useThemeStore((state) => state.theme)
  const colorPreset = theme === 'dark' ? 'dark' : 'light'

  useEffect(() => {
    setHasError(false)
    setDuration(0)
  }, [src])

  useEffect(() => {
    const container = containerRef.current
    if (!container || !src) return

    const player = new WaveformPlayer(container, {
      url: src,
      title: title ?? '',
      height: 72,
      waveformStyle: 'bars',
      colorPreset,
      showInfo: false,
      showTime: false,
      showControls: false,
      preload: 'metadata',
      seekLabel: '오디오 탐색',
      autoplay: false,
      onPlay: () => setIsPlaying(true),
      onPause: () => setIsPlaying(false),
      onEnd: () => setIsPlaying(false),
      onTimeUpdate: (time, total) => {
        setCurrentTime(time)
        setDuration(total)
        onTimeUpdate?.(time)
      },
      onError: () => setHasError(true),
    })

    playerRef.current = player
    player.setVolume(volumeRef.current)

    return () => {
      player.destroy()
      playerRef.current = null
    }
  }, [src, title, colorPreset, setCurrentTime, setIsPlaying, onTimeUpdate])

  useEffect(() => {
    if (pauseSignal > 0) {
      playerRef.current?.pause()
    }
  }, [pauseSignal])

  useEffect(() => {
    if (seekTime == null || Number.isNaN(seekTime)) return
    playerRef.current?.seekTo(seekTime)
  }, [seekTime])

  useEffect(() => {
    if (!seekRef) return

    seekRef.current = (time: number) => {
      playerRef.current?.seekTo(time)
      setCurrentTime(time)
      onTimeUpdate?.(time)
    }

    return () => {
      seekRef.current = null
    }
  }, [seekRef, onTimeUpdate, setCurrentTime])

  const handleTogglePlay = () => {
    playerRef.current?.togglePlay()
  }

  const handleVolumeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextVolume = Number(event.target.value)
    setVolume(nextVolume)
    playerRef.current?.setVolume(nextVolume)
  }

  if (!src) {
    return (
      <p className="text-sm text-black/60 dark:text-white/60" role="status">
        재생 가능한 오디오가 없습니다.
      </p>
    )
  }

  if (hasError) {
    return (
      <p className="text-sm text-black/60 dark:text-white/60" role="alert">
        오디오를 불러오지 못했습니다.
      </p>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 truncate text-sm font-medium text-black dark:text-white">
          {title || '오디오 재생'}
        </p>
        <p className="shrink-0 text-sm tabular-nums text-black/60 dark:text-white/60" aria-live="polite">
          {formatTimestamp(currentTime)} / {formatTimestamp(duration)}
        </p>
      </div>

      <div
        ref={containerRef}
        className="min-h-[64px] w-full min-w-0"
        aria-label="오디오 웨이브폼"
      />

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? '일시정지' : '재생'}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-black/20 text-black hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/25 dark:border-white/20 dark:text-white dark:hover:bg-white/5 dark:focus-visible:ring-white/25"
        >
          {isPlaying ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
        </button>

        <div className="flex items-center gap-2">
          <Volume2 size={16} className="shrink-0 text-black/60 dark:text-white/60" aria-hidden />
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={handleVolumeChange}
            aria-label="볼륨 조절"
            className="h-1.5 w-28 cursor-pointer accent-black dark:accent-white"
          />
        </div>
      </div>
    </div>
  )
}

export default MemoWaveformPlayer
