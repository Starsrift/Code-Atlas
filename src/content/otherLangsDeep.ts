import type { CapsuleDeepDive } from '../types/atlas'

/**
 * Python / C++ / C 深度精讲知识库（与 Java 保持同等厚度与严谨度）
 */
export const OTHER_LANGS_DEEP: Record<string, CapsuleDeepDive> = {
  'py-match-case': {
    units: [
      {
        id: 'py-structural-shapes',
        title: '01 · 四种匹配形态：字面量、序列、映射与类对象解构',
        tag: 'PEP 634 核心',
        explanation:
          'Python 的 match/case 远不止比较相等：它支持序列模式（含星号解包 [first, *rest]）、映射模式（自动忽略多余键，极适合解析 JSON API 载荷）、类对象属性解构（Point(x=0, y=y)）以及 OR 模式（"C" | "C++"）和 if 守卫。',
        code: `match payload:
    case {"role": "assistant", "chunks": [first, *rest]} if first:
        print(f"首块: {first}, 剩余 {len(rest)} 块")
    case {"error": code, "msg": str(msg)}:
        print(f"错误 {code}: {msg}")
    case _:
        print("兜底默认分支")`,
        output: '首块: Hello, 剩余 3 块  (映射模式天然容忍未列出的额外键 ✓)',
        takeaway: '映射模式自动做「子集匹配」（忽略未写出的多余字段），极其贴合演进中的 JSON 接口。',
      },
      {
        id: 'py-capture-trap',
        title: '02 · 致命细节：裸变量名是「捕获绑定」，不是「值比较」！',
        tag: '高频踩坑',
        explanation:
          '写 case HTTP_OK: 时，Python 不会拿变量 HTTP_OK 的值 200 去比对，而是会把任何值都匹配进来并把局部变量 HTTP_OK 覆写掉！想要按常量值匹配，必须使用带点号的命名空间属性（如 Status.OK）。',
        code: `from enum import IntEnum
class Status(IntEnum):
    OK = 200
    NOT_FOUND = 404

match code:
    case Status.OK:        # ✅ 带点号的属性才按值比较！
        return "success"
    case Status.NOT_FOUND:
        return "missing"`,
        output: '带点号 Status.OK -> 值比对 ✓  |  裸名字 OK -> 捕获变量 ⚠',
        takeaway: '记住一条铁律：match 分支里带点号（A.B）是比对值，不带点号的标识符永远是新绑定变量！',
      },
    ],
    pitfalls: [
      {
        title: '把局部常量直接裸写在 case 里导致吞掉所有后续分支',
        badCode: `OK = 200
match status:
    case OK:  # ❌ 语法报错或直接捕获一切值，根本不是比对 200！
        ...`,
        goodCode: `class Http: OK = 200
match status:
    case Http.OK:  # ✅ 通过命名空间属性点号明确表达常量值比对
        ...`,
        reason: 'PEP 634 规定裸名称是捕获模式，必须用点号属性区分常量匹配与变量解包。',
      },
    ],
    matrix: {
      title: 'Python match/case 核心模式速查',
      columns: ['模式类型', '写法示例', '匹配规则'],
      rows: [
        ['字面量 / 常量', 'case 200 | 201: / case Status.OK:', '按值精确匹配（常量必须带点号）'],
        ['序列解包', 'case [head, *tail]:', '匹配 list/tuple（自动排除 str/bytes 防误伤）'],
        ['映射子集', 'case {"type": "star", **extra}:', '键存在即匹配，默认宽容忽略多余键'],
        ['类模式解构', 'case Star(name=n, ly=d) if d < 50:', '校验实例类型并按属性提取 + 守卫过滤'],
      ],
    },
    deepQA: [
      {
        question: '为什么序列模式 [a, b] 不会意外匹配长度为 2 的字符串 "hi"？',
        answer:
          '虽然 str 和 bytes 在 Python 里也是序列，但 PEP 634 专门做了极具人性化的特例排除：防止写 case [first, *rest]: 时不小心把一个普通字符串拆成单个字符列表，避免极难察觉的动态类型 Bug。',
      },
    ],
  },

  'py-type-contracts': {
    units: [
      {
        id: 'py-protocol-duck',
        title: '01 · Protocol 结构化子类型：既享静态安全，又不失鸭子类型灵魂',
        tag: '现代 Python 精髓',
        explanation:
          'Java 接口要求类必须显式写 implements；而 Python typing.Protocol 实现了「静态鸭子类型」：只要任意类碰巧实现了 read() 方法，无需继承任何基类，Pyright / Mypy 就认可它符合 Reader 协议！这是动态语言优雅与静态安全的完美融合。',
        code: `from typing import Protocol

class Readable(Protocol):
    def read(self) -> str: ...

def inspect(src: Readable) -> int:
    return len(src.read())
# 任何带 read() -> str 方法的对象都能直接传进来，零继承耦合！`,
        output: 'Pyright strict: 0 errors  |  Structural subtyping verified ✓',
        takeaway: '需要解耦抽象时，优先用 typing.Protocol 而非僵硬的 ABC 抽象基类继承。',
      },
      {
        id: 'py-dataclass-frozen',
        title: '02 · @dataclass(frozen=True, slots=True) 极致紧凑数据载体',
        tag: '工程利器',
        explanation:
          'Python 3.10+ 给 dataclass 加上 slots=True 与 frozen=True，不仅自动获得不可变值语义（可安全当 dict 键 / set 元素），更砍掉了每个实例背后笨重的 __dict__ 哈希表，内存占用瞬间减少 40%~50%，属性读写速度也显著提升！',
        code: `from dataclasses import dataclass

@dataclass(frozen=True, slots=True)
class StarPoint:
    name: str
    light_years: float`,
        output: 'frozen + slots: immutable, hashable, ~45% less RAM per instance ✓',
        takeaway: '纯数据模型顺手加上 frozen=True, slots=True，兼具 Java Record 的清澈与极佳内存效率。',
      },
    ],
    pitfalls: [
      {
        title: '使用可变列表/字典作为函数默认参数导致跨调用状态污染',
        badCode: `def append_star(name: str, bag: list[str] = []) -> list[str]:
    bag.append(name)  # ❌ 所有未传 bag 的调用共享同一个列表！
    return bag`,
        goodCode: `def append_star(name: str, bag: list[str] | None = None) -> list[str]:
    bag = [] if bag is None else bag  # ✅ 每次调用按需新建
    bag.append(name)
    return bag`,
        reason: 'Python 默认参数在 def 定义函数那一刻只求值一次，绝不会在每次调用时重新创建。',
      },
    ],
    matrix: {
      title: 'Python 数据建模工具选型对照',
      columns: ['工具', '运行期校验', '内存占用', '适用场景'],
      rows: [
        ['@dataclass(frozen, slots)', '无（交静态检查）', '极低', '内部领域模型、高频值对象'],
        ['TypedDict', '无', '普通 dict', '快速给外部 JSON 字典补全字段提示'],
        ['NamedTuple', '无', '极低（元组）', '轻量定长只读记录与解包'],
        ['Pydantic BaseModel', '强运行期校验+转换', '中等', 'API 入参边界、配置文件、LLM 结构化输出校验'],
      ],
    },
    deepQA: [
      {
        question: 'Python 解释器运行期并不强制校验 Type Hints，那花时间写类型标注到底值不值？',
        answer:
          '超值！类型注解带来的三大复利远远超过敲那几个字的成本：① Pyright/Mypy 在代码运行前就能拦截大量 None 属性与参数错配；② IDE 补全与重构准确度飙升；③ 在 AI 编程时代，清晰的类型签名能让大模型生成代码的首次通过率大幅跃升。',
      },
    ],
  },

  'py-asyncio': {
    units: [
      {
        id: 'py-gil-boundaries',
        title: '01 · 认清 GIL 边界：I/O 密集、CPU 密集与自由线程演进',
        tag: '核心心智模型',
        explanation:
          'CPython 经典的全局解释器锁（GIL）确保同一时刻只有一个线程执行 Python 字节码。因此：I/O 密集任务（网络/LLM API 请求）首选 asyncio 协程（遇网络等待自动让权）；CPU 密集计算则交给多进程（ProcessPoolExecutor）或释放 GIL 的 C/C++/Rust 扩展（NumPy、PyTorch）；Python 3.13+ 也已正式开启 Free-Threaded（无 GIL）实验演进。',
        code: `// 在 asyncio 中安全调用无法异步化的阻塞函数或 CPU 算力：
result = await asyncio.to_thread(heavy_sync_function, payload)
// 把阻塞调用卸载到后台线程池，保持主事件循环毫秒级顺畅！`,
        output: 'asyncio.to_thread -> event loop unblocked ✓',
        takeaway: '万一在协程里非调同步库不可，用 await asyncio.to_thread() 隔离，绝不直接裸调阻塞事件循环。',
      },
      {
        id: 'py-semaphore-backpressure',
        title: '02 · Semaphore 并发阀门：优雅控制异步扇出压力',
        tag: '生产必备',
        explanation:
          'asyncio 一行就能并发发射 10,000 个 HTTP 请求，但下游接口会被瞬间打挂或触发 429 限流！只需加一把 3 行代码的 asyncio.Semaphore(20) 信号量阀门，就能将并发上限精准锁在 20，既跑满吞吐又彬彬有礼。',
        code: `sem = asyncio.Semaphore(20)

async def safe_fetch(client, url: str) -> str:
    async with sem:  # 最多同时放行 20 个在途请求
        resp = await client.get(url, timeout=5.0)
        return resp.text`,
        output: 'Semaphore(20) -> 1000 URLs fetched smoothly with max 20 in-flight ✓',
        takeaway: '发散并发很容易，加上 Semaphore 背压上限与 timeout 超时才是成熟工程代码。',
      },
    ],
    pitfalls: [
      {
        title: '调用 create_task 后不保存引用，导致后台任务中途被 GC 神秘吞噬',
        badCode: `asyncio.create_task(send_metric())  # ❌ 官方文档明确警告：无强引用可能中途被 GC 销毁！`,
        goodCode: `async with asyncio.TaskGroup() as tg:
    tg.create_task(send_metric())   # ✅ 结构化并发自动持有并等待收尾`,
        reason: '事件循环只对未完成任务保持弱引用，必须用 TaskGroup 或集合保存引用直到任务完成。',
      },
    ],
    matrix: {
      title: 'Python 并发三大路线选型矩阵',
      columns: ['方案', '适合任务类型', '内存开销', '核心注意点'],
      rows: [
        ['asyncio 协程', '海量高并发 I/O（网络/API/爬虫）', '极低（KB 级）', '整条链禁同步阻塞，配合 TaskGroup/Semaphore'],
        ['threading 线程', '少量阻塞 I/O 或调释放 GIL 的 C 库', '中等（MB 级栈）', '受 GIL 限制无法多核跑纯 Python 计算'],
        ['multiprocessing / C 扩展', '纯 CPU 密集计算、数据处理', '高（独立进程空间）', '注意进程间序列化开销，大数组用共享内存或 NumPy'],
      ],
    },
    deepQA: [
      {
        question: '为什么 Java 21 的虚拟线程不需要到处写 async/await，而 Python/JS 却需要？',
        answer:
          '这就是著名的「函数染色（Function Coloring）」差异。Java 21 在 JVM 底层深度改造了所有阻塞 I/O 库，使其遇等待自动挂起虚拟线程，业务函数无需区分同步/异步颜色；而 Python/JS 把挂起点显式交给 async/await 语法，换取了单线程明确可见的切换边界（任何两个 await 之间绝对不会被打断）。',
      },
    ],
  },

  'cpp-raii': {
    units: [
      {
        id: 'cpp-rule-of-zero',
        title: '01 · 现代 C++ 零法则（Rule of Zero）',
        tag: '核心工程观',
        explanation:
          '过去学 C++ 要死记硬背「三法则 / 五法则」（手写析构、拷贝构造、拷贝赋值、移动构造、移动赋值），一不小心就内存双重释放。现代 C++ 推崇「零法则」：让业务类只组合标准库 RAII 成员（std::string、std::vector、std::unique_ptr），自己**一个**析构/拷贝/移动函数都不手写，全部交由编译器自动合成完美且异常安全的语义！',
        code: `// ✅ 零法则典范：不手写任何析构/拷贝/移动，却天然 0 内存泄漏、支持高效移动！
struct StarCatalog {
    std::string galaxy;
    std::vector<double> distances;
    std::unique_ptr<Index> index;
};`,
        output: 'Rule of Zero: compiler-generated move & deterministic dtor ✓',
        takeaway: '只在极少数封装底层 OS 句柄的资源包装类里手写五法则，99% 的业务类严格遵循零法则。',
      },
      {
        id: 'cpp-smart-ptr-choice',
        title: '02 · unique_ptr vs shared_ptr vs weak_ptr 清晰边界',
        tag: '所有权体系',
        explanation:
          '默认 95% 场景无脑选 std::unique_ptr（零原子引用计数开销，大小等于裸指针）；只有真正需要「多处共同决定对象生死」时才用 std::shared_ptr；若两个 shared_ptr 互相指向（例如父子节点互指）会酿成永久内存泄漏，必须把其中一条回指边改为不增加计数的 std::weak_ptr！',
        code: `struct Node {
    std::shared_ptr<Node> child;
    std::weak_ptr<Node>   parent; // ✅ 用 weak_ptr 打破循环引用死结！
};`,
        output: 'weak_ptr breaks cyclic reference -> refcount drops to 0 cleanly ✓',
        takeaway: '「默认栈对象 → 需堆分配用 unique_ptr → 真共享才用 shared_ptr → 观察/防环用原始非拥有指针或 weak_ptr」。',
      },
    ],
    pitfalls: [
      {
        title: '对 std::move 后的源对象继续解引用导致未定义崩溃',
        badCode: `auto p1 = std::make_unique<int>(42);
auto p2 = std::move(p1);
int x = *p1; // ❌ p1 已被置空为 nullptr，立刻 SIGSEGV 段错误！`,
        goodCode: `auto p2 = std::move(p1);
if (p2) { int x = *p2; } // ✅ 移交后不再触碰源对象 p1`,
        reason: 'std::move 只是把左值转为右值引用触发移动构造，源 unique_ptr 交出所有权后必然为空。',
      },
    ],
    matrix: {
      title: '现代 C++ 对象所有权表达速查',
      columns: ['表达方式', '所有权含义', '额外运行开销', '典型场景'],
      rows: [
        ['值对象 T（栈上）', '当前作用域独占', '零', '90% 默认首选（含 std::vector / string）'],
        ['std::unique_ptr<T>', '堆对象唯一所有权', '零（同裸指针 8B）', '多态基类指针、大对象、工厂返回值'],
        ['std::shared_ptr<T>', '多方共享所有权', '控制块 + 原子计数', '跨线程/多图节点真正共享生命周期'],
        ['T& / const T& / span', '纯借阅观察（不拥有）', '零', '函数只读/修改入参'],
      ],
    },
    deepQA: [
      {
        question: '既然 std::move 名字叫 move，它真正在运行期做了内存搬移吗？',
        answer:
          '没有！std::move 本身在运行期不生成任何 CPU 指令，它本质只是一次编译期类型转换 static_cast<T&&>(x)，用来告诉编译器：「我不再需要这个源对象了，请优先调用它的移动构造函数把底层指针偷走，别做昂贵的深拷贝！」',
      },
    ],
  },

  'cpp-views': {
    units: [
      {
        id: 'cpp-view-lifetime',
        title: '01 · 借阅视图的唯一天敌：悬空视图（Dangling View）',
        tag: '核心红线',
        explanation:
          'string_view 和 span 如此轻盈，是因为它们「不拥有」底层内存。这决定了它们最适合做函数入参，而绝不能用来接住一个马上销毁的临时 std::string 返回值！一旦背后的临时字符串在分号处析构，string_view 里的指针瞬间指向垃圾内存。',
        code: `std::string make_name() { return "Vega"; }

// ❌ 致命悬空：临时 string 在本行结束瞬间销毁，sv 指向已释放内存！
// std::string_view sv = make_name();

// ✅ 正确：作为函数参数传递时，临时对象会活到整句函数调用结束！
void print_tag(std::string_view sv);
print_tag(make_name()); // 绝对安全 ✓`,
        output: 'Function parameter view: safe for full expression lifetime ✓',
        takeaway: '口诀：string_view / span 放函数入参极香；作类成员变量或函数返回值时，除非确定底层永生，否则回归 std::string。',
      },
      {
        id: 'cpp-null-term',
        title: '02 · 警惕 string_view 不保证以 \\0 结尾',
        tag: 'C 互操作坑',
        explanation:
          '对 string_view 做 substr(0, 4) 只是把 len 改成了 4，底层缓冲区第 5 个字节根本不是空字符 \\0！如果直接把 sv.data() 传给期望以 \\0 结尾的 C 函数（如 printf("%s") / open()），会一路越界读穿内存！',
        code: `void log_to_c(std::string_view sv) {
    // ❌ printf("%s", sv.data());  // 可能没有 '\\0' 终止符！
    // ✅ 用 .* 显式传长度，或转成 std::string 再取 c_str()
    printf("%.*s\\n", static_cast<int>(sv.size()), sv.data());
}`,
        output: 'printf("%.*s", len, data) -> bounded, zero over-read ✓',
        takeaway: '任何需要 C 风格以 \\0 结尾字符串的 API，都不要直接裸传 string_view::data()。',
      },
    ],
    pitfalls: [
      {
        title: '按 const std::string_view& 传参反而多了一次间接寻址',
        badCode: `void parse(const std::string_view& sv); // ❌ 没必要加引用，多了指针解引用`,
        goodCode: `void parse(std::string_view sv); // ✅ 仅 16 字节，直接按值塞进两个 CPU 寄存器传递！`,
        reason: 'string_view 与 span 生来就是轻量值句柄，按值传递比传引用更快更干净。',
      },
    ],
    matrix: {
      title: 'C++ 只读参数传递演进对比',
      columns: ['参数写法', '传字面量是否堆分配', '支持 C 数组/子切片', '推荐度'],
      rows: [
        ['std::string (按值)', '是（额外拷贝）', '需构造新对象', '仅当函数内部需要接管存储时用'],
        ['const std::string&', '传 "abc" 时仍会构造临时 string', '不支持子切片', '需调用 .c_str() 传给 C API 时用'],
        ['std::string_view (按值)', '否（0 分配）', 'O(1) 零拷贝切片', '现代 C++17+ 只读文本首选'],
        ['std::span<const T> (按值)', '否（0 分配）', '通吃 vector/array/C 数组', '现代 C++20+ 只读连续序列首选'],
      ],
    },
    deepQA: [
      {
        question: '为什么 std::string_view 在 C++ 里非常快，却不像 Rust &str 那样能在编译期拦截悬空？',
        answer:
          '因为 C++ 为了保持语言历史兼容没有引入显式生命周期标注（借用检查器），选择把生命周期纪律托付给开发者和静态分析工具（如 Clang-Tidy / AddressSanitizer）。这也正是理解 C++ 与 Rust 哲学分岔的最佳切入点。',
      },
    ],
  },

  'cpp-expected': {
    units: [
      {
        id: 'cpp-monadic-expected',
        title: '01 · 链式组合（and_then / transform）：告别满屏 if (!res) 嵌套',
        tag: 'C++23 现代风范',
        explanation:
          '传统显式错误码之所以让人讨厌，是因为每调一步都要写三行 if (err) return err;。C++23 的 std::expected 引入了函数式「双轨管道」：成功时顺着 transform / and_then 自动流向下一站，任意一步出错立即切到错误轨直达终点，主干代码如丝般顺滑！',
        code: `auto result = read_config("atlas.toml")
    .and_then(parse_port)        // 返回 expected，出错自动短路
    .transform([](int p) { return p + 1; }) // 仅成功时做值变换
    .or_else([](Err) { return std::expected<int, Err>(8080); });`,
        output: 'Monadic expected pipeline -> Ok(5174)  |  0 nested if-error pyramids ✓',
        takeaway: '把「判错样板」藏进轨道组合器里，错误显式透明，阅读又无比清澈。',
      },
    ],
    pitfalls: [
      {
        title: '在 noexcept 析构函数里忘记捕获异常导致整个进程被 std::terminate 强杀',
        badCode: `~FileGuard() { flush_or_throw(); } // ❌ 析构默认 noexcept，抛异常直接崩溃退出！`,
        goodCode: `~FileGuard() noexcept {
    try { flush_safely(); } catch (...) { /* 记录日志，绝不让异常逃出析构 */ }
}`,
        reason: 'C++ 栈展开期间若析构函数再抛第二个未处理异常，标准规定直接调用 std::terminate() 终结程序。',
      },
    ],
    matrix: {
      title: 'C++ 错误表达方式三选一指南',
      columns: ['方式', '零异常开销', '携带错误详情', '最佳适用场景'],
      rows: [
        ['std::optional<T>', '是', '否（仅表有/无）', '查表未命中、可选配置项'],
        ['std::expected<T, E>', '是', '是（完整错误类型）', '解析、网络、高频可预期失败路径'],
        ['C++ Exception', '失败路径开销高', '是（异常继承树）', '真正罕见且需跨多层栈上报的严重故障'],
      ],
    },
    deepQA: [
      {
        question: '游戏引擎与高频交易系统为什么常开启 -fno-exceptions 禁用 C++ 异常？',
        answer:
          '禁用异常可以缩减二进制体积（免去庞大的异常展开表）、让最坏情况下的尾延迟完全可预测。在 C++23 之前禁用异常只能退回丑陋的整型错误码，而 std::expected 让无异常项目终于拥有了优雅现代的错误处理方案。',
      },
    ],
  },

  'c-struct-memory': {
    units: [
      {
        id: 'c-alignment-rules',
        title: '01 · 内存对齐两条铁律（30 秒手算任意 struct 大小）',
        tag: '硬核基本功',
        explanation:
          '算懂 C 结构体大小只需死记两条铁律：① 每个成员的起始偏移量必须是「自身大小」的整数倍（如 8 字节 double 必须落在 0、8、16... 偏移上，不够就前面补空洞）；② 整个结构体的总大小必须是「最大成员大小」的整数倍（保证结构体数组里第二个元素也对齐！）。',
        code: `struct Demo {
    char   a; // 偏移 0 (占 1B) + 补 3B 空洞
    int    b; // 偏移 4 (4 的倍数，占 4B)
    double c; // 偏移 8 (8 的倍数，占 8B)
}; // 总计 16B，恰为最大成员 8 的倍数 -> 0 浪费！`,
        output: 'offsetof(a)=0, offsetof(b)=4, offsetof(c)=8  |  sizeof=16B',
        takeaway: '写 C/C++ 结构体时养成「按成员字节宽度从大到小排列」的肌肉记忆，随手省内存提缓存命中率。',
      },
      {
        id: 'c-pointer-vs-array',
        title: '02 · 破除经典误解：「数组不是指针」，它只是经常退化为指针',
        tag: '核心心智',
        explanation:
          '很多教程随口说「数组名就是指针」，这其实是错的！int a[10] 在内存中是一整块 40 字节的连续实体（sizeof(a) == 40），而 int *p 只是一个占 8 字节的地址变量（sizeof(p) == 8）。只有在表达式或作为函数形参传递时，数组才会发生「数组退化（Array Decay）」变成指向首元素的指针——这也是为什么 C 函数接收数组必须额外传一个 size_t len！',
        code: `int a[10] = {0};
int *p = a;
// sizeof(a) == 40 bytes (真实数组实体)
// sizeof(p) == 8 bytes  (64位系统上只是一个地址指针！)`,
        output: 'sizeof(a)=40  !=  sizeof(p)=8  (Array Decay 只在传参/表达式中发生)',
        takeaway: '永远记住数组传进 C 函数会丢失长度信息，接口必须成对传递 (const T *buf, size_t len)。',
      },
    ],
    pitfalls: [
      {
        title: '滥用 #pragma pack(1) 强行取消对齐导致某些架构崩溃或性能暴跌',
        badCode: `#pragma pack(1) // ❌ 除非解析网卡/磁盘原始二进制协议头，切勿对普通内存结构体乱关对齐！`,
        goodCode: `// ✅ 常规内存结构靠「字段降序重排」自然省空间，保持 CPU 原生高速对齐访问`,
        reason: '未对齐读写会迫使 CPU 发两次内存事务拼接字节（在部分 RISC/ARM 嵌入式芯片上甚至直接触发硬件异常）。',
      },
    ],
    matrix: {
      title: 'C 语言标准跨世纪演进速览',
      columns: ['标准', '年份', '里程碑核心特性'],
      rows: [
        ['C89 / C90', '1989', 'ANSI C 标准化，奠定现代系统编程基石'],
        ['C99', '1999', '// 注释、<stdint.h> 固定宽度整数、指定初始化器、混合声明'],
        ['C11', '2011', '原生多线程 <threads.h>、原子操作、_Static_assert、_Alignas'],
        ['C23', '2024', '原生 bool/true/false/nullptr/static_assert/constexpr，全面现代洁净'],
      ],
    },
    deepQA: [
      {
        question: '在 AI 时代，学一点 C 语言内存与指针究竟还有什么不可替代的价值？',
        answer:
          'C 语言就像医学里的解剖学。Python 对象为什么占内存、Java GC 为什么会停顿、C++ RAII 为什么零开销、网络零拷贝到底省了哪一步——只要你亲眼见过 C 的栈帧、堆地址与字节对齐，所有高级语言里的抽象魔法都会瞬间透明，你看系统问题会比别人深一层。',
      },
    ],
  },

  'c-vtable': {
    units: [
      {
        id: 'c-callback-ctx',
        title: '01 · 为什么优秀 C 接口总是成对出现「函数指针 + void *ctx」？',
        tag: '工业级 C 范式',
        explanation:
          'C 语言没有闭包（Closure），函数指针无法像 Lambda 那样捕获外部状态。如果强行用全局变量传状态，代码立刻变得不可重入、多线程必炸！因此所有顶级 C 库（SQLite、libuv、pthread、Linux 内核）都发明了同一个优雅范式：把函数指针和一块不透明上下文指针 void *ctx 打包在一起传递——这其实就是面向对象的 this 指针与闭包环境的物理原型！',
        code: `typedef void (*EventCallback)(void *ctx, int code);

typedef struct {
    EventCallback on_event;
    void         *ctx;      // 相当于手动显式传递的「闭包环境 / this 指针」
} Listener;`,
        output: 'Listener { on_event, ctx } == Closure / Interface in bare C ✓',
        takeaway: '看到 void *ctx + 函数指针，你看到的正是人类发明闭包与面向对象之前的原始基因。',
      },
    ],
    pitfalls: [
      {
        title: '调用未判空的回调函数指针引发进程瞬间段错误',
        badCode: `listener->on_event(listener->ctx, 200); // ❌ 未检查 on_event 是否为 NULL！`,
        goodCode: `if (listener && listener->on_event) {
    listener->on_event(listener->ctx, 200);
}`,
        reason: '向 0x0 地址发起函数跳转是 C 程序最常见的崩溃元凶之一，间接调用前务必校验指针有效。',
      },
    ],
    matrix: {
      title: '多态思想在四大语言中的统一映射',
      columns: ['语言', '多态表达机制', '底层本质'],
      rows: [
        ['C', 'struct + 函数指针 + void *ctx', '手写显式虚表与 this 指针'],
        ['C++', 'virtual 虚函数 / 模板 Concepts', '编译器自动生成 vptr/vtable 或编译期静态展开'],
        ['Java', 'interface + 动态分派', 'JVM 类元数据虚方法表（vtable / itable）'],
        ['Python', '鸭子类型 + Protocol', '运行期对象属性字典动态查找'],
      ],
    },
    deepQA: [
      {
        question: '为什么 Linux 内核几千万行代码宁愿用 C 手写虚函数表，也不用 C++？',
        answer:
          '内核开发要求对每一条指令、每一次内存分配、每一次异常路径都保持 100% 透明显式可控，绝不容忍隐式拷贝构造、隐式异常展开或不同编译器 ABI 差异。用 C 手写 struct file_operations 虽然多写几行装配代码，却换来了极致的物理透明与确定性。',
      },
    ],
  },
}
