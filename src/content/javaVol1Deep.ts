import type { CapsuleDeepDive } from '../types/atlas'

/**
 * 《Java 核心技术 · 卷 I》全 10 章深度精讲知识库
 * 涵盖核心子专题、生产高频避坑、选型速查矩阵与架构深度思辨
 */
export const JAVA_VOL1_DEEP: Record<string, CapsuleDeepDive> = {
  'java-jvm-bytecode': {
    units: [
      {
        id: 'jvm-memory-areas',
        title: '01 · JVM 运行时数据区全景划分',
        tag: '底层内存',
        explanation:
          'JVM 将运行期内存清晰切分为「线程私有」与「线程共享」两大阵营。每条线程独享程序计数器（记录下一条字节码行号）、虚拟机栈（存放方法栈帧、局部变量表与操作数栈）和本地方法栈；所有线程共享 Java 堆（几乎所有对象实例与数组的栖息地）以及元空间（Metaspace，使用本地内存存放类元信息与常量池）。',
        code: `// 一行普通代码的内存去向拆解：
public void launch() {
    int count = 42;                     // 局部变量表（线程私有栈帧）
    Star s = new Star("Vega", 25.04);   // 引用 s 在栈帧；Star 对象实例在共享 Heap
    // Star.class 元数据与方法字节码存放在本地内存的 Metaspace（元空间）
}`,
        output: 'Stack(线程私有): count=42, ref s -> Heap(线程共享): Star@0x7f1a',
        takeaway: '栈管方法执行与局部变量（随方法出栈秒回收），堆管对象实例（由 GC 统一治理）。',
      },
      {
        id: 'jvm-jit-tiered',
        title: '02 · 解释执行与分层 JIT 热点编译',
        tag: '性能真相',
        explanation:
          '如果每次启动都把百万行字节码全编成机器码，启动会慢如蜗牛；如果永远逐条解释，计算性能又拼不过 C++。HotSpot JVM 采用「分层编译」：启动时先用解释器毫秒级跑起来，同时默默统计方法调用与循环回边次数；一旦达到热点阈值，C1 编译器先快速编译，超级热点再交给 C2 编译器做方法内联、逃逸分析（甚至把未逃逸对象直接拆散分配在栈上！）。',
        code: `// 逃逸分析 + 标量替换（JVM 幕后黑科技）：
double distanceSquared(double x, double y) {
    // 表面上 new 了一个临时 Point 对象在堆上
    Point p = new Point(x, y);
    // JIT 发现 p 从未逃出本方法，直接把 p 拆成两个局部变量 x, y，0 堆分配！
    return p.x() * p.x() + p.y() * p.y();
}`,
        output: 'C2 JIT: EscapeAnalysis -> Scalar Replacement (0 bytes allocated on Heap)',
        takeaway: '现代 JVM 能在运行期根据真实流量做动态内联与去虚化，这是静态 AOT 编译器很难做到的。',
      },
      {
        id: 'jvm-gc-evolution',
        title: '03 · 从分代假设到亚毫秒级 ZGC',
        tag: '垃圾回收',
        explanation:
          '绝大多数对象都是「朝生夕死」的（弱分代假说），因此堆被分为年轻代（Eden + Survivor）与老年代。从 Java 8 默认的吞吐优先 Parallel GC，到 Java 9+ 默认的分区平衡 G1 GC，再到 Java 21 转正的分代 ZGC——利用染色指针与读屏障，即便在 TB 级超大堆上，STW 停顿也被压到了 1 毫秒以内。',
        code: `// 常见现代生产 JVM 启动参数对照：
// Java 17/21 默认平衡（G1 GC，可控停顿目标 200ms）：
//   java -Xms4g -Xmx4g -XX:+UseG1GC -XX:MaxGCPauseMillis=200 -jar app.jar
// Java 21 极致低延迟（分代 ZGC，停顿 < 1ms）：
//   java -Xms4g -Xmx4g -XX:+UseZGC -XX:+ZGenerational -jar app.jar`,
        output: 'Generational ZGC: Pause Mark Start 0.042ms  |  Heap 16GB',
        takeaway: '调优 GC 前先看对象分配速率与内存泄漏，90% 的 GC 灾难根因都在代码里无限滞留大对象。',
      },
    ],
    pitfalls: [
      {
        title: '混淆 StackOverflowError 与 OutOfMemoryError',
        badCode: `// 无限递归没有终止条件 -> 撑爆单线程虚拟机栈
int boom(int n) { return boom(n + 1); } // 抛出 StackOverflowError`,
        goodCode: `// 明确递归基线，或改用显式迭代循环消除深栈风险
int safeSum(int n) {
    int s = 0; for (int i = 1; i <= n; i++) s += i; return s;
}`,
        reason: '栈深度耗尽报 StackOverflowError；堆对象塞满无法回收或元空间动态类爆炸才报 OutOfMemoryError。',
      },
      {
        title: '以为 System.gc() 会立刻释放内存',
        badCode: `bigList = null;
System.gc(); // ❌ 只是向 JVM 递交「建议」，且可能触发全堆 Full GC 卡顿服务`,
        goodCode: `// 解除无用引用后交由 GC 自动节奏回收；生产常配 -XX:+DisableExplicitGC`,
        reason: '显式调用 System.gc() 往往弊大于利，容易导致整台服务突发性 STW 尖刺。',
      },
    ],
    matrix: {
      title: 'JVM 主流垃圾回收器演进与选型速查',
      columns: ['收集器', '默认版本', '典型停顿', '核心机制', '适用场景'],
      rows: [
        ['Parallel GC', 'JDK 8 默认', '几十~数百 ms', '多线程 STW 吞吐优先', '离线批处理、后台计算'],
        ['G1 GC', 'JDK 9~21 默认', '10~200 ms', 'Region 分区 + 预测停顿模型', '绝大多数通用微服务（4G~64G 堆）'],
        ['ZGC (分代)', 'JDK 21 正式', '< 1 ms', '染色指针 + 读屏障并发转移', '极低延迟交易、大堆实时服务'],
        ['Shenandoah', 'OpenJDK 可选', '< 10 ms', '并发压缩 + 转发指针', '对延迟敏感的通用 OpenJDK 服务'],
      ],
    },
    deepQA: [
      {
        question: '为什么 Java 8 移除了永久代（PermGen），改用元空间（Metaspace）？',
        answer:
          '永久代位于 JVM 堆内，大小受限且极难估算，动态代理或热部署稍多就会爆 PermGen OOM。改为元空间后直接使用操作系统本地内存，仅受物理内存与 MaxMetaspaceSize 限制，同时大幅简化了 Full GC 的复杂度。',
      },
      {
        question: '既然有 GraalVM Native Image 能提前编译成机器码，为什么主流服务端仍首选 JVM？',
        answer:
          'Native Image 启动仅需几十毫秒、内存极小，非常适合 Serverless / CLI；但长期运行的高吞吐微服务里，JVM 借助运行期真实 profiling 做出的 JIT 激进内联与分支预测优化，峰值吞吐往往仍胜过静态 AOT。',
      },
    ],
  },

  'java-switch-pattern': {
    units: [
      {
        id: 'prim-precision',
        title: '01 · 8 大基本类型与浮点精度真相',
        tag: '卷 I 第 3 章核心',
        explanation:
          'Java 严格固定了 8 种基本类型的字节宽度（跨任何 CPU 架构都不变，不像 C 的 long 随平台飘忽）：byte(1)、short(2)、int(4)、long(8)、float(4)、double(8)、char(2)、boolean。其中 float/double 遵循 IEEE 754 二进制浮点标准，无法精确表达 0.1，凡涉及金额计算必须使用 BigDecimal。',
        code: `System.out.println(0.1 + 0.2); // 0.30000000000000004 !

// 金融与计费场景铁律：始终用 String 构造 BigDecimal
BigDecimal price = new BigDecimal("0.1");
BigDecimal tax   = new BigDecimal("0.2");
BigDecimal total = price.add(tax); // 精确 0.3`,
        output: 'double: 0.30000000000000004  |  BigDecimal("0.1"+"0.2"): 0.3',
        takeaway: '二进制浮点天生用于科学近似计算，金额和精确比率永远交给 BigDecimal(String)。',
      },
      {
        id: 'integer-cache',
        title: '02 · 自动装箱与 Integer 缓存池 (-128 ~ 127)',
        tag: '高频陷阱',
        explanation:
          '为了节省高频小整数的对象开销，Integer.valueOf() 默认缓存了 -128 到 127 之间的对象实例。因此 Integer a = 100; Integer b = 100; 用 == 比较居然为 true，而换成 200 就变成 false！记住铁律：所有包装类型（Integer / Long / String）比较值一律用 equals() 或 Objects.equals()。',
        code: `Integer a = 127, b = 127;
Integer c = 128, d = 128;

boolean hitCache  = (a == b);          // true  (命中 IntegerCache)
boolean missCache = (c == d);          // false (两个不同堆对象！)
boolean safeEq    = Objects.equals(c, d); // true  (唯一正确姿势)`,
        output: '127==127 -> true  |  128==128 -> false  |  Objects.equals -> true',
        takeaway: '== 对引用类型比较的是内存地址而非数值，包装类判等绝不能靠运气碰缓存。',
      },
      {
        id: 'switch-exhaustive',
        title: '03 · 从指令跳转表到完备模式匹配',
        tag: '现代控制流',
        explanation:
          '现代 Java 21 的 switch 彻底融合了三项进化：① 箭头表达式（->）消灭穿透并直接产出结果；② 类型模式 + when 守卫替代层层 instanceof 强转；③ 原生支持 case null 分支，把空值判断纳入统一逻辑图，配合 sealed 类还能在编译期强制穷尽校验。',
        code: `static String classify(Object input) {
    return switch (input) {
        case null                      -> "空信号";
        case Integer n when n < 0      -> "负值异常: " + n;
        case Integer n                 -> "正整数: " + n;
        case String s when s.isBlank() -> "空白文本";
        case String s                  -> "有效文本(" + s.length() + ")";
        default                        -> "其他类型";
    };
}`,
        output: 'classify("Atlas") -> 有效文本(5)  |  classify(null) -> 空信号',
        takeaway: '把多分支判断写成无副作用的表达式，代码可读性与编译期防错力成倍跃升。',
      },
    ],
    pitfalls: [
      {
        title: '用 new BigDecimal(0.1) 构造小数导致精度当场污染',
        badCode: `new BigDecimal(0.1); // ❌ 先传进不精确的 double，得到 0.10000000000000000555...`,
        goodCode: `new BigDecimal("0.1"); // ✅ 或 BigDecimal.valueOf(0.1)`,
        reason: 'double 字面量 0.1 在传参瞬间就已经丢失了十进制精度，必须传字符串给 BigDecimal。',
      },
      {
        title: '循环内频繁对包装类拆装箱制造隐形 GC 垃圾',
        badCode: `Long sum = 0L; // ❌ 包装类！
for (long i = 0; i < 1_000_000; i++) sum += i; // 默默 new 出一百万个 Long 对象！`,
        goodCode: `long sum = 0L; // ✅ 基本类型，全程在 CPU 寄存器运算
for (long i = 0; i < 1_000_000; i++) sum += i;`,
        reason: 'sum += i 对包装类会展开为 Long.valueOf(sum.longValue() + i)，造成巨大性能浪费。',
      },
    ],
    matrix: {
      title: 'Java 8 大基本数据类型物理规格速查',
      columns: ['类型', '字节宽度', '取值范围 / 精度', '包装类', '典型工程用途'],
      rows: [
        ['byte', '1 Byte', '-128 ~ 127', 'Byte', '原始二进制流、网络缓冲区'],
        ['short', '2 Bytes', '-32,768 ~ 32,767', 'Short', '紧凑音频/图像采样'],
        ['int', '4 Bytes', '约 ±21 亿', 'Integer', '默认整数、下标、计数器'],
        ['long', '8 Bytes', '约 ±9.22×10¹⁸', 'Long', '雪花 ID、毫秒时间戳、大计数'],
        ['float', '4 Bytes', '6~7 位有效十进制位', 'Float', '3D 图形坐标、AI 权重近似'],
        ['double', '8 Bytes', '15 位有效十进制位', 'Double', '科学计算（禁用于金融金额！）'],
        ['char', '2 Bytes', 'UTF-16 码元 (0~65535)', 'Character', '底层字符码元（慎切 Emoji）'],
        ['boolean', 'JVM 决定', 'true / false', 'Boolean', '逻辑条件开关'],
      ],
    },
    deepQA: [
      {
        question: '为什么 Java 不支持无符号整数（unsigned int）？',
        answer:
          'Java 设计者认为 C/C++ 中有符号与无符号整数混用时的隐式类型提升制造了大量隐蔽 Bug（例如循环条件 i >= 0 变成死循环）。为保持类型系统纯粹，Java 放弃了无符号类型，仅在 Integer.toUnsignedLong 等工具方法中按需提供无符号运算。',
      },
    ],
  },

  'java-text-blocks': {
    units: [
      {
        id: 'string-immutable-pool',
        title: '01 · String 不可变性与字符串常量池真相',
        tag: '核心原理',
        explanation:
          'Java 故意将 String 设计为不可变（final 类 + 私有字节数组不对外暴露修改入口）。这带来三大战略红利：① 常量池可以安全复用同一份字面量省内存；② 哈希值只需算一次并缓存，是 HashMap 最快最稳的键；③ 天生线程安全，且文件路径/连接串传入安全校验后无法被恶意线程偷偷篡改。',
        code: `String s1 = "CodeAtlas";              // 存入字符串常量池
String s2 = "CodeAtlas";              // 直接复用常量池同一引用
String s3 = new String("CodeAtlas");  // 强行在堆中另建新对象

System.out.println(s1 == s2);         // true
System.out.println(s1 == s3);         // false (永远用 equals 比较内容！)`,
        output: 's1 == s2: true  |  s1 == s3: false  |  s1.equals(s3): true',
        takeaway: '不可变不是性能负担，而是哈希缓存、常量池共享与并发安全的总地基。',
      },
      {
        id: 'string-concat-desugar',
        title: '02 · 字符串拼接幕后：StringBuilder vs invokedynamic',
        tag: '编译优化',
        explanation:
          '在循环外部写 "a" + x + "b"，Java 8 编译器会脱糖成 StringBuilder，Java 9+ 更是升级为 StringConcatFactory（invokedynamic），直接一次算清总长度分配数组；但在循环体内不断 res += item，每轮仍会构造新对象产生 O(N²) 复制开销，循环拼接必须显式使用 StringBuilder！',
        code: `// ✅ 循环内大量拼接必须用 StringBuilder（O(N) 线性时间）
var sb = new StringBuilder(128);
for (int i = 0; i < 5; i++) {
    sb.append("star-").append(i).append(',');
}
String result = sb.toString();`,
        output: 'star-0,star-1,star-2,star-3,star-4,',
        takeaway: '单行拼接交给编译器（Java 9+ 极快），循环拼接务必显式使用 StringBuilder。',
      },
      {
        id: 'textblock-escapes',
        title: '03 · Text Blocks 两个隐藏排版转义符（\\ 与 \\s）',
        tag: '现代精髓',
        explanation:
          'Text Blocks 除了自动剥离左侧公共缩进外，还引入了两个极具巧思的转义符：行尾加反斜杠 \\ 可以把长文本在源码里折行却不在结果中插入换行；\\s 则强制保留一个显式尾随空格（防止编译器自动裁掉行末空白）。',
        code: `String prose = """
        代码之外，\\
        是人类数十年的思维沉淀。
        """; // 结果是一整行连贯文字，源码却优雅折行不超宽`,
        output: '"代码之外，是人类数十年的思维沉淀。\\n"',
        takeaway: '善用结束 """ 标尺与行尾 \\ 续行符，把 SQL、JSON、Prompt 模板写得赏心悦目。',
      },
    ],
    pitfalls: [
      {
        title: '在循环里对 String 反复 += 拼接导致 O(N²) 性能雪崩',
        badCode: `String out = "";
for (String s : hugeList) out += s; // ❌ 每轮复制整个历史字符串`,
        goodCode: `String out = String.join("", hugeList); // ✅ 或显式 StringBuilder`,
        reason: 'String 不可变，10 万次循环拼接会产生数十亿字节的临时废字符数组。',
      },
      {
        title: '每次调用都现编译正则表达式 Pattern',
        badCode: `// ❌ String.matches 每次都会重新编译一次正则状态机
for (String s : lines) { if (s.matches("^JDK\\\\s+\\\\d+$")) { ... } }`,
        goodCode: `private static final Pattern JDK_PAT = Pattern.compile("^JDK\\\\s+\\\\d+$");
for (String s : lines) { if (JDK_PAT.matcher(s).matches()) { ... } }`,
        reason: '将 Pattern 声明为 static final 常量预编译一次，高频校验吞吐提升数倍。',
      },
    ],
    matrix: {
      title: 'Java 文本构建工具选型对比',
      columns: ['工具', '可变性', '线程安全', '最佳适用场景'],
      rows: [
        ['String', '不可变', '天然安全', '常量、Map Key、领域值、少量单行拼接'],
        ['StringBuilder', '可变', '非安全（最快）', '单线程循环动态拼装大文本'],
        ['StringBuffer', '可变', 'synchronized 锁', '历史遗留，现代代码几乎不再需要'],
        ['Text Blocks (""")', '编译期常量', '天然安全', '多行 JSON / SQL / HTML / AI Prompt 模板'],
      ],
    },
    deepQA: [
      {
        question: 'Java 9 的 Compact Strings 底层是如何省下 30%~50% 字符串内存的？',
        answer:
          'Java 8 的 String 底层是 char[]（每个字符固定 2 字节）。JDK 团队分析大量线上堆快照发现，超过 80% 的字符串只包含 ASCII/Latin-1 字符。于是 Java 9 把底层改为 byte[] 加 1 字节 coder 标记：纯英文用 1 字节存，含中文/Emoji 再用 UTF-16 两字节存，对业务代码完全透明。',
      },
    ],
  },

  'java-record': {
    units: [
      {
        id: 'obj-lifecycle',
        title: '01 · 对象的诞生：类加载与构造初始化精确顺序',
        tag: '卷 I 第 4 章基石',
        explanation:
          '当你执行 new Child() 时，初始化顺序严格遵循「先父后子、先静态后实例」铁律：① 父类静态字段/静态代码块（仅首次类加载执行一次）→ ② 子类静态字段/静态代码块 → ③ 父类实例字段/实例块 → ④ 父类构造器 → ⑤ 子类实例字段/实例块 → ⑥ 子类构造器。',
        code: `class Base {
    static { System.out.println("1. Base static"); }
    Base() { System.out.println("3. Base constructor"); }
}
class Sub extends Base {
    static { System.out.println("2. Sub static"); }
    Sub()  { System.out.println("4. Sub constructor"); }
}`,
        output: '1. Base static -> 2. Sub static -> 3. Base constructor -> 4. Sub constructor',
        takeaway: '绝不要在父类构造器里调用可被子类重写的方法——此时子类字段还是零值，极易触发 NPE！',
      },
      {
        id: 'pass-by-value',
        title: '02 · 终结争论：Java 永远只有「按值传递」',
        tag: '核心心智模型',
        explanation:
          '很多初学者误以为「对象是按引用传递的」。真相是：Java 对所有参数一律按值传递！传基本类型时，拷贝的是数值本身；传对象变量时，拷贝的是「指向堆对象的地址值」。因此在方法里可以顺着地址修改对象内部状态，但把形参重新指向 new 新对象绝不会改变外部实参的指向。',
        code: `void swap(Star a, Star b) {
    Star tmp = a;
    a = b;      // 仅交换了方法栈帧里的局部地址拷贝！
    b = tmp;    // 调用方原来的 s1, s2 指向毫发无损！
}`,
        output: 'swap(s1, s2) 后：调用方 s1 依然指向原对象，并未交换！',
        takeaway: '分清「修改形参指向的对象内部」与「重新给形参赋值新引用」，就彻底吃透了 Java 传参。',
      },
      {
        id: 'equals-hashcode-contract',
        title: '03 · equals 与 hashCode 的铁血契约与浅/深拷贝',
        tag: '面向对象核心',
        explanation:
          '重写 equals() 时必须同时重写 hashCode()，遵守黄金铁律：「如果 a.equals(b) 为 true，那么 a.hashCode() 必须等于 b.hashCode()」。一旦违背，放进 HashSet 或 HashMap 的对象就会彻底失联！此外，若不可变对象持有可变集合（如 Date 或 List），必须在构造器和访问器中做防御性拷贝（List.copyOf）。',
        code: `public record Constellation(String name, List<String> stars) {
    // 紧凑构造器中做不可变防御性拷贝，彻底堵死外部偷偷 modify 列表！
    public Constellation {
        Objects.requireNonNull(name);
        stars = List.copyOf(stars);
    }
}`,
        output: 'Constellation["Orion", ["Betelgeuse", "Rigel"]]  (deeply immutable ✓)',
        takeaway: 'Record 只保证「引用字段本身不可重新指向」，若字段是可变集合，记得在紧凑构造器里 List.copyOf()！',
      },
    ],
    pitfalls: [
      {
        title: '在 Record 中放可变 ArrayList 却误以为它绝对不可变',
        badCode: `var list = new ArrayList<>(List.of("Vega"));
record Sky(List<String> stars) {}
var sky = new Sky(list);
list.add("Hack"); // ❌ 外部悄悄篡改了 Record 内部状态！`,
        goodCode: `record Sky(List<String> stars) {
    public Sky { stars = List.copyOf(stars); } // ✅ 构造时锁定不可变副本
}`,
        reason: 'Record 是浅不可变（Shallowly Immutable），遇到可变集合或数组字段必须做防御性拷贝。',
      },
      {
        title: '只重写 equals 不重写 hashCode 导致 HashMap 查无此人',
        badCode: `// ❌ 只写 equals，未写 hashCode
map.put(new Point(1, 2), "A");
map.get(new Point(1, 2)); // 返回 null！因两对象落入不同哈希桶`,
        goodCode: `record Point(int x, int y) {} // ✅ 或同步重写 Objects.hash(x, y)`,
        reason: 'HashMap 先按 hashCode 定位桶，再按 equals 逐个比对；桶都找歪了根本轮不到 equals 出场。',
      },
    ],
    matrix: {
      title: 'Java 类成员访问修饰符边界全景',
      columns: ['修饰符', '本类内部', '同包其他类', '跨包子类', '全局其他类'],
      rows: [
        ['private', '✓', '✗', '✗', '✗'],
        ['(默认包级)', '✓', '✓', '✗', '✗'],
        ['protected', '✓', '✓', '✓', '✗'],
        ['public', '✓', '✓', '✓', '✓'],
      ],
    },
    deepQA: [
      {
        question: '既然 Record 这么好用，哪些场景不适合用 Record？',
        answer:
          '① 需要可变实体生命周期与延迟加载代理的 JPA/Hibernate Entity（Hibernate 要求无参构造与非 final 类）；② 需要继承另一个抽象基类（Record 隐式继承 java.lang.Record 且本身是 final）；③ 封装复杂内部可变状态的业务服务组件。其余 DTO、值对象、配置模型、事件消息几乎都可以无脑选 Record！',
      },
    ],
  },

  'java-sealed-inheritance': {
    units: [
      {
        id: 'poly-vtable',
        title: '01 · 动态绑定与组合优于继承原则',
        tag: '卷 I 第 5 章核心',
        explanation:
          '面向对象多态的底层秘密是「动态方法分派（invokevirtual）」：JVM 根据对象在堆上的真实运行类型查虚方法表（vtable）决定执行哪个子类方法（注意：private、static、final 方法在编译期静态绑定，不参与多态）。现代架构更强调「组合优于继承」——只有真正的 is-a 关系才用继承，复用代码优先用字段组合。',
        code: `// 组合优于继承：用接口字段注入引擎，运行期自由替换而不绑定继承树
final class Telescope {
    private final Lens lens; // has-a 组合，松耦合易测试
    Telescope(Lens lens) { this.lens = lens; }
    void observe() { lens.focus(); }
}`,
        output: 'invokeinterface Lens.focus() -> runtime dispatch to InfraredLens',
        takeaway: '继承打破了父类的封装细节（脆弱基类问题），除非明确为继承而设计，类应尽量设为 final 或 sealed。',
      },
      {
        id: 'enum-philosophy',
        title: '02 · Enum 枚举：不只是数字常量，而是天然单例对象',
        tag: '设计典范',
        explanation:
          '不同于 C/C++ 里简陋的整型常量，Java 的 enum 是货真价实的完整类（隐式继承 java.lang.Enum）。每个枚举项都可以携带自己的字段、构造器甚至专属行为方法，并且由 JVM 类加载机制保证天然线程安全，连反射和反序列化都无法破坏其单例性（《Effective Java》推荐的最佳单例写法）。',
        code: `public enum Spectrum {
    INFRARED(700), VISIBLE(550), ULTRAVIOLET(200);
    private final int nm;
    Spectrum(int nm) { this.nm = nm; }
    public int wavelengthNm() { return nm; }
}`,
        output: 'Spectrum.VISIBLE.wavelengthNm() == 550  |  enum singleton safe ✓',
        takeaway: '固定集合的有限状态一律用 enum，绝不要退回满屏散落的 public static final int 魔法数字。',
      },
      {
        id: 'reflection-boundary',
        title: '03 · 反射的能力边界与模块化收紧',
        tag: '运行期解剖',
        explanation:
          '反射允许程序在运行期动态获取 Class 元信息、调用方法甚至构造实例，这是 Spring、Jackson、JUnit 等框架的基石。但在 Java 17+ 强封装时代，随意对 JDK 内部私有字段调用 setAccessible(true) 会直接抛出 InaccessibleObjectException，倒逼生态尊重模块边界。',
        code: `Class<?> cls = StarPoint.class;
for (var comp : cls.getRecordComponents()) {
    System.out.println(comp.getName() + ": " + comp.getType().getSimpleName());
}`,
        output: 'name: String  |  lightYears: double',
        takeaway: '反射是框架基础设施的手术刀，常规业务代码应优先依靠接口、多态与密封类保持静态可读。',
      },
    ],
    pitfalls: [
      {
        title: '重写方法不加 @Override 导致拼错签名变成意外重载',
        badCode: `// ❌ 错把 Object 参数写成 Point，根本没覆盖 Object.equals！
public boolean equals(Point other) { return this.x == other.x; }`,
        goodCode: `@Override
public boolean equals(Object o) { /* 编译器强制验证签名完全匹配 */ }`,
        reason: '不加 @Override 时编译器不会提醒你其实是在新增一个完全无关的重载方法。',
      },
    ],
    matrix: {
      title: 'Java 类继承控制的三级光谱',
      columns: ['声明方式', '允许谁继承', '核心意图', 'switch 穷尽校验'],
      rows: [
        ['public class', '任意外部类', '通用开放扩展（慎用！）', '不支持（必须写 default）'],
        ['sealed class ... permits', '仅 permits 白名单', '封闭领域代数建模（推荐！）', '支持编译期零 default 穷尽'],
        ['final class / record', '禁止任何继承', '不可变值载体、防脆弱基类', '叶子终结节点'],
      ],
    },
    deepQA: [
      {
        question: '为什么 Java 拒绝类多继承，却允许接口多实现？',
        answer:
          '类多继承会带来经典的「菱形继承状态冲突」（两个父类持有同名状态字段如何排布与初始化）。接口不含实例状态字段，只定义行为契约；即便两个接口出现同名 default 方法，编译器也只需强制子类显式指定调用哪一个，彻底避开了状态泥潭。',
      },
    ],
  },

  'java-lambda-interface': {
    units: [
      {
        id: 'functional-4-pillars',
        title: '01 · java.util.function 四大核心函数式接口家族',
        tag: '卷 I 第 6 章核心',
        explanation:
          '不用背几十个函数式接口，只需抓住最核心的四大原型：① Function<T, R>（输入 T 变换为 R）；② Predicate<T>（输入 T 返回真假断言）；③ Consumer<T>（消费 T 无返回值）；④ Supplier<T>（无入参按需生产 T）。掌握这四个，就能读懂整个 Stream 与现代 JDK API！',
        code: `Predicate<String>  isModern = s -> s.contains("21");
Function<String, Integer> len = String::length;
Consumer<String>   printer  = System.out::println;
Supplier<Instant>  nowClock = Instant::now;

if (isModern.test("Java 21")) printer.accept("len=" + len.apply("Java 21"));`,
        output: 'len=7  |  四大原型覆盖 90% 函数式场景',
        takeaway: '遇到基本类型高频计算时，优先使用 IntPredicate / ToIntFunction 等特化接口避免拆装箱。',
      },
      {
        id: 'effectively-final',
        title: '02 · Lambda 捕获外部局部变量为何必须 effectively final？',
        tag: '底层真相',
        explanation:
          '局部变量活在方法栈帧里，方法一返回栈帧就销毁了；而 Lambda 可能被扔进另一个线程稍后执行！因此 Lambda 捕获的其实是外部局部变量的「值拷贝」。如果允许两边各自修改，就会出现两个不同步的分身，所以编译器强制要求被捕获的局部变量事实上不可变（effectively final）。',
        code: `int threshold = 50; // 只要后续不再给 threshold 重新赋值，就是 effectively final
Predicate<StarPoint> nearby = s -> s.lightYears() < threshold;
// threshold = 100; // ❌ 一旦取消注释，上一行 Lambda 立刻编译报错！`,
        output: 'Captured copy: threshold=50 safely frozen inside Lambda',
        takeaway: '需要跨 Lambda 累计状态时，优先改用 Stream.reduce / collect，而非塞进数组或 AtomicInteger 强行绕过。',
      },
      {
        id: 'inner-class-leak',
        title: '03 · 静态内部类 vs 非静态内部类（防隐形内存泄漏）',
        tag: '内存边界',
        explanation:
          '非静态内部类会悄悄持有一个指向外部类实例的隐藏引用（Outer.this）。如果这个内部类对象生命周期比外部类更长（比如注册进了全局回调或后台任务），整座庞大的外部对象就永远无法被 GC 回收！铁律：只要内部类不需要访问外部实例成员，一律加 static 修饰。',
        code: `class Observatory {
    private final byte[] hugeImage = new byte[50_000_000];
    // ✅ 加上 static，斩断对外部 Observatory 实例的隐式引用！
    static class LightweightTask implements Runnable {
        @Override public void run() { /* 不拖累外部 50MB 大对象回收 */ }
    }
}`,
        output: 'static nested class: 0 hidden Outer.this reference ✓',
        takeaway: '默认给内部类加 static，是避免移动端和长驻服务端隐形内存泄漏的重要习惯。',
      },
    ],
    pitfalls: [
      {
        title: '在 Lambda 中修改外部非线程安全集合产生诡异竞态',
        badCode: `var result = new ArrayList<String>();
stars.parallelStream().forEach(s -> result.add(s.name())); // ❌ 并发踩踏丢数据！`,
        goodCode: `var result = stars.parallelStream().map(StarPoint::name).toList(); // ✅ 无副作用归约`,
        reason: 'Lambda 应当尽量保持纯函数无副作用，收集结果请用 collect / toList。',
      },
    ],
    matrix: {
      title: '抽象类 vs 接口的现代架构选型对照',
      columns: ['对比维度', '抽象类 (abstract class)', '接口 (interface)'],
      rows: [
        ['状态字段', '可保存共享实例状态与构造器', '仅允许常量，无实例状态'],
        ['继承能力', '单继承（严格的 is-a 血缘）', '多实现（灵活的能力契约 can-do）'],
        ['默认实现', '普通方法与抽象方法混合', '支持 default 演进与 private 辅助'],
        ['Lambda 支持', '不支持直接写成 Lambda', '单抽象方法接口原生支持 Lambda'],
      ],
    },
    deepQA: [
      {
        question: '为什么接口允许 default 方法后，抽象类并没有被淘汰？',
        answer:
          '因为接口依然禁止拥有「实例状态字段」和「受保护构造器」。当一组强相关子类需要共享可变内部状态、模板方法骨架（Template Method）或统一构造校验时，抽象类仍是不可替代的建模工具。',
      },
    ],
  },

  'java-exceptions-try': {
    units: [
      {
        id: 'exception-hierarchy',
        title: '01 · Throwable 完整异常家族与分层职责',
        tag: '卷 I 第 7 章基石',
        explanation:
          'Java 异常树的根是 Throwable，分为两大阵营：① Error（如 OutOfMemoryError、StackOverflowError），代表 JVM 级致命灾难，业务代码通常无力也不该捕获；② Exception 又分受检异常（如 IOException、SQLException，强迫调用者显式处理可恢复外部故障）与非受检 RuntimeException（如 NullPointerException、IllegalArgumentException，代表本该由代码修复的逻辑缺陷）。',
        code: `// 明确语义：入参违约直接抛标准非受检异常，绝不自己造模糊 Exception
public StarPoint register(String name, double ly) {
    Objects.requireNonNull(name, "star name must not be null");
    if (ly < 0) throw new IllegalArgumentException("lightYears < 0: " + ly);
    return new StarPoint(name, ly);
}`,
        output: 'IllegalArgumentException: lightYears < 0: -5.0',
        takeaway: '优先复用 JDK 标准异常（IllegalArgument / IllegalState / UnsupportedOperation），别为小事造几十个无意义异常类。',
      },
      {
        id: 'finally-return-trap',
        title: '02 · finally 的执行时机与致命 return 陷阱',
        tag: '经典考题',
        explanation:
          '无论 try 块正常返回还是抛出异常，finally 都会在离开方法前执行。但千万不要在 finally 里写 return 或 throw！一旦在 finally 中 return，不仅会覆盖掉 try 块里算好的返回值，更会把 try 块里抛出的异常彻底吞没消失。',
        code: `int tricky() {
    try {
        return 1; // 先把 1 暂存，准备返回前执行 finally
    } finally {
        // 绝不要在这里写 return 2; 否则 1 和任何异常都会被直接覆写吞掉！
        System.out.println("cleanup only");
    }
}`,
        output: 'cleanup only -> returns 1',
        takeaway: 'finally 的唯一职责是释放资源清理现场，永远不要在 finally 里写 return 或抛新异常。',
      },
      {
        id: 'logging-hygiene',
        title: '03 · 工程日志与断言（Assertion）的正确定位',
        tag: '可观测性',
        explanation:
          '生产环境严禁用 System.out.println() 打日志（同步锁争用、无级别、无滚动归档），应使用 SLF4J/Logback 参数化占位符 {}，避免日志级别关闭时白白拼接字符串。断言 assert 仅用于开发测试期检验内部不变量（默认运行期关闭），绝不能替代公开接口的参数校验。',
        code: `// ✅ 参数化日志：若 DEBUG 未开启，绝不触发对象 toString 拼接开销
logger.debug("Loaded star {} at {} ly", star.name(), star.lightYears());
// ❌ 禁止既打印异常日志又原样重新抛出（会导致同一报错在日志里刷屏三遍！）`,
        output: 'DEBUG Atlas - Loaded star Vega at 25.04 ly',
        takeaway: '「要不就地处理并记录日志，要不包装原因向上抛」——二选一，杜绝重复打日志。',
      },
    ],
    pitfalls: [
      {
        title: '包装异常时漏传原异常 cause，彻底丢失第一现场堆栈',
        badCode: `catch (IOException e) {
    throw new ServiceException("load failed: " + e.getMessage()); // ❌ 丢掉了堆栈！
}`,
        goodCode: `catch (IOException e) {
    throw new ServiceException("load failed", e); // ✅ 完整保留因果链
}`,
        reason: '只拼 e.getMessage() 会把根因行号与嵌套堆栈抹得一干二净，线上排错直接失明。',
      },
    ],
    matrix: {
      title: 'Java 异常分类与工程处置速查',
      columns: ['异常大类', '编译器强制捕获', '典型代表', '正确处置原则'],
      rows: [
        ['Error', '否', 'OutOfMemoryError, StackOverflowError', '系统致命故障，告警退出，不强行吞掉'],
        ['Checked Exception', '是', 'IOException, SQLException, Timeout', '可预期外部故障，重试/降级或转译领域异常'],
        ['RuntimeException', '否', 'NPE, IllegalArgument, IndexOutOfBounds', '代码逻辑 Bug，快速暴露并在源码修复'],
      ],
    },
    deepQA: [
      {
        question: '为什么不要把异常当成正常业务流程跳转（例如用 try-catch 代替 if 判断）？',
        answer:
          '每次 new Exception() 时，JVM 都会遍历当前整条调用栈执行 fillInStackTrace() 捕获堆栈快照，开销是普通条件判断的成百上千倍。异常只属于「异常情况」，常规分支应使用 if、Optional 或 sealed Result。',
      },
    ],
  },

  'java-generics-erasure': {
    units: [
      {
        id: 'generics-bounds',
        title: '01 · 泛型方法、类型限定与递归边界',
        tag: '卷 I 第 8 章核心',
        explanation:
          '类型变量可以用 extends 施加多重上限（类放最前，接口跟在后面，用 & 连接，如 <T extends Comparable<? super T>>）。这样你不仅保证了类型安全，还能在泛型代码内部直接安全调用上限接口定义的方法。',
        code: `// 经典的递归类型限定：凡是自身或其父类可比较的元素，都能求最大值
public static <T extends Comparable<? super T>> T maxOf(List<T> items) {
    if (items.isEmpty()) throw new IllegalArgumentException("empty");
    T best = items.get(0);
    for (T x : items) {
        if (x.compareTo(best) > 0) best = x;
    }
    return best;
}`,
        output: 'maxOf(List.of(12, 42, 7)) -> 42',
        takeaway: '泛型不是为了炫技，而是把「同一套算法」安全复用到万千类型且零强转噪音。',
      },
      {
        id: 'variance-pecs',
        title: '02 · 数组协变漏洞 vs 泛型不变与 PECS 法则',
        tag: '类型理论精髓',
        explanation:
          'Java 数组是「协变」的：Dog[] 可以赋给 Animal[]，结果往里塞 Cat 时编译通过、运行崩溃（ArrayStoreException）！吸取教训后，Java 泛型默认「不变」：List<Dog> 不是 List<Animal> 的子类型。需要灵活协变/逆变时，用通配符精准声明——只读用 ? extends T（Producer），只写用 ? super T（Consumer）。',
        code: `List<Integer> ints = List.of(1, 2, 3);
// List<Number> nums = ints; // ❌ 编译直接拒绝，堵死数组式运行期炸弹！

List<? extends Number> reader = ints; // ✅ 协变：可安全读出 Number，禁止 add
List<? super Integer>  writer = new ArrayList<Number>(); // ✅ 逆变：可安全 add(Integer)`,
        output: 'PECS: Producer Extends (只读安全)  |  Consumer Super (只写安全)',
        takeaway: '读多用 extends，写多用 super，既读又写就别用通配符——三句话解决 100% 通配符困惑。',
      },
      {
        id: 'erasure-limits',
        title: '03 · 类型擦除带来的 5 大限制与绕行方案',
        tag: '避坑手册',
        explanation:
          '因为运行期 T 会被擦除为 Object（或上限类型），所以 Java 禁止：① 用基本类型做泛型参数（需用 List<Integer>）；② new T() 直接实例化（改传 Supplier<T> 或 Class<T> 工厂）；③ new T[10] 创建泛型数组；④ 静态字段共享类泛型参数；⑤ catch (T e) 捕获泛型异常。',
        code: `// 想在泛型方法里「new T()」？优雅的现代做法是传入构造器引用 Supplier<T>：
static <T> List<T> fill(int n, Supplier<T> factory) {
    var list = new ArrayList<T>(n);
    for (int i = 0; i < n; i++) list.add(factory.get());
    return list;
}
var builders = fill(3, StringBuilder::new);`,
        output: 'fill(3, StringBuilder::new) -> 3 fresh instances safely created ✓',
        takeaway: '理解擦除机制后，泛型所有看似古怪的编译报错都会变得顺理成章、迎刃而解。',
      },
    ],
    pitfalls: [
      {
        title: '混用原始类型（Raw Type）彻底击穿编译期安全网',
        badCode: `List raw = new ArrayList<String>(); // ❌ 裸用原始类型 List
raw.add(42); // 编译放行，后面取 String 时线上直接爆 ClassCastException`,
        goodCode: `List<?> unknown = new ArrayList<String>(); // ✅ 无界通配符禁止乱塞`,
        reason: '原始类型只为兼容 2004 年前的老代码而保留，现代代码任何时候都应使用 List<?> 而非裸 List。',
      },
    ],
    matrix: {
      title: 'Java 泛型通配符 PECS 速查表',
      columns: ['写法', '数学性质', '可读类型', '可写入元素', '典型用例'],
      rows: [
        ['List<T>', '不变', 'T', 'T 及其子类', '既读又写的标准容器'],
        ['List<? extends T>', '协变 (Producer)', 'T（安全）', '禁止写入（除 null）', '求和、拷贝源 src、只读遍历'],
        ['List<? super T>', '逆变 (Consumer)', '仅 Object', 'T 及其子类（安全）', '拷贝目标 dst、Comparator 比较器'],
        ['List<?>', '无界通配', '仅 Object', '禁止写入（除 null）', '仅关心 size / clear / 打印等无关元素类型操作'],
      ],
    },
    deepQA: [
      {
        question: '为什么子类重写泛型父类方法时，字节码里会凭空多出一个「桥接方法（Bridge Method）」？',
        answer:
          '例如 class StrNode extends Node<String> 重写了 setData(String)。擦除后父类方法签名变成 setData(Object)，而子类是 setData(String)，在 JVM 看来签名不同根本构不成多态覆盖！因此编译器悄悄在子类合成了一个 synthetic 的 setData(Object) 桥接方法，内部强转并转发给 setData(String)，无缝维持了多态语义。',
      },
    ],
  },

  'java-collections-sequenced': {
    units: [
      {
        id: 'arraylist-vs-linkedlist',
        title: '01 · ArrayList 1.5 倍扩容 vs LinkedList 缓存局部性真相',
        tag: '卷 I 第 9 章核心',
        explanation:
          '教科书常说「频繁插入删除用 LinkedList」，但现代 CPU 硬件现实恰恰相反：ArrayList 底层是连续数组，极度契合 CPU L1/L2 缓存预取，随机访问 O(1)，扩容按 1.5 倍增长均摊 O(1)；LinkedList 每个节点多占 24 字节指针且内存碎片化严重，遍历慢数倍——除非做纯双端队列（且此时 ArrayDeque 更香），99% 的列表场景直接选 ArrayList！',
        code: `// 预知大概容量时直接指定 initialCapacity，避免中途多次数组搬家扩容
var stars = new ArrayList<String>(1024);
// 需要双端队列 / 栈时，优先 ArrayDeque，告别过时的 Stack 与低效 LinkedList
Deque<String> queue = new ArrayDeque<>();
queue.offerLast("Vega");
queue.pollFirst();`,
        output: 'ArrayList(1024): 0 resizes  |  ArrayDeque: cache-friendly O(1) push/pop',
        takeaway: '现代硬件上「连续内存友好」往往压倒理论指针操作：列表首选 ArrayList，队列/栈首选 ArrayDeque。',
      },
      {
        id: 'hashmap-internals',
        title: '02 · HashMap 底层：扰动函数、2 的幂容量与红黑树化',
        tag: '高频底层',
        explanation:
          'HashMap 内部是 Node[] 哈希桶数组，容量永远保持 2 的幂（如 16、32、64），这样定位桶下标就能用极快的位运算 (n - 1) & hash 代替昂贵的取模 %！同时用 (h = key.hashCode()) ^ (h >>> 16) 把高位特征混入低位减少碰撞；当元素超过「容量 × 0.75 负载因子」触发 2 倍扩容；单桶冲突链表达到 8 且总容量 ≥ 64 时转为红黑树，保证极端情况依然 O(log n)。',
        code: `// 已知要存 100 个键值对，Java 19+ 可直接用精准工厂防扩容：
Map<String, Integer> map = HashMap.newHashMap(100);
// 自动计算容量 (int) ceil(100 / 0.75) = 134 -> 向上取 2 的幂 256，全程 0 扩容！`,
        output: 'HashMap.newHashMap(100) -> table size 256, 0 rehash overhead',
        takeaway: 'Java 19 起用 HashMap.newHashMap(expectedSize) 替代容易算错负载因子的 new HashMap<>(n)。',
      },
      {
        id: 'concurrent-failfast',
        title: '03 · 并发集合（ConcurrentHashMap）与遍历删除陷阱',
        tag: '并发与安全',
        explanation:
          '多线程读写共享 Map 绝不能用普通 HashMap（可能数据丢失甚至死循环），也别用全表一把大锁的 Hashtable / synchronizedMap；应首选 ConcurrentHashMap（Java 8+ 采用 CAS 无锁插入 + 仅锁单个冲突桶头节点的 synchronized，读操作几乎完全无锁）。单线程边遍历边删除元素请用 removeIf() 或 Iterator.remove()，绝不能在增强 for 循环里直接 list.remove()！',
        code: `// ✅ 一行优雅安全地按条件过滤删除（告别 ConcurrentModificationException）
stars.removeIf(name -> name.startsWith("Old_"));

// ✅ 并发计数器原子更新（零显式加锁）
var hits = new ConcurrentHashMap<String, LongAdder>();
hits.computeIfAbsent("Java", k -> new LongAdder()).increment();`,
        output: 'ConcurrentHashMap + LongAdder: lock-free high-contention counting ✓',
        takeaway: '单线程安全删元素用 removeIf；多线程共享映射用 ConcurrentHashMap + computeIfAbsent 原子组合。',
      },
    ],
    pitfalls: [
      {
        title: 'Arrays.asList 返回定长视图，调用 add/remove 直接抛异常',
        badCode: `var list = Arrays.asList("C", "Java");
list.add("Python"); // ❌ 抛出 UnsupportedOperationException！`,
        goodCode: `var list = new ArrayList<>(List.of("C", "Java"));
list.add("Python"); // ✅ 明确构造可变副本`,
        reason: 'Arrays.asList 底层直接包裹原数组，长度焊死；List.of 则是完全不可变集合。',
      },
      {
        title: '把可变对象当成 HashMap 的 Key 后修改字段导致永久失联',
        badCode: `map.put(mutableKey, "data");
mutableKey.setName("changed"); // ❌ hashCode 变了，map.get(mutableKey) 永远返回 null！`,
        goodCode: `// ✅ 始终用不可变类型（String / Integer / Record）作为 Map Key`,
        reason: '对象仍躺在旧哈希桶里，新哈希值会把查找带到另一个空桶，引发内存泄漏与查无此人。',
      },
    ],
    matrix: {
      title: 'Java 核心集合框架选型与时间复杂度速查',
      columns: ['实现类', '底层结构', '有序性', '查找/插入均摊', '最佳工程场景'],
      rows: [
        ['ArrayList', '动态连续数组', '按插入下标', '查找 O(1) / 尾插 O(1)', '99% 的常规有序列表'],
        ['ArrayDeque', '循环数组', 'FIFO / LIFO', '首尾均为 O(1)', '队列与栈（全面优于 Stack/LinkedList）'],
        ['HashMap / HashSet', '数组 + 链表/红黑树', '无序', 'O(1)（极端 O(log n)）', '高频键值检索与去重'],
        ['LinkedHashMap', 'HashMap + 双向链表', '插入或访问序', 'O(1)', '保留顺序映射、极简 LRU 缓存'],
        ['TreeMap / TreeSet', '红黑树', '按 Key 排序', 'O(log n)', '范围查询、有序排行榜'],
        ['ConcurrentHashMap', 'CAS + 桶级锁', '无序', '高并发接近 O(1)', '多线程共享缓存与计数'],
      ],
    },
    deepQA: [
      {
        question: '为什么 HashMap 链表转红黑树的阈值定在 8，退回链表定在 6？',
        answer:
          '根据泊松分布计算，在良好哈希函数下，单个桶冲突达到 8 个的概率低于千万分之一（0.00000006）——平时几乎永远是轻量链表省空间，一旦遭遇恶意哈希碰撞才触发红黑树防线；而退回阈值设为 6 而非 7，是为了留出「迟滞缓冲区」，防止元素在 7 和 8 之间反复增删导致频繁树化/退化抖动。',
      },
    ],
  },

  'java-virtual-threads': {
    units: [
      {
        id: 'jmm-volatile',
        title: '01 · Java 内存模型（JMM）与 volatile 三大真相',
        tag: '卷 I 第 11 章底层',
        explanation:
          '现代多核 CPU 每颗核都有自己的 L1/L2 缓存，线程 A 改了共享变量可能只留在自己缓存里，线程 B 根本看不见！JMM 通过 happens-before 规则建立跨核可见性契约。volatile 保证两件事：① 可见性（写后立即刷主存，读前强制失效本地缓存）；② 禁止指令重排（内存屏障）。但它**不保证**复合操作（如 count++）的原子性！',
        code: `// 状态标志位：只需可见性，volatile 轻量完美
private volatile boolean running = true;

// 复合递增 count++（读-改-写三步）：必须用 AtomicInteger（底层 CPU CAS 指令）
private final AtomicInteger counter = new AtomicInteger(0);
counter.incrementAndGet();`,
        output: 'volatile -> 可见性+有序性  |  AtomicInteger -> 完整原子性 (CAS)',
        takeaway: '单次读/写状态标志用 volatile，涉及「读-改-写」复合更新一律交给 Atomic 或锁。',
      },
      {
        id: 'locks-synchronized',
        title: '02 · synchronized 锁升级 vs ReentrantLock 精细控制',
        tag: '互斥与同步',
        explanation:
          '早期 synchronized 被称为重量级锁，但现代 JVM 早已将其优化得极快（轻量级 CAS 自旋 → 激烈竞争才升级操作系统互斥量）。如果只需简单临界区互斥，优先简洁不易忘解锁的 synchronized；如果需要「尝试获取锁（tryLock 超时）」「可响应中断」「多条件队列（Condition）」或「读多写少分离（ReentrantReadWriteLock）」，则选 java.util.concurrent.locks。',
        code: `private final ReentrantLock lock = new ReentrantLock();

if (lock.tryLock(200, TimeUnit.MILLISECONDS)) {
    try {
        updateSharedOrbit();
    } finally {
        lock.unlock(); // 必须在 finally 释放，否则异常即永久死锁！
    }
}`,
        output: 'ReentrantLock.tryLock(200ms): acquired safely, timeout-protected ✓',
        takeaway: '简单互斥用 synchronized，要超时/中断/读写分离/虚拟线程防固定用 ReentrantLock。',
      },
      {
        id: 'threadpool-7-params',
        title: '03 · 线程池 7 大核心参数与真实提交流程',
        tag: '生产必备',
        explanation:
          '平台线程池 ThreadPoolExecutor 的真实任务流转顺序常被背错，正确顺序是：① 当前线程 < corePoolSize → 立刻建核心线程执行；② 核心全满 → 先进 workQueue 排队（不是先扩容到 max！）；③ 队列也塞满了 → 才扩容新线程直到 maximumPoolSize；④ 队列与最大线程全满 → 触发 RejectedExecutionHandler 拒绝策略。',
        code: `var pool = new ThreadPoolExecutor(
    4, 16,                         // core=4, max=16
    60L, TimeUnit.SECONDS,         // 空闲非核心线程存活时间
    new ArrayBlockingQueue<>(500), // ✅ 必须有界队列，严防内存 OOM！
    Thread.ofPlatform().name("worker-", 0).factory(),
    new ThreadPoolExecutor.CallerRunsPolicy() // 过载时反压调用方限流
);`,
        output: 'Pool(core=4, max=16, boundedQueue=500, policy=CallerRuns)',
        takeaway: '生产环境严禁直接用 Executors.newFixedThreadPool / newCachedThreadPool（默认无界队列或无限建线程极易 OOM）。',
      },
    ],
    pitfalls: [
      {
        title: 'Java 21 虚拟线程内使用 synchronized 包裹耗时 I/O 触发 Pinning',
        badCode: `// ❌ Java 21 中，synchronized 块内做阻塞 I/O 会把虚拟线程「钉死」在载体 OS 线程上！
synchronized (monitor) {
    httpClient.send(req, BodyHandlers.ofString());
}`,
        goodCode: `// ✅ Java 21 虚拟线程场景改用 ReentrantLock，遇到 I/O 依然丝滑卸载！
lock.lock();
try { httpClient.send(req, BodyHandlers.ofString()); }
finally { lock.unlock(); }`,
        reason: 'Java 21 虚拟线程在 synchronized 块内阻塞会 pin 住载体线程降低并发（JDK 24 JEP 491 才彻底解除该限制）。',
      },
    ],
    matrix: {
      title: 'Java 并发工具箱选型速查',
      columns: ['工具 / 原语', '适用场景', '核心特点'],
      rows: [
        ['volatile', '单写多读状态开关', '可见性 + 禁重排，无锁零阻塞，不保复合原子性'],
        ['Atomic* / LongAdder', '高并发计数器与无锁状态机', '底层硬件 CAS，超高竞争统计首选 LongAdder'],
        ['synchronized / ReentrantLock', '临界区共享状态互斥', 'ReentrantLock 支持超时、中断与虚拟线程友好'],
        ['CountDownLatch / Semaphore', '多任务汇合 / 并发限流阀', 'Semaphore 完美限制虚拟线程访问数据库的并发上限'],
        ['Virtual Threads (JDK 21)', '高并发 I/O 密集型服务', '百万级轻量并发，写同步代码获异步吞吐（CPU 密集仍用平台线程池）'],
      ],
    },
    deepQA: [
      {
        question: '既然有了 Java 21 虚拟线程，是不是连线程池（ThreadPool）都可以全部扔掉了？',
        answer:
          '不要混为一谈！虚拟线程绝不适合「池化复用」（它们廉价到每来一个任务直接新建一个），但它只擅长解放 I/O 等待。如果是纯 CPU 密集计算（如加解密、视频编码、矩阵运算），并发数超过物理 CPU 核数只会增加调度开销，依然应当交给有界平台线程池；此外限制下游数据库并发度，需要用 Semaphore 替代旧的线程池上限。',
      },
    ],
  },
}
