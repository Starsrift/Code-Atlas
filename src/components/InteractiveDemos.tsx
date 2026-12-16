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
    case 'java-jvm-demo':
      return <JavaJvmDemo />
    case 'java-record-demo':
      return <JavaRecordDemo versionId={versionId} />
    case 'java-switch-demo':
      return <JavaSwitchDemo />
    case 'java-lambda-demo':
      return <JavaLambdaDemo />
    case 'java-generics-demo':
      return <JavaGenericsDemo />
    case 'java-collections-demo':
      return <JavaCollectionsDemo />
    case 'java-vthread-demo':
      return <JavaVThreadDemo />
    case 'java-textblock-demo':
      return <JavaTextBlockDemo />
    case 'java-streams-demo':
      return <JavaStreamsDemo />
    case 'java-time-demo':
      return <JavaTimeDemo />
    case 'java-security-demo':
      return <JavaSecurityDemo />
    case 'java-ffm-demo':
      return <JavaFfmDemo />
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

/* 0. Java JVM Bytecode -> JIT HotSpot Visualizer */
function JavaJvmDemo() {
  const [stage, setStage] = useState(0)
  const stages = [
    {
      label: '① 源码 .java',
      box: 'void main() { println("Atlas"); }',
      detail: '面向人类阅读的强类型源码，与具体 CPU 指令集完全解耦。',
    },
    {
      label: '② 字节码 .class',
      box: '0: ldc "Atlas"  |  2: invokevirtual println',
      detail: 'javac 编出的平台无关指令集——同一份产物可在 macOS / Linux / Windows / ARM 无缝运行。',
    },
    {
      label: '③ JIT 热点机器码',
      box: 'mov rdi, [Atlas] ; call native_write (内联优化)',
      detail: 'JVM 观测到高频热点路径后，在后台即时编译为原生极限机器指令，越跑越快。',
    },
  ]
  const cur = stages[stage]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {stages.map((s, idx) => (
          <button
            key={s.label}
            type="button"
            onClick={() => setStage(idx)}
            className={`rounded-full border px-3 py-1.5 text-xs transition cursor-pointer active:scale-95 ${
              stage === idx
                ? 'border-sky-400/60 bg-sky-500/20 text-white'
                : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-200'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="rounded-xl border border-white/10 bg-black/40 p-4 space-y-3">
        <div className="rounded-lg border border-sky-400/25 bg-sky-500/[0.08] p-3 font-mono text-xs text-sky-100 break-all">
          {cur.box}
        </div>
        <p className="text-xs leading-relaxed text-slate-300">{cur.detail}</p>
      </div>
    </div>
  )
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
              className={`rounded-lg border px-3 py-2 transition-all duration-200 ${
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

/* 3. Lambda invokedynamic vs Anonymous Class */
function JavaLambdaDemo() {
  const [mode, setMode] = useState<'lambda' | 'anon'>('lambda')

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-slate-400">切换对比：为何 Lambda 不是简单匿名类语法糖？</span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setMode('anon')}
            className={`rounded-full border px-3 py-1 text-xs cursor-pointer ${
              mode === 'anon'
                ? 'border-amber-400/60 bg-amber-500/20 text-amber-100'
                : 'border-white/10 text-slate-400'
            }`}
          >
            旧匿名内部类
          </button>
          <button
            type="button"
            onClick={() => setMode('lambda')}
            className={`rounded-full border px-3 py-1 text-xs cursor-pointer ${
              mode === 'lambda'
                ? 'border-sky-400/60 bg-sky-500/20 text-sky-100'
                : 'border-white/10 text-slate-400'
            }`}
          >
            Lambda (invokedynamic)
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-black/40 p-4 space-y-2.5 font-mono text-xs">
        {mode === 'anon' ? (
          <>
            <div className="text-amber-300">磁盘编译产物：App.class + App$1.class + App$2.class ...</div>
            <div className="rounded-lg border border-amber-400/20 bg-amber-500/[0.06] p-3 text-slate-300">
              每写一个匿名类就多一份物理 .class 文件，启动类加载慢，且每次调用 new 新对象。
            </div>
          </>
        ) : (
          <>
            <div className="text-sky-300">磁盘编译产物：仅 App.class（0 个多余文件！）</div>
            <div className="rounded-lg border border-sky-400/20 bg-sky-500/[0.06] p-3 text-slate-200">
              首次执行由 LambdaMetafactory 动态引导绑定；无捕获变量时复用全局单例，零堆分配。
            </div>
          </>
        )}
      </div>
    </div>
  )
}

/* 4. Generics Type Erasure X-Ray */
function JavaGenericsDemo() {
  const [phase, setPhase] = useState<'compile' | 'runtime'>('compile')

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-slate-400">切换编译期 / 运行期，亲眼见证「类型擦除」</span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setPhase('compile')}
            className={`rounded-full border px-3 py-1 text-xs cursor-pointer ${
              phase === 'compile'
                ? 'border-sky-400/60 bg-sky-500/20 text-white'
                : 'border-white/10 text-slate-400'
            }`}
          >
            编译期视角
          </button>
          <button
            type="button"
            onClick={() => setPhase('runtime')}
            className={`rounded-full border px-3 py-1 text-xs cursor-pointer ${
              phase === 'runtime'
                ? 'border-violet-400/60 bg-violet-500/20 text-violet-100'
                : 'border-white/10 text-slate-400'
            }`}
          >
            JVM 运行期视角
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl border border-white/10 bg-black/40 p-4 font-mono text-xs">
        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
          <div className="text-[11px] text-slate-500 mb-1">列表 A</div>
          <div className={phase === 'compile' ? 'text-sky-300' : 'text-violet-300'}>
            {phase === 'compile' ? 'List<String>' : 'java.util.ArrayList (Object)'}
          </div>
        </div>
        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
          <div className="text-[11px] text-slate-500 mb-1">列表 B</div>
          <div className={phase === 'compile' ? 'text-emerald-300' : 'text-violet-300'}>
            {phase === 'compile' ? 'List<Integer>' : 'java.util.ArrayList (Object)'}
          </div>
        </div>
      </div>
      <p className="text-xs text-slate-400">
        {phase === 'compile'
          ? '编译期严防死守：绝不允许把 Integer 误塞进 List<String>。'
          : '运行期类型参数被擦除，两者共享同一个字节码类——以此换取与早期 JDK 的 100% 二进制兼容。'}
      </p>
    </div>
  )
}

/* 5. Collections: SequencedCollection Reversed View & HashMap Treeify */
function JavaCollectionsDemo() {
  const [reversed, setReversed] = useState(false)
  const items = reversed ? ['Python', 'Java', 'C++', 'C'] : ['C', 'C++', 'Java', 'Python']

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-slate-400">Java 21 SequencedCollection 零拷贝逆序视图</span>
        <button
          type="button"
          onClick={() => setReversed((r) => !r)}
          className="shrink-0 whitespace-nowrap rounded-full border border-sky-400/40 bg-sky-500/15 px-3.5 py-1.5 text-xs text-sky-200 cursor-pointer active:scale-95"
        >
          {reversed ? '切回正向视图' : '调用 .reversed() 零拷贝翻转'}
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2 rounded-xl border border-white/10 bg-black/40 p-3.5 font-mono text-xs text-center">
        {items.map((name, i) => (
          <div
            key={name}
            className={`rounded-lg border py-2.5 transition-all ${
              i === 0
                ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-100'
                : i === 3
                  ? 'border-sky-400/45 bg-sky-500/15 text-sky-100'
                  : 'border-white/10 bg-white/[0.03] text-slate-300'
            }`}
          >
            <div>{name}</div>
            <div className="mt-1 text-[10px] opacity-70">
              {i === 0 ? 'getFirst()' : i === 3 ? 'getLast()' : '·'}
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-400">
        不复制底层数组，仅翻转遍历方向——List、LinkedHashSet、Deque 全部统一首尾契约。
      </p>
    </div>
  )
}

/* 6. Java 21 Virtual Threads Mounting Visualizer */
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
          className="shrink-0 whitespace-nowrap rounded-full border border-sky-400/40 bg-sky-500/15 px-3.5 py-1.5 text-xs font-medium text-sky-200 hover:bg-sky-500/25 active:scale-95 cursor-pointer"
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

/* 7. Java Text Blocks Indentation Strip Ruler */
function JavaTextBlockDemo() {
  const [indentShift, setIndentShift] = useState(0)
  const pad = ' '.repeat(indentShift)
  const preview = `${pad}{\n${pad}  "atlas": "Code Atlas",\n${pad}  "clear": true\n${pad}}`

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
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

/* 8. Stream Lazy Pipeline Stepper */
function JavaStreamsDemo() {
  const [step, setStep] = useState(0)
  const trace = [
    { item: 'Alpha (4 ly)', status: 'filter ✓ → map "Alpha" → limit (1/2)', done: false },
    { item: 'Rigel (860 ly)', status: 'filter ✗（直接淘汰，不进 map！）', done: false },
    { item: 'Sirius (8.6 ly)', status: 'filter ✓ → map "Sirius" → limit (2/2) 立即短路！', done: true },
    { item: '其余 999,997 颗星', status: '⏭ 完全跳过，0 次计算！', done: true },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-slate-400">点击单步：看元素如何纵向穿过惰性管道并短路</span>
        <button
          type="button"
          onClick={() => setStep((s) => (s + 1) % trace.length)}
          className="shrink-0 whitespace-nowrap rounded-full border border-sky-400/40 bg-sky-500/15 px-3 py-1.5 text-xs text-sky-200 cursor-pointer active:scale-95"
        >
          推进下一元素 ({step + 1}/4) →
        </button>
      </div>

      <div className="space-y-1.5 rounded-xl border border-white/10 bg-black/40 p-3.5 font-mono text-xs">
        {trace.map((row, idx) => {
          const active = idx === step
          return (
            <div
              key={row.item}
              className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 transition-all ${
                active
                  ? row.done
                    ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-100'
                    : 'border-sky-400/50 bg-sky-500/15 text-sky-100'
                  : 'border-transparent text-slate-500'
              }`}
            >
              <span>{row.item}</span>
              <span className="text-[11px]">{row.status}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* 9. Java Time Instant -> Timezone Projection */
function JavaTimeDemo() {
  const [utcHour, setUtcHour] = useState(14)
  const fmt = (offset: number) => {
    const h = (utcHour + offset + 24) % 24
    return `${String(h).padStart(2, '0')}:00`
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-400">拖动同一宇宙瞬间（UTC Instant），看全球投影：</span>
        <span className="font-mono text-sky-300">UTC {fmt(0)}Z</span>
      </div>
      <input
        type="range"
        min={0}
        max={23}
        value={utcHour}
        onChange={(e) => setUtcHour(Number(e.target.value))}
        className="w-full accent-sky-400 cursor-pointer"
      />
      <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-black/40 p-3 text-center font-mono text-xs">
        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5">
          <div className="text-[11px] text-slate-400">纽约 (UTC-5)</div>
          <div className="mt-1 text-sm text-white">{fmt(-5)}</div>
        </div>
        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5">
          <div className="text-[11px] text-slate-400">伦敦 (UTC+0)</div>
          <div className="mt-1 text-sm text-sky-300">{fmt(0)}</div>
        </div>
        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5">
          <div className="text-[11px] text-slate-400">上海 (UTC+8)</div>
          <div className="mt-1 text-sm text-emerald-300">{fmt(8)}</div>
        </div>
      </div>
    </div>
  )
}

/* 10. ClassLoader Parent Delegation Simulator */
function JavaSecurityDemo() {
  const [target, setTarget] = useState<'string' | 'app'>('string')

  const chain = [
    { name: 'Bootstrap ClassLoader (核心 java.base)', hit: target === 'string' },
    { name: 'Platform ClassLoader (JDK 扩展模块)', hit: false },
    { name: 'App ClassLoader (你的业务代码)', hit: target === 'app' },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-slate-400">模拟加载类，验证「双亲委派」如何拦截伪造：</span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setTarget('string')}
            className={`rounded-full border px-3 py-1 font-mono text-xs cursor-pointer ${
              target === 'string'
                ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100'
                : 'border-white/10 text-slate-400'
            }`}
          >
            冒牌 java.lang.String
          </button>
          <button
            type="button"
            onClick={() => setTarget('app')}
            className={`rounded-full border px-3 py-1 font-mono text-xs cursor-pointer ${
              target === 'app'
                ? 'border-sky-400/60 bg-sky-500/20 text-sky-100'
                : 'border-white/10 text-slate-400'
            }`}
          >
            业务 com.atlas.Star
          </button>
        </div>
      </div>

      <div className="space-y-2 rounded-xl border border-white/10 bg-black/40 p-3.5 font-mono text-xs">
        {chain.map((layer) => (
          <div
            key={layer.name}
            className={`flex items-center justify-between rounded-lg border px-3 py-2 ${
              layer.hit
                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-100'
                : 'border-white/5 text-slate-500'
            }`}
          >
            <span>{layer.name}</span>
            <span>{layer.hit ? '✓ 由本层加载' : '↑ 委派 / 未命中'}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-400">
        {target === 'string'
          ? '请求逐级顶到 Bootstrap，直接返回官方 String，冒牌类永远没机会登场！'
          : '父加载器均未找到业务类，最终由 AppClassLoader 安全加载。'}
      </p>
    </div>
  )
}

/* 11. JNI vs Panama FFM Visualizer */
function JavaFfmDemo() {
  const [modern, setModern] = useState(true)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-slate-400">对比调用 C 库的跨越路径：</span>
        <button
          type="button"
          onClick={() => setModern((v) => !v)}
          className="shrink-0 whitespace-nowrap rounded-full border border-sky-400/40 bg-sky-500/15 px-3 py-1.5 text-xs text-sky-200 cursor-pointer active:scale-95"
        >
          {modern ? '切回旧 JNI 胶水桥' : '切换现代 Panama FFM'}
        </button>
      </div>
      <div className="rounded-xl border border-white/10 bg-black/40 p-4 font-mono text-xs space-y-2.5">
        {modern ? (
          <>
            <div className="flex flex-wrap items-center gap-2 text-emerald-200">
              <span className="rounded bg-emerald-500/20 px-2.5 py-1">纯 Java MethodHandle</span>
              <span>──(Arena 确定性内存)──▶</span>
              <span className="rounded bg-sky-500/20 px-2.5 py-1">原生 C 动态库</span>
            </div>
            <p className="font-sans text-slate-400">
              0 行 C 胶水代码，离开 try(Arena) 瞬间释放堆外内存，安全且快如原生。
            </p>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2 text-amber-200">
              <span className="rounded bg-white/10 px-2 py-1">Java native</span>
              <span>→</span>
              <span className="rounded bg-amber-500/20 px-2 py-1">手写 C 头文件 + 胶水 .c</span>
              <span>→</span>
              <span className="rounded bg-white/10 px-2 py-1">C 库</span>
            </div>
            <p className="font-sans text-slate-400">
              跨平台编译痛苦、调试困难，C 胶水一旦野指针直接让整台 JVM 崩溃。
            </p>
          </>
        )}
      </div>
    </div>
  )
}

/* 12. Python Asyncio Event Loop Demo */
function PyEventLoopDemo() {
  const [blocking, setBlocking] = useState(false)
  const [tick, setTick] = useState(0)
  const order = ['协程 A (await 网络)', '协程 B (await 读库)', '协程 C (处理响应)']

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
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
              className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 transition-all ${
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

/* 13. C++ RAII Ownership Stepper */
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

/* 14. C++ string_view Zero-Copy Window */
function CppViewDemo() {
  const raw = 'CODE_ATLAS_COSMOS'
  const [start, setStart] = useState(5)
  const len = 5

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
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

/* 15. C Struct Alignment Byte Grid */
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
          className="shrink-0 whitespace-nowrap rounded-full border border-amber-400/40 bg-amber-500/15 px-3.5 py-1.5 text-xs font-medium text-amber-200 cursor-pointer active:scale-95"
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

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-400">M = double(8B) · K/A = char(1B) · 「·」= 浪费填充</span>
        <span className="font-mono text-amber-300">
          sizeof == {compact ? '16 bytes' : '24 bytes'}
        </span>
      </div>
    </div>
  )
}
