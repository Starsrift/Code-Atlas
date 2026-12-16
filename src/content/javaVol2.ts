import type { ThoughtCapsule } from '../types/atlas'

/**
 * 《Java 核心技术 · 卷 II：高级特性》（13th Edition / Java 21 LTS）
 * 涵盖流库、NIO.2、结构化数据、网络、JDBC、日期时间、国际化、注解处理、安全与模块/FFM
 */
export const JAVA_VOL2_CAPSULES: ThoughtCapsule[] = [
  {
    id: 'java-streams-pipeline',
    langId: 'java',
    volumeId: 'vol2',
    chapter: '卷 II · 01',
    title: 'Stream 流库与声明式管道',
    subtitle: '只说「要什么结果」，把循环与惰性调度交给流水线',
    introducedIn: 'JDK 8 → 21 LTS',
    updatedAt: '2026-12',
    category: '流与函数式',
    essence:
      'Stream 不是数据结构，而是一条「惰性加工流水线」。它把数据变换从一步步修改临时集合的命令式循环，升华为清晰可读、可并行、且按需短路执行的声明式管道。',
    philosophy: [
      '「惰性求值（Lazy Evaluation）」是流的灵魂：只有遇到终结操作（toList / count / findFirst）时，元素才逐个纵向穿过整条管道，绝不浪费算力。',
      '中间操作必须保持「无副作用」——一旦在 map/filter 里偷偷改外部变量，并行流就会立刻陷入竞态混沌。',
      '从 Java 8 冗长的 .collect(Collectors.toList()) 到 Java 16+ 简洁的 .toList()，流式表达越来越接近 SQL 与数学公式。',
    ],
    versionIds: ['java8', 'java17', 'java21'],
    defaultVersionId: 'java21',
    snapshots: {
      java8: {
        versionId: 'java8',
        label: 'Java 8',
        year: '2014',
        statusBadge: 'Stream 管道诞生',
        summary: '告别嵌套 for + if + 临时 ArrayList，但结尾仍需写较长的 Collectors.toList()。',
        code: `List<String> topNames = stars.stream()
    .filter(s -> s.lightYears() < 50)
    .map(StarPoint::name)
    .limit(3)
    .collect(Collectors.toList());`,
        desugarTitle: '纵向流水线 vs 传统横向循环',
        desugarCode: `// 并非先 filter 出完整列表，再 map 出完整列表！
// 而是第 1 颗星直接穿过 filter -> map -> limit(1/3)
// 一旦凑够 3 颗，后面 100 万颗星根本不会再被触碰！`,
        desugarNote: '惰性短路让「高层声明式抽象」反而能跑出比粗心手写循环更高的效率。',
        simOutput: ['topNames -> ["Alpha", "Sirius", "Vega"]  (short-circuited at #3)'],
        compilerNote: 'Java 8 Stream API 彻底改变了 Java 处理集合数据的方式。',
      },
      java17: {
        versionId: 'java17',
        label: 'Java 17',
        year: '2021',
        statusBadge: 'Stream.toList() + mapMulti',
        summary: '直接 .toList() 返回不可变列表，新增 mapMulti 实现零中间流的一对多展开。',
        code: `var topNames = stars.stream()
    .filter(s -> s.lightYears() < 50)
    .map(StarPoint::name)
    .limit(3)
    .toList(); // 简洁且返回不可变列表`,
        desugarTitle: 'Collectors.toList() 与 .toList() 差异',
        desugarCode: `// Collectors.toList() -> 返回可变 ArrayList（允许外部继续 add）
// Stream.toList()     -> 直接产出紧凑不可变列表，且减少一次数组拷贝`,
        desugarNote: '同样是一步收集，现代 API 默认选择更安全、更省内存的不可变结果。',
        simOutput: ['JDK 17 Stream.toList() -> ImmutableList ["Alpha", "Sirius", "Vega"]'],
        compilerNote: 'Java 16 引入 Stream.toList() 与 mapMulti，纳入 Java 17 LTS。',
      },
      java21: {
        versionId: 'java21',
        label: 'Java 21',
        year: '2023',
        statusBadge: '复杂聚合 + 分组归约',
        summary: '结合 Record 与 Collectors.groupingBy / teeing，一行写出多维度统计聚合。',
        code: `record Stats(long count, double avgLy) {}

Stats report = stars.stream().collect(Collectors.teeing(
    Collectors.counting(),
    Collectors.averagingDouble(StarPoint::lightYears),
    Stats::new
));`,
        desugarTitle: '一次遍历完成双维度聚合',
        desugarCode: `// Collectors.teeing 让同一条流同时分叉流进两个收集器
// 只需遍历一遍数据，最终将两路统计值合并构造出不可变 Record`,
        desugarNote: '声明式思维让你用「组合积木」代替重复遍历与易错的状态累加器。',
        simOutput: ['Stats[count=120, avgLy=34.8]  (single pass)'],
        compilerNote: '卷二第 1 章核心：用组合收集器把复杂统计写成清晰诗句。',
      },
    },
    media: {
      demoId: 'java-streams-demo',
      audioDuration: '0:42',
      audioScript:
        '很多人误以为 Stream 每调用一次 filter 或 map 就会把整个列表复制一遍，其实正好相反。Stream 是一条极其聪明的惰性流水线：只有当你真正要结果时，数据才像流水一样一颗颗穿过各个关卡；只要满足 limit 条件，整条管道立刻刹车，后面哪怕还有百万条数据，连看都不会多看一眼。',
    },
  },
  {
    id: 'java-nio-io',
    langId: 'java',
    volumeId: 'vol2',
    chapter: '卷 II · 02',
    title: '现代 I/O、NIO.2 与序列化警示',
    subtitle: '从俄罗斯套娃装饰流到 Path/Files 一行读写，以及为何要远离原生序列化',
    introducedIn: 'JDK 7 → 21 LTS',
    updatedAt: '2026-12',
    category: '输入与输出',
    essence:
      '旧式 java.io 展示了经典的「装饰器设计模式」，却也让读个文件变成层层嵌套的套娃；现代 NIO.2 用 Path / Files 回归极简，并把底层通道零拷贝（transferTo）留给高性能场景。',
    philosophy: [
      '装饰器模式（BufferedInputStream 套 FileInputStream）在思想上很优雅，但日常高频操作更需要 Files.readString 这样的高层捷径。',
      '大文件搬运应交给 FileChannel.transferTo，利用操作系统 sendfile 直接在内核态零拷贝完成，绕过用户态内存往返。',
      'Java 原生 ObjectInputStream 反序列化被公认为历史安全重灾区——现代系统一律转向 JSON / Protobuf 等显式数据协议。',
    ],
    versionIds: ['java8', 'java17', 'java21'],
    defaultVersionId: 'java21',
    snapshots: {
      java8: {
        versionId: 'java8',
        label: 'Java 8',
        year: '2014',
        statusBadge: '装饰器流与 UTF-8 陷阱',
        summary: '必须显式指定 UTF-8 编码，否则在 Windows 与 Linux 上会产生臭名昭著的中文乱码。',
        code: `Path p = Paths.get("atlas.txt");
try (BufferedReader br = Files.newBufferedReader(p, StandardCharsets.UTF_8)) {
    String content = br.lines().collect(Collectors.joining("\\n"));
}`,
        desugarTitle: '为什么旧 Java 总出现跨平台乱码？',
        desugarCode: `// Java 8~17 默认字符集取决于操作系统（Windows 常为 GBK，Linux 为 UTF-8）
// 凡是不显式传 StandardCharsets.UTF_8 的 FileReader，换台机器就乱码！`,
        desugarNote: '字符只是抽象符号，字节才是物理存储——编码表就是二者之间唯一的翻译官。',
        simOutput: ['Files.newBufferedReader(UTF_8) -> 1,024 chars read'],
        compilerNote: 'Java 8 时代读写文本必须时刻警惕平台默认编码陷阱。',
      },
      java17: {
        versionId: 'java17',
        label: 'Java 17',
        year: '2021',
        statusBadge: 'Path.of + Files.readString',
        summary: 'JDK 11 起读写小文本缩减为一行，且默认强制使用 UTF-8，彻底告别套娃流。',
        code: `Path file = Path.of("atlas.json");
String text = Files.readString(file);      // 默认 UTF-8
Files.writeString(file, text + "\\n");`,
        desugarTitle: '极简 API 与流式大文件边界',
        desugarCode: `// 小文件（< 几十 MB）：Files.readString 一行直达
// 超大文件（GB 级）：Files.lines(path) 返回惰性 Stream，边读边处理不爆内存`,
        desugarNote: '现代 API 设计的核心原则：让简单事极其简单，同时保留处理极端规模的底层通道。',
        simOutput: ['Files.readString(Path.of("atlas.json")) -> UTF-8 OK'],
        compilerNote: 'Java 18（JEP 400）更是把全 JVM 默认字符集永久统一为 UTF-8。',
      },
      java21: {
        versionId: 'java21',
        label: 'Java 21',
        year: '2023',
        statusBadge: 'UTF-8 全局默认 + 零拷贝',
        summary: '全平台默认 UTF-8，流间传输一行 transferTo，反序列化强制过滤器护航。',
        code: `// JEP 400：全平台默认 UTF-8；流拷贝一行搞定
try (var in = Files.newInputStream(src);
     var out = Files.newOutputStream(dst)) {
    in.transferTo(out);
}`,
        desugarTitle: '关于 ObjectInputStream 的工程忠告',
        desugarCode: `// 1. 绝不对不可信字节流调用原生 Java 反序列化（极易触发 RCE 漏洞）
// 2. 新项目统一用 JSON / Protobuf + Record 明确建模，告别隐藏构造绕过`,
        desugarNote: '懂一项技术不仅要知道怎么用它，更要知道历史上哪些设计已被时代淘汰。',
        simOutput: ['transferTo -> 12.4 MB streamed cleanly  |  Charset: UTF-8'],
        compilerNote: 'Java 21 彻底终结了困扰中国开发者二十年的默认 GBK 乱码史。',
      },
    },
    media: {
      demoId: 'java-textblock-demo',
      audioDuration: '0:40',
      audioScript:
        '还记得早期 Java 读个文件要层层套三四个流吗？那是经典的装饰器设计模式，但对日常开发未免太沉重。现代 Java 用 Path 和 Files 把文本读写浓缩到一行，并在 Java 18 之后永久将全球默认编码统一为 UTF-8。同时卷二也给出了沉甸甸的安全忠告：千万不要把不可信数据交给原生对象反序列化。',
    },
  },
  {
    id: 'java-structured-data',
    langId: 'java',
    volumeId: 'vol2',
    chapter: '卷 II · 03',
    title: '结构化数据：树模型 vs 流模型',
    subtitle: 'DOM 与 StAX/SAX 背后的永恒权衡：随机访问还是恒定内存？',
    introducedIn: 'JDK 8 → 21 LTS',
    updatedAt: '2026-12',
    category: '数据解析',
    essence:
      '无论格式从 XML 演进到 JSON、YAML 还是 AST，解析结构化数据的核心思想永远只有两种：把整棵树装进内存随意游走（DOM），或像读磁带一样逐个事件滑过（SAX/StAX）。',
    philosophy: [
      '「树模型（DOM / JsonNode）」开发最省心，但 500MB 文件展开成对象树可能吃掉 3GB 堆内存。',
      '「拉取流模型（StAX / Streaming Parser）」只占用 KB 级恒定内存，哪怕 10GB 数据也能稳如泰山。',
      '学会这种「空间换便利 vs 流式换极限」的二元思考，以后遇到任何新数据格式都能秒懂。',
    ],
    versionIds: ['java8', 'java17', 'java21'],
    defaultVersionId: 'java21',
    snapshots: {
      java8: {
        versionId: 'java8',
        label: 'Java 8',
        year: '2014',
        statusBadge: 'DOM 树解析（需防 XXE）',
        summary: 'DocumentBuilder 将整份 XML 载入内存树，支持 XPath 任意定位，但必须关闭外部实体防 XXE 攻击。',
        code: `DocumentBuilderFactory f = DocumentBuilderFactory.newInstance();
f.setFeature(XMLConstants.FEATURE_SECURE_PROCESSING, true);
Document doc = f.newDocumentBuilder().parse(inputStream);
String title = doc.getElementsByTagName("title").item(0).getTextContent();`,
        desugarTitle: '内存树模型代价',
        desugarCode: `// 整个文档一次性构造成节点对象图常驻 Heap
// 优点：支持前后跳转与 XPath 复杂查询
// 风险：大文件极易 OOM；未关外部实体会导致 XXE 文件泄露漏洞`,
        desugarNote: '一切把文档全量载入内存的解析器，都必须先问一句「输入最大有多大？」',
        simOutput: ['DOM parsed -> title="Code Atlas"  (full tree in heap)'],
        compilerNote: '解析任何外部 XML，开启安全特性防 XXE 是绝对底线。',
      },
      java17: {
        versionId: 'java17',
        label: 'Java 17',
        year: '2021',
        statusBadge: 'StAX 拉取流模型',
        summary: 'XMLStreamReader 按需向前拉取事件，内存恒定 O(1)，主动掌控节奏。',
        code: `var reader = XMLInputFactory.newDefaultFactory().createXMLStreamReader(in);
while (reader.hasNext()) {
    if (reader.next() == XMLStreamConstants.START_ELEMENT
        && "star".equals(reader.getLocalName())) {
        System.out.println(reader.getAttributeValue(null, "name"));
    }
}`,
        desugarTitle: 'Push（SAX）vs Pull（StAX）哲学差异',
        desugarCode: `// SAX 推模型：解析器疯狂回调你的方法，难以中途优雅暂停
// StAX 拉模型：由你的 while 循环主动拉取下一事件，控制权完全在手`,
        desugarNote: '同样的 Pull 流式思想后来也被 Jackson JsonParser 沿用，成为处理超大 JSON 的利器。',
        simOutput: ['StAX stream -> Vega, Sirius  |  Heap footprint: ~8 KB'],
        compilerNote: 'Java 9+ 提供 newDefaultFactory()，比旧式工厂更安全直接。',
      },
      java21: {
        versionId: 'java21',
        label: 'Java 21',
        year: '2023',
        statusBadge: '强类型 Record 绑定思维',
        summary: '现代工程将外部 XML/JSON 立刻映射为不可变 Record 领域模型，把格式细节锁在系统最外缘。',
        code: `// 系统边界立刻将 XML / JSON 绑定为清晰 Record
record StarMeta(String name, int era) {}
// 内部业务逻辑再也不必直接操作松散的 Node 或 Map<String, Object>`,
        desugarTitle: '防腐层（Anti-Corruption Layer）原则',
        desugarCode: `// 外部格式（XML / JSON / YAML）随时可能变
// 内部只认强类型 Record 契约，一处解析、全局安心`,
        desugarNote: '格式会过时，但「树与流的空间权衡」和「边界强类型映射」永不过时。',
        simOutput: ['Bound to StarMeta[name=Java, era=1995]  (schema isolated)'],
        compilerNote: '无论解析 XML 还是 JSON，底层思想完全同源。',
      },
    },
    media: {
      demoId: 'java-streams-demo',
      audioDuration: '0:36',
      audioScript:
        '虽然如今 JSON 取代了 XML 的大半江山，但卷二第三章藏着一个跨时代的核心权衡：树模型还是流模型？文件小、要随意跳转，就用树模型一次性读进内存；文件动辄几个 G，就用流模型像放胶片一样一帧帧滑过，只占几 KB 内存。看懂这个权衡，换任何新格式你都游刃有余。',
    },
  },
  {
    id: 'java-http-network',
    langId: 'java',
    volumeId: 'vol2',
    chapter: '卷 II · 04',
    title: '现代网络编程与 HttpClient',
    subtitle: '告别古老阻塞连接，原生拥抱 HTTP/2 多路复用与异步通信',
    introducedIn: 'JDK 11 → 21 LTS',
    updatedAt: '2026-12',
    category: '网络编程',
    essence:
      '网络世界本质是不可靠的字节管道。Java 从早期繁琐的 Socket / HttpURLConnection，进化到内置支持 HTTP/2、WebSocket 与不可变请求构建器的现代 HttpClient，并与 Java 21 虚拟线程天作之合。',
    philosophy: [
      '永远给网络调用设置显式超时（connectTimeout + request timeout）——没有超时的网络请求是一颗定时炸弹。',
      'HttpRequest 采用不可变 Builder 设计，可安全复用；HttpClient 内部维护连接池，应当全局单例共享。',
      '在 Java 21 中，HttpClient 实现 AutoCloseable 并完美适配虚拟线程：同步写法即可轻松跑出非阻塞级吞吐。',
    ],
    versionIds: ['java8', 'java17', 'java21'],
    defaultVersionId: 'java21',
    snapshots: {
      java8: {
        versionId: 'java8',
        label: 'Java 8',
        year: '2014',
        statusBadge: '古老 HttpURLConnection',
        summary: '仅支持 HTTP/1.1，API 设计停留在 1990 年代，连读响应体都要手动拆流。',
        code: `var conn = (HttpURLConnection) new URL(endpoint).openConnection();
conn.setRequestMethod("GET");
conn.setConnectTimeout(3000);
try (var in = conn.getInputStream()) {
    // 还要手动循环读取字节数组并拼接字符串...
}`,
        desugarTitle: '旧式 HTTP 客户端三大痛点',
        desugarCode: `// 1. 不支持 HTTP/2 多路复用与 WebSocket
// 2. 强阻塞模式，无法原生地异步编排
// 3. 迫使几乎所有 Java 团队都必须引入庞大的第三方客户端库`,
        desugarNote: '网络编程最怕隐式无限等待，旧 API 默认超时竟然是 0（永不超时）。',
        simOutput: ['HTTP/1.1 200 OK  (blocking single connection)'],
        compilerNote: 'Java 8 时期标准库在现代 HTTP 协议支持上明显落后。',
      },
      java17: {
        versionId: 'java17',
        label: 'Java 17',
        year: '2021',
        statusBadge: '标准 HttpClient (HTTP/2)',
        summary: 'JDK 11 转正的 java.net.http.HttpClient，不可变流式构建、原生 HTTP/2 与异步 CompletableFuture。',
        code: `HttpClient client = HttpClient.newBuilder()
    .connectTimeout(Duration.ofSeconds(3))
    .build();

HttpRequest req = HttpRequest.newBuilder(URI.create(endpoint))
    .timeout(Duration.ofSeconds(5))
    .GET().build();

HttpResponse<String> res = client.send(req, HttpResponse.BodyHandlers.ofString());`,
        desugarTitle: '现代不可变 Builder 架构之美',
        desugarCode: `// 1. HttpClient 线程安全且自带连接池，应复用于全应用生命周期
// 2. 自动协商 HTTP/2 多路复用，一条 TCP 连接并行收发多路请求
// 3. sendAsync() 原生返回 CompletableFuture`,
        desugarNote: '无需任何第三方依赖，JDK 原生即可写出优雅健壮的现代 HTTP 调用。',
        simOutput: ['HTTP/2 200 OK  |  42ms  |  multiplexed stream #1'],
        compilerNote: '标准 HttpClient 在 Java 11 正式进入 java.net.http 模块。',
      },
      java21: {
        versionId: 'java21',
        label: 'Java 21',
        year: '2023',
        statusBadge: 'AutoCloseable + 虚拟线程绝配',
        summary: 'Java 21 让 HttpClient 支持 try-with-resources 优雅停机，并可配合虚拟线程发起海量并发请求。',
        code: `try (var client = HttpClient.newBuilder()
        .executor(Executors.newVirtualThreadPerTaskExecutor())
        .connectTimeout(Duration.ofSeconds(3))
        .build()) {
    var res = client.send(req, HttpResponse.BodyHandlers.ofString());
    System.out.println(res.statusCode());
}`,
        desugarTitle: '同步写法 + 异步吞吐的终极融合',
        desugarCode: `// send() 看似同步阻塞，但在虚拟线程中遇到网络等待会自动卸载释放 CPU
// 离开 try 块时 HttpClient 自动等待在途请求收尾并优雅关闭连接池`,
        desugarNote: '网络编程终于回归了简单直觉与高并发并存的理想状态。',
        simOutput: ['HTTP/2 200 OK  |  VirtualThread executor  |  graceful close ✓'],
        compilerNote: 'Java 21 为 HttpClient 补齐了 close() 与 shutdown() 生命周期契约。',
      },
    },
    media: {
      demoId: 'java-vthread-demo',
      audioDuration: '0:37',
      audioScript:
        '网络通信里藏着两条铁律：第一，永远显式设置超时，别让远端卡死拖垮自己；第二，复用连接池。Java 11 起内置的现代 HttpClient 天生支持 HTTP/2 多路复用，到了 Java 21 更实现了自动关闭接口，与虚拟线程联手后，用最简单的同步代码就能轻松扛住高并发调用。',
    },
  },
  {
    id: 'java-jdbc-database',
    langId: 'java',
    volumeId: 'vol2',
    chapter: '卷 II · 05',
    title: '数据库编程与 JDBC 契约',
    subtitle: '为什么「SQL 与参数分离」能从根本上消灭注入漏洞？',
    introducedIn: 'JDK 8 → 21 LTS',
    updatedAt: '2026-12',
    category: '数据持久化',
    essence:
      '哪怕你日常用 MyBatis、JPA 或 Hibernate，它们的地基依然是 JDBC。吃透 JDBC 的核心不是背接口名，而是深刻理解三个永恒概念：预编译防注入、事务 ACID 边界与连接池复用。',
    philosophy: [
      'SQL 注入的根源在于「把用户输入拼接进了代码语法树」；PreparedStatement 先编译语法树、再填入纯数据参数，彻底切断攻击路径。',
      '建立一条 TCP 数据库连接极其昂贵，生产环境绝不裸开裸关，必须交给连接池（如 HikariCP）统一调度。',
      '配合现代 Text Blocks 与 Record，哪怕裸写原生 JDBC 也能像艺术品一样干净。',
    ],
    versionIds: ['java8', 'java17', 'java21'],
    defaultVersionId: 'java21',
    snapshots: {
      java8: {
        versionId: 'java8',
        label: 'Java 8',
        year: '2014',
        statusBadge: '拼接 SQL 隐患 vs 预编译',
        summary: '牢记绝不用字符串 + 拼接 SQL，必须使用 PreparedStatement 占位符 ? 绑定参数。',
        code: `String sql = "SELECT name, light_years FROM stars WHERE galaxy = ?";
try (Connection conn = dataSource.getConnection();
     PreparedStatement ps = conn.prepareStatement(sql)) {
    ps.setString(1, galaxyInput); // 纯数据绑定，绝不参与语法解析
    try (ResultSet rs = ps.executeQuery()) { /* 读取行 */ }
}`,
        desugarTitle: 'PreparedStatement 如何物理隔绝 SQL 注入',
        desugarCode: `// ❌ 字符串拼接：WHERE galaxy = '' OR '1'='1'  -> 篡改语法树！
// ✅ 预编译占位：数据库先锁死 AST 结构，再把 "' OR '1'='1" 当成普通字面值比对`,
        desugarNote: '「指令与数据分离」是计算机安全领域最核心的一条跨学科原理。',
        simOutput: ['PreparedStatement bound: param[1]="MilkyWay" (SQLi immune)'],
        compilerNote: '永远使用 DataSource 连接池而非 DriverManager.getConnection。',
      },
      java17: {
        versionId: 'java17',
        label: 'Java 17',
        year: '2021',
        statusBadge: 'Text Blocks + Record 映射',
        summary: '用多行 Text Blocks 写清澈 SQL，查询结果直接装入不可变 Record。',
        code: `String sql = """
        SELECT name, light_years
        FROM stars
        WHERE light_years < ?
        ORDER BY light_years ASC
        """;
// 遍历 ResultSet 直接构造不可变载体：
var star = new StarPoint(rs.getString("name"), rs.getDouble("light_years"));`,
        desugarTitle: '零 ORM 黑魔法的透明掌控',
        desugarCode: `// 1. SQL 排版清晰，直接复制进数据库控制台即可跑 EXPLAIN
// 2. 事务边界显式可控：conn.setAutoCommit(false) -> commit() / rollback()`,
        desugarNote: '懂得原生 JDBC 与事务传播，面对任何 ORM 框架的慢查询或死锁都能一眼直击本质。',
        simOutput: ['Query OK -> [StarPoint[Vega, 25.04], StarPoint[Sirius, 8.6]]'],
        compilerNote: 'Text Blocks 让嵌入式 SQL 第一次拥有了真正的阅读美感。',
      },
      java21: {
        versionId: 'java21',
        label: 'Java 21',
        year: '2023',
        statusBadge: '虚拟线程与连接池背压意识',
        summary: '即便有 10 万条虚拟线程，数据库连接池依然是有限资源，必须用信号量或连接池上限守住背压。',
        code: `// 架构警醒：虚拟线程廉价，但数据库并发连接数依然宝贵！
// 合理配置连接池大小（通常与 DB CPU 核数匹配）并用 try-with-resources 尽快归还
try (var conn = dataSource.getConnection()) {
    conn.setAutoCommit(false);
    // 极短事务区间：绝不在事务内夹带远程 HTTP 调用！
    conn.commit();
}`,
        desugarTitle: '系统瓶颈转移定律',
        desugarCode: `// 当应用层并发不再受限于线程数时，数据库连接池成为真正的护栏
// 黄金铁律：事务越短越好，严禁在数据库事务里等待外部 RPC/HTTP`,
        desugarNote: '真正的高级工程师思考的永远是「整条链路的瓶颈与背压在哪里」。',
        simOutput: ['Pool active: 12/32  |  Tx committed in 4ms'],
        compilerNote: '理解事务边界与连接池背压，比背十个框架注解更有价值。',
      },
    },
    media: {
      demoId: 'java-textblock-demo',
      audioDuration: '0:38',
      audioScript:
        '不论上层框架怎么换代，数据库编程最核心的三大思想永远没变：第一，用预编译把 SQL 指令和用户输入彻底隔离，从根上封死注入攻击；第二，把昂贵的数据库连接交给连接池复用；第三，让事务区间尽量短，绝不在数据库事务里等待外部网络调用。',
    },
  },
  {
    id: 'java-time-api',
    langId: 'java',
    volumeId: 'vol2',
    chapter: '卷 II · 06',
    title: '现代日期与时间 API（java.time）',
    subtitle: '时间不是一个简单数字：机器瞬间、人类日历与时区投影的严谨分离',
    introducedIn: 'JDK 8 → 21 LTS',
    updatedAt: '2026-12',
    category: '时间模型',
    essence:
      '早期 java.util.Date 与 SimpleDateFormat 是著名的设计灾难（月份从 0 开始、可变且非线程安全）。Java 8 引入的 java.time 用极其优美的领域建模告诉我们：机器时间（Instant）与人类挂历（LocalDate / ZonedDateTime）必须泾渭分明。',
    philosophy: [
      '宇宙中同一时刻在全球只有唯一一个 Instant（UTC 时间戳），而东京、伦敦、纽约看到的只是它在不同时区墙上的投影（ZonedDateTime）。',
      'java.time 中所有对象都是绝对不可变的（Immutable）——DateTimeFormatter 天然线程安全，放心全局共享。',
      '记住「数据库与跨服务传输存 Instant / UTC，界面展示最后一刻才转本地 ZonedDateTime」，能消灭 99% 的跨时区夏令时事故。',
    ],
    versionIds: ['java8', 'java17', 'java21'],
    defaultVersionId: 'java21',
    snapshots: {
      java8: {
        versionId: 'java8',
        label: 'Java 8',
        year: '2014',
        statusBadge: 'JSR-310 彻底重构',
        summary: '彻底告别可变且非线程安全的 Date / Calendar，确立 Instant / LocalDate / ZonedDateTime 三层模型。',
        code: `Instant now = Instant.now(); // 绝对宇宙时间点（UTC）

ZonedDateTime shanghai = now.atZone(ZoneId.of("Asia/Shanghai"));
ZonedDateTime london   = now.atZone(ZoneId.of("Europe/London"));

// 不可变计算：plusDays 返回新对象，绝不悄悄修改原值
LocalDate nextWeek = LocalDate.now().plusWeeks(1);`,
        desugarTitle: '为什么旧 SimpleDateFormat 会在线上引发离奇乱码？',
        desugarCode: `// 旧 SimpleDateFormat 内部偷偷持有一个可变 Calendar 字段！
// 多线程共享同一个 static SimpleDateFormat 会互相踩踏覆盖年份与月份
// 新 DateTimeFormatter 完全不可变，线程绝对安全`,
        desugarNote: '好的 API 设计会把领域概念拆干净，让错误用法连编译都写不出来。',
        simOutput: [
          'Instant : 2026-12-16T18:30:00Z',
          'Shanghai: 2026-12-17T02:30:00+08:00  |  London: 2026-12-16T18:30:00Z',
        ],
        compilerNote: 'java.time 被公认为整个 JDK 中设计审美最高的一套标准库。',
      },
      java17: {
        versionId: 'java17',
        label: 'Java 17',
        year: '2021',
        statusBadge: '精确持续时间与时段抽象',
        summary: '严格区分物理时长（Duration，秒/纳秒）与人类历法跨度（Period，年/月/日），并新增时段格式 B。',
        code: `Duration latency = Duration.ofMillis(42);   // 机器物理时长
Period   sprint  = Period.ofDays(14);       // 人类历法跨度

// Java 16+ 支持本地化时段表达（上午/下午/深夜）
var fmt = DateTimeFormatter.ofPattern("B HH:mm", Locale.CHINA);`,
        desugarTitle: '为什么「加 24 小时」不等于「加 1 天」？',
        desugarCode: `// 在实行夏令时的时区里，切换日一天可能是 23 小时或 25 小时！
// plus(Duration.ofHours(24)) 严格加物理秒数
// plus(Period.ofDays(1))     严格保持第二天同一个墙上钟表点`,
        desugarNote: '把物理时间与社会历法分开建模，体现了计算机科学家对现实世界复杂性的深刻敬畏。',
        simOutput: ['Duration: PT0.042S  |  Formatted: 凌晨 02:30'],
        compilerNote: '绝不要自己手算 86400 * 1000 来推导「明天」。',
      },
      java21: {
        versionId: 'java21',
        label: 'Java 21',
        year: '2023',
        statusBadge: '可测试时钟注入 Clock',
        summary: '通过注入 Clock 抽象替代硬编码 Instant.now()，让时间相关的业务逻辑可以毫秒不差地被模拟测试。',
        code: `class OrbitScheduler {
    private final Clock clock;
    OrbitScheduler(Clock clock) { this.clock = clock; }

    boolean isExpired(Instant deadline) {
        return Instant.now(clock).isAfter(deadline);
    }
}
// 测试时注入 Clock.fixed(...)，瞬间穿越任意年份验证闰年与跨年！`,
        desugarTitle: '把「当前时间」抽象为外部依赖',
        desugarCode: `// 任何直接写 System.currentTimeMillis() 的代码都把程序锁死在了当下
// 注入 Clock 后，时间变成可随意快进、倒流的纯模拟变量`,
        desugarNote: '与 Code Atlas 的纯模拟哲学一脉相承：把不可控的外部世界变成可控的参数。',
        simOutput: ['Clock.fixed(2026-12-31T23:59:59Z) -> isExpired=false ✓'],
        compilerNote: '在需要可测试性的系统里，始终通过 Clock 获取当前时间。',
      },
    },
    media: {
      demoId: 'java-time-demo',
      audioDuration: '0:41',
      audioScript:
        '为什么说时间是编程里最容易踩坑的隐形陷阱？因为同一瞬间在地球上只有一个绝对坐标，叫做 Instant，而北京、伦敦、纽约看到的只是它在不同时区墙上的钟表投影。Java 的 java.time 把机器瞬间、人类日历和时区彻底分开，且全部不可变。记住一条铁律：存储和传输永远用 UTC，展示给用户那一刻再转时区。',
    },
  },
  {
    id: 'java-i18n-unicode',
    langId: 'java',
    volumeId: 'vol2',
    chapter: '卷 II · 07',
    title: '国际化与 Unicode 编码本质',
    subtitle: '为什么一个 Emoji 的 length() 竟然等于 2？揭开 UTF-16 的历史真相',
    introducedIn: 'JDK 8 → 21 LTS',
    updatedAt: '2026-12',
    category: '国际化与文本',
    essence:
      '文字远比 ASCII 复杂。Java 诞生于 1995 年，当时人类天真地以为 16 位（65536 个码位）足以装下全世界所有字符；后来 Emoji 与生僻汉字冲破边界，理解「码元 vs 码点」成为每个程序员的必修课。',
    philosophy: [
      'char 在 Java 中不是一个「字符」，而是一个 UTF-16 码元（Code Unit）；火箭 🚀 需要两个 char（代理对）才能拼出来！',
      '贸然用 substring(0, 1) 截断含 Emoji 的昵称，会直接把一个字符劈成两半，留下乱码问号。',
      '真正面向全球用户的系统，货币、日期、排序规则全部交给 Locale 与 ResourceBundle，绝不写死格式。',
    ],
    versionIds: ['java8', 'java17', 'java21'],
    defaultVersionId: 'java21',
    snapshots: {
      java8: {
        versionId: 'java8',
        label: 'Java 8',
        year: '2014',
        statusBadge: 'UTF-16 代理对认知',
        summary: '区分 length()（码元数）与 codePointCount()（真实 Unicode 码点数）。',
        code: `String rocket = "🚀";
int units  = rocket.length();                       // 2 ! (UTF-16 代理对)
int points = rocket.codePointCount(0, units);       // 1   (真实码点)

// 正确遍历真实字符流：
rocket.codePoints().forEach(cp -> System.out.println(Character.toString(cp)));`,
        desugarTitle: 'Java 9 Compact Strings 内存优化秘密',
        desugarCode: `// Java 8：String 内部用 char[]，纯英文也占 2 字节/字符
// Java 9+：改用 byte[] + coder 标志位！
// 纯 Latin-1 英文直接 1 字节存储，全网 Java 应用瞬间省下约 30% 字符串内存`,
        desugarNote: '无需修改一行 Java 代码，升级 JDK 就能白嫖 Compact Strings 的巨额内存红利。',
        simOutput: ['"🚀".length() == 2  |  codePointCount == 1'],
        compilerNote: '涉及 Emoji 与生僻汉字截断时，必须按 codePoints 操作。',
      },
      java17: {
        versionId: 'java17',
        label: 'Java 17',
        year: '2021',
        statusBadge: '紧凑数字与区域格式化',
        summary: 'Locale + NumberFormat.getCompactNumberInstance 一键输出符合各国习惯的 1.2万 / 12K。',
        code: `var cnFmt = NumberFormat.getCompactNumberInstance(Locale.CHINA, Style.SHORT);
var usFmt = NumberFormat.getCompactNumberInstance(Locale.US,    Style.SHORT);

String cn = cnFmt.format(120_000); // "12万"
String us = usFmt.format(120_000); // "120K"`,
        desugarTitle: '数据与文化表达彻底解耦',
        desugarCode: `// 同样一个数字 120000：
// 中文按「万」进位，英文按「千 K」进位，欧洲部分国家小数点是逗号
// 国际化不是简单翻译单词，而是尊重每种文化的数字、日期与复数规则`,
        desugarNote: '把 Locale 视为展示层的参数，你的产品从第一天起就具备走向世界的骨架。',
        simOutput: ['Locale.CHINA -> "12万"  |  Locale.US -> "120K"'],
        compilerNote: 'JDK 12 起内置 CompactNumberFormat，覆盖完整 CLDR 区域库。',
      },
      java21: {
        versionId: 'java21',
        label: 'Java 21',
        year: '2023',
        statusBadge: 'Unicode 15 + 原生 Emoji 识别',
        summary: 'Java 21 在 Character 类原生新增 isEmoji() 等系列方法，精准识别现代符号。',
        code: `int cp = "🌌".codePointAt(0);
boolean emoji = Character.isEmoji(cp);       // true
String  name  = Character.getName(cp);       // "MILKY WAY"`,
        desugarTitle: '文本处理的三个层次',
        desugarCode: `// 1. 字节 Byte（磁盘与网络存储，首选 UTF-8）
// 2. 码元 Code Unit（Java char / UTF-16，底层实现细节）
// 3. 码点 / 字素簇（人类肉眼看到的真正「一个字」）`,
        desugarNote: '分清字节、码元与字素，就再也不会被任何编码乱码吓倒。',
        simOutput: ['Character.isEmoji("🌌") -> true  |  Name: MILKY WAY'],
        compilerNote: 'Java 21 同步升级至 Unicode 15.0 标准并补齐 Emoji 属性判断。',
      },
    },
    media: {
      demoId: 'c-alignment-demo',
      audioDuration: '0:36',
      audioScript:
        '为什么一个火箭 Emoji 在 Java 里调用 length 会返回 2？因为 1995 年 Java 诞生时，人们以为两字节足够装下全人类文字，后来全球字符冲破上限，只能用两个 char 拼出一个 Emoji。记住：char 不是字符，只是 UTF-16 码元；截断多语言文本时，一定按真实码点来切。',
    },
  },
  {
    id: 'java-annotations-apt',
    langId: 'java',
    volumeId: 'vol2',
    chapter: '卷 II · 08',
    title: '注解、编译期处理与元编程',
    subtitle: '把「运行期反射慢」提前到「编译期自动生成代码」',
    introducedIn: 'JDK 8 → 21 LTS',
    updatedAt: '2026-12',
    category: '元编程与编译',
    essence:
      '注解（Annotation）本身不做任何事，它只是贴在代码上的结构化元数据标签。真正施展魔法的是它的阅读者：在编译期读，就是零运行开销的代码生成（APT）；在运行期读，就是灵活的动态反射框架。',
    philosophy: [
      '「元数据驱动开发」让业务代码只关注核心意图（@Transactional / @GetMapping），横切逻辑交由框架统一编织。',
      '现代云原生 Java（Quarkus / Spring AOT / MapStruct）的大趋势是：能放在编译期注解处理（APT）干的活，绝不拖到启动期靠反射扫描！',
      '元编程的终极分寸感：适度注解如点睛之笔，过度堆砌隐式魔法则会让代码失去可追踪性。',
    ],
    versionIds: ['java8', 'java17', 'java21'],
    defaultVersionId: 'java21',
    snapshots: {
      java8: {
        versionId: 'java8',
        label: 'Java 8',
        year: '2014',
        statusBadge: '运行期反射注解主导',
        summary: '通过 @Retention(RUNTIME) 保留元数据，框架启动时扫描类路径并动态代理。',
        code: `@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.METHOD)
public @interface Timed {
    String label() default "";
}
// 运行期由框架反射读取 method.getAnnotation(Timed.class)`,
        desugarTitle: '运行期反射的隐性代价',
        desugarCode: `// 优点：极其灵活，动态代理一切皆可编织
// 代价：应用冷启动慢（全包扫描）、内存占用偏高、且不利于 GraalVM 原生镜像编译`,
        desugarNote: '所有魔法都在暗中标好了价格——启动时间与内存就是运行期反射的账单。',
        simOutput: ['Runtime Reflection -> found @Timed on 12 methods (480ms scan)'],
        compilerNote: '三种生命周期 SOURCE / CLASS / RUNTIME 决定了注解何时被擦除。',
      },
      java17: {
        versionId: 'java17',
        label: 'Java 17',
        year: '2021',
        statusBadge: '编译期 APT 零开销生成',
        summary: '使用 SOURCE/CLASS 级注解，借助 javac 注解处理器在编译阶段直接生成普通高效 Java 源码。',
        code: `// 例如 MapStruct / Dagger / Immutables 的核心原理：
@Mapper
public interface StarMapper {
    StarDto toDto(StarEntity entity);
}
// javac 编译时自动生成 StarMapperImpl.java —— 运行期纯直接方法调用！`,
        desugarTitle: 'APT 编译期元编程原理',
        desugarCode: `// javac 流水线：解析 AST -> 触发 AbstractProcessor -> 生成新 .java -> 一起编译
// 运行期 0 反射、0 扫描延迟、错误在编译阶段立刻暴露`,
        desugarNote: '既享受了声明式开发的清爽，又拥有手写原生代码的极致性能。',
        simOutput: ['javac APT -> generated StarMapperImpl.java (0 runtime reflection)'],
        compilerNote: '编译期生成正成为云原生与微服务时代的绝对主流。',
      },
      java21: {
        versionId: 'java21',
        label: 'Java 21',
        year: '2023',
        statusBadge: 'AOT 编译与原生化协作',
        summary: '结合 Record 紧凑声明与 AOT 编译期预处理，让大型 Java 服务也能做到毫秒级冷启动。',
        code: `// 现代 Java 审美：优先用语言原生语义（Record / Sealed），
// 仅在真正横切关注点处克制使用编译期注解
@Retention(RetentionPolicy.SOURCE)
public @interface AtlasCapsule {
    String since();
}`,
        desugarTitle: '克制魔法的架构审美',
        desugarCode: `// 原则 1：语言自带能力（如 Record）永远优于注解魔法（如 Lombok）
// 原则 2：编译期校验（APT / AOT）优先于启动期全盘反射`,
        desugarNote: '看得见的清晰逻辑，永远比藏在十层动态代理里的黑魔法更长寿。',
        simOutput: ['AOT build verified -> startup 65ms  |  0 hidden proxies'],
        compilerNote: '卷二第 8 章精华：看懂编译期与运行期元编程的分水岭。',
      },
    },
    media: {
      demoId: 'java-jvm-demo',
      audioDuration: '0:39',
      audioScript:
        '注解本身只是一张贴纸，决定它威力的是谁在什么时候读它。过去流行在程序启动时靠反射满世界扫描贴纸，灵活却拖慢了启动速度；而如今更推崇在编译阶段就把注解直接翻译成朴素高效的普通代码，零反射、零启动延迟，还能在编译瞬间提前报错。',
    },
  },
  {
    id: 'java-security-classloader',
    langId: 'java',
    volumeId: 'vol2',
    chapter: '卷 II · 09',
    title: '类加载双亲委派与现代安全',
    subtitle: 'JVM 如何防止伪造 String 类？以及现代密码学与安全模型演进',
    introducedIn: 'JDK 8 → 21 LTS',
    updatedAt: '2026-12',
    category: '安全与类加载',
    essence:
      '安全不是事后打补丁，而是架构底层的隔离与信任链。JVM 通过「类加载器双亲委派」守住核心类库不可篡改的底线，并在安全模型上果断废弃陈旧的 SecurityManager，转向操作系统容器隔离与现代强加密算法。',
    philosophy: [
      '「双亲委派」的本质是信任向上传递：哪怕你自己写了一个冒牌 java.lang.String，请求也会先交给最顶层的启动类加载器，永远无法掉包系统核心类。',
      'Java 17 起果断废弃了二十多年前为浏览器 Applet 设计的 SecurityManager——承认历史包袱并做减法，同样是伟大工程素养。',
      '密码学第一法则：绝不自己发明加密算法，永远使用 JDK 内置现代原语（AES-GCM、Ed25519、SHA-256、SecureRandom）。',
    ],
    versionIds: ['java8', 'java17', 'java21'],
    defaultVersionId: 'java21',
    snapshots: {
      java8: {
        versionId: 'java8',
        label: 'Java 8',
        year: '2014',
        statusBadge: '双亲委派 + 传统安全',
        summary: '三层类加载器（Bootstrap → Ext → App）构建命名空间隔离与核心类保护。',
        code: `ClassLoader app = String.class.getClassLoader();
// 核心类由 C++ 实现的 Bootstrap ClassLoader 加载，返回 null
// 业务类加载时总是先向上委派父加载器检查是否已加载`,
        desugarTitle: '双亲委派信任链',
        desugarCode: `AppClassLoader (应用代码)
   └── 向上委派 ──▶ Ext/PlatformClassLoader (扩展库)
                      └── 向上委派 ──▶ BootstrapClassLoader (java.base 核心)
// 父加载器找不到时，才轮到子加载器亲自加载`,
        desugarNote: '同一个 .class 被不同 ClassLoader 加载会被视为两个完全隔离的类——这正是 Tomcat 多应用热隔离的原理。',
        simOutput: ['String.class.getClassLoader() -> null (Bootstrap protected ✓)'],
        compilerNote: '理解类加载机制，就能秒懂 ClassNotFound 与 NoClassDefFound 的根因。',
      },
      java17: {
        versionId: 'java17',
        label: 'Java 17',
        year: '2021',
        statusBadge: '废弃 SecurityManager + EdDSA',
        summary: 'JEP 411 正式废弃过时的沙箱 SecurityManager；JDK 15+ 原生引入高速现代签名算法 Ed25519。',
        code: `KeyPairGenerator kpg = KeyPairGenerator.getInstance("Ed25519");
KeyPair kp = kpg.generateKeyPair();

Signature sig = Signature.getInstance("Ed25519");
sig.initSign(kp.getPrivate());
sig.update("Code Atlas Manifesto".getBytes(StandardCharsets.UTF_8));
byte[] signature = sig.sign();`,
        desugarTitle: '为什么现代服务端不再依赖 JVM 内部沙箱？',
        desugarCode: `// 1. 进程内细粒度权限检查极其脆弱且拖慢全局性能
// 2. 现代安全防线已外移至操作系统容器（Docker / seccomp / 零信任网络）
// 3. JDK 专注做好强密码学、TLS 1.3 与内存边界安全`,
        desugarNote: '把安全放在正确的层级做，比堆砌千疮百孔的细碎配置可靠得多。',
        simOutput: ['Ed25519 signature generated (64 bytes)  |  TLS 1.3 ready'],
        compilerNote: '切记用 SecureRandom 而非普通 Random 生成任何密钥与令牌。',
      },
      java21: {
        versionId: 'java21',
        label: 'Java 21',
        year: '2023',
        statusBadge: 'JEP 452 KEM 抗量子密钥封装',
        summary: 'Java 21 率先引入标准密钥封装机制 API（KEM），为后量子密码时代提前筑牢地基。',
        code: `// JEP 452：为后量子密钥交换准备的统一标准 KEM 抽象
KEM kem = KEM.getInstance("DHKEM");
KEM.Encapsulator enc = kem.newEncapsulator(receiverPublicKey);
KEM.Encapsulated secret = enc.encapsulate();
// 同时产出对称会话密钥与可安全传输的封装密文`,
        desugarTitle: '面向未来十年的加密抽象',
        desugarCode: `// 将上层业务代码与具体底层数学难题解耦
// 未来切换至抗量子算法（ML-KEM / Kyber）时，业务协议无需推倒重来`,
        desugarNote: '顶级的架构视野，是在危机到来前十年就把抽象接口铺好。',
        simOutput: ['KEM.getInstance("DHKEM") -> session key encapsulated ✓'],
        compilerNote: 'Java 21 是最早原生标准化抗量子密钥封装接口的主流语言之一。',
      },
    },
    media: {
      demoId: 'java-security-demo',
      audioDuration: '0:42',
      audioScript:
        '假如有人偷偷在项目里写一个假冒的 java.lang.String 企图窃取密码，为什么绝对不可能得逞？因为 JVM 的双亲委派机制规定：每加载一个类，必须先逐级请示最顶层的启动类加载器，核心类库永远牢牢攥在系统手里。而在安全演进上，现代 Java 勇敢减掉了过时的沙箱，全力拥抱 TLS 1.3、Ed25519 与抗量子加密接口。',
    },
  },
  {
    id: 'java-jpms-ffm',
    langId: 'java',
    volumeId: 'vol2',
    chapter: '卷 II · 10-11',
    title: '模块系统 JPMS 与 FFM 跨语言直连',
    subtitle: '从庞大臃肿的单体 JDK 走向模块化，并告别痛苦的 C/JNI 胶水代码',
    introducedIn: 'JDK 9 → 21/22 LTS',
    updatedAt: '2026-12',
    category: '模块与本地互操作',
    essence:
      '卷二最后两座大山回答了两个终极工程问题：向上如何用模块边界（module-info.java）治理超大型代码库？向下如何安全、零胶水地调用 C/C++ 原生库与堆外内存（FFM API）？',
    philosophy: [
      '传统 JAR 路径（Classpath）是一锅没有边界的大杂烩——public 类谁都能调，导致库作者寸步难行；JPMS 模块系统用 exports / requires 首次确立了「组件级封装」。',
      '借助模块化 + jlink，可以把原本 300MB 的 JRE 裁剪成仅 35MB 的极简定制运行时。',
      '传统 JNI（Java Native Interface）需要手写痛苦且极易崩溃的 C 胶水代码；现代 Foreign Function & Memory API（FFM）让你用纯 Java 安全直连 C 函数与堆外内存！',
    ],
    versionIds: ['java8', 'java17', 'java21'],
    defaultVersionId: 'java21',
    snapshots: {
      java8: {
        versionId: 'java8',
        label: 'Java 8',
        year: '2014',
        statusBadge: 'Classpath 地狱 + 痛苦 JNI',
        summary: '缺乏模块封装导致依赖冲突频发；调用 C 库必须手写 native 声明、生成 C 头文件并编译动态库。',
        code: `// 1. Java 侧声明 native 方法
public class NativeBridge {
    public static native long cStrlen(String s);
    static { System.loadLibrary("bridge_glue"); }
}
// 2. 还要另写一份极其繁琐且易内存泄漏的 C 胶水 .c 文件并跨平台编译！`,
        desugarTitle: 'JNI 为什么被称为 Java 开发者的噩梦？',
        desugarCode: `// 1. 需要维护 C 头文件 + 胶水层 + 多平台 .dll/.so/.dylib 编译链
// 2. 跨 JNI 边界调用开销大，且 C 代码一旦越界直接把整个 JVM 炸崩`,
        desugarNote: '为了借用 C 的系统与 AI 算力库，开发者曾不得不付出高昂的跨语言桥接税。',
        simOutput: ['JNI bridge required: 3 files + platform C compiler toolchain'],
        compilerNote: 'Java 8 时代既没有模块封装，也没有安全的堆外内存 API。',
      },
      java17: {
        versionId: 'java17',
        label: 'Java 17',
        year: '2021',
        statusBadge: 'JPMS 模块边界成熟',
        summary: '用 module-info.java 显式声明「我依赖什么」与「我只暴露哪些包」，强封装守护内部实现。',
        code: `module com.starsrift.atlas {
    requires java.net.http;
    exports com.starsrift.atlas.api;
    // com.starsrift.atlas.internal 未导出：哪怕类是 public，外部也绝对不可见！
}`,
        desugarTitle: '比 public 更高一维的封装边界',
        desugarCode: `// 过去：跨包访问必须设 public -> 结果全世界都能随便依赖你的内部类
// JPMS：包内仍可自由协作，但只有 exports 列出的包才是对外契约
// 附带红利：启动期即校验缺失依赖，不再跑到半夜才爆 ClassNotFound`,
        desugarNote: '优秀的大型架构，本质上是「清晰的边界」与「克制的暴露」。',
        simOutput: ['jlink -> custom minimal runtime image built (38 MB)'],
        compilerNote: 'JDK 9 引入 JPMS，Java 17 起默认严格强封装 JDK 内部 API。',
      },
      java21: {
        versionId: 'java21',
        label: 'Java 21',
        year: '2023',
        statusBadge: 'FFM 跨语言直连（Project Panama）',
        summary: '零 C 胶水代码！用 Arena 确定性管控堆外内存，直接用纯 Java 句柄调用原生 C 函数。',
        code: `// Project Panama（Java 21 预览 / Java 22 正式转正）
Linker linker = Linker.nativeLinker();
SymbolLookup stdlib = linker.defaultLookup();
MethodHandle strlen = linker.downcallHandle(
    stdlib.find("strlen").orElseThrow(),
    FunctionDescriptor.of(ValueLayout.JAVA_LONG, ValueLayout.ADDRESS)
);

try (Arena arena = Arena.ofConfined()) {
    MemorySegment cStr = arena.allocateUtf8String("Code Atlas");
    long len = (long) strlen.invokeExact(cStr); // 直接调用 C 标准库！
} // 离开作用域立刻确定性释放堆外内存（Java 版 RAII！）`,
        desugarTitle: 'Java 拥抱 C++ RAII 思想的动人瞬间',
        desugarCode: `// 1. Arena.ofConfined() + try-with-resources -> 确定性释放堆外内存，防悬空访问！
// 2. 彻底告别手写 C 胶水层与危险的 sun.misc.Unsafe
// 3. 性能媲美甚至超越传统 JNI，让 Java 丝滑接入原生 AI/GPU 引擎`,
        desugarNote: 'C 的物理性能、C++ 的 RAII 生命周期、Java 的安全表达——三大语言思想在这里神奇汇流！',
        simOutput: ['Panama FFM -> C strlen("Code Atlas") == 10  |  Arena freed cleanly ✓'],
        compilerNote: 'FFM API 在 Java 21 第 3 轮预览定型、Java 22（JEP 454）正式转正。',
      },
    },
    media: {
      demoId: 'java-ffm-demo',
      audioDuration: '0:46',
      audioScript:
        '来到《Java 核心技术》卷二终章，你会看到编程语言思想最精彩的一次大汇流。模块系统用 exports 为超大型项目划出清晰疆界；而新一代外部函数与内存 API——FFM，更是彻底终结了折磨开发者二十多年的 JNI 胶水噩梦。你只需要用纯 Java 和类似 C++ RAII 的 Arena 作用域，就能安全、零开销地直接调用 C 语言与底层 AI 算力库。',
    },
    resonance: [
      {
        langId: 'c',
        capsuleId: 'c-vtable',
        label: 'C · 函数指针与底层 ABI',
        note: '回望 C 语言原生 ABI，正是 FFM 直连的物理世界基石',
      },
      {
        langId: 'cpp',
        capsuleId: 'cpp-raii',
        label: 'C++ · RAII 确定性释放',
        note: '对比 Java Arena 如何吸收了 C++ 确定性作用域释放思想',
      },
    ],
  },
]
