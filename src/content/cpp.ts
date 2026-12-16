import type { ThoughtCapsule } from '../types/atlas'

export const CPP_CAPSULES: ThoughtCapsule[] = [
  {
    id: 'cpp-raii',
    langId: 'cpp',
    title: 'RAII 与唯一所有权转移',
    subtitle: '不需要垃圾回收，也能做到零内存泄漏的确定性哲学',
    introducedIn: 'C++11 → C++23',
    updatedAt: '2026-12',
    category: '秩序与内存',
    essence:
      'C++ 最伟大的思想发明不是类，而是 RAII：把堆内存、锁、文件句柄的生命周期绑定到栈对象上。离开大括号的一瞬间，资源被确定性地精准归还，零停顿、零遗忘。',
    philosophy: [
      '「资源获取即初始化（RAII）」把靠人脑记忆释放，升级为靠编译器自动插入析构指令。',
      'std::unique_ptr 与 std::move 证明了：安全与极致零开销并不矛盾。',
      '这套所有权思维直接孕育了后来的 Rust 借用检查器。',
    ],
    versionIds: ['cpp11', 'cpp17', 'cpp20', 'cpp23'],
    defaultVersionId: 'cpp23',
    snapshots: {
      cpp11: {
        versionId: 'cpp11',
        label: 'C++11',
        year: '2011',
        statusBadge: '现代 C++ 起点',
        summary: '引入右值引用、移动语义与 unique_ptr，宣告裸 new/delete 时代落幕。',
        code: `std::unique_ptr<StarMap> p1(new StarMap(1024));
// 所有权零拷贝转移：p1 交出控制权并自动置空
std::unique_ptr<StarMap> p2 = std::move(p1);
// 离开作用域自动调用 ~StarMap() 释放堆内存`,
        desugarTitle: '编译器幕后零开销真相',
        desugarCode: `// 开启 -O2 优化后，unique_ptr 的汇编体积与原生裸指针完全一致（8 字节）
// 编译器在所有正常返回与异常展开路径末尾，自动插入 delete 指令`,
        desugarNote: '没有任何引用计数堆分配，也没有后台 GC 扫描——这就是「零成本抽象」。',
        simOutput: ['g++ -std=c++11 -O2  ->  sizeof(unique_ptr) == 8 bytes  |  0 leaks'],
        compilerNote: 'C++11 奠定了现代 C++ 资源管理的全部基石。',
      },
      cpp17: {
        versionId: 'cpp17',
        label: 'C++17',
        year: '2017',
        statusBadge: 'make_unique + 保证拷贝消除',
        summary: '使用 make_unique 彻底消灭裸 new，函数按值返回局部对象强制零拷贝（RVO）。',
        code: `auto create_atlas() {
    auto map = std::make_unique<StarMap>(1024);
    return map; // 保证移动/消除拷贝，无需手写 std::move
}`,
        desugarTitle: '异常安全与返回值优化',
        desugarCode: `// C++17 起保证拷贝消除（Guaranteed Copy Elision）
// 彻底消灭了「为了省拷贝而冒险返回裸指针或引用」的旧陋习`,
        desugarNote: '现代 C++ 中，几乎不再需要在业务代码里看到任何裸露的 new 或 delete。',
        simOutput: ['g++ -std=c++17 -O2  ->  0 copies, 1 deterministic free'],
        compilerNote: 'C++14 引入 make_unique，C++17 确立了强制返回值优化。',
      },
      cpp20: {
        versionId: 'cpp20',
        label: 'C++20',
        year: '2020',
        statusBadge: 'make_unique_for_overwrite & jthread',
        summary: 'RAII 延伸至并发线程（std::jthread），连线程忘记 join 也被作用域根除。',
        code: `auto buf = std::make_unique_for_overwrite<std::byte[]>(4096);
std::jthread worker([&](std::stop_token st) {
    while (!st.stop_requested()) { /* 优雅协作退出 */ }
}); // 离开作用域自动发停机信号并 join`,
        desugarTitle: 'RAII 统治一切系统资源',
        desugarCode: `// 内存 -> unique_ptr
// 锁   -> scoped_lock
// 线程 -> jthread
// 一切昂贵系统资源的收尾，都交由词法作用域自动守卫`,
        desugarNote: '学会 RAII，你就掌握了 C++ 最核心的世界观。',
        simOutput: ['g++ -std=c++20  ->  jthread auto-joined cleanly'],
        compilerNote: 'C++20 将 RAII 原则贯彻到了并发线程生命周期。',
      },
      cpp23: {
        versionId: 'cpp23',
        label: 'C++23',
        year: '2023',
        statusBadge: '现代优雅表达',
        summary: '搭配 std::print 与 constexpr 智能指针，系统级代码也能清澈简洁。',
        code: `auto atlas = std::make_unique<StarMap>(2048);
std::println("Atlas loaded: {} stars", atlas->count());
// 出作用域确定性释放，编译期亦可参与常量求值`,
        desugarTitle: '从编译期到运行期的统一掌控',
        desugarCode: `// C++23 允许在 constexpr 编译期上下文中使用动态内存（只要编译期释放）
// 所有权边界清晰、零运行时浪费、零意外停顿`,
        desugarNote: 'C++23 让系统编程语言同时拥有了现代语言的干净面貌与硬件级确定性。',
        simOutput: ['clang++ -std=c++23  ->  Atlas loaded: 2048 stars  (0 leaks)'],
        compilerNote: '现代 C++ 早已不是二十年前满屏指针泥潭的模样。',
      },
    },
    media: {
      demoId: 'cpp-raii-demo',
      audioDuration: '0:44',
      audioScript:
        '很多人怕 C++ 是因为怕内存泄漏，但只要真正悟透 RAII，你会发现它美得像精密钟表。RAII 的本质极其朴素：绝不相信人类能记住每次手动释放，而是把资源绑在局部栈变量上。函数一结束，编译器铁面无私地替你回收。加上移动语义，所有权像接力棒一样传递，既没有垃圾回收的停顿，也没有泄漏的风险。',
    },
    resonance: [
      {
        langId: 'c',
        capsuleId: 'c-struct-memory',
        label: 'C · 内存对齐与物理诚实',
        note: '向下探一层，看 C 语言如何赤裸直面字节与地址',
      },
      {
        langId: 'java',
        capsuleId: 'java-record',
        label: 'Java · Record 与托管秩序',
        note: '对比托管语言如何把内存交给 GC、把精力留给领域模型',
      },
    ],
  },
  {
    id: 'cpp-views',
    langId: 'cpp',
    title: 'string_view 与 span 零拷贝视图',
    subtitle: '严格区分「占有者」与「观察者」的克制哲学',
    introducedIn: 'C++17 → C++20',
    updatedAt: '2026-12',
    category: '抽象与契约',
    essence:
      '如果一个函数只是想「看一眼」一段文本或数组，为什么非要强迫调用者复制整块内存？string_view 与 span 只携带「起始地址 + 长度」两个字，让观察真正零代价。',
    philosophy: [
      '清晰的软件设计永远区分两类角色：谁「拥有」数据，谁仅仅「借阅观察」数据。',
      '仅 16 字节的非拥有视图，能统一承接 C 裸数组、std::string、std::vector，彻底消除接口割裂。',
    ],
    versionIds: ['cpp11', 'cpp17', 'cpp20'],
    defaultVersionId: 'cpp20',
    snapshots: {
      cpp11: {
        versionId: 'cpp11',
        label: 'C++11',
        year: '2011',
        statusBadge: '隐式堆拷贝痛点',
        summary: '传 const std::string& 遇到字符串字面量时，仍会悄悄触发临时堆内存分配。',
        code: `void inspect(const std::string& title) {
    // 若调用方写 inspect("Code Atlas")
    // 仍会偷偷构造一个临时 std::string！
}`,
        desugarTitle: '隐藏的内存分配税',
        desugarCode: `// 字面量 "Code Atlas" 是 const char*
// 绑定到 const std::string& 前被迫先构造临时对象，再析构释放`,
        desugarNote: '看不见的隐式拷贝，常常是高性能系统里最隐蔽的延迟杀手。',
        simOutput: ['C++11 call: 1 temporary string construction'],
        compilerNote: 'C++11 缺少统一的轻量级非拥有切片抽象。',
      },
      cpp17: {
        versionId: 'cpp17',
        label: 'C++17',
        year: '2017',
        statusBadge: 'std::string_view 登场',
        summary: '仅 16 字节（指针 + 长度），取子串 substr 从 O(N) 拷贝跃迁为 O(1) 挪指针。',
        code: `void inspect(std::string_view title) {
    auto head = title.substr(0, 4); // O(1) 零内存分配！
}`,
        desugarTitle: '物理布局透视',
        desugarCode: `struct string_view {
    const char* ptr; // 8 bytes
    size_t      len; // 8 bytes
}; // 按值传递直接进 CPU 寄存器，0 次堆分配`,
        desugarNote: '唯一牢记的哲学底线：观察者绝不能活得比被观察的对象更长。',
        simOutput: ['C++17 call: 0 heap allocations  |  substr O(1)'],
        compilerNote: 'C++17 让只读文本切片真正实现了零成本抽象。',
      },
      cpp20: {
        versionId: 'cpp20',
        label: 'C++20',
        year: '2020',
        statusBadge: 'std::span 统一连续内存',
        summary: '把同样的零拷贝视图思想推广到一切连续数组，终结「裸指针 + 长度」双参数。',
        code: `double avg_luminance(std::span<const double> stars) {
    // 无论传入 C 数组、std::array 还是 std::vector，统统零拷贝接纳
    double sum = 0;
    for (double v : stars) sum += v;
    return stars.empty() ? 0.0 : sum / stars.size();
}`,
        desugarTitle: '从裸指针到带边界的安全视图',
        desugarCode: `// 过去 C 风格 API：avg(const double* ptr, size_t len) 极易传错长度
// std::span 把指针与边界焊成一体，零开销且兼容范围 for 循环`,
        desugarNote: '既享受现代高层接口的优雅统一，又不损失一个 CPU 时钟周期。',
        simOutput: ['C++20 span: unified view over vector / array / C-array (0 copy)'],
        compilerNote: 'C++20 的 span 补齐了连续内存抽象的最后一块拼图。',
      },
    },
    media: {
      demoId: 'cpp-view-demo',
      audioDuration: '0:35',
      audioScript:
        '想象你要读一页书里的某一段，不需要把整本书复印一遍，只要拿两根手指框出起点和长度就行。这就是 C++17 的 string_view 和 C++20 的 span。它把「拥有数据」和「只读观察」清晰分开，既零拷贝，又彻底统一了五花八门的容器接口。',
    },
  },
  {
    id: 'cpp-expected',
    langId: 'cpp',
    title: 'std::expected 显式错误值',
    subtitle: '把失败当作一等公民数据，而不是突如其来的暗箭',
    introducedIn: 'C++23',
    updatedAt: '2026-12',
    category: '面对不确定性',
    essence:
      '异常（Exception）隐藏了控制流跳转，错误码（int）又容易被调用者忽略。C++23 的 std::expected 把「成功的值」或「失败的原因」装进同一个类型里，清晰、诚实、零异常栈展开开销。',
    philosophy: [
      '函数签名本身就坦诚地告诉你：这件事可能失败，请正视它。',
      '配合 and_then / transform 链式组合，错误处理从此不再打断正常逻辑的流畅节奏。',
    ],
    versionIds: ['cpp11', 'cpp17', 'cpp23'],
    defaultVersionId: 'cpp23',
    snapshots: {
      cpp11: {
        versionId: 'cpp11',
        label: 'C++11',
        year: '2011',
        statusBadge: '异常与错误码割裂',
        summary: '要么靠输出参数 + bool 晦涩传值，要么抛异常承担不确定开销。',
        code: `bool parse_port(const char* raw, int& out_port);
// 调用方无法从返回值看出究竟为什么失败`,
        desugarTitle: '旧式 API 的语义缺失',
        desugarCode: `// 返回 false 丢掉了错误原因；抛异常又让签名隐藏了失败路径`,
        desugarNote: '失败信息不该靠口头约定或隐藏副作用传递。',
        simOutput: ['C++11: parse failed (reason unknown)'],
        compilerNote: 'C++11 缺少标准化的 Result / Either 值类型。',
      },
      cpp17: {
        versionId: 'cpp17',
        label: 'C++17',
        year: '2017',
        statusBadge: 'std::optional 表达空缺',
        summary: 'optional 优雅表达了「有值或无值」，但仍无法携带「为何失败」的诊断细节。',
        code: `std::optional<int> parse_port(std::string_view raw) {
    if (raw.empty()) return std::nullopt;
    return 8080;
}`,
        desugarTitle: '距离完美只差半步',
        desugarCode: `// optional 适合「查无此人」，但不适合区分「格式错」「超范围」「权限不足」`,
        desugarNote: '它迈出了消灭魔法值（-1 / NULL）的关键一步。',
        simOutput: ['C++17: std::nullopt'],
        compilerNote: 'C++17 的 optional 让空值语义首次显性化。',
      },
      cpp23: {
        versionId: 'cpp23',
        label: 'C++23',
        year: '2023',
        statusBadge: 'std::expected 正式定型',
        summary: '显式携带成功结果或结构化错误，并支持优雅的函数式链式变换。',
        code: `std::expected<int, ParseErr> parse_port(std::string_view raw) {
    if (raw.empty()) return std::unexpected(ParseErr::Empty);
    return 5173;
}

auto port = parse_port("5173").value_or(8080);`,
        desugarTitle: '零异常开销的值语义联合体',
        desugarCode: `// 内存布局类似 tagged union：原地存放 T 或 E + 1 字节状态位
// 无需栈展开表，失败与成功在类型层面完全对称透明`,
        desugarNote: '跨越五十年，从 C 的错误码到 C++23 expected，人类终于把显式错误处理做成了艺术品。',
        simOutput: ['C++23 expected -> Ok(5173)'],
        compilerNote: '与 Rust Result<T, E> 遥相呼应，代表当代系统语言的共同共识。',
      },
    },
    media: {
      demoId: 'cpp-raii-demo',
      audioDuration: '0:33',
      audioScript:
        '好的系统设计从不假装世界不会出错。C++23 的 std::expected 把「成功的值」和「失败的原因」装进同一个类型盒子，不用隐蔽地抛异常，也不会像老式布尔值那样丢掉失败真相。函数签名即契约，诚实而清澈。',
    },
  },
]
