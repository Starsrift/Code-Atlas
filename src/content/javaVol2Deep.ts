import type { CapsuleDeepDive } from '../types/atlas'

/**
 * 《Java 核心技术 · 卷 II》全 10 章深度精讲知识库
 */
export const JAVA_VOL2_DEEP: Record<string, CapsuleDeepDive> = {
  'java-streams-pipeline': {
    units: [
      {
        id: 'stream-lazy-ops',
        title: '01 · 无状态 vs 有状态中间操作与短路机制',
        tag: '卷 II 第 1 章核心',
        explanation:
          'Stream 的操作分为「中间操作」（永远惰性，只记录加工配方，不执行）与「终结操作」（真正点燃流水线）。中间操作又分两类：无状态操作（filter、map、flatMap）每个元素独立通过，内存恒定 O(1)；有状态操作（sorted、distinct）必须攒齐上游全部元素才能产出结果，遇到无限流会直接卡死——因此务必把 filter / limit 放在 sorted 之前！',
        code: `// ✅ 先过滤再排序：把参与 O(N log N) 排序的数据量压到最小
var nearest = stars.stream()
    .filter(s -> s.lightYears() < 100)
    .sorted(Comparator.comparingDouble(StarPoint::lightYears))
    .limit(5)
    .toList();`,
        output: 'filter(1000 -> 12) -> sorted(12) -> limit(5)  |  高效短路 ✓',
        takeaway: '永远记住「先缩容（filter），再排序（sorted），最后映射（map）」。',
      },
      {
        id: 'stream-flatmap-collectors',
        title: '02 · flatMap 降维打平与 Collectors 高级分组归约',
        tag: '高频实战',
        explanation:
          'map 做的是「一对一」转换，如果每个元素映射出一个列表就会变成 Stream<List<T>> 嵌套套娃；flatMap 则是「一对多并自动拍平」为单一扁平流。在终结阶段，Collectors.groupingBy 支持级联「下游收集器」（counting / mapping / summingDouble），一行写出媲美 SQL GROUP BY 的报表统计！',
        code: `// 1. flatMap 拍平嵌套星系 -> 所有恒星名称
List<String> allStars = galaxies.stream()
    .flatMap(g -> g.stars().stream())
    .distinct()
    .toList();

// 2. 分组并直接统计每组数量（类似 SQL GROUP BY + COUNT）
Map<String, Long> countByCategory = capsules.stream()
    .collect(Collectors.groupingBy(Capsule::category, Collectors.counting()));`,
        output: 'groupingBy -> {秩序与内存=4, 并发编程=3, 抽象与契约=5}',
        takeaway: '熟练掌握 flatMap + groupingBy 下游组合，80% 的内存数据统计都能优雅收敛为 3 行声明式代码。',
      },
      {
        id: 'stream-parallel-truth',
        title: '03 · parallelStream 并行流真相与全局 ForkJoinPool 陷阱',
        tag: '性能边界',
        explanation:
          'parallelStream() 并不是免费的加速按钮！所有并行流默认共享 JVM 全局唯一的 ForkJoinPool.commonPool（线程数 = CPU 核数 - 1）。一旦你在并行流里执行阻塞网络 I/O 或数据库查询，就会把整台服务器其他并行流和 CompletableFuture 全部拖死！只有纯内存、数据量够大（通常 > 1 万条）、且数据源易拆分（ArrayList / 数组，绝非 LinkedList）的 CPU 计算才适合并行流。',
        code: `// ✅ 纯内存海量数值计算：使用基本类型流 IntStream + parallel 避开拆装箱
long sum = LongStream.rangeClosed(1, 10_000_000)
    .parallel()
    .filter(n -> n % 3 == 0)
    .sum();`,
        output: 'LongStream.parallel() -> 0 boxing overhead, balanced work-stealing ✓',
        takeaway: '并行流只用于大数据集纯 CPU 计算；涉及 I/O 并发请转向 Java 21 虚拟线程或独立线程池。',
      },
    ],
    pitfalls: [
      {
        title: 'Collectors.toMap 遇到重复 Key 或 null Value 直接抛异常',
        badCode: `// ❌ 一旦列表里出现两个同名 Key，立刻爆 IllegalStateException: Duplicate key！
Map<String, Star> m = stars.stream()
    .collect(Collectors.toMap(Star::name, s -> s));`,
        goodCode: `// ✅ 始终显式传入第 3 个合并策略参数（保留旧值或覆盖新值）
Map<String, Star> m = stars.stream()
    .collect(Collectors.toMap(Star::name, s -> s, (oldVal, newVal) -> newVal));`,
        reason: 'Collectors.toMap 默认拒绝重复键且不支持 value 为 null，生产代码务必提供合并函数。',
      },
      {
        title: '试图重复消费同一条已经关闭的 Stream',
        badCode: `Stream<String> s = list.stream();
s.count();
s.toList(); // ❌ IllegalStateException: stream has already been operated upon`,
        goodCode: `// ✅ Stream 是一次性流水线而非集合，每次处理都从源集合重新 list.stream()`,
        reason: '流像水流过水车一样是一次性的，绝不能把 Stream 实例当作字段缓存复用。',
      },
    ],
    matrix: {
      title: 'Stream 常用核心操作速查矩阵',
      columns: ['类别', '代表操作', '是否惰性', '核心心智作用'],
      rows: [
        ['无状态中间', 'filter / map / flatMap / peek', '是（逐元素流过）', '筛选、一对一变换、一对多拍平'],
        ['有状态中间', 'sorted / distinct / skip / limit', '是（需缓冲或计数）', '全局排序、去重、分页截断'],
        ['短路终结', 'findFirst / anyMatch / noneMatch', '触发即停', '命中条件立刻停止上游计算'],
        ['聚合终结', 'toList / collect / reduce / count', '全量汇聚', '将流沉淀为不可变集合、Map 或汇总值'],
      ],
    },
    deepQA: [
      {
        question: 'Optional<T> 和 Stream 有什么精神共鸣？什么时候不该用 Optional？',
        answer:
          '可以把 Optional 看成「最多只装 0 或 1 个元素的迷你流」，同样支持 map / flatMap / orElseGet 链式处理，避免层层 if (x != null)。但记住一条黄金铁律：Optional 只适合作为方法返回值，不要把它当成类的字段、方法参数或放进 List<Optional<T>> 中（既增加对象包装开销，又破坏序列化简洁性）。',
      },
    ],
  },

  'java-nio-io': {
    units: [
      {
        id: 'byte-vs-char-stream',
        title: '01 · 字节流 vs 字符流：二进制与文本的绝对分界',
        tag: '卷 II 第 2 章基础',
        explanation:
          'Java I/O 体系清晰划分为两条平行公路：① InputStream / OutputStream 面向原始字节（图片、音频、MP4、PDF、网络协议包一律走字节流）；② Reader / Writer 面向文本字符（自动按指定字符集如 UTF-8 在字节与字符之间编解码）。千万别用字符流去读写图片或压缩包，编解码会瞬间毁掉二进制数据！',
        code: `// 读取二进制文件（图片/视频/音频）：使用 Files.readAllBytes 或 InputStream
byte[] raw = Files.readAllBytes(Path.of("nebula.png"));

// 读取超大文本日志（GB 级）：Files.lines 返回惰性流，必须包在 try-with-resources 里！
try (Stream<String> lines = Files.lines(Path.of("server.log"), StandardCharsets.UTF_8)) {
    long errors = lines.filter(l -> l.contains("ERROR")).count();
}`,
        output: 'Files.lines(10GB log) -> streaming line-by-line, constant ~64KB heap',
        takeaway: '小文本用 Files.readString，大文本用 try (var lines = Files.lines(...))，二进制一律走字节流。',
      },
      {
        id: 'bio-nio-zerocopy',
        title: '02 · BIO → NIO（Channel + Buffer + Selector）与零拷贝',
        tag: '高并发底层',
        explanation:
          '传统 BIO（阻塞 I/O）面向流，一连接占一线程；NIO 面向缓冲区（Buffer）与双向通道（Channel），配合多路复用器 Selector（Linux 底层 epoll）让单条线程就能同时监听数万条网络连接（Netty 的根基）。处理大文件传输时，FileChannel.transferTo 直接触发操作系统 sendfile 零拷贝，数据根本不经过 JVM 堆内存，CPU 拷贝次数降为零！',
        code: `// 内核态零拷贝文件传输（大文件发送吞吐翻倍）
try (FileChannel src = FileChannel.open(from, StandardOpenOption.READ);
     FileChannel dst = FileChannel.open(to, StandardOpenOption.CREATE, StandardOpenOption.WRITE)) {
    long pos = 0, size = src.size();
    while (pos < size) {
        pos += src.transferTo(pos, size - pos, dst);
    }
}`,
        output: 'FileChannel.transferTo -> OS sendfile zero-copy (0 JVM heap buffer)',
        takeaway: '理解「内核缓冲区 ↔ 用户态 JVM 堆」的来回拷贝开销，就看懂了零拷贝与堆外 DirectByteBuffer 存在的意义。',
      },
      {
        id: 'serialization-danger',
        title: '03 · 为什么《Effective Java》宣判原生序列化死刑？',
        tag: '安全警示',
        explanation:
          'ObjectInputStream 反序列化字节流时，会直接绕过类的正常构造器在内存中捏出对象，并自动触发隐蔽的 readObject() 回调链（Gadget Chain），历史上引发了无数远程代码执行（RCE）核弹级漏洞；且序列化格式与 Java 类名死锁，无法跨语言。现代架构一律转向 JSON、Protobuf、Avro 等透明跨语言格式。',
        code: `// 若遗留系统万不得已必须反序列化，Java 9+ 必须配置白名单 ObjectInputFilter：
var filter = ObjectInputFilter.Config.createFilter("com.atlas.dto.*;!*");
ois.setObjectInputFilter(filter); // 拒绝白名单之外的一切未知类！`,
        output: 'ObjectInputFilter active: only com.atlas.dto.* permitted ✓',
        takeaway: '新系统绝不引入 Java 原生 Serializable 传输业务数据；跨服务首选 JSON / Protobuf。',
      },
    ],
    pitfalls: [
      {
        title: '使用 Files.lines() / Files.walk() 后忘记关闭流导致文件句柄泄漏',
        badCode: `// ❌ Files.lines 底层持有操作系统文件描述符，用完不关会耗尽 ulimit！
long cnt = Files.lines(path).count();`,
        goodCode: `// ✅ 必须放进 try-with-resources 确保底层目录/文件句柄立刻关闭
try (var stream = Files.lines(path)) { long cnt = stream.count(); }`,
        reason: '普通集合流无需关闭，但凡背后连着磁盘文件或目录的 I/O Stream 必须显式 close()。',
      },
    ],
    matrix: {
      title: 'Java I/O 三代模型演进对比',
      columns: ['模型', '面向单位', '阻塞特性', '底层核心', '典型应用场景'],
      rows: [
        ['BIO (java.io)', '单向字节/字符流', '同步阻塞', '一连接一线程', '简单本地小文件、教学演示'],
        ['NIO (java.nio)', '双向 Channel + Buffer', '同步非阻塞', 'Selector (epoll/kqueue)', 'Netty、高并发网关、大文件零拷贝'],
        ['NIO.2 (Path/Files)', '现代路径与文件操作', '同步 + 异步封装', 'OS 原生文件系统调用', '日常读写、目录遍历、文件监听'],
        ['BIO + Virtual Threads', '同步阻塞写法', 'JVM 自动卸载挂起', 'Continuation 协程调度', 'Java 21 现代高并发 I/O 业务服务'],
      ],
    },
    deepQA: [
      {
        question: 'MappedByteBuffer（内存映射文件）为什么这么快，又有什么隐藏风险？',
        answer:
          'MappedByteBuffer 通过操作系统 mmap 将磁盘文件直接映射到虚拟内存地址空间，读写像操作内存数组一样省去系统调用拷贝（Kafka / RocketMQ 刷盘核心武器）。但它的映射在堆外，受限于垃圾回收时机不易立刻 unmap，释放不慎会在 Windows 上锁死文件无法删除，且单次映射受 int 上限限制最大 2GB。',
      },
    ],
  },

  'java-structured-data': {
    units: [
      {
        id: 'tree-vs-stream',
        title: '01 · 树模型（DOM）vs 推流（SAX）vs 拉流（StAX）',
        tag: '卷 II 第 3 章核心',
        explanation:
          '解析任何层级化数据（XML / JSON / HTML）本质都在做空间与灵活度的交换：DOM 一次性把全文档建成内存节点树（内存消耗常达原文件 5~10 倍，但可借助 XPath 任意回溯查询）；SAX 是事件驱动推模型，只占极小内存但写状态机痛苦；StAX（以及 Jackson JsonParser）是事件驱动拉模型，代码控制流清晰且恒定 O(1) 内存。',
        code: `// 使用 XPath 在已解析的 DOM 树中精准定位节点（适合中小型配置文件）：
XPath xpath = XPathFactory.newInstance().newXPath();
String version = xpath.evaluate("/atlas/language[@id='java']/@lts", doc);`,
        output: 'XPath evaluate -> "21"',
        takeaway: '配置文件（< 10MB）用树模型或直接反序列化成 Record；百兆以上导出/导入果断切流式解析。',
      },
      {
        id: 'xxe-defense',
        title: '02 · XXE（XML 外部实体注入）攻击原理与防线',
        tag: '安全必修',
        explanation:
          'XML 规范允许在文档头部通过 <!DOCTYPE ... SYSTEM "file:///etc/passwd"> 定义外部实体。如果解析器未关闭 DTD 解析，攻击者上传一段几行的 XML 就能直接读取你服务器硬盘上的任意敏感文件或发起内网 SSRF 探测！这是 OWASP Top 10 经典高危漏洞。',
        code: `// ✅ 解析任何外部 XML 前的三行铁血防线：
DocumentBuilderFactory dbf = DocumentBuilderFactory.newInstance();
dbf.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
dbf.setFeature(XMLConstants.FEATURE_SECURE_PROCESSING, true);
dbf.setXIncludeAware(false);`,
        output: 'XXE Shield Active: DOCTYPE / external entities rejected ✓',
        takeaway: '任何接触外部输入的 XML 解析器，第一件事就是禁用 DOCTYPE 声明。',
      },
      {
        id: 'schema-evolution',
        title: '03 · 面向演进的数据契约（宽容读取、严格输出）',
        tag: '架构思维',
        explanation:
          '无论使用 XML Schema、JSON Schema 还是 Protobuf，跨系统通信都遵循 Postel 定律：「对自己发送的数据严守规范，对外部收到的新字段保持宽容（忽略未知字段而非立刻崩盘）」。这保证了微服务灰度发布时新老版本平滑共存。',
        code: `// 领域防腐层：将外部弱类型 JSON/XML 映射为强类型 Record，并忽略未知扩展字段
public record ApiEvent(String type, Instant timestamp, Map<String, String> meta) {
    public ApiEvent { meta = meta == null ? Map.of() : Map.copyOf(meta); }
}`,
        output: 'Forward-compatible Record boundary initialized ✓',
        takeaway: '永远在系统最边缘把松散文本翻译成强类型不可变对象，内部逻辑绝不裸操作字符串键。',
      },
    ],
    pitfalls: [
      {
        title: '用正则表达式去解析嵌套的 XML 或 HTML',
        badCode: `// ❌ 正则属于有限状态机，数学上无法正确处理任意深度的嵌套标签！
html.replaceAll("<div.*?>.*?</div>", "");`,
        goodCode: `// ✅ 始终交给标准解析器（StAX / DOM / Jsoup / Jackson）处理结构化文本`,
        reason: '一旦遇到标签嵌套、属性内含尖括号或注释，正则解析立刻全面失灵甚至引发回溯死循环（ReDoS）。',
      },
    ],
    matrix: {
      title: '结构化数据解析模型全景对比',
      columns: ['解析模型', '内存占用', '随机跳转/修改', '代码复杂度', '适用体量'],
      rows: [
        ['DOM / JsonNode 树', '高（原文件 5~10 倍）', '完全支持 + XPath', '极低（直觉最好）', '中小型配置与 API 响应'],
        ['SAX (Push 推流)', '极低 O(1)', '只读前向', '较高（需维护状态机）', '老式流式解析场景'],
        ['StAX / JsonParser (Pull)', '极低 O(1)', '只读前向（可随时中断）', '中等（清晰 while 循环）', 'GB 级大文件流式导入导出'],
        ['数据绑定 (Record/DTO)', '中等（仅留所需字段）', '直接操作强类型对象', '最低', '95% 现代业务微服务接口'],
      ],
    },
    deepQA: [
      {
        question: 'JSON 已经这么流行了，为什么很多金融、政务与 Maven 构建系统仍在使用 XML？',
        answer:
          'XML 具备 JSON 原生缺少的几项强工程能力：严格的命名空间（Namespace 防标签冲突）、成熟的 XSD 强模式校验、自带文档注释、以及区分「元素内容」与「元数据属性」的能力。二者并非单纯替代，而是简洁表达与严密契约之间的取舍。',
      },
    ],
  },

  'java-http-network': {
    units: [
      {
        id: 'tcp-socket-basics',
        title: '01 · TCP 字节流本质与「黏包/拆包」心智模型',
        tag: '卷 II 第 4 章基石',
        explanation:
          '初学者常以为「服务端 write 一次，客户端 read 一次就能刚好收到完整消息」。真相是 TCP 是一条没有消息边界的「连续自来水流」，操作系统可能把两次小消息拼成一个包发（黏包），也可能把一条大消息切碎发（拆包）。所以应用层协议（如 HTTP）必须自己定义边界：要么按分隔符（\\r\\n），要么在消息头写明 Content-Length 长度！',
        code: `// 极简 TCP 客户端（永远设置 connect + soTimeout 双重超时！）
try (Socket socket = new Socket()) {
    socket.connect(new InetSocketAddress("example.com", 443), 3_000);
    socket.setSoTimeout(5_000); // 防止对端只连不发导致读线程永久挂死
}`,
        output: 'TCP 3-way handshake OK  |  connectTimeout=3s, readTimeout=5s',
        takeaway: '网络世界里「没有边界的流」必须靠应用层协议定界；没有超时的连接等同于内存与线程泄漏。',
      },
      {
        id: 'http-evolution',
        title: '02 · 从 HTTP/1.1 队头阻塞到 HTTP/2 多路复用',
        tag: '协议演进',
        explanation:
          'HTTP/1.1 同一条 TCP 连接上同一时刻只能串行等一个请求返回，浏览器被迫开 6 条并发连接硬扛；HTTP/2 把消息切分为带编号的二进制帧（Frame），允许几十个请求在同一条 TCP 连接上交错并发收发（多路复用）并压缩请求头（HPACK）。Java 11+ 标准 HttpClient 默认优先通过 ALPN 协商升级到 HTTP/2！',
        code: `HttpClient client = HttpClient.newBuilder()
    .version(HttpClient.Version.HTTP_2)
    .connectTimeout(Duration.ofSeconds(3))
    .followRedirects(HttpClient.Redirect.NORMAL)
    .build();`,
        output: 'TLS ALPN negotiated -> h2 (HTTP/2 multiplexed frames)',
        takeaway: 'HttpClient 实例内部维护连接池与 Selector 线程，应当全局单例复用，绝不要每次请求都 newBuilder().build()！',
      },
      {
        id: 'websocket-async',
        title: '03 · 异步请求编排与原生 WebSocket 全双工通信',
        tag: '实时交互',
        explanation:
          '当服务端需要主动向客户端持续推送行情、AI 流式 Token 或实时通知时，轮询 HTTP 太浪费带宽。JDK 原生 HttpClient 直接内置了标准 WebSocket 客户端，在一次 HTTP 升级握手后建立长连接全双工通道，配合 sendAsync() 也能轻松并发聚合多个下游微服务响应。',
        code: `// 并发拉取两条独立星图接口，总耗时取决于较慢的那一条而非两者相加：
var f1 = client.sendAsync(reqA, BodyHandlers.ofString());
var f2 = client.sendAsync(reqB, BodyHandlers.ofString());
CompletableFuture.allOf(f1, f2).join();`,
        output: 'Parallel HTTP/2 fan-out completed in 45ms (instead of 90ms)',
        takeaway: '多个无依赖的外部 HTTP 调用永远并发扇出，切忌在循环里串行同步等待。',
      },
    ],
    pitfalls: [
      {
        title: '每次发请求都新建一个 HttpClient 导致连接池与线程瞬间泄漏爆炸',
        badCode: `// ❌ 每调一次接口就建一套新线程池和连接池，几千次后 OOM 崩盘！
String fetch(URI uri) throws Exception {
    return HttpClient.newHttpClient().send(req, BodyHandlers.ofString()).body();
}`,
        goodCode: `// ✅ 全局复用单一 HttpClient（线程安全，内置连接池自动复用 Keep-Alive）
private static final HttpClient CLIENT = HttpClient.newBuilder()
    .connectTimeout(Duration.ofSeconds(3)).build();`,
        reason: 'HttpClient 是重量级资源管理器，生来就是为了跨线程长驻复用的。',
      },
    ],
    matrix: {
      title: 'HTTP 协议三代演进核心差异',
      columns: ['版本', '传输底层', '核心突破', '主要瓶颈'],
      rows: [
        ['HTTP/1.1', 'TCP (明文/TLS)', 'Keep-Alive 长连接复用', '应用层队头阻塞、纯文本头冗余'],
        ['HTTP/2', 'TCP + TLS', '二进制分帧、单连接多路复用、HPACK 压缩', '丢包时仍受底层 TCP 队头阻塞'],
        ['HTTP/3', 'UDP + QUIC', '0-RTT 握手、独立流防丢包阻塞、移动切网不断连', '部分老旧防火墙限制 UDP 443'],
      ],
    },
    deepQA: [
      {
        question: '为什么设置了 connectTimeout 还不够，还必须同时设置请求级 timeout？',
        answer:
          'connectTimeout 只管「TCP 三次握手建立连接」那几十毫秒。如果对方服务器成功接通了连接，但内部数据库死锁、迟迟不吐出响应字节，没有设置 HttpRequest.timeout(Duration) 的调用方就会原地挂死几十分钟，最终引发全链路雪崩。',
      },
    ],
  },

  'java-jdbc-database': {
    units: [
      {
        id: 'jdbc-spi-pipeline',
        title: '01 · JDBC SPI 自动发现与完整执行链路',
        tag: '卷 II 第 5 章基石',
        explanation:
          '早年写 JDBC 还要背一句神秘的 Class.forName("com.mysql.cj.jdbc.Driver")，而 JDBC 4.0 起利用 Java SPI 机制（META-INF/services/java.sql.Driver）实现了全自动驱动注册。完整标准链路极度清晰：DataSource 连接池借连接 → PreparedStatement 预编译绑定参数 → 执行并读取 ResultSet → try-with-resources 逆序归还连接。',
        code: `// 批量插入 1000 条记录：使用 addBatch + executeBatch 减少 999 次网络往返！
conn.setAutoCommit(false);
try (PreparedStatement ps = conn.prepareStatement("INSERT INTO stars(name, ly) VALUES (?, ?)")) {
    for (var s : batch) {
        ps.setString(1, s.name());
        ps.setDouble(2, s.lightYears());
        ps.addBatch();
    }
    ps.executeBatch();
    conn.commit();
}`,
        output: 'executeBatch(1000 rows) -> 1 round-trip, committed in 11ms ✓',
        takeaway: '高频写库的性能瓶颈往往不在磁盘而在网络往返（RTT），善用批处理能轻松提速十倍以上。',
      },
      {
        id: 'acid-isolation',
        title: '02 · 数据库事务 ACID 与四大隔离级别真相',
        tag: '架构必懂',
        explanation:
          '多个并发事务同时读写同一张表时，可能出现三种经典异常：① 脏读（读到别人尚未提交、后来又回滚的假数据）；② 不可重复读（同一事务内两次读同一行，中途被别人修改导致值变了）；③ 幻读（同一事务内两次范围查询，中途被别人插入新行导致条数变了）。SQL 标准用四个隔离级别在「绝对一致性」与「高并发吞吐」之间精准调档。',
        code: `// 显式设定事务隔离级别与异常回滚边界：
conn.setTransactionIsolation(Connection.TRANSACTION_READ_COMMITTED);
conn.setAutoCommit(false);
try {
    debit(conn, fromId, amount);
    credit(conn, toId, amount);
    conn.commit();
} catch (SQLException e) {
    conn.rollback(); // 任何一步失败，整组操作原子回滚，资金绝不凭空消失
    throw e;
}`,
        output: 'ACID Tx: READ_COMMITTED -> atomic commit / rollback guaranteed ✓',
        takeaway: '绝大多数互联网业务在 READ COMMITTED 或 REPEATABLE READ（MySQL InnoDB 默认）之间取得最佳平衡。',
      },
      {
        id: 'pool-sizing',
        title: '03 · 反直觉的连接池大小公式（HikariCP 黄金法则）',
        tag: '性能调优',
        explanation:
          '很多团队遇到接口慢就盲目把数据库连接池调成 200 甚至 500，结果数据库反而彻底卡死！数据库 CPU 核数有限，几百条连接同时争抢锁和上下文切换只会让吞吐暴跌。PostgreSQL 与 HikariCP 官方压测得出的著名经验公式是：连接池大小 ≈ (DB CPU 核数 × 2) + 有效磁盘数——小而精的连接池反而跑得最快！',
        code: `// 典型 8 核数据库服务器：把连接池设在 16 ~ 32 往往比 200 快数倍！
// 配合 connectionTimeout（如 3s）快速失败，防止雪崩堆积。`,
        output: 'Optimal Pool Size (8-core DB): ~20 connections > 200 connections!',
        takeaway: '连接池不是越大越好，核心思想是用「有限活跃连接 + 短事务快进快出」让数据库保持在峰值吞吐区。',
      },
    ],
    pitfalls: [
      {
        title: '模糊查询 LIKE 时图省事直接拼字符串打开 SQL 注入大门',
        badCode: `// ❌ 把用户输入直接拼进 LIKE 语句，瞬间沦陷！
"SELECT * FROM stars WHERE name LIKE '%" + kw + "%'"`,
        goodCode: `// ✅ 占位符依然安全，通配符 % 在参数值侧拼接！
ps = conn.prepareStatement("SELECT * FROM stars WHERE name LIKE ?");
ps.setString(1, "%" + kw + "%");`,
        reason: '任何外部输入（包括 LIKE 关键字）都绝不能直接拼接到 SQL 语句文本中。',
      },
    ],
    matrix: {
      title: 'SQL 四大事务隔离级别与并发异常防护表',
      columns: ['隔离级别', '脏读', '不可重复读', '幻读', '典型默认数据库'],
      rows: [
        ['READ UNCOMMITTED', '可能发生', '可能发生', '可能发生', '几乎不用于生产'],
        ['READ COMMITTED', '已阻止', '可能发生', '可能发生', 'PostgreSQL / Oracle 默认'],
        ['REPEATABLE READ', '已阻止', '已阻止', 'MVCC+间隙锁阻止', 'MySQL InnoDB 默认'],
        ['SERIALIZABLE', '已阻止', '已阻止', '已阻止', '极端强一致金融账务'],
      ],
    },
    deepQA: [
      {
        question: '为什么即使在 MyBatis / JPA 框架下，依然强调要懂原生 JDBC 的 ResultSet 流式拉取？',
        answer:
          '当业务需要导出 500 万行报表数据时，常规 ORM 会一口气把 500 万个对象塞进 List 直接撑爆 JVM 堆！懂得底层 JDBC 设置 fetchSize（或 MySQL 的 Integer.MIN_VALUE 游标流式读取）后，你就能边从数据库流式取、边写响应流，100MB 内存轻松导出千万行。',
      },
    ],
  },

  'java-time-api': {
    units: [
      {
        id: 'time-6-types',
        title: '01 · 彻底分清 java.time 6 大核心类型，永不混用',
        tag: '卷 II 第 6 章核心',
        explanation:
          '理解现代时间 API 只需记住一条分界线：「是否锚定宇宙绝对时间点」。Instant 是纯粹的 UTC 机器时间点；LocalDate / LocalTime / LocalDateTime 是「不带时区的墙上挂历」（只适合生日、节日、本地定时）；一旦涉及跨地区会议、订单生效时间或国际航班，必须用带完整时区规则的 ZonedDateTime 或带偏移量的 OffsetDateTime！',
        code: `Instant utcNow          = Instant.now();                     // 机器绝对瞬间（存库首选）
LocalDate birthday      = LocalDate.of(1995, 5, 23);         // Java 诞生日（无时区概念）
ZonedDateTime meeting   = ZonedDateTime.of(
    LocalDateTime.of(2026, 12, 17, 20, 0),
    ZoneId.of("Asia/Shanghai")
); // 精确包含地域时区与历史夏令时规则`,
        output: 'Instant -> 2026-12-17T12:00:00Z  |  Shanghai -> 20:00+08:00',
        takeaway: '别把 LocalDateTime 误当成时间戳存进跨国系统——没带时区的墙上时间在跨时区时会彻底失去唯一性。',
      },
      {
        id: 'dst-and-period',
        title: '02 · 夏令时黑洞：Duration 与 Period 的本质区别',
        tag: '现实世界复杂性',
        explanation:
          '在欧美等实行夏令时的地区，春季切换日凌晨 2 点会直接跳到 3 点（那一天只有 23 小时！）。如果你用 Duration.ofHours(24) 给 ZonedDateTime 加一天，次日会议时间会诡异地错位一小时；用 Period.ofDays(1) 则懂得人类历法，稳稳落在次日同一个钟点。',
        code: `ZonedDateTime ny = ZonedDateTime.of(2026, 3, 8, 1, 30, 0, 0, ZoneId.of("America/New_York"));
ZonedDateTime plus24h  = ny.plus(Duration.ofHours(24)); // 物理 24 小时后 -> 02:30 (偏移了！)
ZonedDateTime plus1Day = ny.plus(Period.ofDays(1));     // 人类历法明天   -> 01:30 ✓`,
        output: 'Duration(+24h): 02:30 EDT  |  Period(+1d): 01:30 EDT ✓',
        takeaway: '算接口耗时/令牌过期用 Duration，算会员月卡/账单周期/日程提醒用 Period。',
      },
      {
        id: 'temporal-adjusters',
        title: '03 · TemporalAdjusters 声明式历法推算',
        tag: '优雅实用',
        explanation:
          '需要算「本月最后一个工作日」「下周二」「今年第一天」时，千万别再手写脆弱的加减天数和闰年判断——直接用 TemporalAdjusters 声明意图，代码读起来像流畅自然语言且零边界 Bug。',
        code: `LocalDate today = LocalDate.of(2026, 12, 17);
LocalDate endOfMonth = today.with(TemporalAdjusters.lastDayOfMonth());
LocalDate nextMonday = today.with(TemporalAdjusters.next(DayOfWeek.MONDAY));`,
        output: 'endOfMonth: 2026-12-31  |  nextMonday: 2026-12-21',
        takeaway: '历法充满闰年、大小月、闰秒和时区变迁，能交给 java.time 内置调节器算的绝不手写逻辑。',
      },
    ],
    pitfalls: [
      {
        title: '把年份格式符号 YYYY（周年）误写成 yyyy（日历年）引发跨年惊天 Bug',
        badCode: `// ❌ 大写 YYYY 是 ISO Week-Based Year！2025-12-31 会被错格式化成 2026-12-31！
DateTimeFormatter.ofPattern("YYYY-MM-dd");`,
        goodCode: `// ✅ 永远使用小写 yyyy（或 uuuu）代表标准公历年份！
DateTimeFormatter.ofPattern("yyyy-MM-dd");`,
        reason: '每年 12 月底都有无数线上系统因为 YYYY 提前跳进下一年而爆发财务对账事故！',
      },
    ],
    matrix: {
      title: 'java.time 六大核心时间类型选型矩阵',
      columns: ['类型', '是否含时区', '代表概念', '最佳工程用途'],
      rows: [
        ['Instant', '固定 UTC', '时间轴上精确物理瞬间', '日志时间戳、数据库存储、分布式事件排序'],
        ['LocalDate', '无', '纯日期（年-月-日）', '出生日期、节假日、合同生效日'],
        ['LocalDateTime', '无', '本地墙上日期+钟表', '单时区内部展示、无地域绑定的本地时刻'],
        ['ZonedDateTime', '完整地域 ID', '带夏令时规则的本地时间', '跨国会议日程、航班时刻、面向用户的本地展示'],
        ['OffsetDateTime', '固定偏移 (+08:00)', '带偏移量的精确瞬间', 'JSON / ISO-8601 REST API 传输交换'],
        ['Duration / Period', '无', '物理秒纳秒 / 人类年月日', '超时计时 (Duration) vs 周期日历 (Period)'],
      ],
    },
    deepQA: [
      {
        question: '前后端 JSON 接口传时间，到底该传毫秒时间戳（Long）还是 ISO-8601 字符串？',
        answer:
          '两者皆清晰无歧义，但现代 REST API 更青睐带时区偏移或 Z 结尾的 ISO-8601 字符串（如 "2026-12-17T06:48:00Z"）：肉眼直接可读排错极快、天然保留时区语义、且不会遇到前端 JavaScript 整数精度或秒/毫秒单位搞混的乌龙。',
      },
    ],
  },

  'java-i18n-unicode': {
    units: [
      {
        id: 'unicode-utf-encoding',
        title: '01 · 彻底分清「字符集 Unicode」与「编码方式 UTF-8 / UTF-16」',
        tag: '卷 II 第 7 章核心',
        explanation:
          '无数人把 Unicode 和 UTF-8 混为一谈！其实 Unicode 是一张「全球字符编号总表」（比如「中」的编号是 U+4E2D，火箭 🚀 是 U+1F680）；而 UTF-8、UTF-16 则是把编号存成 01 字节流的不同压缩方案：UTF-8 变长 1~4 字节（完美兼容 ASCII、英文极省空间，是互联网与磁盘存储的绝对王者）；Java 内存历史选择了 UTF-16。',
        code: `String s = "A中🚀";
// 同一段字符串，按不同编码方案占用的真实字节数截然不同：
int utf8Bytes  = s.getBytes(StandardCharsets.UTF_8).length;   // 1 + 3 + 4 = 8 bytes
int utf16Bytes = s.getBytes(StandardCharsets.UTF_16BE).length; // 2 + 2 + 4 = 8 bytes
int codePoints = s.codePointCount(0, s.length());              // 3 个真实字符`,
        output: 'UTF-8: 8B (A=1, 中=3, 🚀=4)  |  length()=4  |  codePoints=3',
        takeaway: '网络传输与文件存储 100% 统一用 UTF-8；内存中遇到多语言/Emoji 统计与截断一律用 codePoints。',
      },
      {
        id: 'locale-collator',
        title: '02 · 超越翻译：数字、货币与按语言习惯排序（Collator）',
        tag: '全球化工程',
        explanation:
          '国际化（i18n）绝不只是把按钮文字翻译成英文。中文按拼音排序、德语把 ä 排在 a 附近、法语数字千分位用空格而小数点用逗号——如果直接用 String.compareTo() 按码位硬排，中文顺序会彻底乱套！必须借助 Locale + Collator / NumberFormat / ResourceBundle 优雅适配各地文化。',
        code: `List<String> cities = new ArrayList<>(List.of("重庆", "北京", "上海", "广州"));
// ❌ cities.sort(String::compareTo) 会按 Unicode 编码乱序！
// ✅ 使用中文 Locale 的 Collator，自动按拼音顺序排列：
cities.sort(Collator.getInstance(Locale.CHINA));`,
        output: 'Collator(Locale.CHINA) -> ["北京", "广州", "上海", "重庆"] (按拼音序 ✓)',
        takeaway: '千万别假设全世界都像英语一样排序、计价和拼写日期；Locale 对象就是文化抽象的钥匙。',
      },
    ],
    pitfalls: [
      {
        title: '在土耳其等特殊 Locale 下无参调用 toLowerCase() 引发离奇 Bug',
        badCode: `// ❌ 在土耳其 Locale 下，"TITLE".toLowerCase() 会把 I 变成无点 ı，导致 equals("title") 为 false！
"TITLE".toLowerCase().equals("title");`,
        goodCode: `// ✅ 协议关键字、标识符大小写转换必须显式指定 Locale.ROOT！
"TITLE".toLowerCase(Locale.ROOT).equals("title");`,
        reason: '无参 toLowerCase() 依赖机器默认区域设置，系统协议与内部标识转换必须锁死 Locale.ROOT。',
      },
    ],
    matrix: {
      title: '常见字符编码方案核心特性对比',
      columns: ['编码方案', '英文占用', '常用汉字占用', 'Emoji 占用', '核心定位'],
      rows: [
        ['ASCII', '1 字节', '不支持', '不支持', '1963 年最底层 128 个英数符号'],
        ['GBK / GB18030', '1 字节', '2 字节', '4 字节 (18030)', '旧版中文 Windows 历史遗留编码'],
        ['UTF-8', '1 字节', '3 字节', '4 字节', '互联网、文件、数据库全球统一绝对标准'],
        ['UTF-16', '2 字节', '2 字节', '4 字节（代理对）', 'Java / JS / Windows 内核历史内存表示'],
      ],
    },
    deepQA: [
      {
        question: '为什么在 MySQL 里建表一定要选 utf8mb4 而不是旧的 utf8？',
        answer:
          'MySQL 历史上偷工减料的 utf8（即 utf8mb3）最多只支持 3 字节编码，根本存不下占 4 字节的 Emoji（🚀）和许多生僻汉字，直接插入会报错或截断！utf8mb4 才是真正完整的标准 UTF-8。',
      },
    ],
  },

  'java-annotations-apt': {
    units: [
      {
        id: 'meta-annotations',
        title: '01 · 注解本质与四大元注解（生命周期决定命运）',
        tag: '卷 II 第 8 章基石',
        explanation:
          '注解在字节码层面其实是一种特殊的 interface（自动继承 java.lang.annotation.Annotation）。决定注解用途的核心是 @Retention 生命周期：① SOURCE（仅源码期有效，如 @Override、Lombok、编译期检查，进不了 .class）；② CLASS（留在字节码里供字节码工具读取，默认）；③ RUNTIME（一直活到运行期供反射读取，如 Spring 的 @Service）。',
        code: `@Target({ElementType.TYPE, ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
public @interface RateLimit {
    int qps() default 100;
    String key() default "";
}`,
        output: 'Compiled as interface RateLimit extends java.lang.annotation.Annotation',
        takeaway: '设计自定义注解时，能用 SOURCE / CLASS 在编译期解决的，尽量不放进 RUNTIME 拖累运行时反射。',
      },
      {
        id: 'dynamic-proxy',
        title: '02 · 动态代理双雄：JDK Proxy vs CGLIB / ByteBuddy',
        tag: 'Spring AOP 底座',
        explanation:
          '为什么在方法上加一个 @Transactional 就能自动开启数据库事务？幕后推手就是动态代理：在不改动业务源码的前提下，运行期动态捏出一个「替身对象」包裹真实对象，在方法调用前后织入事务、鉴权、监控切面。JDK 原生 Proxy 要求目标实现接口；CGLIB / ByteBuddy 通过在运行期生成子类字节码，能代理普通类（但无法代理 final 类或 final 方法）。',
        code: `// JDK 原生动态代理极简原理（所有 AOP 框架的祖师爷）：
Lens proxy = (Lens) Proxy.newProxyInstance(
    Lens.class.getClassLoader(),
    new Class<?>[] { Lens.class },
    (p, method, args) -> {
        long t0 = System.nanoTime();
        Object ret = method.invoke(realLens, args);
        System.out.println(method.getName() + " took " + (System.nanoTime() - t0) + "ns");
        return ret;
    }
);`,
        output: 'JDK Proxy intercepted -> focus() took 1420ns ✓',
        takeaway: '搞懂动态代理，Spring 中「同类内部 this.method() 自调用为何导致 @Transactional 失效」的世纪谜题瞬间秒懂！',
      },
      {
        id: 'apt-vs-reflection',
        title: '03 · 编译期生成（APT）与云原生 AOT 演进',
        tag: '现代趋势',
        explanation:
          '在 Serverless 与容器弹性扩容时代，传统框架启动时全包反射扫描耗时几秒乃至十几秒已成软肋。APT（Annotation Processing Tool，如 MapStruct / Micronaut / Dagger）在 javac 编译阶段就顺手生成了零反射的普通 Java 代码；Spring Boot 3+ 也全面推进 AOT 预处理，将元编程代价前移到构建阶段。',
        code: `// 编译期 MapStruct 生成的真实代码（清晰、可断点调试、运行速度 = 手写）：
// public StarDto toDto(StarEntity e) {
//     return new StarDto(e.getName(), e.getLightYears());
// }`,
        output: 'Compile-time APT: 0 reflection, 0 proxy overhead, GraalVM friendly ✓',
        takeaway: '把「运行期猜」变成「编译期算」，是当代 Java 性能与云原生演进的核心主线。',
      },
    ],
    pitfalls: [
      {
        title: '同类内部自调用方法绕过动态代理，导致 @Transactional / @Cacheable 静默失效',
        badCode: `class OrderService {
    void outer() { this.saveWithTx(); } // ❌ 直接调 this，根本没经过代理对象！
    @Transactional void saveWithTx() { ... }
}`,
        goodCode: `// ✅ 将事务方法拆分到独立 Bean 注入调用，或使用编程式 TransactionTemplate`,
        reason: '代理切面只拦截「外部通过代理对象发起的方法调用」，this 指针直指裸原始对象。',
      },
    ],
    matrix: {
      title: 'Java 元编程与切面实现机制对比',
      columns: ['技术方案', '介入时机', '原理机制', '运行开销', '典型代表'],
      rows: [
        ['JDK Dynamic Proxy', '运行期', '基于接口生成代理类', '极低（反射调用）', 'Spring AOP（有接口）、MyBatis Mapper'],
        ['ByteBuddy / CGLIB', '运行期', '字节码生成子类重写方法', '极低（无法代理 final）', 'Spring AOP 默认、Mockito、Hibernate'],
        ['APT 注解处理器', 'javac 编译期', '读取 AST 生成新 .java 源码', '零开销（纯原生调用）', 'MapStruct、Dagger、QueryDSL'],
        ['Java Agent 字节码插桩', '类加载期', '修改 .class 字节码指令', '近乎零开销', 'SkyWalking、OpenTelemetry 无侵入监控'],
      ],
    },
    deepQA: [
      {
        question: '为什么 Java 21 强调减少对反射的滥用，而多用 Record / Pattern Matching？',
        answer:
          '反射绕过了编译期类型安全网，重构改个字段名就会导致线上运行时才爆错，且严重阻碍 JIT 内联与 AOT 静态分析。当语言原生提供了清晰的代数类型与解构语法后，大量过去靠反射拼凑的胶水代码都可以回归干净透明的静态代码。',
      },
    ],
  },

  'java-security-classloader': {
    units: [
      {
        id: 'class-loading-5-steps',
        title: '01 · 类加载 5 阶段：从磁盘 .class 到可用 Class 对象',
        tag: '卷 II 第 9 章底层',
        explanation:
          '一个类进入 JVM 要闯过五关：① 加载（读取二进制字节流进内存）；② 验证（铁血审查字节码魔数 0xCAFEBABE 与栈帧安全，防恶意篡改字节码）；③ 准备（为 static 变量分配零值，如 int=0；注意 static final 常量直接赋值）；④ 解析（符号引用转直接内存指针）；⑤ 初始化（真正执行 static {} 代码块与静态变量赋值，且由 JVM 保证全局严格线程安全！）。',
        code: `// 利用「类初始化阶段由 JVM 保证绝对线程安全」的经典无锁延迟单例（Holder 模式）：
public final class AtlasRegistry {
    private AtlasRegistry() {}
    private static class Holder {
        static final AtlasRegistry INSTANCE = new AtlasRegistry();
    }
    public static AtlasRegistry getInstance() { return Holder.INSTANCE; }
}`,
        output: 'Class initialization <clinit> lock -> lazy, thread-safe, zero sync cost ✓',
        takeaway: '静态内部类 Holder 单例既懒加载又零锁开销，背后靠的正是 JVM 类加载初始化契约。',
      },
      {
        id: 'break-delegation',
        title: '02 · 双亲委派与为何 JDBC SPI 必须「打破双亲委派」？',
        tag: '架构高频',
        explanation:
          '双亲委派保护了核心类库不被篡改，但遇到了一个经典悖论：java.sql.DriverManager 是核心类，由顶层 Bootstrap 加载器加载；而真正的 MySQL 驱动实现类却在你的业务 classpath 里，Bootstrap 根本看不见下层类！于是 JDK 用「线程上下文类加载器（TCCL）」优雅破局：让顶层核心类临时借用子加载器去加载 SPI 驱动。',
        code: `// SPI 经典破局姿势：顶层核心代码借用当前线程上下文类加载器加载下层实现
ClassLoader cl = Thread.currentThread().getContextClassLoader();
ServiceLoader<Driver> drivers = ServiceLoader.load(Driver.class, cl);`,
        output: 'Bootstrap -> delegates downward via Thread Context ClassLoader ✓',
        takeaway: '双亲委派不是死教条：核心安全向上委派，SPI 扩展与 Tomcat 多应用热隔离按需灵活打破。',
      },
      {
        id: 'modern-crypto-rules',
        title: '03 · 工程密码学四大黄金铁律（绝不误用 ECB 与 MD5）',
        tag: '安全底线',
        explanation:
          '写安全代码不需要当数学家，只需死守四条红线：① 对称加密用 AES-GCM（自带完整性防篡改认证，严禁使用会暴露图像轮廓的 AES-ECB！）；② 非对称签名首选 Ed25519 / ECDSA；③ 用户密码绝不能用 MD5/SHA-256 裸算（GPU 一秒撞库百亿次），必须用带随机盐的慢哈希 Argon2 / BCrypt / PBKDF2；④ 随机密钥永远用 SecureRandom！',
        code: `// ✅ 生产级强随机密钥与 AES-256-GCM 认证加密骨架
KeyGenerator kg = KeyGenerator.getInstance("AES");
kg.init(256, new SecureRandom());
SecretKey key = kg.generateKey();
// 每次加密必须生成全新的 12 字节随机 IV（Nonce），绝不重复使用同一 IV！`,
        output: 'AES-256-GCM initialized  |  Authenticated Encryption (confidentiality + integrity)',
        takeaway: '对称加密必选带认证的 GCM，密码存储必选加盐慢哈希，随机数必选 SecureRandom。',
      },
    ],
    pitfalls: [
      {
        title: '用普通 java.util.Random 生成验证码或安全 Token',
        badCode: `// ❌ Random 基于线性同余公式，只需观察连续两个输出就能推算出未来所有随机数！
String token = Long.toHexString(new Random().nextLong());`,
        goodCode: `// ✅ 使用密码学安全随机数生成器 SecureRandom
byte[] bytes = new byte[32];
new SecureRandom().nextBytes(bytes);`,
        reason: '普通 Random 是可预测伪随机，用于会话 Token、密码重置链接等于形同虚设。',
      },
    ],
    matrix: {
      title: '现代 Java 安全密码学选型速查表',
      columns: ['安全目标', '现代推荐算法', '已淘汰/禁用写法', '关键注意事项'],
      rows: [
        ['对称加密', 'AES-256-GCM / ChaCha20-Poly1305', 'DES, 3DES, AES-ECB', '每次加密更换随机 12B Nonce'],
        ['数字签名', 'Ed25519 / ECDSA (P-256)', 'DSA, RSA-1024, SHA1withRSA', 'Ed25519 短小高速且抗侧信道'],
        ['数据完整性摘要', 'SHA-256 / SHA-3 / HMAC-SHA256', 'MD5, SHA-1', '防篡改校验接口请用 HMAC-SHA256'],
        ['用户密码存储', 'Argon2id / BCrypt / PBKDF2', '明文、裸 MD5、裸 SHA-256', '必须每用户独立随机盐 + 慢计算'],
      ],
    },
    deepQA: [
      {
        question: '为什么密码存储要故意选「算得很慢」的 Argon2 / BCrypt，而不用飞快的 SHA-256？',
        answer:
          '正常用户登录一次，服务器花 50~100 毫秒验证密码人类毫无感知；但一旦数据库不幸拖库泄露，黑客用显卡暴力破解 SHA-256 每秒能试百亿次，而破解带独立随机盐且消耗内存的 Argon2id 成本会暴增百万倍——「让合法登录无感，让离线撞库破产」正是密码学防守的精髓。',
      },
    ],
  },

  'java-jpms-ffm': {
    units: [
      {
        id: 'jpms-directives',
        title: '01 · module-info.java 六大核心指令全景',
        tag: '卷 II 模块系统',
        explanation:
          'JPMS 为 Java 补上了迟到二十年的组件级封装。module-info.java 用 6 个极其克制的关键词定义模块疆界：① requires（声明依赖）；② requires transitive（传递依赖给调用者）；③ exports（仅暴露哪些包的 public API）；④ opens（仅向指定框架如 Jackson/Spring 开放反射权限）；⑤ uses / provides ... with（原生的模块级 SPI 服务发现与解耦）。',
        code: `module com.starsrift.atlas {
    requires java.net.http;
    exports com.starsrift.atlas.api;
    opens   com.starsrift.atlas.dto to com.fasterxml.jackson.databind;
    uses    com.starsrift.atlas.spi.LanguagePlugin;
}`,
        output: 'JPMS Graph verified at startup: 0 split packages, strong encapsulation ✓',
        takeaway: 'exports 管编译与正常调用，opens 管运行期反射——精准授权，彻底告别「一开全开」的粗放封装。',
      },
      {
        id: 'ffm-arena-lifecycle',
        title: '02 · Project Panama FFM：Arena 四种堆外内存生命周期',
        tag: '跨语言革命',
        explanation:
          '旧的 DirectByteBuffer 与 Unsafe 堆外内存一直让人心惊胆战：既怕忘记释放导致物理内存泄漏，又怕释放后野指针访问把 JVM 炸穿。FFM 引入的 Arena（竞技场作用域）完美吸收了 C++ RAII 哲学，提供四种清晰生命周期：ofConfined（单线程确定性释放，最快最安全）、ofShared（多线程并发释放）、ofAuto（交由 GC 兜底）与 ofGlobal（永不释放常驻）。',
        code: `// Confined Arena：限定创建它的单线程访问，离开 try 块即刻归还操作系统！
try (Arena arena = Arena.ofConfined()) {
    MemorySegment seg = arena.allocate(ValueLayout.JAVA_INT, 1024);
    seg.setAtIndex(ValueLayout.JAVA_INT, 0, 2026);
    int val = seg.getAtIndex(ValueLayout.JAVA_INT, 0);
} // 此处一旦关闭，再有任何读写尝试立刻抛出安全异常，绝不引发段错误崩溃！`,
        output: 'Arena.ofConfined() -> 4096B native memory allocated & freed deterministically ✓',
        takeaway: 'FFM 证明了「像 C 一样快」与「像 Java 一样安全」终于可以在同一个 API 中兼得。',
      },
      {
        id: 'jlink-cloud-native',
        title: '03 · jlink 定制精简运行时与现代交付',
        tag: '云原生部署',
        explanation:
          '借助模块化清晰画出的依赖图，jdeps 可以精确分析你的应用究竟用到了 JDK 哪些模块（例如很多微服务根本不需要 java.desktop 桌面图形库），再用 jlink 一键打包出仅 35~50MB 的专属裁剪运行时镜像，让 Docker 容器体积和冷启动速度双双瘦身。',
        code: `// 1. 分析真实模块依赖：
//    jdeps --print-module-deps --ignore-missing-deps app.jar
// 2. 裁剪专属极简运行时：
//    jlink --add-modules java.base,java.net.http,java.sql \\
//          --strip-debug --no-header-files --compress=zip-6 --output custom-jre`,
        output: 'custom-jre built: 38.4 MB (vs 310 MB full JDK, -87% footprint)',
        takeaway: '模块化不只是代码封装洁癖，更是云原生时代轻量交付的基础设施。',
      },
    ],
    pitfalls: [
      {
        title: '在多个模块/JAR 中出现同名包（Split Package）引发模块加载冲突',
        badCode: `// ❌ 模块 A 和模块 B 都包含 com.atlas.util 包 -> JPMS 直接拒绝启动！`,
        goodCode: `// ✅ 每个模块拥有唯一根包名（如 com.atlas.core 与 com.atlas.http），杜绝包分裂`,
        reason: 'JPMS 强制「一个包只能归属一个模块」，这是建立严格模块封装的必要前提。',
      },
    ],
    matrix: {
      title: 'Java 调用本地 C/C++ 库三代方案对比',
      columns: ['方案', '需要手写 C 胶水', '调用性能', '内存安全性', '定位'],
      rows: [
        ['JNI (JDK 1.1)', '必须手写 .h/.c 并跨平台编译', '高', '极差（越界直接炸 JVM）', '历史遗留，逐步退场'],
        ['JNA (第三方)', '无需手写 C', '偏慢（动态反射开销大）', '一般', '轻量低频工具调用'],
        ['Panama FFM (JDK 21/22)', '0 行 C 胶水（支持 jextract）', '极高（JIT 直接内联）', '极高（Arena 边界与生命周期校验）', '现代 Java 接入 C/C++/GPU/AI 引擎终极标准'],
      ],
    },
    deepQA: [
      {
        question: '现在很多开源项目还没写 module-info.java，我还有必要学 JPMS 吗？',
        answer:
          '非常有必要！即便你的业务项目暂不编写 module-info.java，JDK 本身从 Java 9 起已经全面模块化——你会频繁遇到 jlink 裁剪镜像、JDK 内部强封装拦截反射（--add-opens）、以及库作者逐步模块化迁移，懂 JPMS 的设计边界能让你从容驾驭现代 Java 17/21 生态。',
      },
    ],
  },
}
