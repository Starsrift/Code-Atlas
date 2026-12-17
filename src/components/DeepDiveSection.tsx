import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  BookMarked,
  CheckCircle2,
  Compass,
  HelpCircle,
  LayoutList,
  Table2,
  XCircle,
} from 'lucide-react'
import type { CapsuleDeepDive } from '../types/atlas'
import { CodeBlock } from './CodeBlock'

interface DeepDiveSectionProps {
  capsuleId: string
  langId: string
  accentRgb: string
  deep: CapsuleDeepDive
}

type DeepTab = 'units' | 'pitfalls' | 'matrix' | 'qa'

export function DeepDiveSection({
  capsuleId,
  langId,
  accentRgb,
  deep,
}: DeepDiveSectionProps) {
  const [activeTab, setActiveTab] = useState<DeepTab>('units')
  const [selectedUnitIdx, setSelectedUnitIdx] = useState(0)
  const [expandAllUnits, setExpandAllUnits] = useState(false)

  // Reset unit index gracefully when switching to another capsule
  useEffect(() => {
    setSelectedUnitIdx(0)
    setActiveTab('units')
  }, [capsuleId])

  const allTabs: Array<{
    id: DeepTab
    label: string
    count?: number
    icon: typeof BookMarked
    visible: boolean
  }> = [
    {
      id: 'units',
      label: '核心专题精讲',
      count: deep.units.length,
      icon: BookMarked,
      visible: deep.units.length > 0,
    },
    {
      id: 'pitfalls',
      label: '高频避坑红线',
      count: deep.pitfalls.length,
      icon: AlertTriangle,
      visible: deep.pitfalls.length > 0,
    },
    {
      id: 'matrix',
      label: '速查对照表',
      icon: Table2,
      visible: Boolean(deep.matrix),
    },
    {
      id: 'qa',
      label: '深度思辨 Q&A',
      count: deep.deepQA.length,
      icon: HelpCircle,
      visible: deep.deepQA.length > 0,
    },
  ]
  const tabs = allTabs.filter((t) => t.visible)

  const currentUnit = deep.units[selectedUnitIdx] ?? deep.units[0]

  return (
    <section className="space-y-4 pt-3 border-t border-white/[0.07]">
      {/* Section Header + Clean Segmented Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto whitespace-nowrap">
          {tabs.map((t) => {
            const Icon = t.icon
            const active = activeTab === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs transition-colors duration-150 cursor-pointer active:scale-95 ${
                  active
                    ? 'border-white/25 bg-white/12 text-white font-medium'
                    : 'border-white/[0.06] bg-white/[0.02] text-slate-400 hover:border-white/15 hover:text-slate-200'
                }`}
              >
                <Icon
                  className="h-3.5 w-3.5"
                  style={active ? { color: `rgb(${accentRgb})` } : undefined}
                />
                <span>{t.label}</span>
                {typeof t.count === 'number' && (
                  <span className="font-mono text-[11px] opacity-60">{t.count}</span>
                )}
              </button>
            )
          })}
        </div>

        {activeTab === 'units' && deep.units.length > 1 && (
          <button
            type="button"
            onClick={() => setExpandAllUnits((v) => !v)}
            className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 font-mono text-[11px] text-slate-400 transition hover:border-white/20 hover:text-white cursor-pointer shrink-0"
          >
            <LayoutList className="h-3.5 w-3.5" />
            <span>{expandAllUnits ? '切换为聚焦单卡' : '平铺阅读全专题'}</span>
          </button>
        )}
      </div>

      {/* TAB 1: CORE CONCEPT UNITS */}
      {activeTab === 'units' && (
        <div className="space-y-4">
          {!expandAllUnits && deep.units.length > 1 && (
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto whitespace-nowrap">
              {deep.units.map((u, idx) => {
                const active = idx === selectedUnitIdx
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setSelectedUnitIdx(idx)}
                    className={`flex min-h-[34px] items-center gap-2 rounded-xl border px-3 py-1.5 text-xs transition-colors duration-150 cursor-pointer ${
                      active
                        ? 'border-white/25 bg-white/[0.09] text-white font-medium'
                        : 'border-white/[0.06] bg-transparent text-slate-400 hover:border-white/15 hover:text-slate-200'
                    }`}
                  >
                    <span>{u.title}</span>
                  </button>
                )
              })}
            </div>
          )}

          <div className="space-y-4">
            {(expandAllUnits ? deep.units : [currentUnit]).map((unit) => (
              <article
                key={unit.id}
                className="atlas-glass rounded-2xl p-4 sm:p-6 space-y-4 animate-atlas-enter"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base sm:text-lg font-medium tracking-tight text-white">
                    {unit.title}
                  </h2>
                  <span
                    className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px]"
                    style={{ color: `rgb(${accentRgb})` }}
                  >
                    {unit.tag}
                  </span>
                </div>

                <p className="text-xs sm:text-[13.5px] leading-[1.85] text-slate-300">
                  {unit.explanation}
                </p>

                <CodeBlock code={unit.code} langId={langId} />

                {unit.output && (
                  <div className="no-scrollbar overflow-x-auto rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2 font-mono text-xs text-emerald-300/90 whitespace-nowrap">
                    › {unit.output}
                  </div>
                )}

                <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-3 text-xs leading-relaxed text-slate-200">
                  <Compass
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: `rgb(${accentRgb})` }}
                  />
                  <div>
                    <span className="font-medium text-white">核心洞察：</span>
                    <span className="text-slate-300">{unit.takeaway}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: PITFALLS & RED LINES */}
      {activeTab === 'pitfalls' && (
        <div className="space-y-4 animate-atlas-enter">
          {deep.pitfalls.map((pf, idx) => (
            <div
              key={idx}
              className="atlas-glass rounded-2xl p-4 sm:p-5 space-y-3.5"
            >
              <div className="flex items-center gap-2 text-sm font-medium text-white">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                <span>{pf.title}</span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] text-rose-300">
                    <XCircle className="h-3.5 w-3.5" />
                    <span>常见踩坑写法</span>
                  </div>
                  <div className="rounded-xl border border-rose-500/25 bg-rose-950/15 p-3 font-mono text-xs leading-relaxed text-rose-100/90 overflow-x-auto whitespace-pre">
                    {pf.badCode}
                  </div>
                </div>

                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>工业级正确范式</span>
                  </div>
                  <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/15 p-3 font-mono text-xs leading-relaxed text-emerald-100/90 overflow-x-auto whitespace-pre">
                    {pf.goodCode}
                  </div>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-slate-400">
                <span className="font-medium text-slate-200">底层根因：</span>
                {pf.reason}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: HIGH-DENSITY REFERENCE MATRIX */}
      {activeTab === 'matrix' && deep.matrix && (
        <div className="atlas-glass rounded-2xl p-4 sm:p-5 space-y-3.5 animate-atlas-enter">
          <div className="text-sm font-medium text-white">{deep.matrix.title}</div>
          <div className="overflow-x-auto rounded-xl border border-white/[0.07]">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] bg-white/[0.03] text-slate-300">
                  {deep.matrix.columns.map((col) => (
                    <th key={col} className="px-3.5 py-2.5 font-medium whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {deep.matrix.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-white/[0.025] transition-colors">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-3.5 py-2.5 leading-relaxed ${
                          cIdx === 0
                            ? 'font-mono font-medium text-white whitespace-nowrap'
                            : 'text-slate-300'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: DEEP ARCHITECTURAL Q&A */}
      {activeTab === 'qa' && (
        <div className="space-y-3 animate-atlas-enter">
          {deep.deepQA.map((item, idx) => (
            <div
              key={idx}
              className="atlas-glass rounded-2xl p-4 sm:p-5 space-y-2.5"
            >
              <div className="flex items-start gap-2.5 text-sm font-medium text-white">
                <span
                  className="font-mono text-xs pt-0.5 shrink-0"
                  style={{ color: `rgb(${accentRgb})` }}
                >
                  Q{idx + 1}
                </span>
                <span>{item.question}</span>
              </div>
              <p className="pl-6 text-xs sm:text-[13.5px] leading-[1.85] text-slate-300">
                {item.answer}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
