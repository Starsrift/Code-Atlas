import { useEffect, useRef, useState } from 'react'
import { Headphones, Play, Pause, Square, Sparkles, Film, FileText } from 'lucide-react'
import type { CapsuleMedia } from '../types/atlas'
import { InteractiveDemo } from './InteractiveDemos'

interface MediaCapsuleDeckProps {
  capsuleId: string
  versionId: string
  media: CapsuleMedia
}

type MediaTab = 'html' | 'audio' | 'video'

export function MediaCapsuleDeck({
  capsuleId,
  versionId,
  media,
}: MediaCapsuleDeckProps) {
  const [tab, setTab] = useState<MediaTab>('html')
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [speechRate, setSpeechRate] = useState(1.0)
  const [showTranscript, setShowTranscript] = useState(true)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  // Clean up voice narration when switching capsule or unmounting
  useEffect(() => {
    stopVoice()
    return () => stopVoice()
  }, [capsuleId])

  function stopVoice() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
    setIsSpeaking(false)
  }

  function toggleVoice() {
    if (media.audioSrc && audioRef.current) {
      if (isSpeaking) {
        audioRef.current.pause()
        setIsSpeaking(false)
      } else {
        audioRef.current.playbackRate = speechRate
        void audioRef.current.play()
        setIsSpeaking(true)
      }
      return
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
      return
    }

    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(media.audioScript)
    utter.lang = 'zh-CN'
    utter.rate = speechRate
    utter.onend = () => setIsSpeaking(false)
    utter.onerror = () => setIsSpeaking(false)
    setIsSpeaking(true)
    window.speechSynthesis.speak(utter)
  }

  const tabs: Array<{ id: MediaTab; label: string; icon: typeof Sparkles }> = [
    { id: 'html', label: '交互演示', icon: Sparkles },
    { id: 'audio', label: '语音导览', icon: Headphones },
    { id: 'video', label: '微视频', icon: Film },
  ]

  return (
    <div className="atlas-glass rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-4">
      {/* Compact Multimodal Tab Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
        <div className="flex items-center gap-1 rounded-full bg-white/[0.03] p-1 border border-white/[0.06]">
          {tabs.map((t) => {
            const Icon = t.icon
            const active = tab === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'bg-white/12 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            )
          })}
        </div>
        <span className="font-mono text-[11px] text-slate-500">
          {tab === 'html' ? 'HTML 微演示' : tab === 'audio' ? `MP3 · ${media.audioDuration}` : 'MP4 胶囊'}
        </span>
      </div>

      {/* Tab 1: Interactive HTML Micro-Demo */}
      {tab === 'html' && (
        <div className="min-h-[220px]">
          {media.htmlSrc ? (
            <iframe
              src={media.htmlSrc}
              title="HTML Micro Demo"
              className="h-[320px] w-full rounded-xl border border-white/10 bg-black/40"
            />
          ) : (
            <InteractiveDemo demoId={media.demoId} versionId={versionId} />
          )}
        </div>
      )}

      {/* Tab 2: Museum Audio Guide (Real MP3 or Built-in Speech Synthesis) */}
      {tab === 'audio' && (
        <div className="space-y-4">
          {media.audioSrc && (
            <audio
              ref={audioRef}
              src={media.audioSrc}
              onEnded={() => setIsSpeaking(false)}
              className="hidden"
            />
          )}

          <div className="rounded-xl border border-white/10 bg-black/40 p-4 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={toggleVoice}
                  aria-label={isSpeaking ? '暂停语音导览' : '播放语音导览'}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-500/25 border border-indigo-400/50 text-white hover:bg-indigo-500/35 active:scale-95 transition cursor-pointer"
                >
                  {isSpeaking ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" />}
                </button>
                <div>
                  <div className="text-xs font-medium text-white">
                    {media.audioSrc ? '本地 MP3 导览音频' : '美术馆级语音导览（内置模拟朗读）'}
                  </div>
                  <div className="font-mono text-[11px] text-slate-400 mt-0.5">
                    {isSpeaking ? '正在娓娓道来...' : `预计 ${media.audioDuration} · 闭眼听思想`}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSpeechRate((r) => (r === 1 ? 1.25 : 1))}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-slate-300 hover:text-white cursor-pointer"
                >
                  {speechRate}x
                </button>
                {isSpeaking && (
                  <button
                    type="button"
                    onClick={stopVoice}
                    aria-label="停止播放"
                    className="rounded-full border border-white/10 bg-white/[0.04] p-1.5 text-slate-300 hover:text-white cursor-pointer"
                  >
                    <Square className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Minimalist Animated Waveform */}
            <div className="flex h-8 items-end justify-center gap-1 px-2">
              {Array.from({ length: 24 }).map((_, i) => (
                <span
                  key={i}
                  className={`w-1 rounded-full bg-indigo-400/70 transition-all ${
                    isSpeaking ? 'wave-bar h-7' : 'h-2 opacity-35'
                  }`}
                  style={
                    isSpeaking
                      ? { animationDelay: `${(i % 7) * 0.12}s` }
                      : undefined
                  }
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setShowTranscript((v) => !v)}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>{showTranscript ? '隐藏导览文稿' : '展开导览文稿'}</span>
            </button>
            {showTranscript && (
              <p className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 text-xs leading-relaxed text-slate-300">
                {media.audioScript}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Short Video (MP4 Drop-in Slot) */}
      {tab === 'video' && (
        <div className="space-y-3">
          {media.videoSrc ? (
            <video
              controls
              playsInline
              className="w-full rounded-xl border border-white/10 bg-black"
              src={media.videoSrc}
            />
          ) : (
            <div className="flex min-h-[210px] flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-black/30 p-6 text-center space-y-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300">
                <Film className="h-4 w-4" />
              </div>
              <div className="text-xs font-medium text-slate-200">
                {media.videoCaption ?? '极简 MP4 微视频插槽已就绪'}
              </div>
              <p className="max-w-xs text-[12px] leading-relaxed text-slate-500">
                后续只需将录好的 30~60 秒 <code className="text-slate-300">.mp4</code> 放进{' '}
                <code className="text-slate-300">public/media/</code> 并在内容配置里填入{' '}
                <code className="text-slate-300">videoSrc</code>，即可在 iPad / 手机上丝滑直播。
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
