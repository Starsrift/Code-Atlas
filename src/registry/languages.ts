import type { LanguageMeta } from '../types/atlas'

/**
 * Infinitely extensible Language Registry.
 * Adding a new programming language to Code Atlas only requires
 * appending an entry here and registering its capsules in src/content/index.ts.
 */
export const LANGUAGES: LanguageMeta[] = [
  {
    id: 'java',
    name: 'Java',
    era: '1995',
    active: true,
    palette: { p: [14, 165, 233], s: [59, 130, 246], a: [103, 232, 249] },
    whisper: 'Java · 1995 —— 用虚拟机、接口契约与演进克制，驯服超大规模人类协作。',
    tagline: '托管秩序 · 契约建模 · 现代演进',
    defaultVersionId: 'java21',
    volumes: [
      {
        id: 'vol1',
        label: '卷 I · 基础知识',
        shortLabel: '卷 I 基础',
        subtitle: 'JVM、语言结构、面向对象、Lambda、异常、泛型、集合与并发',
      },
      {
        id: 'vol2',
        label: '卷 II · 高级特性',
        shortLabel: '卷 II 高级',
        subtitle: '流库、NIO、结构化数据、网络、JDBC、时间、国际化、注解、安全与模块/FFM',
      },
    ],
    versions: [
      { id: 'java8', label: 'Java 8', year: '2014', lts: true },
      { id: 'java14', label: 'Java 14', year: '2020' },
      { id: 'java17', label: 'Java 17', year: '2021', lts: true },
      { id: 'java21', label: 'Java 21', year: '2023', lts: true },
    ],
  },
  {
    id: 'python',
    name: 'Python',
    era: '1991',
    active: true,
    palette: { p: [16, 185, 129], s: [20, 184, 166], a: [250, 204, 21] },
    whisper: 'Python · 1991 —— 让机器迁就人的自然表达，把复杂留给底层、把清晰留给思考。',
    tagline: '自然表达 · 渐进契约 · 协作协程',
    defaultVersionId: 'py312',
    versions: [
      { id: 'py38', label: 'Python 3.8', year: '2019' },
      { id: 'py310', label: 'Python 3.10', year: '2021' },
      { id: 'py312', label: 'Python 3.12', year: '2023', lts: true },
    ],
  },
  {
    id: 'cpp',
    name: 'C++',
    era: '1985',
    active: true,
    palette: { p: [139, 92, 246], s: [99, 102, 241], a: [236, 72, 153] },
    whisper: 'C++ · 1985 —— 在「零额外代价」的严苛法则下，构筑深邃的抽象与确定性。',
    tagline: '零成本抽象 · RAII · 确定性掌控',
    defaultVersionId: 'cpp23',
    versions: [
      { id: 'cpp11', label: 'C++11', year: '2011' },
      { id: 'cpp17', label: 'C++17', year: '2017' },
      { id: 'cpp20', label: 'C++20', year: '2020' },
      { id: 'cpp23', label: 'C++23', year: '2023', lts: true },
    ],
  },
  {
    id: 'c',
    name: 'C',
    era: '1972',
    active: true,
    palette: { p: [245, 158, 11], s: [239, 68, 68], a: [253, 224, 71] },
    whisper: 'C · 1972 —— 贴近物理真实与极简克制，教会我们尊重每一字节的代价。',
    tagline: '物理诚实 · 极简组合 · 硬件直觉',
    defaultVersionId: 'c23',
    versions: [
      { id: 'c89', label: 'C89', year: '1989' },
      { id: 'c99', label: 'C99', year: '1999' },
      { id: 'c11', label: 'C11', year: '2011' },
      { id: 'c23', label: 'C23', year: '2024', lts: true },
    ],
  },
  // Extensible future horizons — zero layout coupling
  {
    id: 'rust',
    name: 'Rust',
    era: '待点亮',
    active: false,
    palette: { p: [249, 115, 22], s: [234, 88, 12], a: [251, 191, 36] },
    whisper: 'Rust（预留星域）—— 把内存安全证明提前至编译期的现代所有权哲学。',
    tagline: '编译期借用检查 · 无畏并发',
    defaultVersionId: 'rust2024',
    versions: [],
  },
  {
    id: 'go',
    name: 'Go',
    era: '待点亮',
    active: false,
    palette: { p: [6, 182, 212], s: [56, 189, 248], a: [165, 243, 252] },
    whisper: 'Go（预留星域）—— 大道至简的并发原语与克制工程主义。',
    tagline: 'CSP 并发 · 极简克制',
    defaultVersionId: 'go124',
    versions: [],
  },
  {
    id: 'lisp',
    name: 'Lisp',
    era: '待点亮',
    active: false,
    palette: { p: [217, 70, 239], s: [168, 85, 247], a: [244, 114, 182] },
    whisper: 'Lisp（预留星域）—— 1958 年诞生的「代码即数据」元编程思想源头。',
    tagline: '同像性 · 抽象源头',
    defaultVersionId: 'cl',
    versions: [],
  },
]

export const ACTIVE_LANGUAGES = LANGUAGES.filter((l) => l.active)

export function getLanguageById(id: string): LanguageMeta | undefined {
  return LANGUAGES.find((l) => l.id === id)
}
