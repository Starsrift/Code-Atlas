import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Cpu,
  Layers,
  Search,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react'
import { ACTIVE_LANGUAGES, getLanguageById } from '../registry/languages'
import { getCapsulesByLanguage } from '../content'
import { CodeBlock } from './CodeBlock'
import { MediaCapsuleDeck } from './MediaCapsuleDeck'

interface AtlasWorkspaceProps {
  langId: string
  capsuleId: string
  onSelectLanguage: (langId: string) => void
  onSelectCapsule: (langId: string, capsuleId: string) => void
  onBackHome: () => void
  onOpenSearch: () => void
}

export function AtlasWorkspace({
  langId,
  capsuleId,
  onSelectLanguage,
  onSelectCapsule,
  onBackHome,
  onOpenSearch,
}: AtlasWorkspaceProps) {
  const language = getLanguageById(langId) ?? ACTIVE_LANGUAGES[0]
  const capsules = useMemo(() => getCapsulesByLanguage(language.id), [language.id])
  const capsule = useMemo(
    () => capsules.find((c) => c.id === capsuleId) ?? capsules[0],
    [capsules, capsuleId],
  )

  const [selectedVersionMap, setSelectedVersionMap] = useState<Record<string, string>>({})
  const [showDesugar, setShowDesugar] = useState(false)
  const [showPhilosophy, setShowPhilosophy] = useState(false)

  const activeVersionId =
    selectedVersionMap[capsule.id] && capsule.snapshots[selectedVersionMap[capsule.id]]
      ? selectedVersionMap[capsule.id]
      : capsule.defaultVersionId

  const snapshot = capsule.snapshots[activeVersionId] ?? Object.values(capsule.snapshots)[0]

  const accentRgb = language.palette.p.join(',')

  const handleVersionChange = (vId: string) => {
    setSelectedVersionMap((prev) => ({ ...prev, [capsule.id]: vId }))
  }

  return (
    <div className="relative min-h-dvh flex flex-col justify-between bg-[#05060a] text-[#eef0f6] animate-atlas-enter">
      {/* Subtle ambient top glow matching active language spectrum (zero distraction) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[340px] opacity-25 blur-3xl transition-all duration-700"
        style={{
          background: `radial-gradient(ellipse 65% 60% at 50% 0%, rgba(${accentRgb}, 0.5), transparent 72%)`,
        }}
      />

      {/* Sticky Minimal Top Header */}
      <header className="sticky top-0 z-20 atlas-glass-strong border-x-0 border-t-0 pt-safe">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 py-3">
          <button
            type="button"
            onClick={onBackHome}
            className="flex min-h-[36px] items-center gap-1.5 font-mono text-xs text-slate-400 transition hover:text-white cursor-pointer shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>宇宙</span>
          </button>

          {/* Extensible Language Switcher */}
          <nav
            aria-label="语言星域切换"
            className="no-scrollbar flex items-center gap-1 overflow-x-auto whitespace-nowrap"
          >
            {ACTIVE_LANGUAGES.map((lang) => {
              const active = lang.id === language.id
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => {
                    setShowDesugar(false)
                    setShowPhilosophy(false)
                    onSelectLanguage(lang.id)
                  }}
                  className={`flex min-h-[34px] items-center gap-1.5 rounded-full px-2.5 sm:px-3.5 py-1 font-mono text-xs transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-950 font-medium'
                      : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: active
                        ? '#05060a'
                        : `rgb(${lang.palette.p.join(',')})`,
                    }}
                  />
                  <span>{lang.name}</span>
                </button>
              )
            })}
          </nav>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="快速探索"
            className="flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-xs text-slate-300 transition hover:border-white/25 hover:text-white cursor-pointer shrink-0"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">⌘K</span>
          </button>
        </div>

        {/* Continuously Updated Syntax-Sugar / Thought Capsule Strip */}
        <div className="border-t border-white/[0.05]">
          <div className="no-scrollbar mx-auto flex w-full max-w-6xl items-center gap-2 overflow-x-auto whitespace-nowrap px-4 sm:px-6 py-2.5">
            {capsules.map((item) => {
              const active = item.id === capsule.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setShowDesugar(false)
                    setShowPhilosophy(false)
                    onSelectCapsule(language.id, item.id)
                  }}
                  className={`flex min-h-[36px] items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs transition cursor-pointer active:scale-95 ${
                    active
                      ? 'border-white/25 bg-white/10 text-white font-medium'
                      : 'border-white/[0.06] bg-transparent text-slate-400 hover:border-white/15 hover:text-slate-200'
                  }`}
                >
                  <span>{item.title}</span>
                  <span className="font-mono text-[11px] text-slate-500">
                    {item.introducedIn}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </header>

      {/* Main Breathable Content Stage (Desktop / iPad Landscape / Foldable = 2-Col; Phone = Clean Flow) */}
      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 py-7 sm:py-10 pb-safe space-y-6">
        {/* Capsule Headline + One-Line Essence */}
        <section className="max-w-3xl space-y-2.5">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-slate-400">
            <span style={{ color: `rgb(${accentRgb})` }}>{language.name}</span>
            <span className="opacity-30">·</span>
            <span>{capsule.category}</span>
            <span className="opacity-30">·</span>
            <span>{capsule.introducedIn}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-light tracking-tight text-white">
            {capsule.title}
          </h1>
          <p className="text-sm leading-relaxed text-slate-400">{capsule.essence}</p>
        </section>

        {/* Simulated Compiler Environment Version Timeline (Zero IDE, Pure Click-to-Compare) */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Cpu className="h-3.5 w-3.5" style={{ color: `rgb(${accentRgb})` }} />
            <span>模拟环境版本：</span>
          </div>

          <div
            role="tablist"
            aria-label="模拟编译环境版本切换"
            className="no-scrollbar flex flex-1 sm:flex-initial items-center gap-1.5 overflow-x-auto whitespace-nowrap"
          >
            {capsule.versionIds.map((vId) => {
              const snap = capsule.snapshots[vId]
              if (!snap) return null
              const active = vId === activeVersionId
              return (
                <button
                  key={vId}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleVersionChange(vId)}
                  className={`flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors duration-150 cursor-pointer active:scale-95 ${
                    active
                      ? 'border-white/30 bg-white/12 text-white font-medium shadow-sm'
                      : 'border-white/[0.06] bg-transparent text-slate-400 hover:border-white/15 hover:text-slate-200'
                  }`}
                >
                  <span>{snap.label}</span>
                  <span className="text-[11px] opacity-55">{snap.year}</span>
                </button>
              )
            })}
          </div>
        </section>

        {/* Two-Column Gallery Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column (7 cols): Code Evolution + Compiler Desugar X-Ray + Minimal Output */}
          <section className="lg:col-span-7 space-y-4 min-w-0">
            <div className="atlas-glass rounded-2xl p-4 sm:p-5 space-y-4">
              {/* Card Header: Status Badge + Desugar Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-medium text-white">
                    {snapshot.label}
                  </span>
                  {snapshot.statusBadge && (
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-slate-300">
                      {snapshot.statusBadge}
                    </span>
                  )}
                </div>

                {/* 1-Tap Switch: Code vs Compiler Desugaring X-Ray */}
                <div className="flex items-center gap-1 rounded-full border border-white/[0.08] bg-black/30 p-0.5 font-mono text-xs">
                  <button
                    type="button"
                    onClick={() => setShowDesugar(false)}
                    className={`rounded-full px-3 py-1 transition cursor-pointer ${
                      !showDesugar
                        ? 'bg-white/12 text-white'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    代码演进
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDesugar(true)}
                    className={`flex items-center gap-1 rounded-full px-3 py-1 transition cursor-pointer ${
                      showDesugar
                        ? 'bg-indigo-500/25 text-indigo-200'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    <Layers className="h-3 w-3" />
                    <span>透视脱糖</span>
                  </button>
                </div>
              </div>

              {/* Snapshot 1-Line Summary */}
              <p className="text-xs leading-relaxed text-slate-400">
                {showDesugar ? snapshot.desugarNote : snapshot.summary}
              </p>

              {/* Crisp Syntax-Highlighted Read-Only Code */}
              {showDesugar ? (
                <div className="space-y-2">
                  <div className="font-mono text-[11px] text-indigo-300/90">
                    {snapshot.desugarTitle}
                  </div>
                  <CodeBlock
                    code={snapshot.desugarCode}
                    langId={language.id}
                    tone="desugar"
                  />
                </div>
              ) : (
                <CodeBlock code={snapshot.code} langId={language.id} />
              )}

              {/* Ultra-Compact Simulated Runtime Readout (Not a giant terminal!) */}
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
                  <span className="shrink-0">模拟运行输出</span>
                  <span className="text-right text-slate-400/80">
                    {snapshot.compilerNote}
                  </span>
                </div>
                <div className="no-scrollbar overflow-x-auto space-y-1">
                  {snapshot.simOutput.map((line, i) => (
                    <div
                      key={i}
                      className="font-mono text-xs text-emerald-300/90 whitespace-nowrap"
                    >
                      › {line}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Progressive Disclosure: Philosophy & Cross-Language Resonance (Quiet by default) */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setShowPhilosophy((v) => !v)}
                className="atlas-glass flex w-full items-center justify-between rounded-xl px-4 py-3 text-xs text-slate-300 transition hover:border-white/20 hover:text-white cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
                  <span>延伸思辨 · 这一演进背后的哲学沉淀</span>
                </span>
                {showPhilosophy ? (
                  <ChevronUp className="h-4 w-4 text-slate-500" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-500" />
                )}
              </button>

              {showPhilosophy && (
                <div className="atlas-glass rounded-xl p-4 space-y-3 animate-atlas-enter">
                  <ul className="space-y-2.5 text-xs leading-relaxed text-slate-300">
                    {capsule.philosophy.map((point, idx) => (
                      <li key={idx} className="flex gap-2.5">
                        <span className="font-mono text-slate-500">0{idx + 1}</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  {capsule.resonance && capsule.resonance.length > 0 && (
                    <div className="border-t border-white/[0.07] pt-3 space-y-2">
                      <div className="font-mono text-[11px] text-slate-500">
                        跨语言思想共鸣
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {capsule.resonance.map((res) => (
                          <button
                            key={res.capsuleId}
                            type="button"
                            onClick={() => {
                              setShowDesugar(false)
                              setShowPhilosophy(false)
                              onSelectCapsule(res.langId, res.capsuleId)
                            }}
                            className="flex flex-col items-start rounded-lg border border-white/[0.08] bg-white/[0.02] p-2.5 text-left transition hover:border-white/25 hover:bg-white/[0.05] cursor-pointer"
                          >
                            <div className="flex w-full items-center justify-between text-xs font-medium text-slate-200">
                              <span>{res.label}</span>
                              <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                            </div>
                            <span className="mt-1 text-[11px] text-slate-400">
                              {res.note}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Right Column (5 cols): Multimodal Micro-Capsule Deck (HTML / MP3 / MP4) */}
          <aside className="lg:col-span-5 min-w-0">
            <MediaCapsuleDeck
              capsuleId={capsule.id}
              versionId={activeVersionId}
              media={capsule.media}
            />
          </aside>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 sm:px-6 py-4 font-mono text-[11px] text-slate-600">
        <span>Code Atlas · 纯模拟思想空间</span>
        <span>无需敲代码 · 轻点即悟</span>
      </footer>
    </div>
  )
}
