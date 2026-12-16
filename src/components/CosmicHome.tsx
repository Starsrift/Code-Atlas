import { useState } from 'react'
import { ArrowRight, Search } from 'lucide-react'
import { LANGUAGES } from '../registry/languages'
import { CosmosCanvas, DEFAULT_COSMOS_PALETTE } from '../cosmos/CosmosCanvas'
import type { LanguageMeta, SpectralPalette } from '../types/atlas'

interface CosmicHomeProps {
  onEnterLanguage: (langId: string) => void
  onOpenSearch: () => void
}

const DEFAULT_WHISPER =
  '当生成语法变得唾手可得，真正值得留存的，是藏在不同编程语言背后的思考方式与秩序之美。'

export function CosmicHome({ onEnterLanguage, onOpenSearch }: CosmicHomeProps) {
  const [palette, setPalette] = useState<SpectralPalette>(DEFAULT_COSMOS_PALETTE)
  const [whisper, setWhisper] = useState(DEFAULT_WHISPER)
  const [rippleSeed, setRippleSeed] = useState(0)
  const [previewedLang, setPreviewedLang] = useState<LanguageMeta | null>(null)

  const focusLang = (lang: LanguageMeta) => {
    setPalette(lang.palette)
    setWhisper(lang.whisper)
    setPreviewedLang(lang)
    setRippleSeed((n) => n + 1)
  }

  const resetFocus = () => {
    setPalette(DEFAULT_COSMOS_PALETTE)
    setWhisper(DEFAULT_WHISPER)
    setPreviewedLang(null)
  }

  const handleStarClick = (lang: LanguageMeta) => {
    if (lang.active) {
      onEnterLanguage(lang.id)
    } else {
      focusLang(lang)
    }
  }

  const activeCount = LANGUAGES.filter((l) => l.active).length

  return (
    <div className="relative flex min-h-dvh flex-col justify-between overflow-hidden px-5 sm:px-10 pt-safe pb-safe animate-atlas-enter">
      {/* Live 60fps Generative Cosmos */}
      <CosmosCanvas targetPalette={palette} rippleSeed={rippleSeed} />

      {/* Whisper-Quiet Top Bar (2 minimal anchors only) */}
      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between py-2">
        <div className="flex items-center gap-2.5 font-mono text-xs tracking-[0.22em] uppercase text-slate-400">
          <span
            className="h-2 w-2 rounded-full transition-colors duration-500"
            style={{ backgroundColor: `rgb(${palette.p.join(',')})` }}
          />
          <span className="text-slate-200">Code Atlas</span>
        </div>

        <button
          type="button"
          onClick={onOpenSearch}
          className="atlas-glass flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-mono text-slate-300 transition hover:border-white/25 hover:text-white active:scale-95 cursor-pointer"
        >
          <Search className="h-3.5 w-3.5 text-indigo-300" />
          <span className="hidden sm:inline">探索星图</span>
          <span className="text-slate-500">⌘K</span>
        </button>
      </header>

      {/* Open Cosmic Center: Pure Art + Restrained Editorial Typography + 1 Entry */}
      <main className="relative z-10 mx-auto my-auto flex w-full max-w-2xl flex-col items-center py-12 text-center space-y-7">
        <p className="font-mono text-xs tracking-[0.26em] uppercase text-slate-400/90">
          An Observatory of Computing Thought
        </p>

        <h1 className="text-3xl sm:text-5xl md:text-[54px] font-light tracking-tight text-white leading-[1.22]">
          代码之外，
          <br />
          是人类数十年的思维沉淀
        </h1>

        <p className="min-h-[44px] max-w-lg text-xs sm:text-sm leading-relaxed text-slate-300/85 transition-opacity duration-500 px-2">
          {whisper}
        </p>

        <div className="pt-2">
          <button
            type="button"
            onClick={() => onEnterLanguage(previewedLang?.active ? previewedLang.id : 'java')}
            className="atlas-glass group flex items-center gap-3 rounded-full px-7 py-3.5 text-sm font-light tracking-wide text-white transition-all duration-300 hover:border-white/30 hover:bg-white/[0.08] active:scale-95 cursor-pointer"
          >
            <span>
              {previewedLang?.active
                ? `进入 ${previewedLang.name} 思想星域`
                : '步入思想星图'}
            </span>
            <ArrowRight className="h-4 w-4 text-indigo-300 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>
      </main>

      {/* Infinitely Extensible Floating Star-Horizon (Desktop + iPad + Foldable + Phone) */}
      <footer className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center space-y-3 pb-1">
        <div
          onMouseLeave={resetFocus}
          className="horizon-strip atlas-glass no-scrollbar flex max-w-full items-center gap-1 sm:gap-1.5 overflow-x-auto whitespace-nowrap rounded-full px-3 sm:px-5 py-2"
        >
          {LANGUAGES.map((lang, idx) => (
            <div key={lang.id} className="flex items-center">
              {idx === activeCount && (
                <span className="mx-1.5 select-none text-xs text-white/15">|</span>
              )}
              <button
                type="button"
                onMouseEnter={() => focusLang(lang)}
                onFocus={() => focusLang(lang)}
                onClick={() => handleStarClick(lang)}
                className={`star-node flex min-h-[36px] items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-xs transition-all cursor-pointer active:scale-95 ${
                  lang.active
                    ? 'text-slate-100 hover:bg-white/[0.07]'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: lang.active
                      ? `rgb(${lang.palette.p.join(',')})`
                      : 'rgba(148, 163, 184, 0.4)',
                  }}
                />
                <span>{lang.name}</span>
              </button>
            </div>
          ))}
          <span className="select-none px-2 font-mono text-xs text-slate-600">+ ∞</span>
        </div>

        <p className="font-mono text-[11px] tracking-wider text-slate-500">
          全设备纯前端模拟 · 轻触星域进入 · 持续生长中
        </p>
      </footer>
    </div>
  )
}
