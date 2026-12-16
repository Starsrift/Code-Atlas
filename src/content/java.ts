import type { ThoughtCapsule } from '../types/atlas'

export const JAVA_CAPSULES: ThoughtCapsule[] = [
  {
    id: 'java-record',
    langId: 'java',
    title: 'Record 不可变数据载体',
    subtitle: '40 行样板代码如何被浓缩成 1 行透明契约',
    introducedIn: 'JDK 14 → 17 LTS',
    updatedAt: '2026-12',
    category: '数据建模',
    essence:
      '过去我们为了表达「一对不可变的数据」，被迫手写几十行 getter、equals、hashCode 与 toString。Record 的真正思想不是少敲字，而是把「数据即其状态本身」这一透明哲学写进语言内核。',
    philosophy: [
      '「不可变性」是大型系统对抗并发混乱最廉价的护城河——对象一旦诞生便不再悄悄变异。',
      'Java 曾饱受样板代码诟病，但 Record 并非随意堆砌语法糖，而是用受限的语义换来极高的可读性与序列化安全。',
      '配合 Java 21 的 Record Patterns，数据不仅能被优雅构造，还能像数学公式一样直接拆解。',
    ],
    versionIds: ['java8', 'java14', 'java17', 'java21'],
    defaultVersionId: 'java21',
    snapshots: {
      java8: {
        versionId: 'java8',
        label: 'Java 8',
        year: '2014',
        statusBadge: '传统 POJO 时代',
        summary: '必须手工维护字段、构造器、getter 以及易写漏的 equals / hashCode。',
        code: `public final class StarPoint {
    private final String name;
    private final double lightYears;

    public StarPoint(String name, double lightYears) {
        this.name = name;
        this.lightYears = lightYears;
    }

    public String name() { return name; }
    public double lightYears() { return lightYears; }

    @Override
    public boolean equals(Object o) { /* 12 行手工比对 */ }
    @Override
    public int hashCode() { return Objects.hash(name, lightYears); }
    @Override
    public String toString() { return "StarPoint[" + name + "]"; }
}`,
        desugarTitle: 'Java 8 编译期视角',
        desugarCode: `// 编译器不会替你生成任何值语义方法
// 若团队成员新增字段却忘记更新 equals / hashCode
// HashMap 查找就会悄无声息地失效`,
        desugarNote: '样板代码真正的危险不是手累，而是人类极易在维护中漏改其中一处。',
        simOutput: [
          'javac --release 8 StarPoint.java   // 34 lines maintained by hand',
          'StarPoint[Vega, 25.04 ly]',
        ],
        compilerNote: 'JDK 8 无 record 语法，需手写或依赖第三方 Lombok 注解处理器。',
      },
      java14: {
        versionId: 'java14',
        label: 'Java 14',
        year: '2020',
        statusBadge: 'Preview 预览引入',
        summary: 'JEP 359 首次以预览特性登场，一行声明即可获得完整值语义。',
        code: `// 编译需开启 --enable-preview
public record StarPoint(String name, double lightYears) {
    // 紧凑构造器：仅写校验，字段赋值由编译器自动收尾
    public StarPoint {
        if (lightYears < 0) throw new IllegalArgumentException();
    }
}`,
        desugarTitle: 'javac 幕后自动脱糖结果',
        desugarCode: `public final class StarPoint extends java.lang.Record {
    private final String name;
    private final double lightYears;

    // 编译器通过 invokedynamic 自动合成 equals / hashCode / toString
    public final boolean equals(Object o) { /* ObjectMethods.bootstrap */ }
    public final int hashCode()           { /* ObjectMethods.bootstrap */ }
    public final String toString()        { /* ObjectMethods.bootstrap */ }
}`,
        desugarNote: '注意它不是简单字符串拼接，而是借助 JVM invokedynamic 动态引导生成，字节码极其精简。',
        simOutput: [
          'javac --release 14 --enable-preview StarPoint.java',
          'StarPoint[name=Vega, lightYears=25.04]',
        ],
        compilerNote: 'Java 14 属于预览阶段，验证社区反馈后才在 JDK 16/17 正式定型。',
      },
      java17: {
        versionId: 'java17',
        label: 'Java 17',
        year: '2021',
        statusBadge: 'LTS 正式稳定',
        summary: 'Record 与 Sealed Classes 双双转正，构建出清晰的「代数数据类型」。',
        code: `public sealed interface Celestial permits StarPoint, Nebula {}

public record StarPoint(String name, double lightYears) implements Celestial {}
public record Nebula(String name, String spectrum) implements Celestial {}`,
        desugarTitle: 'Sealed + Record 的类型封闭契约',
        desugarCode: `// 字节码新增 PermittedSubclasses 属性：
// 编译器彻底知道 Celestial 只有 StarPoint 与 Nebula 两种形态
// 任何外部未知类都无法偷偷实现该接口`,
        desugarNote: '「不可变数据 + 封闭继承」把函数式语言的代数数据类型思想引入了主流工程界。',
        simOutput: [
          'javac --release 17 Celestial.java   // 0 warnings, stable LTS',
          'StarPoint[name=Vega, lightYears=25.04]  |  equals=true',
        ],
        compilerNote: 'Java 17 LTS 开始无需 preview 标志，已成为现代 Java 数据载体的默认标准。',
      },
      java21: {
        versionId: 'java21',
        label: 'Java 21',
        year: '2023',
        statusBadge: 'LTS · 支持解构',
        summary: 'Record Patterns 转正：在模式匹配中直接把对象「剥壳」取出内部字段。',
        code: `public record StarPoint(String name, double lightYears) {}

String describe(Object body) {
    return switch (body) {
        case StarPoint(var name, var ly) when ly < 50 ->
            name + " · 近邻恒星 (" + ly + " ly)";
        case StarPoint(var name, _) ->
            name + " · 深空恒星";
        default -> "未知天体";
    };
}`,
        desugarTitle: '编译器如何脱糖 Record 解构',
        desugarCode: `// 编译器自动生成类型检查 + 访问器调用 + 守卫判断：
if (body instanceof StarPoint $s) {
    String name = $s.name();
    double ly   = $s.lightYears();
    if (ly < 50) return name + " · 近邻恒星 (" + ly + " ly)";
}`,
        desugarNote: '从「先判断类型 → 再强转 → 再调 getter」跃迁为声明式解构，读代码像读自然语言。',
        simOutput: [
          'javac --release 21 Observatory.java   // JEP 440 + 441',
          'Vega · 近邻恒星 (25.04 ly)',
        ],
        compilerNote: 'Java 21 将 Record 生态彻底闭环：构造只需一行，解构同样一行。',
      },
    },
    media: {
      demoId: 'java-record-demo',
      audioDuration: '0:42',
      audioScript:
        '欢迎来到 Java Record 思想胶囊。过去在 Java 8 时代，我们仅仅想表达一颗星球的名称和距离，就不得不手写三四十行样板代码。从 Java 14 预览到 Java 17 正式稳定，Record 用一行声明取代了整页噪音。但它的灵魂并不在于少打字，而在于明确宣告：这个对象生来不可变，它的身份完全等价于它的状态。到了 Java 21，配合模式匹配解构，数据就像透明晶体一样清晰可推理。',
      videoCaption: '30 秒动画拆解：Java 8 POJO 如何一步步演进到 Java 21 Record 解构',
    },
    resonance: [
      {
        langId: 'python',
        capsuleId: 'py-type-contracts',
        label: 'Python · Type Hints & Dataclass',
        note: '看 Python 如何用渐进类型契约表达同样清晰的不可变数据',
      },
      {
        langId: 'cpp',
        capsuleId: 'cpp-views',
        label: 'C++ · 零拷贝只读视图',
        note: '对比 C++ 如何在只读数据传递中连内存拷贝一并消除',
      },
    ],
  },
  {
    id: 'java-switch-pattern',
    langId: 'java',
    title: 'Switch 表达式与模式匹配',
    subtitle: '从易漏 break 的古老语句，进化为完备的数学表达式',
    introducedIn: 'JDK 14 → 21 LTS',
    updatedAt: '2026-12',
    category: '控制流演进',
    essence:
      '早期从 C 继承来的 switch 充满历史包袱：漏写一个 break 就会穿透到下一个分支。现代 Java 将 switch 改造为「必须穷尽所有情况且直接返回值」的表达式，把防御性编程交给了编译器。',
    philosophy: [
      '「语句（Statement）」靠修改外部变量产生副作用，「表达式（Expression）」直接产出结果——后者天然更少 Bug。',
      '消除隐式穿透（fall-through），就是用语法默认值保护人类不犯低级疏忽。',
      '搭配 sealed 接口后，编译器能帮你做穷尽性检查：未来新增一种状态，所有未处理的 switch 立刻高亮提醒。',
    ],
    versionIds: ['java8', 'java14', 'java17', 'java21'],
    defaultVersionId: 'java21',
    snapshots: {
      java8: {
        versionId: 'java8',
        label: 'Java 8',
        year: '2014',
        statusBadge: '语句与穿透陷阱',
        summary: '只能匹配枚举/整型/字符串，必须声明临时变量并小心翼翼写满 break。',
        code: `String orbitSpeed;
switch (lang) {
    case "C":
    case "C++":
        orbitSpeed = "Bare-Metal";
        break; // 漏掉这一行就会酿成静默事故
    case "Java":
        orbitSpeed = "JVM-JIT";
        break;
    default:
        orbitSpeed = "Dynamic";
}`,
        desugarTitle: 'Java 8 控制流缺陷',
        desugarCode: `// 1. orbitSpeed 必须在外部先声明为可变变量
// 2. 忘记 break 不会报编译错误，直接穿透覆写结果
// 3. 根本无法按对象类型分派，只能退回满屏 if-else instanceof`,
        desugarNote: 'C 风格的 fall-through 在 1970 年代省了几条汇编指令，却让人类多付出了五十年排错成本。',
        simOutput: [
          'javac --release 8 SwitchLegacy.java',
          'Result: JVM-JIT   (⚠ fall-through unchecked)',
        ],
        compilerNote: 'Java 8 时代复杂的类型分发只能写冗长的 if / instanceof 链。',
      },
      java14: {
        versionId: 'java14',
        label: 'Java 14',
        year: '2020',
        statusBadge: 'Switch 表达式转正',
        summary: 'JEP 361 正式定型箭头语法 ->：无穿透风险、直接作为值返回。',
        code: `String orbitSpeed = switch (lang) {
    case "C", "C++" -> "Bare-Metal";
    case "Java"     -> "JVM-JIT";
    default         -> "Dynamic";
};`,
        desugarTitle: '编译器脱糖与完备性检查',
        desugarCode: `// 1. 箭头 -> 分支天然隔离作用域，永远不会发生穿透
// 2. 作为表达式，编译器强制你覆盖所有可能路径
// 3. 底层编译为紧凑的 tableswitch / lookupswitch 字节码`,
        desugarNote: '从「命令式赋值」变成「声明式映射」，一行代码一眼看清输入与输出的对应关系。',
        simOutput: [
          'javac --release 14 SwitchExpr.java   // JEP 361 Standard',
          'Result: JVM-JIT   (✓ no fall-through)',
        ],
        compilerNote: 'Java 14 正式消除了延续几十年的 break 遗漏隐患。',
      },
      java17: {
        versionId: 'java17',
        label: 'Java 17',
        year: '2021',
        statusBadge: '类型匹配预览',
        summary: 'instanceof 模式变量转正，switch 开始支持按类型分派（Preview）。',
        code: `// instanceof 模式匹配已在 Java 16/17 正式稳定
if (signal instanceof String text && !text.isBlank()) {
    System.out.println("文本信号: " + text.trim());
}`,
        desugarTitle: '消除冗余强转的脱糖过程',
        desugarCode: `if (signal instanceof String) {
    String text = (String) signal; // 编译器自动插入安全强转
    if (!text.isBlank()) { ... }
}`,
        desugarNote: '人脑明明刚刚判断完它是 String，旧语言却非要你再手动强转一次——模式匹配终结了这种机械重复。',
        simOutput: [
          'javac --release 17 PatternGuard.java',
          '文本信号: Pulsar-01',
        ],
        compilerNote: 'Java 17 让 instanceof 告别了丑陋的手工类型强转。',
      },
      java21: {
        versionId: 'java21',
        label: 'Java 21',
        year: '2023',
        statusBadge: 'LTS · 完备模式匹配',
        summary: '支持类型匹配、null 分支显式处理与 when 守卫条件，无需多余 default。',
        code: `String inspect(Object signal) {
    return switch (signal) {
        case null -> "静默虚空";
        case Integer hz when hz > 1000 -> "高频脉冲 " + hz + "Hz";
        case String msg -> "星际文本: " + msg;
        default -> "未定义信号";
    };
}`,
        desugarTitle: '底层 invokedynamic 类型分派',
        desugarCode: `// JVM 通过 SwitchBootstraps.typeSwitch 引导分派
// 1. 原生接管 null 检查，彻底终结 switch 前套 if (x == null)
// 2. 守卫条件 when 失败时安全回落下一分支`,
        desugarNote: '把空指针防御、类型安全、业务守卫统一收束到同一张清晰表格里。',
        simOutput: [
          'javac --release 21 SignalSwitch.java   // JEP 441 LTS',
          '高频脉冲 1420Hz',
        ],
        compilerNote: 'Java 21 的 switch 已经彻底蜕变为现代函数式模式匹配引擎。',
      },
    },
    media: {
      demoId: 'java-switch-demo',
      audioDuration: '0:38',
      audioScript:
        '听起来只是把冒号换成了箭头，但 Switch 的演进折射出编程语言半个世纪的观念变迁。从前写 switch 像走雷区，漏写一个 break 程序就会滑进错误分支。Java 14 用箭头表达式彻底封印了穿透，Java 21 更是让 switch 能够直接识别类型、优雅接住 null，并用 when 守卫精确过滤。控制流从此不再是指令跳转，而是一张严谨的逻辑地图。',
      videoCaption: '可视化演示：控制流如何从易错穿透进化为完备表达式',
    },
    resonance: [
      {
        langId: 'python',
        capsuleId: 'py-match-case',
        label: 'Python · match / case 结构匹配',
        note: '对比 Python 3.10 引入的结构化模式匹配哲学',
      },
    ],
  },
  {
    id: 'java-virtual-threads',
    langId: 'java',
    title: 'Virtual Threads 虚拟线程',
    subtitle: '把「百万并发」重新交还给最朴素的同步直觉',
    introducedIn: 'JDK 21 LTS',
    updatedAt: '2026-12',
    category: '时间与并发',
    essence:
      '过去为了扛住高并发 I/O，人类被迫扭曲大脑去写回调地狱和复杂的响应式链条。虚拟线程用极其优雅的运行时调度告诉我们：高性能不必以牺牲人类的直觉可读性为代价。',
    philosophy: [
      '操作系统线程昂贵（约 MB 级栈与内核切换），而 JVM 调度的虚拟线程轻量到可以像普通对象一样按需创建百万个。',
      '遇到网络/磁盘等待时，虚拟线程自动从载体线程上「卸载」，把宝贵的 CPU 瞬间让给其他就绪任务。',
      '伟大的底层抽象，往往表现为「复杂留给虚拟机，简单还给思考者」。',
    ],
    versionIds: ['java8', 'java17', 'java21'],
    defaultVersionId: 'java21',
    snapshots: {
      java8: {
        versionId: 'java8',
        label: 'Java 8',
        year: '2014',
        statusBadge: 'OS 线程 1:1 绑定',
        summary: '每个 Java 线程直接对应一个昂贵的内核线程，必须依赖固定线程池小心复用。',
        code: `ExecutorService pool = Executors.newFixedThreadPool(200);
// 10,000 个并发 I/O 请求只能挤在 200 条 OS 线程上排队
for (int i = 0; i < 10_000; i++) {
    pool.submit(() -> callRemoteService());
}`,
        desugarTitle: 'Java 8 线程阻塞真相',
        desugarCode: `// 当远程 HTTP 耗时 200ms 时：
// OS 线程被死死占住、原地发呆 200ms，无法服务其他请求
// 强行开 10,000 个 OS 线程会立刻耗尽数 GB 栈内存`,
        desugarNote: '高并发与可读性曾被视为鱼与熊掌，迫使行业发明了极其晦涩的异步回调框架。',
        simOutput: [
          'Platform Threads: 200 active  |  Queued: 9,800',
          'Heap Stack Overhead: ~200 MB  |  Throughput bottlenecked by I/O wait',
        ],
        compilerNote: 'Java 8 时代并发吞吐受限于 OS 线程数量上限。',
      },
      java17: {
        versionId: 'java17',
        label: 'Java 17',
        year: '2021',
        statusBadge: '异步编排过渡期',
        summary: '通过 CompletableFuture 等异步链条提升吞吐，但调试堆栈支离破碎。',
        code: `CompletableFuture.supplyAsync(() -> fetchUser(id))
    .thenCompose(user -> fetchOrdersAsync(user))
    .thenAccept(orders -> render(orders));
// 代码被迫拆成回调碎片，异常栈难以追踪原始因果`,
        desugarTitle: '响应式编程的心智税',
        desugarCode: `// 虽然解放了 OS 线程等待，但人类必须把自然顺序逻辑
// 拆散进一堆回调函数与状态机中，极大增加维护与排错难度`,
        desugarNote: '机器跑快了，人的大脑却变累了——Project Loom 正是为了终结这种割裂而生。',
        simOutput: [
          'Async Pipeline Running  |  Non-blocking I/O',
          '⚠ Stacktrace fragmented across ForkJoinPool callbacks',
        ],
        compilerNote: '异步链条虽然高效，但与传统同步生态割裂严重。',
      },
      java21: {
        versionId: 'java21',
        label: 'Java 21',
        year: '2023',
        statusBadge: 'LTS · Project Loom 转正',
        summary: '写最直观的顺序代码，JVM 自动在极少数载体线程上挂载/卸载海量虚拟线程。',
        code: `try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 100_000; i++) {
        executor.submit(() -> callRemoteService());
    }
} // 10 万个并发任务，轻松跑在几条 CPU 载体线程之上`,
        desugarTitle: 'JVM 幕后 Continuation 挂载机制',
        desugarCode: `// 1. 执行到阻塞 I/O 时，JVM 把虚拟线程栈帧快照存入堆（Unmount）
// 2. 载体 OS 线程毫秒间切去执行另一个就绪虚拟线程（Mount）
// 3. I/O 完成后自动唤醒恢复，堆栈清晰如初，无需任何回调地狱`,
        desugarNote: '虚拟线程不是让单个 CPU 算得更快，而是彻底消除了 I/O 等待造成的线程饥饿。',
        simOutput: [
          'Virtual Threads: 100,000 spawned  |  Carrier OS Threads: 8',
          'Completed 100k concurrent I/O tasks cleanly  (✓ linear stacktraces)',
        ],
        compilerNote: 'JEP 444 在 Java 21 正式转正，重塑了整个 Java 服务端并发哲学。',
      },
    },
    media: {
      demoId: 'java-vthread-demo',
      audioDuration: '0:46',
      audioScript:
        '为什么 Java 21 的虚拟线程被称为十年来最激动人心的演进？想象一家餐厅只有四位大厨，也就是 CPU 核心。过去每来一位客人点单，大厨做完菜后还要傻站在桌边等客人吃完，人一多餐厅立刻瘫痪。虚拟线程让大厨在客人等待上菜或用餐的空隙，瞬间转身去服务下一桌。我们终于可以重新用最朴素的顺序直觉写代码，同时从容驾驭十万级并发。',
      videoCaption: '动态演示：载体线程如何丝滑挂载与卸载虚拟线程',
    },
    resonance: [
      {
        langId: 'python',
        capsuleId: 'py-asyncio',
        label: 'Python · Asyncio 协作事件循环',
        note: '对比 Python 显式 async/await 与 Java 无感虚拟线程两条不同路线',
      },
    ],
  },
  {
    id: 'java-text-blocks',
    langId: 'java',
    title: 'Text Blocks 文本块',
    subtitle: '告别反斜杠地狱，让结构化文本恢复本来的样貌',
    introducedIn: 'JDK 14 → 17 LTS',
    updatedAt: '2026-12',
    category: '表达清晰度',
    essence:
      '当你在代码里嵌入 JSON、SQL 或 HTML 时，满屏的转义双引号与加号拼接会彻底摧毁阅读体验。Text Blocks 通过编译期智能剥离公共缩进，让嵌套语言保持原汁原味的排版美感。',
    philosophy: [
      '代码是写给人读的，只是顺便交给机器执行——视觉噪音每减少一分，理解错误就减少一半。',
      '巧妙的「结束引号决定公共缩进基准」规则，展现了语言设计师在细节处的极高审美。',
    ],
    versionIds: ['java8', 'java14', 'java17'],
    defaultVersionId: 'java17',
    snapshots: {
      java8: {
        versionId: 'java8',
        label: 'Java 8',
        year: '2014',
        statusBadge: '转义拼接泥潭',
        summary: '每一行都要手敲引号、转义反斜杠与 \\n，修改结构极其痛苦。',
        code: `String json = "{\\n" +
    "  \\"atlas\\": \\"Code Atlas\\",\\n" +
    "  \\"year\\": 1995\\n" +
    "}";`,
        desugarTitle: '视觉噪音分析',
        desugarCode: `// 一段 4 行 JSON 混入了 12 个额外引号与转义符
// 肉眼极难第一时间发现漏掉的逗号或错位大括号`,
        desugarNote: '机器毫不在乎反斜杠，但人类的认知带宽就这样被无意义符号白白消耗。',
        simOutput: ['{"atlas": "Code Atlas", "year": 1995}'],
        compilerNote: 'Java 8 长期缺少多行原始字符串字面量支持。',
      },
      java14: {
        versionId: 'java14',
        label: 'Java 14',
        year: '2020',
        statusBadge: '第二轮预览完善',
        summary: '引入三引号 """ 与行尾续行符 \\，细化了空白缩进处理规则。',
        code: `String json = """
        {
          "atlas": "Code Atlas",
          "year": 1995
        }
        """;`,
        desugarTitle: '编译期三步剥离算法',
        desugarCode: `// 1. 统一换行符为 LF (\\n)
// 2. 以最左端有效字符（含结束 """）为准，自动裁掉左侧公共缩进
// 3. 编译产物仍是普通 java.lang.String，零运行时开销`,
        desugarNote: '完全在编译阶段完成规范化，既允许代码美观缩进，又不会把多余空格带入结果。',
        simOutput: ['javac --release 14 --enable-preview', '{"atlas": "Code Atlas", "year": 1995}'],
        compilerNote: 'JDK 14 精调了缩进控制，为 JDK 15/17 正式定型铺平道路。',
      },
      java17: {
        versionId: 'java17',
        label: 'Java 17',
        year: '2021',
        statusBadge: 'LTS 正式稳定',
        summary: '结合 formatted() 方法，多行结构化模板干净利落、所见即所得。',
        code: `String card = """
        {
          "atlas": "%s",
          "paradigm": "%s"
        }
        """.formatted("Code Atlas", "Computing Thought");`,
        desugarTitle: '零成本编译产物',
        desugarCode: `// 常量池中直接存入干净的规范化字符串
// 运行时与普通 String 完全一致，没有任何额外对象包装`,
        desugarNote: '好的语法糖像空气一样：运行期零成本，阅读期如沐春风。',
        simOutput: ['{"atlas": "Code Atlas", "paradigm": "Computing Thought"}'],
        compilerNote: 'JDK 15 转正并纳入 Java 17 LTS，成为编写 SQL/JSON 模板的标准方式。',
      },
    },
    media: {
      demoId: 'java-textblock-demo',
      audioDuration: '0:32',
      audioScript:
        'Text Blocks 看起来是一个小小的语法糖，却藏着语言设计的温柔巧思。它最聪明的地方在于「结束三引号的位置就是一把标尺」：你把三引号往左挪，就能精确控制保留多少左侧缩进。全部计算在编译期完成，运行时不花一分开销，只为把清爽的排版还给阅读代码的人。',
      videoCaption: '互动示意：移动结束三引号，观察编译器如何裁切公共缩进',
    },
  },
]
