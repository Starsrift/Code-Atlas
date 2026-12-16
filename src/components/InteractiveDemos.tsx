import { useState } from 'react'

interface InteractiveDemoProps {
  demoId?: string
  versionId: string
}

/**
 * Pure frontend, touch-friendly HTML interactive micro-demos.
 * Zero typing required — tap & explore the underlying computing idea in seconds.
 */
export function InteractiveDemo({ demoId, versionId }: InteractiveDemoProps) {
  switch (demoId) {
    case 'java-record-demo':
      return <JavaRecordDemo versionId={versionId} />
    case 'java-switch-demo':
      return <JavaSwitchDemo />
    case 'java-vthread-demo':
      return <JavaVThreadDemo />
    case 'java-textblock-demo':
      return <JavaTextBlockDemo />
    case 'py-eventloop-demo':
      return <PyEventLoopDemo />
    case 'cpp-raii-demo':
      return <CppRaiiDemo />
    case 'cpp-view-demo':
      return <CppViewDemo />
    case 'c-alignment-demo':
      return <CAlignmentDemo />
    default:
      return <JavaRecordDemo versionId={versionId} />
  }
}

/* 1. Java Record Compression Visualizer */
function JavaRecordDemo({ versionId }: { versionId: string }) {
  const [compressed, setCompressed] = useState(versionId !== 'java8')

  const parts = [
    { name: 'private final 字段', legacy: '手写维护', modern: '编译器自动锁定不可变' },
    { name: '全参构造器', legacy: '手写赋值', modern: '自动生成 + 紧凑校验' },
    { name: '访问器 name()', legacy: '手写 getter', modern: '自动合成零噪音访问器' },
    { name: 'equals / hashCode', legacy: '极易漏改字段', modern: 'invokedynamic 自动对齐' },
    { name: 'toString()', legacy: '手工拼接', modern: '结构化透明输出' },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-slate-400">轻触切换：观察编译器如何将样板压缩为透明晶体</span>
        <button
          type="button"
          onClick={() => setCompressed((v) => !v)}
          className="shrink-0 whitespace-nowrap rounded-full border border-sky-400/35 bg-sky-500/15 px-3.5 py-1.5 text-xs font-medium text-sky-200 transition hover:bg-sky-500/25 active:scale-95 cursor-pointer"
        >
          {compressed ? '展开 Java 8 原始样板 (34 行)' : '一键折叠为 Record (1 行)'}
        </button>
      </div>

      <div className="rounded-xl border border-white/10 bg-black/35 p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <span className={`min-w-0 break-all ${compressed ? 'text-sky-300' : 'text-amber-300'}`}>
            {compressed
              ? 'record StarPoint(String name, double ly) {}'
              : 'public final class StarPoint { ... 34 lines ... }'}
          </span>
          <span className="shrink-0 whitespace-nowrap rounded-full bg-white/5 px-2.5 py-0.5 text-[11px] text-slate-400">
            {compressed ? '1 行声明' : '5 块人工样板'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 pt-1">
          {parts.map((p) => (
            <div
              key={p.name}
              className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg border px-3 py-2 text-xs transition-all duration-200 ${
                compressed
                  ? 'border-sky-400/20 bg-sky-500/[0.06] text-slate-200'
                  : 'border-amber-400/20 bg-amber-500/[0.06] text-slate-300'
              }`}
            >
              <span className="font-mono text-[12px] shrink-0">{p.name}</span>
              <span className={compressed ? 'text-sky-300' : 'text-amber-300'}>
                {compressed ? `✓ ${p.modern}` : `⚠ ${p.legacy}`}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* 2. Switch / Pattern Matching Signal Router */
function JavaSwitchDemo() {
  const signals = [
    { id: 'null', label: 'null', match: 0, output: '静默虚空（原生接管，不再抛 NPE）' },
    { id: 'hz', label: '1420 (Integer)', match: 1, output: '高频脉冲 1420Hz（命中 when hz > 1000 守卫）' },
    { id: 'str', label: '"Pulsar"', match: 2, output: '星际文本: Pulsar（自动解绑为 String msg）' },
    { id: 'other', label: '3.14 (Double)', match: 3, output: '未定义信号（完备性兜底，绝不漏穿透）' },
  ]
  const branches = [
    'case null -> "静默虚空"',
    'case Integer hz when hz > 1000 -> "高频脉冲"',
    'case String msg -> "星际文本"',
    'default -> "未定义信号"',
  ]
  const [selected, setSelected] = useState(1)
  const active = signals[selected]

  return (
    <div className="space-y-4">
      <div className="text-xs text-slate-400">点击任意输入信号，观察模式匹配如何零穿透精准落位：</div>
      <div className="flex flex-wrap gap-2">
        {signals.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSelected(idx)}
            className={`rounded-full border px-3.5 py-1.5 font-mono text-xs transition cursor-pointer active:scale-95 ${
              selected === idx
                ? 'border-sky-400/60 bg-sky-500/20 text-white'
                : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-200'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="space-y-1.5 rounded-xl border border-white/10 bg-black/35 p-3.5 font-mono text-xs">
        {branches.map((b, idx) => {
          const hit = idx === active.match
          return (
            <div
              key={b}
              className={`rounded-lg border px-3 py-2 transition-all duration-300 ${
                hit
                  ? 'border-sky-400/50 bg-sky-500/15 text-sky-100 translate-x-1'
                  : 'border-transparent text-slate-500'
              }`}
            >
              {hit ? '▶ ' : '  '}
              {b}
            </div>
          )
        })}
      </div>

      <div className="rounded-lg border border-emerald-400/20 bg-emerald-500/[0.07] px-3.5 py-2.5 text-xs text-emerald-200">
        返回结果：{active.output}
      </div>
    </div>
  )
}

/* 3. Java 21 Virtual Threads Mounting Visualizer */
function JavaVThreadDemo() {
  const [step, setStep] = useState(0)
  const states = [
    {
      title: 'Step 1 · 挂载执行（Mount）',
      carrier: 'VT #1 正在载体线程 CPU-0 上全速运算',
      waiting: ['VT #2 等待中', 'VT #3 等待中'],
      desc: '普通顺序代码执行时，虚拟线程临时借用一条操作系统载体线程。',
    },
    {
      title: 'Step 2 · 遭遇网络 I/O 自动卸载（Unmount）',
      carrier: 'VT #1 自动卸载回堆内存 → CPU-0 瞬间释放！',
      waiting: ['VT #1 (等待 HTTP 200ms)', 'VT #2 就绪', 'VT #3 就绪'],
      desc: '不再让昂贵的 OS 线程原地傻等，JVM 将 VT #1 的轻量栈帧收进堆里。',
    },
    {
      title: 'Step 3 · 毫秒切换服务下一任务',
      carrier: 'VT #2 无缝挂载到 CPU-0 继续跑！',
      waiting: ['VT #1 (I/O 返回中...)', 'VT #3 排队就绪'],
      desc: '一条载体线程像接力舞台，轻松承载成千上万个并发虚拟线程。',
    },
  ]
  const cur = states[step]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-slate-400">轻触单步：看清虚拟线程如何优雅「借用与归还」CPU</span>
        <button
          type="button"
          onClick={() => setStep((s) => (s + 1) % states.length)}
          className="rounded-full border border-sky-400/40 bg-sky-500/15 px-3.5 py-1.5 text-xs font-medium text-sky-200 hover:bg-sky-500/25 active:scale-95 cursor-pointer"
        >
          下一步推演 ({step + 1}/3) →
        </button>
      </div>

      <div className="rounded-xl border border-white/10 bg-black/35 p-4 space-y-3">
        <div className="text-xs font-medium text-sky-300">{cur.title}</div>
        <div className="rounded-lg border border-sky-400/35 bg-sky-500/10 p-3 font-mono text-xs text-white">
          <div className="text-[11px] text-sky-300/80 mb-1">OS 载体线程（Carrier Thread · 稀缺）</div>
          <div>{cur.carrier}</div>
        </div>
        <div className="flex flex-wrap gap-2">
          {cur.waiting.map((w) => (
            <span
              key={w}
              className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-slate-300"
            >
              {w}
            </span>
          ))}
        </div>
        <p className="text-xs leading-relaxed text-slate-400">{cur.desc}</p>
      </div>
    </div>
  )
}

/* 4. Java Text Blocks Indentation Strip Ruler */
function JavaTextBlockDemo() {
  const [indentShift, setIndentShift] = useState(0)
  const pad = ' '.repeat(indentShift)
  const preview = `${pad}{\n${pad}  "atlas": "Code Atlas",\n${pad}  "clear": true\n${pad}}`

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="text-slate-400">拖动结束三引号标尺，观察编译期保留缩进：</span>
        <span className="font-mono text-sky-300">保留 {indentShift} 格前导空格</span>
      </div>
      <input
        type="range"
        min={0}
        max={6}
        step={2}
        value={indentShift}
        onChange={(e) => setIndentShift(Number(e.target.value))}
        className="w-full accent-sky-400 cursor-pointer"
      />
      <pre className="rounded-xl border border-white/10 bg-black/40 p-3.5 font-mono text-xs leading-relaxed text-emerald-200/95 overflow-x-auto">
        {preview}
      </pre>
      <p className="text-xs text-slate-400">
        编译期按结束 <code className="text-slate-200">"""</code> 的位置统一裁掉左侧公共空白，零运行开销。
      </p>
    </div>
  )
}

/* 5. Python Asyncio Event Loop Demo */
function PyEventLoopDemo() {
  const [blocking, setBlocking] = useState(false)
  const [tick, setTick] = useState(0)
  const order = ['协程 A (await 网络)', '协程 B (await 读库)', '协程 C (处理响应)']

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setBlocking(false)
              setTick((t) => (t + 1) % 3)
            }}
            className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs text-emerald-200 cursor-pointer active:scale-95"
          >
            正常 await 轮转 →
          </button>
          <button
            type="button"
            onClick={() => setBlocking((b) => !b)}
            className={`rounded-full border px-3 py-1.5 text-xs cursor-pointer active:scale-95 ${
              blocking
                ? 'border-rose-400/60 bg-rose-500/20 text-rose-200'
                : 'border-white/10 bg-white/[0.04] text-slate-300'
            }`}
          >
            {blocking ? '解除阻塞' : '模拟误调 requests.get'}
          </button>
        </div>
      </div>

      <div className="space-y-2 rounded-xl border border-white/10 bg-black/35 p-3.5 font-mono text-xs">
        {order.map((label, i) => {
          const active = blocking ? i === 0 : i === tick
          return (
            <div
              key={label}
              className={`flex items-center justify-between rounded-lg border px-3 py-2 transition-all ${
                blocking && i === 0
                  ? 'border-rose-400/50 bg-rose-500/15 text-rose-200'
                  : active
                    ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-100'
                    : 'border-white/5 text-slate-500'
              }`}
            >
              <span>{label}</span>
              <span>
                {blocking
                  ? i === 0
                    ? '⛔ 同步死等，霸占主线程'
                    : '❄ 被卡死无法调度'
                  : active
                    ? '▶ 正在运行'
                    : '⏳ 礼貌让权中'}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* 6. C++ RAII Ownership Stepper */
function CppRaiiDemo() {
  const [step, setStep] = useState(0)
  const stages = [
    {
      label: '① 创建',
      stack: 'p1 ──▶ 0x7FA0',
      heap: '0x7FA0: StarMap [归属 p1]',
      note: 'make_unique 分配堆内存，并将唯一所有权焊死在栈变量 p1 上。',
    },
    {
      label: '② std::move',
      stack: 'p1 ──▶ nullptr   |   p2 ──▶ 0x7FA0',
      heap: '0x7FA0: StarMap [零拷贝移交 p2]',
      note: '只转移指针控制权，不复制对象数据，p1 自动置空避免双重释放。',
    },
    {
      label: '③ 出作用域',
      stack: '函数栈帧弹出',
      heap: '0x7FA0 已确定性析构释放 ✓',
      note: '离开大括号瞬间自动清理，不靠人脑记忆，也不需要后台 GC 停顿。',
    },
  ]
  const cur = stages[step]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {stages.map((s, idx) => (
          <button
            key={s.label}
            type="button"
            onClick={() => setStep(idx)}
            className={`rounded-full border px-3 py-1.5 text-xs transition cursor-pointer ${
              step === idx
                ? 'border-violet-400/60 bg-violet-500/20 text-violet-100'
                : 'border-white/10 bg-white/[0.03] text-slate-400'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-white/10 bg-black/35 p-4 font-mono text-xs">
        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
          <div className="text-[11px] text-slate-500 mb-1">Stack 栈帧</div>
          <div className="text-slate-200">{cur.stack}</div>
        </div>
        <div className="rounded-lg border border-violet-400/25 bg-violet-500/[0.08] p-3">
          <div className="text-[11px] text-violet-300/80 mb-1">Heap 堆内存</div>
          <div className="text-violet-100">{cur.heap}</div>
        </div>
        <p className="font-sans text-xs text-slate-400 pt-1">{cur.note}</p>
      </div>
    </div>
  )
}

/* 7. C++ string_view Zero-Copy Window */
function CppViewDemo() {
  const raw = 'CODE_ATLAS_COSMOS'
  const [start, setStart] = useState(5)
  const len = 5

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-400">滑动观察窗口：零堆拷贝切出子串</span>
        <span className="font-mono text-violet-300">
          ptr+{start}, len={len} → "{raw.slice(start, start + len)}"
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={raw.length - len}
        value={start}
        onChange={(e) => setStart(Number(e.target.value))}
        className="w-full accent-violet-400 cursor-pointer"
      />
      <div className="flex flex-wrap gap-1 rounded-xl border border-white/10 bg-black/40 p-3 font-mono text-xs">
        {raw.split('').map((ch, idx) => {
          const inView = idx >= start && idx < start + len
          return (
            <span
              key={idx}
              className={`flex h-7 w-6 items-center justify-center rounded border transition-all ${
                inView
                  ? 'border-violet-400/60 bg-violet-500/25 text-white scale-105'
                  : 'border-white/5 bg-white/[0.02] text-slate-500'
              }`}
            >
              {ch}
            </span>
          )
        })}
      </div>
      <p className="text-xs text-slate-400">
        只挪动 <code className="text-slate-200">ptr</code> 与 <code className="text-slate-200">len</code>，内存分配次数恒为 <strong className="text-emerald-300">0</strong>。
      </p>
    </div>
  )
}

/* 8. C Struct Alignment Byte Grid */
function CAlignmentDemo() {
  const [compact, setCompact] = useState(true)

  const looseCells = [
    { label: 'K', kind: 'data' },
    ...Array.from({ length: 7 }, () => ({ label: '·', kind: 'pad' })),
    ...Array.from({ length: 8 }, () => ({ label: 'M', kind: 'mass' })),
    { label: 'A', kind: 'data' },
    ...Array.from({ length: 7 }, () => ({ label: '·', kind: 'pad' })),
  ]
  const compactCells = [
    ...Array.from({ length: 8 }, () => ({ label: 'M', kind: 'mass' })),
    { label: 'K', kind: 'data' },
    { label: 'A', kind: 'data' },
    ...Array.from({ length: 6 }, () => ({ label: '·', kind: 'pad' })),
  ]
  const cells = compact ? compactCells : looseCells

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-slate-400">每个方格 = 1 字节，点击重排感受 CPU 对齐定律</span>
        <button
          type="button"
          onClick={() => setCompact((v) => !v)}
          className="rounded-full border border-amber-400/40 bg-amber-500/15 px-3.5 py-1.5 text-xs font-medium text-amber-200 cursor-pointer active:scale-95"
        >
          {compact ? '切回松散排列 (24B)' : '优化为紧凑排列 (16B)'}
        </button>
      </div>

      <div className="grid grid-cols-8 gap-1.5 rounded-xl border border-white/10 bg-black/40 p-3 font-mono text-[11px]">
        {cells.map((c, idx) => (
          <div
            key={idx}
            className={`flex h-7 items-center justify-center rounded border ${
              c.kind === 'mass'
                ? 'border-amber-400/40 bg-amber-500/20 text-amber-100'
                : c.kind === 'data'
                  ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-100'
                  : 'border-white/5 bg-white/[0.02] text-slate-600'
            }`}
          >
            {c.label}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-400">M = double(8B) · K/A = char(1B) · 「·」= 浪费填充</span>
        <span className="font-mono text-amber-300">
          sizeof == {compact ? '16 bytes' : '24 bytes'}
        </span>
      </div>
    </div>
  )
}
