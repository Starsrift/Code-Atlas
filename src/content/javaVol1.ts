import type { ThoughtCapsule } from '../types/atlas'

/**
 * 《Java 核心技术 · 卷 I：基础知识》（13th Edition / Java 21 LTS）
 * 涵盖全卷第 1~11 章完整思想脉络
 */
export const JAVA_VOL1_CAPSULES: ThoughtCapsule[] = [
  {
    id: 'java-jvm-bytecode',
    langId: 'java',
    volumeId: 'vol1',
    chapter: '卷 I · 01-02',
    title: 'JVM 跨平台与字节码哲学',
    subtitle: '「一次编译、到处运行」背后，分层虚拟机的工程智慧',
    introducedIn: 'JDK 1 → 21 LTS',
    updatedAt: '2026-12',
    category: '虚拟机基础',
    essence:
      'Java 不直接把代码编译成某款特定 CPU 的机器码，而是先编译成平台无关的字节码（.class），再由 JVM 在运行时动态观测热点并 JIT 编译为本地极限机器码。',
    philosophy: [
      '「增加一个中间抽象层」解决了硬件碎片化与安全隔离两大世纪难题。',
      '解释执行负责秒级启动，JIT 热点编译负责越跑越快——这是静态与动态世界最成功的混血设计。',
      '现代 Java（JDK 11+ 与 21）还大幅简化了上手仪式感：单文件源码直接运行，不再为 Hello World 写繁琐样板。',
    ],
    versionIds: ['java8', 'java17', 'java21'],
    defaultVersionId: 'java21',
    snapshots: {
      java8: {
        versionId: 'java8',
        label: 'Java 8',
        year: '2014',
        statusBadge: '经典两步编译',
        summary: '必须先手动 javac 编译生成 .class 字节码，再用 java 命令启动 JVM 加载。',
        code: `public class HelloAtlas {
    public static void main(String[] args) {
        System.out.println("Bytecode runs anywhere.");
    }
}
// 终端必须执行两步：
// 1. javac HelloAtlas.java -> 生成 HelloAtlas.class
// 2. java HelloAtlas`,
        desugarTitle: 'javap -c 字节码一瞥',
        desugarCode: `// .class 文件本质是面向栈的虚拟机指令集：
0: getstatic     #2 // Field System.out
3: ldc           #3 // String "Bytecode runs anywhere."
5: invokevirtual #4 // Method PrintStream.println
8: return`,
        desugarNote: '同一份 .class 字节码无需重编译，即可在 x86、ARM、macOS、Linux 与 Windows 上丝滑运行。',
        simOutput: [
          'javac HelloAtlas.java && java HelloAtlas',
          'Bytecode runs anywhere.',
        ],
        compilerNote: 'Java 8 是企业级应用普及最广的里程碑版本。',
      },
      java17: {
        versionId: 'java17',
        label: 'Java 17',
        year: '2021',
        statusBadge: '单文件源码直跑 + ZGC',
        summary: 'JDK 11 起支持直接 java HelloAtlas.java 内存编译运行，并内置亚毫秒级 ZGC。',
        code: `public class HelloAtlas {
    public static void main(String[] args) {
        System.out.println("JVM: " + Runtime.version());
    }
}
// 一步直跑（内存中编译，不产生垃圾 .class 文件）：
// java HelloAtlas.java`,
        desugarTitle: 'JIT 热点优化机制（C1 / C2）',
        desugarCode: `// 1. 首次执行：字节码解释器快速启动
// 2. 热点计数达阈值：C1/C2 编译器在后台将其编译为原生 CPU 指令
// 3. 分代 GC / ZGC 在停顿 < 1ms 内完成大堆回收`,
        desugarNote: 'Java 早已不是「慢」的代名词：长期运行的服务端程序经 JIT 内联优化后可逼近 C++ 速度。',
        simOutput: ['java HelloAtlas.java', 'JVM: 17.0.12+7-LTS  |  ZGC ready'],
        compilerNote: 'JEP 330 让 Java 也能像脚本一样轻快验证小想法。',
      },
      java21: {
        versionId: 'java21',
        label: 'Java 21',
        year: '2023',
        statusBadge: '极简入口预览 + 分代 ZGC',
        summary: 'JEP 445 预览去除 public static void main 冗长仪式，分代 ZGC 正式转正。',
        code: `// Java 21+ 极简入口预览（--enable-preview）
void main() {
    System.out.println("少一点仪式，多一点思考。");
}`,
        desugarTitle: '编译器隐式包装的温和进化',
        desugarCode: `// 编译器自动为极简 main() 合成匿名顶层类与标准入口点
// 同时保持 100% 向后兼容三十年前写下的每一份字节码`,
        desugarNote: '三十年向后兼容与持续现代化减法并行，是 Java 生态经久不衰的秘密。',
        simOutput: [
          'java --enable-preview HelloAtlas.java',
          '少一点仪式，多一点思考。',
        ],
        compilerNote: 'Java 21 LTS 正式引入分代 ZGC，吞吐与低延迟双收。',
      },
    },
    media: {
      demoId: 'java-jvm-demo',
      audioDuration: '0:42',
      audioScript:
        '欢迎来到《Java 核心技术》卷一开篇。理解 Java 的第一把钥匙是字节码与虚拟机。为什么不直接编译成机器码？因为多加一层虚拟机，让同一份程序得以横跨不同芯片与操作系统；而运行时热点编译器又能边跑边把常用路径翻译成极致机器码。它用分层抽象，把跨平台与高性能巧妙缝合在了一起。',
      videoCaption: '30 秒动画：一份 .java 源码如何穿过字节码与 JIT 变成原生指令',
    },
  },
  {
    id: 'java-switch-pattern',
    langId: 'java',
    volumeId: 'vol1',
    chapter: '卷 I · 03',
    title: 'Switch 表达式与模式匹配',
    subtitle: '从易漏 break 的古老语句，进化为完备的数学表达式',
    introducedIn: 'JDK 14 → 21 LTS',
    updatedAt: '2026-12',
    category: '程序结构',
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
        statusBadge: 'instanceof 模式变量',
        summary: 'instanceof 模式匹配转正，告别「先判类型再手工强转」的机械重复。',
        code: `if (signal instanceof String text && !text.isBlank()) {
    System.out.println("文本信号: " + text.trim());
}`,
        desugarTitle: '消除冗余强转的脱糖过程',
        desugarCode: `if (signal instanceof String) {
    String text = (String) signal; // 编译器自动插入安全强转
    if (!text.isBlank()) { ... }
}`,
        desugarNote: '人脑明明刚刚判断完它是 String，旧语言却非要你再手动强转一次——模式匹配终结了这种重复。',
        simOutput: ['javac --release 17 PatternGuard.java', '文本信号: Pulsar-01'],
        compilerNote: 'Java 17 让 instanceof 告别了丑陋的手工类型强转。',
      },
      java21: {
        versionId: 'java21',
        label: 'Java 21',
        year: '2023',
        statusBadge: 'LTS · 完备模式匹配',
        summary: '支持类型匹配、null 分支显式处理与 when 守卫条件。',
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
    id: 'java-text-blocks',
    langId: 'java',
    volumeId: 'vol1',
    chapter: '卷 I · 03+',
    title: 'Text Blocks 文本块',
    subtitle: '告别反斜杠地狱，让结构化文本恢复本来的样貌',
    introducedIn: 'JDK 14 → 17 LTS',
    updatedAt: '2026-12',
    category: '程序结构',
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
  {
    id: 'java-record',
    langId: 'java',
    volumeId: 'vol1',
    chapter: '卷 I · 04',
    title: '对象、类与 Record 数据载体',
    subtitle: '40 行样板代码如何被浓缩成 1 行透明不可变契约',
    introducedIn: 'JDK 14 → 21 LTS',
    updatedAt: '2026-12',
    category: '对象与类',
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
        desugarNote: '借助 JVM invokedynamic 动态引导生成，字节码极其精简。',
        simOutput: [
          'javac --release 14 --enable-preview StarPoint.java',
          'StarPoint[name=Vega, lightYears=25.04]',
        ],
        compilerNote: 'Java 14 属于预览阶段，验证社区反馈后在 JDK 16/17 正式定型。',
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
    ],
  },
  {
    id: 'java-sealed-inheritance',
    langId: 'java',
    volumeId: 'vol1',
    chapter: '卷 I · 05',
    title: '继承边界、密封类与反射',
    subtitle: '从「谁都能继承」的失控树，走向可精确穷举的封闭领域模型',
    introducedIn: 'JDK 17 → 21 LTS',
    updatedAt: '2026-12',
    category: '继承与多态',
    essence:
      '早期面向对象过度迷信开放继承，结果子类漫天飞舞、脆弱基类牵一发而动全身。现代 Java 用 sealed / permits 给出「第三种选择」：既允许继承多态，又严格限定合法子类的名单。',
    philosophy: [
      '「要么完全开放（public class），要么彻底封死（final）」曾是一种粗糙的二元对立；sealed 带来了精准的领域边界控制。',
      '当类型宇宙是封闭的，编译器就能替你完成完备性校验——不再需要心虚地写一个永远不该走到的 default 分支。',
      '反射（Reflection）虽能在运行时解剖任何类，但现代 Java 模块化有意收紧了非法反射，以捍卫封装尊严。',
    ],
    versionIds: ['java8', 'java17', 'java21'],
    defaultVersionId: 'java21',
    snapshots: {
      java8: {
        versionId: 'java8',
        label: 'Java 8',
        year: '2014',
        statusBadge: '开放继承与兜底无奈',
        summary: '只能靠 package-private 构造器勉强限制继承，调用方永远无法确定是否还有未知子类。',
        code: `public abstract class Shape {
    Shape() {} // 只能靠包访问权限勉强防御外部继承
}
public final class Circle extends Shape { double r; }
public final class Rect   extends Shape { double w, h; }
// 外部无法穷举全部子类，必须写防御性 throw IllegalStateException`,
        desugarTitle: '开放继承的推理盲区',
        desugarCode: `// 编译器视角：随时可能有第三方 jar 新增 class WeirdShape extends Shape
// 因此无法在编译期检查你是否漏掉了某个分支`,
        desugarNote: '没有封闭边界的类型层次，迫使开发者用运行期报错代替编译期保障。',
        simOutput: ['javac --release 8 Shape.java  // open hierarchy'],
        compilerNote: 'Java 8 没有语言级「受控继承」机制。',
      },
      java17: {
        versionId: 'java17',
        label: 'Java 17',
        year: '2021',
        statusBadge: 'JEP 409 Sealed Classes 转正',
        summary: '使用 sealed + permits 明确列举合法子类清单，并可通过反射读取 getPermittedSubclasses()。',
        code: `public sealed interface Shape permits Circle, Rect {}

public record Circle(double r) implements Shape {}
public record Rect(double w, double h) implements Shape {}`,
        desugarTitle: '字节码 PermittedSubclasses 与反射支持',
        desugarCode: `// ClassFile 新增 PermittedSubclasses 属性表
// JVM 类加载校验：任何未在 permits 名单里的子类加载时直接抛出 IncompatibleClassChangeError
// Shape.class.isSealed() == true`,
        desugarNote: '封装不再是口头注释，而是由 JVM 类加载器强制执行的铁律。',
        simOutput: [
          'Shape.class.isSealed() -> true',
          'Permitted: [Circle, Rect]',
        ],
        compilerNote: 'Java 17 让面向对象正式拥有了和函数式语言媲美的和类型（Sum Types）。',
      },
      java21: {
        versionId: 'java21',
        label: 'Java 21',
        year: '2023',
        statusBadge: '零 default 穷尽匹配',
        summary: '在 switch 中匹配 sealed 类型，穷举全部子类后无需 default；若未来新增子类，编译立刻报错提醒。',
        code: `double area(Shape s) {
    return switch (s) {
        case Circle(var r)      -> Math.PI * r * r;
        case Rect(var w, var h) -> w * h;
        // 无需 default！编译器已数学证明不可能有第三种 Shape
    };
}`,
        desugarTitle: '面向未来重构的护城河',
        desugarCode: `// 假如半年后你给 Shape 加上 permits Triangle：
// 所有忘记处理 Triangle 的 switch 会在编译瞬间全部标红！`,
        desugarNote: '这正是「面向数据编程（Data-Oriented Programming）」在现代 Java 中的终极形态。',
        simOutput: ['javac --release 21 Geometry.java  ->  Exhaustive ✓', 'area(Circle(2)) == 12.566'],
        compilerNote: 'Sealed + Record + Switch 是现代 Java 21 建模的三驾马车。',
      },
    },
    media: {
      demoId: 'java-switch-demo',
      audioDuration: '0:40',
      audioScript:
        '面向对象刚流行时，人们觉得继承越开放越好。但几十年大型项目教训告诉我们：失控的继承树是维护噩梦。Java 17 的密封类 sealed 用极其优雅的一笔划清了边界——只允许名单上的子类存在。到了 Java 21，你甚至不用写多余的 default，只要将来新增一种业务状态，编译器会自动找出全项目所有漏改的地方。',
    },
  },
  {
    id: 'java-lambda-interface',
    langId: 'java',
    volumeId: 'vol1',
    chapter: '卷 I · 06',
    title: '接口、Lambda 与方法引用',
    subtitle: '把「行为」当成一等公民传递，且不产生一堆匿名类垃圾',
    introducedIn: 'JDK 8 → 21 LTS',
    updatedAt: '2026-12',
    category: '接口与函数式',
    essence:
      '过去为了把一小段逻辑传给排序函数或按钮事件，必须大动干戈新建一个匿名内部类。Lambda 与函数式接口让「行为参数化」像传一个数字一样自然，底层更用 invokedynamic 彻底避免了 .class 文件爆炸。',
    philosophy: [
      '接口的 default 方法解决了一个世纪难题：如何在不破坏全球数百万旧实现类的前提下，为老接口（如 Collection）演进新能力。',
      'Lambda 不是匿名内部类的简单语法糖！它通过 JVM invokedynamic 动态生成轻量调用点，内存与类加载速度远胜旧写法。',
      '方法引用（String::compareToIgnoreCase）则进一步把「做什么」提炼到极致——连参数名字都可以省略。',
    ],
    versionIds: ['java8', 'java17', 'java21'],
    defaultVersionId: 'java21',
    snapshots: {
      java8: {
        versionId: 'java8',
        label: 'Java 8',
        year: '2014',
        statusBadge: '函数式革命里程碑',
        summary: '引入 Lambda、函数式接口 (@FunctionalInterface)、方法引用与接口 default 方法。',
        code: `// Java 7 之前要写 6 行匿名内部类 new Comparator<String>() { ... }
// Java 8 一行传递行为：
stars.sort((a, b) -> Integer.compare(a.length(), b.length()));

// 进一步提炼为方法引用：
stars.sort(Comparator.comparingInt(String::length));`,
        desugarTitle: 'invokedynamic 如何避免匿名类爆炸',
        desugarCode: `// 旧匿名内部类：编译生成 Outer$1.class、Outer$2.class 磁盘文件
// Lambda 表达式：编译为一个私有静态方法 lambda$main$0
// 运行首次调用时由 LambdaMetafactory 动态绑定，无额外磁盘 .class！`,
        desugarNote: '无捕获外部变量的 Lambda 甚至会被 JVM 缓存为全局单例，零堆内存分配。',
        simOutput: ['stars.sort(comparingInt(String::length))', '["C", "Go", "C++", "Java", "Python"]'],
        compilerNote: 'Java 8 彻底重塑了 Java 编程气质，正式融合函数式思维。',
      },
      java17: {
        versionId: 'java17',
        label: 'Java 17',
        year: '2021',
        statusBadge: '接口 private 方法 + var 参数',
        summary: '支持接口内部 private 辅助方法复用 default 逻辑，Lambda 参数支持 var 挂载注解。',
        code: `public interface Formatter {
    default String wrap(String s) { return clean(s).toUpperCase(); }
    private String clean(String s) { return s == null ? "" : s.trim(); }
}

BiFunction<String, String, String> join =
    (@NotNull var a, @NotNull var b) -> a + " · " + b;`,
        desugarTitle: '接口的演进平衡术',
        desugarCode: `// public 抽象方法 -> 强契约
// default 方法    -> 向后兼容的能力扩展
// private 方法    -> 避免多个 default 方法之间复制粘贴代码`,
        desugarNote: '接口在保持「无实例状态」的清爽前提下，进化出了极强的组合复用力。',
        simOutput: ['join.apply("Code", "Atlas")  ->  "Code · Atlas"'],
        compilerNote: 'JDK 9 引入接口 private 方法，JDK 11 允许在 Lambda 参数使用 var。',
      },
      java21: {
        versionId: 'java21',
        label: 'Java 21',
        year: '2023',
        statusBadge: '未命名参数 _ 预览',
        summary: '当 Lambda 并不关心某个入参时，可用 _ 明确表达「刻意忽略」，消除噪音命名。',
        code: `// JEP 443：明确告诉读者，这里只关心 key，刻意忽略 value
map.forEach((lang, _) -> System.out.println("Star lit: " + lang));`,
        desugarTitle: '表达意图的极致克制',
        desugarCode: `// 过去不得不编造 unused / ignored 等无意义变量名
// 下划线 _ 是语言级的语义声明：「此参数存在，但此逻辑与它无关」`,
        desugarNote: '编程语言越成熟，越懂得用极细微的记号减少读者的心智猜测。',
        simOutput: ['Star lit: Java', 'Star lit: Python'],
        compilerNote: '未命名变量 _ 在 Java 21 预览、Java 22 正式转正。',
      },
    },
    media: {
      demoId: 'java-lambda-demo',
      audioDuration: '0:41',
      audioScript:
        '很多人都以为 Lambda 只是把匿名内部类写短了一点，其实幕后藏着 JVM 最精妙的工程优化。传统匿名类每写一个就会多生成一个 class 文件，而 Lambda 借助 invokedynamic 指令，在运行时按需轻盈绑定，不捕获变量时甚至零内存分配。它让 Java 第一次真正把「一段行为」变成了轻盈的一等公民。',
    },
  },
  {
    id: 'java-exceptions-try',
    langId: 'java',
    volumeId: 'vol1',
    chapter: '卷 I · 07',
    title: '异常体系与资源自动收口',
    subtitle: '受检异常的善意与争议，以及 try-with-resources 的防错美学',
    introducedIn: 'JDK 7 → 21 LTS',
    updatedAt: '2026-12',
    category: '健壮性与容错',
    essence:
      '真实世界的磁盘会满、网络会断。Java 通过严谨的异常层次结构与 try-with-resources 自动关闭协议，教会我们两件事：绝不沉默吞掉错误，且无论是否出错，资源都必须安全退场。',
    philosophy: [
      '「受检异常（Checked Exception）」初衷是强迫开发者直面 I/O 失败，但在高阶 Lambda 流里显得笨重——工程界逐渐形成共识：可恢复契约用显式结果或受检异常，编程缺陷用非受检异常。',
      'try-with-resources 在关闭资源时若主逻辑和 close() 同时抛异常，会自动用 addSuppressed() 保留主异常现场而不被覆盖！',
      'Java 14 的「Helpful NullPointerException」精确指出究竟哪个链式调用为 null，节省了全球开发者无数小时。',
    ],
    versionIds: ['java8', 'java14', 'java17', 'java21'],
    defaultVersionId: 'java21',
    snapshots: {
      java8: {
        versionId: 'java8',
        label: 'Java 8',
        year: '2014',
        statusBadge: 'try-with-resources 普及',
        summary: '任何实现 AutoCloseable 的资源放入 try(...)，离开块自动按逆序安全关闭。',
        code: `try (var in = Files.newBufferedReader(path)) {
    return in.readLine();
} catch (IOException e) {
    throw new UncheckedIOException("读取星图失败: " + path, e);
}`,
        desugarTitle: '编译器幕后脱糖（保留主异常现场）',
        desugarCode: `// 编译器展开为严密的 finally + addSuppressed 保护：
// 若 readLine() 抛出主异常 A，紧接着 in.close() 又抛出异常 B：
// 旧式 finally 会让 B 粗暴覆盖 A！
// try-with-resources 会把 B 挂在 A.addSuppressed(B) 上，保住真凶！`,
        desugarNote: '这才是 try-with-resources 远胜手写 finally 的隐秘价值：绝不让收尾异常掩盖真正病因。',
        simOutput: ['try-with-resources: Reader closed cleanly  |  cause preserved'],
        compilerNote: 'Java 7 引入，Java 8 全面取代冗长的 try-finally-close 嵌套。',
      },
      java14: {
        versionId: 'java14',
        label: 'Java 14',
        year: '2020',
        statusBadge: 'JEP 358 精准空指针诊断',
        summary: 'JVM 通过分析字节码自动指出链式调用中究竟哪一环为 null。',
        code: `// 假设 user.profile().avatar() 触发空指针：
String url = user.profile().avatar().url();
// 过去只冷冰冰地报一行：NullPointerException at Line 2`,
        desugarTitle: 'JVM 字节码反推诊断信息',
        desugarCode: `// Java 14+ 精准报错：
// Cannot invoke "Avatar.url()" because the return value of
// "Profile.avatar()" is null`,
        desugarNote: '无需修改一行业务代码，JVM 自动替你把「大海捞针」变成「指哪打哪」。',
        simOutput: [
          'Cannot invoke "Avatar.url()" because "Profile.avatar()" is null',
        ],
        compilerNote: 'JDK 14 引入并在 JDK 15 起默认全局开启。',
      },
      java17: {
        versionId: 'java17',
        label: 'Java 17',
        year: '2021',
        statusBadge: '更简洁的外部资源引入',
        summary: 'Java 9+ 允许直接将已声明的 effectively final 资源变量放进 try(res)，告别多余临时赋值。',
        code: `BufferedReader reader = Files.newBufferedReader(path);
try (reader) { // 无需再写 try (var r = reader)
    return reader.readLine();
}`,
        desugarTitle: '可读性与严谨性的双重收敛',
        desugarCode: `// 同样自动逆序调用 reader.close() 并完整处理 suppressed 异常`,
        desugarNote: '配合 System.Logger 统一日志门面，异常与可观测性形成清晰闭环。',
        simOutput: ['JDK 17 LTS: effectively-final resource auto-closed ✓'],
        compilerNote: '绝不写空 catch (Exception e) {} 是所有生产团队的铁血红线。',
      },
      java21: {
        versionId: 'java21',
        label: 'Java 21',
        year: '2023',
        statusBadge: '异常与模式匹配协同',
        summary: '领域建模推荐用 sealed Result 表达可预期业务失败，把异常留给真正意外的系统故障。',
        code: `sealed interface LoadResult permits Found, Missing {}
record Found(String text) implements LoadResult {}
record Missing(String reason) implements LoadResult {}
// 业务缺失不再靠抛异常走控制流，异常回归真正的「异常」`,
        desugarTitle: '异常语义回归纯粹',
        desugarCode: `// 构造异常堆栈（fillInStackTrace）代价高昂
// 把可预期的「未找到 / 校验失败」用 sealed Result 表达，既快又清晰`,
        desugarNote: '现代 Java 正在把「预期失败」与「意外崩溃」优雅分流。',
        simOutput: ['LoadResult -> Found("Star catalog v21")  |  0 stacktrace cost'],
        compilerNote: '卷一第 7 章的核心忠告：早抛出、晚捕获、留住因果链。',
      },
    },
    media: {
      demoId: 'java-switch-demo',
      audioDuration: '0:39',
      audioScript:
        '为什么说 try-with-resources 比你手写 finally 高明得多？因为当读取文件和关闭文件同时报错时，手写 finally 会把真正的原因吞掉，只抛出关闭错误；而编译器展开的 try-with-resources 会把关闭异常挂在主异常身上，死死保住第一案发现场。加上 Java 14 之后精准定位空指针的提示，Java 把容错做到了骨子里。',
    },
    resonance: [
      {
        langId: 'cpp',
        capsuleId: 'cpp-expected',
        label: 'C++23 · std::expected 显式错误值',
        note: '对比 C++ 如何用值语义类型把预期失败与异常彻底分流',
      },
    ],
  },
  {
    id: 'java-generics-erasure',
    langId: 'java',
    volumeId: 'vol1',
    chapter: '卷 I · 08',
    title: '泛型与类型擦除真相',
    subtitle: '为什么 Java 选择在运行期「擦掉」泛型？一场关于兼容性的历史抉择',
    introducedIn: 'JDK 5 → 21 LTS',
    updatedAt: '2026-12',
    category: '泛型程序设计',
    essence:
      '泛型让我们能在编译期把类型错误扼杀在摇篮里，而不是留到线上爆出 ClassCastException。Java 当年为了让新泛型代码与全世界上亿行旧版字节码无缝共存，做出了极具魄力的权衡：编译期严查、运行期擦除。',
    philosophy: [
      'List<String> 与 List<Integer> 在运行时都是同一个 List.class——知道这一点，你就能瞬间理解为什么不能 new T() 或 instanceof List<String>。',
      'PECS 口诀（Producer Extends, Consumer Super）是通配符的灵魂：只从中读数据用 ? extends T，只往里塞数据用 ? super T。',
      '所有语言设计都是权衡：C++ 模板选择编译期膨胀换零开销，Java 选择类型擦除换极致的二进制向后兼容。',
    ],
    versionIds: ['java8', 'java17', 'java21'],
    defaultVersionId: 'java21',
    snapshots: {
      java8: {
        versionId: 'java8',
        label: 'Java 8',
        year: '2014',
        statusBadge: '菱形推导 + PECS 黄金法则',
        summary: '编译器自动推导 <> 类型参数，并用通配符构建类型安全的通用算法。',
        code: `// PECS 原则：src 只生产（extends），dst 只消费（super）
static <T> void copy(List<? extends T> src, List<? super T> dst) {
    for (T item : src) {
        dst.add(item);
    }
}
List<Integer> ints = Arrays.asList(1, 2, 3);
List<Number>  nums = new ArrayList<>();
copy(ints, nums); // 协变读 + 逆变写，类型绝对安全`,
        desugarTitle: '编译器「类型擦除」后真实字节码',
        desugarCode: `// 运行期泛型参数 T 被擦除为限定类型 Object：
static void copy(List src, List dst) {
    for (Object item : src) {
        dst.add(item); // 编译器已在调用处验证合法性，必要时自动插强转
    }
}`,
        desugarNote: '正是因为擦除，JDK 5 发布的集合库无需拆成两套 API，全行业零痛升级。',
        simOutput: [
          'ints.getClass() == nums.getClass()  ->  true (erased to ArrayList)',
          'copy(ints, nums) -> [1, 2, 3]',
        ],
        compilerNote: '理解类型擦除与桥接方法，就打通了 Java 泛型最难的任督二脉。',
      },
      java17: {
        versionId: 'java17',
        label: 'Java 17',
        year: '2021',
        statusBadge: 'var 减轻嵌套视觉噪音',
        summary: '局部变量类型推断 var 搭配清晰泛型构造，既保留严格静态检查又不再重复啰嗦。',
        code: `var catalog = new HashMap<String, List<StarPoint>>();
// 编译期 catalog 依然拥有完整的 Map<String, List<StarPoint>> 强类型`,
        desugarTitle: 'var 不是动态类型！',
        desugarCode: `// 编译器直接把右侧完整泛型类型写入字节码局部变量表
// 绝不是 JavaScript 的 var 或 Python 的动态变量`,
        desugarNote: '类型安全一分不减，只是替你免去了在等号左右把同一长串类型抄两遍。',
        simOutput: ['javac --release 17 -> inferred HashMap<String, List<StarPoint>>'],
        compilerNote: 'JDK 10 引入 var，与泛型配合极大提升了代码整洁度。',
      },
      java21: {
        versionId: 'java21',
        label: 'Java 21',
        year: '2023',
        statusBadge: '泛型 Record 模式匹配',
        summary: 'Java 21 允许在模式匹配中直接解构泛型 Record，编译器自动推导出元素类型。',
        code: `record Box<T>(T value) {}

static void open(Box<String> box) {
    if (box instanceof Box(var content)) {
        System.out.println(content.toUpperCase()); // content 自动推导为 String
    }
}`,
        desugarTitle: '编译期静态推导 + 擦除边界守卫',
        desugarCode: `// 当外层类型已知为 Box<String> 时，编译器安全推导内部 var 为 String
// 若外层仅为 Object，则只能匹配无界通配符 Box<?>`,
        desugarNote: '泛型与模式匹配汇合，让「编译期安全」与「阅读极简」达成完美平衡。',
        simOutput: ['open(new Box<>("nebula"))  ->  NEBULA'],
        compilerNote: '牢记 PECS 与擦除原理，再复杂的泛型签名都能一眼看穿。',
      },
    },
    media: {
      demoId: 'java-generics-demo',
      audioDuration: '0:45',
      audioScript:
        '为什么在 Java 里，装字符串的列表和装整数的列表在运行时的类竟然完全相同？这就是著名的类型擦除。当年为了不让全世界的旧 Java 程序一夜崩溃，设计者把泛型检查全部放在编译阶段，运行期则擦回原始对象。这种「为了兼容性做减法」的工程智慧，也是 Java 历经三十年依然稳如磐石的原因。',
    },
  },
  {
    id: 'java-collections-sequenced',
    langId: 'java',
    volumeId: 'vol1',
    chapter: '卷 I · 09',
    title: '集合框架与有序集合演进',
    subtitle: '从接口与实现解耦的经典设计，到 Java 21 统一首尾契约',
    introducedIn: 'JDK 8 → 21 LTS',
    updatedAt: '2026-12',
    category: '数据结构与集合',
    essence:
      'Java 集合框架是软件工程教科书级的「接口与实现分离」典范。从 Java 8 的 HashMap 防攻击树化、Java 9 不可变工厂 List.of()，到 Java 21 补齐二十五年缺口的 SequencedCollection，集合一直在向更安全、更对称演进。',
    philosophy: [
      '面向接口编程（List / Set / Map）让你能用一行改动在 ArrayList 与 LinkedList 间切换，而业务代码毫发无伤。',
      'Java 8 的 HashMap 在桶冲突链表超过 8 时自动转为红黑树，用 O(log n) 粉碎了哈希碰撞 DoS 攻击。',
      '过去拿最后一个元素，List 要写 list.get(list.size() - 1)，Deque 要写 getLast()，Set 要写 last()——Java 21 终于用一个接口统一了「顺序感」。',
    ],
    versionIds: ['java8', 'java17', 'java21'],
    defaultVersionId: 'java21',
    snapshots: {
      java8: {
        versionId: 'java8',
        label: 'Java 8',
        year: '2014',
        statusBadge: 'HashMap 树化 + 繁琐取尾',
        summary: 'HashMap 底层引入红黑树抗碰撞退化；但创建不可变列表和取末位元素依然啰嗦。',
        code: `List<String> langs = Collections.unmodifiableList(
    Arrays.asList("C", "C++", "Java", "Python")
);
String last = langs.get(langs.size() - 1); // 极易写错下标越界`,
        desugarTitle: 'HashMap 底层数据结构演进',
        desugarCode: `// Java 7：数组 + 单链表（极端哈希碰撞退化为 O(n)）
// Java 8：数组 + 链表 + 红黑树（单桶 >= 8 且容量 >= 64 自动树化）`,
        desugarNote: '数据结构的选择不是纸上谈兵，直接关系到服务在极端流量下的生死。',
        simOutput: ['last -> "Python"  |  HashMap worst-case: O(log n)'],
        compilerNote: 'Java 8 奠定了现代并发与哈希集合的高性能底层。',
      },
      java17: {
        versionId: 'java17',
        label: 'Java 17',
        year: '2021',
        statusBadge: '紧凑不可变集合 List.of / Map.of',
        summary: '一行创建真正不可变、内存极其紧凑、且拒绝 null 污染的集合。',
        code: `var langs = List.of("C", "C++", "Java", "Python");
var eras  = Map.of("C", 1972, "Java", 1995, "Python", 1991);
// 任何 add() / put() 修改尝试在运行时立刻拒绝，多线程天然安全`,
        desugarTitle: 'ImmutableCollections 内存精简真相',
        desugarCode: `// 1~2 个元素甚至不分配底层数组，直接以字段存放（List12）
// 拒绝 null 元素，彻底消灭「是 key 不存在，还是 value 为 null」的千年歧义`,
        desugarNote: '默认不可变、拒绝 null，是现代工程减少心智负担的两大黄金习惯。',
        simOutput: ['List.of -> ImmutableListN (compact, thread-safe, no-null)'],
        compilerNote: 'JDK 9 引入，在 Java 17 项目中已彻底取代 Collections.unmodifiableList。',
      },
      java21: {
        versionId: 'java21',
        label: 'Java 21',
        year: '2023',
        statusBadge: 'JEP 431 有序集合统一契约',
        summary: 'SequencedCollection 为 List / LinkedHashSet / Deque 统一提供 getFirst / getLast / reversed()。',
        code: `SequencedCollection<String> langs = List.of("C", "C++", "Java", "Python");

String first = langs.getFirst();      // "C"
String last  = langs.getLast();       // "Python"
var reversed = langs.reversed();      // 零拷贝倒序视图！`,
        desugarTitle: '倒序视图（View）零拷贝思想',
        desugarCode: `// langs.reversed() 并不复制整个集合！
// 它只返回一个轻量的逆向视图包装器，遍历时从尾到头读取`,
        desugarNote: '补齐了 Java 集合体系尘封 25 年的最后一块对称拼图。',
        simOutput: [
          'first="C", last="Python"',
          'reversed=["Python", "Java", "C++", "C"]  (0 copy view)',
        ],
        compilerNote: 'JEP 431 是《Java 核心技术》第 13 版重点新增的集合里程碑。',
      },
    },
    media: {
      demoId: 'java-collections-demo',
      audioDuration: '0:40',
      audioScript:
        '选对数据结构，代码自然简洁一半。Java 集合框架最迷人的地方有两点：一是用接口把「我要什么能力」和「底层怎么存」彻底分开；二是持续打磨细节——从 Java 8 的哈希桶转红黑树，到 Java 9 拒绝空值的不可变工厂，再到 Java 21 用 getFirst 和 getLast 抚平了二十五年的首尾访问割裂。',
    },
  },
  {
    id: 'java-virtual-threads',
    langId: 'java',
    volumeId: 'vol1',
    chapter: '卷 I · 10-11',
    title: '并发模型与 Virtual Threads',
    subtitle: '把「百万并发」重新交还给最朴素的同步直觉',
    introducedIn: 'JDK 21 LTS',
    updatedAt: '2026-12',
    category: '并发编程',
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
          'Throughput bottlenecked by I/O wait',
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
]
