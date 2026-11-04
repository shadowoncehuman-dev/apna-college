import { useEffect, useRef, useState, useCallback } from 'react'
import type HlsType from 'hls.js'
import {
  Play, Pause, Volume2, VolumeX, Maximize, Minimize,
  SkipForward, SkipBack, Settings, Loader2, AlertTriangle,
  Rewind, FastForward, Gauge,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type Props = {
  src: string
  poster?: string | undefined
  title?: string | undefined
  onEnded?: (() => void) | undefined
  onNext?: (() => void) | undefined
  onPrev?: (() => void) | undefined
}

function fmt(t: number) {
  if (!isFinite(t) || t < 0) t = 0
  const h = Math.floor(t / 3600)
  const m = Math.floor((t % 3600) / 60)
  const s = Math.floor(t % 60)
  const pad = (n: number) => String(n).padStart(2, '0')
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`
}

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]

export function VideoPlayer({ src, poster, title, onEnded, onNext, onPrev }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const hlsRef = useRef<HlsType | null>(null)
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [playing, setPlaying] = useState(false)
  const [duration, setDuration] = useState(0)
  const [current, setCurrent] = useState(0)
  const [buffered, setBuffered] = useState(0)
  const [volume, setVolume] = useState(1)
  const [muted, setMuted] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showControls, setShowControls] = useState(true)
  const [speedMenu, setSpeedMenu] = useState(false)
  const [qualityMenu, setQualityMenu] = useState(false)
  const [speed, setSpeed] = useState(1)
  // HLS quality levels (-1 = Auto / ABR)
  const [levels, setLevels] = useState<{ height: number; bitrate: number }[]>([])
  const [currentLevel, setCurrentLevel] = useState(-1)
  const [autoHeight, setAutoHeight] = useState<number | null>(null)

  // Load source
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    let disposed = false

    // Reset player state for the new source (intentional on src change)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true)
    setError(null)
    setCurrent(0)
    setDuration(0)

    // cleanup previous hls
    if (hlsRef.current) {
      hlsRef.current.destroy()
      hlsRef.current = null
    }

    // reset quality state
    setLevels([])
    setCurrentLevel(-1)
    setAutoHeight(null)

    const isM3u8 = src.includes('.m3u8')

    const start = async () => {
      const { default: Hls } = await import('hls.js')
      if (disposed) return
      if (isM3u8 && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
        backBufferLength: 90,
        capLevelToPlayerSize: false,
      })
      hlsRef.current = hls
      hls.loadSource(src)
      hls.attachMedia(video)
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setLoading(false)
        // Collect all levels (a media playlist with a single rendition still
        // produces one level). Dedupe by height when available.
        const raw = (hls.levels || []).map((l) => ({
          height: l.height || 0,
          bitrate: l.bitrate || 0,
        }))
        const byKey = new Map<string, { height: number; bitrate: number }>()
        raw.forEach((l) => {
          const key = l.height > 0 ? String(l.height) : `b${l.bitrate}`
          const cur = byKey.get(key)
          if (!cur || l.bitrate > cur.bitrate) byKey.set(key, l)
        })
        const uniq = Array.from(byKey.values()).sort((a, b) => {
          // sort by height, falling back to bitrate
          const ah = a.height || 0
          const bh = b.height || 0
          if (ah !== bh) return ah - bh
          return a.bitrate - b.bitrate
        })
        setLevels(uniq)
        // default to Auto
        hls.currentLevel = -1
        setCurrentLevel(-1)
        video.play().catch(() => {})
      })
      hls.on(Hls.Events.LEVEL_SWITCHED, (_e, data) => {
        // track the active resolution the ABR engine picked (for the Auto label)
        const lv = hls.levels?.[data.level]
        const h = lv?.height
        if (typeof h === 'number' && h > 0) {
          setAutoHeight(h)
        } else if (video.videoHeight > 0) {
          // single-rendition media playlist: fall back to the video's intrinsic height
          setAutoHeight(video.videoHeight)
        }
      })
      let recoveries = 0
      hls.on(Hls.Events.ERROR, (_e, data) => {
        if (!data.fatal) return
        if (recoveries < 3) {
          recoveries += 1
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            hls.startLoad()
            return
          }
          if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            hls.recoverMediaError()
            return
          }
        }
        setError('This stream is temporarily unavailable. Try the next lecture.')
        setLoading(false)
      })
      } else {
        // native (Safari, or direct mp4)
        video.src = src
        video.addEventListener('loadedmetadata', () => setLoading(false), { once: true })
        video.play().catch(() => {})
      }
    }
    start()

    return () => {
      disposed = true
      if (hlsRef.current) {
        hlsRef.current.destroy()
        hlsRef.current = null
      }
    }
  }, [src])

  // Video event listeners
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const onTime = () => {
      setCurrent(video.currentTime)
      if (video.buffered.length) {
        setBuffered(video.buffered.end(video.buffered.length - 1))
      }
    }
    const onDur = () => setDuration(video.duration)
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    const onWaiting = () => setLoading(true)
    const onPlaying = () => setLoading(false)
    const onErr = () => {
      setError('Playback error. Please try another lecture.')
      setLoading(false)
    }
    const onEnd = () => onEnded?.()

    video.addEventListener('timeupdate', onTime)
    video.addEventListener('durationchange', onDur)
    video.addEventListener('play', onPlay)
    video.addEventListener('pause', onPause)
    video.addEventListener('waiting', onWaiting)
    video.addEventListener('playing', onPlaying)
    video.addEventListener('ended', onEnd)
    video.addEventListener('error', onErr)
    return () => {
      video.removeEventListener('timeupdate', onTime)
      video.removeEventListener('durationchange', onDur)
      video.removeEventListener('play', onPlay)
      video.removeEventListener('pause', onPause)
      video.removeEventListener('waiting', onWaiting)
      video.removeEventListener('playing', onPlaying)
      video.removeEventListener('ended', onEnd)
      video.removeEventListener('error', onErr)
    }
  }, [onEnded])

  const togglePlay = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }, [])

  const seek = (t: number) => {
    const v = videoRef.current
    if (v) v.currentTime = Math.max(0, Math.min(t, duration || v.duration))
  }

  const skip = (delta: number) => {
    const v = videoRef.current
    if (v) v.currentTime = Math.max(0, Math.min(v.currentTime + delta, duration || v.duration))
  }

  const changeVolume = (val: number) => {
    const v = videoRef.current
    if (!v) return
    v.volume = val
    v.muted = val === 0
    setVolume(val)
    setMuted(val === 0)
  }

  const toggleMute = () => {
    const v = videoRef.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
  }

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current
    if (!el) return
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {})
    } else {
      document.exitFullscreen?.().catch(() => {})
    }
  }, [])

  useEffect(() => {
    const onFs = () => setFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  // Auto-hide controls
  const poke = useCallback(() => {
    setShowControls(true)
    if (hideTimer.current) clearTimeout(hideTimer.current)
    hideTimer.current = setTimeout(() => {
      if (playing && !speedMenu && !qualityMenu) setShowControls(false)
    }, 3000)
  }, [playing, speedMenu, qualityMenu])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    poke()
  }, [poke])

  const changeSpeed = (s: number) => {
    const v = videoRef.current
    if (v) v.playbackRate = s
    setSpeed(s)
    setSpeedMenu(false)
  }

  const changeQuality = (levelIndex: number) => {
    const hls = hlsRef.current
    if (!hls) return
    // map our deduped levels list index -> hls level index (first matching height)
    if (levelIndex === -1) {
      hls.currentLevel = -1 // Auto
      setCurrentLevel(-1)
    } else {
      const target = levels[levelIndex]
      if (!target) return
      const hlsLevelIdx = hls.levels.findIndex(
        (l) => l.height === target.height && l.bitrate === target.bitrate,
      )
      if (hlsLevelIdx >= 0) {
        hls.currentLevel = hlsLevelIdx
        setCurrentLevel(levelIndex)
      }
    }
    setQualityMenu(false)
  }

  const levelLabel = (l?: { height: number; bitrate: number }) => {
    if (!l) return ''
    if (l.height > 0) return `${l.height}p`
    if (l.bitrate > 0) return `${Math.round(l.bitrate / 1000)}kbps`
    return 'Source'
  }

  const qualityLabel = (() => {
    if (levels.length === 0) return null
    if (currentLevel === -1) {
      // Auto — show active resolution if known
      return autoHeight ? `Auto ${autoHeight}p` : 'Auto'
    }
    return levelLabel(levels[currentLevel])
  })()

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      switch (e.key) {
        case ' ':
        case 'k':
          e.preventDefault(); togglePlay(); break
        case 'ArrowRight': skip(10); break
        case 'ArrowLeft': skip(-10); break
        case 'f': toggleFullscreen(); break
        case 'm': toggleMute(); break
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [togglePlay, toggleFullscreen])

  const progressPct = duration ? (current / duration) * 100 : 0
  const bufferedPct = duration ? (buffered / duration) * 100 : 0

  return (
    <div
      ref={containerRef}
      className={cn(
        'player-shell relative w-full overflow-hidden group select-none',
        fullscreen ? 'h-screen rounded-none' : 'aspect-video rounded-lg',
      )}
      onMouseMove={poke}
      onMouseLeave={() => playing && !speedMenu && !qualityMenu && setShowControls(false)}
    >
      <video
        ref={videoRef}
        poster={poster}
        playsInline
        className="w-full h-full object-contain bg-background"
        onClick={togglePlay}
        onDoubleClick={toggleFullscreen}
      />

      {/* Loading */}
      {loading && !error && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-background/70 backdrop-blur-sm">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-primary/20 blur-xl" />
            <Loader2 className="relative w-11 h-11 text-primary animate-spin" />
          </div>
          <p className="text-sm text-foreground mt-4 font-semibold">Preparing your lecture…</p>
          <p className="text-xs text-muted-foreground mt-1">Secure adaptive stream</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-background/90 backdrop-blur-md text-center px-6">
          <AlertTriangle className="w-12 h-12 text-rose-400 mb-3" />
          <p className="text-base text-foreground font-bold mb-1">Playback unavailable</p>
          <p className="text-sm text-muted-foreground max-w-sm mb-4">{error}</p>
          {onNext && (
            <button onClick={onNext} className="btn-gold px-4 py-2 rounded-xl text-xs font-bold">
              Next Lecture
            </button>
          )}
        </div>
      )}

      {/* Center play button when paused */}
      {!playing && !loading && !error && (
        <button
          onClick={togglePlay}
            className="absolute inset-0 z-10 flex items-center justify-center bg-background/20 hover:bg-background/10 transition-colors"
          aria-label="Play"
        >
          <div className="player-play-ring animate-player-breathe w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-primary hover:bg-primary/90 flex items-center justify-center hover:scale-105 transition-all">
            <Play className="w-7 h-7 sm:w-9 sm:h-9 text-primary-foreground ml-1" fill="currentColor" />
          </div>
        </button>
      )}

      {/* Title bar */}
      <div
        className={cn(
          'absolute z-20 top-0 left-0 right-0 p-3 sm:p-4 bg-gradient-to-b from-background/90 to-transparent transition-all duration-300',
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none',
        )}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="player-live-dot w-2 h-2 rounded-full bg-theme-green shrink-0" />
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs font-bold uppercase text-primary">Now Playing</p>
            <p className="text-xs sm:text-sm font-semibold text-foreground line-clamp-1 drop-shadow">{title}</p>
          </div>
        </div>
      </div>

      {/* Controls bar */}
      <div
        className={cn(
          'player-overlay absolute z-20 bottom-0 left-0 right-0 px-2.5 sm:px-4 pb-2.5 sm:pb-3 pt-12 transition-all duration-300',
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none',
        )}
      >
        {/* Progress */}
        <div className="relative w-full mb-2.5 group/seek">
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1 group-hover/seek:h-1.5 rounded-full bg-foreground/20 overflow-hidden transition-all">
            <div
              className="absolute h-full bg-foreground/25"
              style={{ width: `${bufferedPct}%` }}
            />
            <div
              className="absolute h-full bg-gradient-to-r from-theme-gold to-primary shadow-[0_0_10px_var(--primary)]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={current}
            onChange={(e) => seek(Number(e.target.value))}
            className="sb-range relative w-full h-4 opacity-0 group-hover/seek:opacity-100 transition-opacity cursor-pointer"
            aria-label="Seek"
          />
        </div>

        <div className="flex items-center gap-0.5 sm:gap-1.5 text-foreground">
          {onPrev && (
            <button onClick={onPrev} className="player-control hidden xs:inline-flex sm:inline-flex" aria-label="Previous" title="Previous lecture">
              <SkipBack className="w-5 h-5" fill="currentColor" />
            </button>
          )}
          <button onClick={() => skip(-10)} className="player-control" aria-label="Back 10s" title="Back 10 seconds">
            <Rewind className="w-5 h-5" />
          </button>
          <button onClick={togglePlay} className="player-control bg-primary text-primary-foreground hover:text-primary-foreground hover:bg-primary/90" aria-label="Play/Pause" title={playing ? 'Pause' : 'Play'}>
            {playing ? <Pause className="w-6 h-6" fill="currentColor" /> : <Play className="w-6 h-6" fill="currentColor" />}
          </button>
          <button onClick={() => skip(10)} className="player-control" aria-label="Forward 10s" title="Forward 10 seconds">
            <FastForward className="w-5 h-5" />
          </button>
          {onNext && (
            <button onClick={onNext} className="player-control hidden sm:inline-flex" aria-label="Next" title="Next lecture">
              <SkipForward className="w-5 h-5" fill="currentColor" />
            </button>
          )}

          {/* Volume */}
          <div className="hidden sm:flex items-center gap-1 ml-1">
            <button onClick={toggleMute} className="player-control" aria-label="Mute" title="Mute">
              {muted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              onChange={(e) => changeVolume(Number(e.target.value))}
              className="sb-range w-14 lg:w-16 cursor-pointer"
              aria-label="Volume"
            />
          </div>

          <span className="text-[10px] sm:text-xs font-bold text-foreground ml-1 tabular-nums whitespace-nowrap">
            {fmt(current)} <span className="text-muted-foreground">/ {fmt(duration)}</span>
          </span>

          <div className="flex-1" />

          {/* Speed */}
          <div className="relative">
            <button
              onClick={() => { setSpeedMenu((v) => !v); setQualityMenu(false) }}
              className="player-control w-auto px-2 text-xs font-bold"
              aria-label="Playback speed"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">{speed}x</span>
            </button>
            {speedMenu && (
              <div className="player-menu absolute bottom-full right-0 mb-2 rounded-lg p-1.5 min-w-[120px] z-50 animate-rise">
                <p className="px-2 py-1 text-premium-label text-muted-foreground">Speed</p>
                {SPEEDS.map((s) => (
                  <button
                    key={s}
                    onClick={() => changeSpeed(s)}
                    className={cn(
                      'block w-full text-left px-2.5 py-2 rounded-md text-xs font-semibold transition-colors',
                      s === speed ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-foreground/10',
                    )}
                  >
                    {s}x{s === 1 && ' (Normal)'}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quality */}
          {levels.length > 0 && (
            <div className="relative">
              <button
                onClick={() => { setQualityMenu((v) => !v); setSpeedMenu(false) }}
                className="player-control w-auto px-2 text-xs font-bold"
                aria-label="Video quality"
              >
                <Gauge className="w-4 h-4" />
                <span className="hidden sm:inline">{qualityLabel}</span>
              </button>
              {qualityMenu && (
                <div className="player-menu absolute bottom-full right-0 mb-2 rounded-lg p-1.5 min-w-[130px] z-50 max-h-64 overflow-y-auto custom-scroll animate-rise">
                  <p className="px-2 py-1 text-premium-label text-muted-foreground">Quality</p>
                  <button
                    onClick={() => changeQuality(-1)}
                    className={cn(
                      'block w-full text-left px-2.5 py-2 rounded-md text-xs font-semibold transition-colors',
                      currentLevel === -1 ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-foreground/10',
                    )}
                  >
                    Auto{autoHeight ? ` (${autoHeight}p)` : ''}
                  </button>
                  {levels.map((l, i) => {
                    const isTop = i === levels.length - 1
                    return (
                      <button
                        key={l.height > 0 ? l.height : `b${l.bitrate}`}
                        onClick={() => changeQuality(i)}
                        className={cn(
                          'block w-full text-left px-2.5 py-2 rounded-md text-xs font-semibold transition-colors',
                          i === currentLevel ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-foreground/10',
                        )}
                      >
                        {levelLabel(l)}{isTop && ' HD'}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          <button onClick={toggleFullscreen} className="player-control" aria-label="Fullscreen" title="Fullscreen">
            {fullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </div>
  )
}
