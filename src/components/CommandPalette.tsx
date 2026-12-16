import { useEffect, useMemo, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { ALL_CAPSULES } from '../content'
import { getLanguageById } from '../registry/languages'

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  onJump: (langId: string, capsuleId: string) => void
}

export function CommandPalette({ open, onClose, onJump }: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (open) {
      setQuery('')
      setTimeout(() => inputRef.current?.focus(), 40)
    }
  }, [open])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return ALL_CAPSULES
    return ALL_CAPSULES.filter((c) => {
      const lang = getLanguageById(c.langId)?.name.toLowerCase() ?? ''
      return (
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        (c.chapter?.toLowerCase().includes(q) ?? false) ||
        c.introducedIn.toLowerCase().includes(q) ||
        lang.includes(q)
      )
    })
  }, [query])

  if (!open) return null

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-[12vh] backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="atlas-glass-strong w-full max-w-lg overflow-hidden rounded-2xl shadow-2xl animate-atlas-enter"
      >
        <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-indigo-300" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索语言、版本号或思想胶囊（如 Java 21、Record、RAII）..."
            className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭"
            className="rounded-lg p-1 text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              未找到匹配的星域胶囊
            </div>
          ) : (
            filtered.map((cap) => {
              const lang = getLanguageById(cap.langId)
              return (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => {
                    onJump(cap.langId, cap.id)
                    onClose()
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition hover:bg-white/[0.06] cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-medium text-white">
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor: lang
                            ? `rgb(${lang.palette.p.join(',')})`
                            : '#818cf8',
                        }}
                      />
                      <span className="truncate">{cap.title}</span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-slate-400">
                      {cap.subtitle}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-slate-500">
                    {cap.chapter ?? lang?.name} · {cap.introducedIn}
                  </span>
                </button>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
