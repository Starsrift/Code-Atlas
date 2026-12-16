import type { ThoughtCapsule } from '../types/atlas'

export const C_CAPSULES: ThoughtCapsule[] = [
  {
    id: 'c-struct-memory',
    langId: 'c',
    title: '结构体内存对齐与物理诚实',
    subtitle: '同样的三个字段换个顺序，为什么体积能凭空小一半？',
    introducedIn: 'C89 → C23',
    updatedAt: '2026-12',
    category: '秩序与内存',
    essence:
      '高层语言常常遮蔽了内存的真实形态，而 C 语言诚实地把 CPU 缓存行与字节对齐摆在你面前：理解物理约束，是所有高性能直觉的源头。',
    philosophy: [
      'CPU 不是一字节一字节吃内存的，而是按字长（4/8 字节）成块吞吐；未对齐的字段会迫使编译器悄悄塞入空白填充字节（Padding）。',
      '仅仅把字段按尺寸从大到小排列，就能零代码改动地把内存占用砍掉三分之一——这就是贴近硬件思考的复利。',
    ],
    versionIds: ['c89', 'c99', 'c11', 'c23'],
    defaultVersionId: 'c23',
    snapshots: {
      c89: {
        versionId: 'c89',
        label: 'C89',
        year: '1989',
        statusBadge: '经典内存布局',
        summary: '字段按声明顺序排布，但编译器为满足 CPU 对齐会在夹缝插入隐形填充字节。',
        code: `struct StarLoose {
    char   kind;   /* 1 byte + 7 bytes padding! */
    double mass;   /* 8 bytes                   */
    char   active; /* 1 byte + 7 bytes padding! */
}; /* sizeof == 24 bytes (14 bytes wasted) */`,
        desugarTitle: '内存物理排布 X 光',
        desugarCode: `[kind][ .. 7 字节空洞 .. ][     mass (8B)     ][act][ .. 7 字节空洞 .. ]
总大小：24 字节，其中超过一半都是寂寞的填充字节！`,
        desugarNote: '如果在亿级数组里这样排布，数 GB 宝贵内存与 CPU 缓存带宽就这样凭空蒸发。',
        simOutput: ['sizeof(struct StarLoose) == 24 bytes  (58% padding waste)'],
        compilerNote: 'C89 确立了结构体按声明顺序排布与自然对齐规则。',
      },
      c99: {
        versionId: 'c99',
        label: 'C99',
        year: '1999',
        statusBadge: '固定宽度整数 + 指定初始化',
        summary: '引入 <stdint.h> 精确表达字节宽度，配合重排字段消除无谓空洞。',
        code: `#include <stdint.h>

struct StarCompact {
    double  mass;   // 8 bytes
    uint8_t kind;   // 1 byte
    uint8_t active; // 1 byte (+ 6 bytes tail padding)
}; // sizeof == 16 bytes — 省下 33% 内存！`,
        desugarTitle: '字段降序排列的物理奇迹',
        desugarCode: `[     mass (8B)     ][kind][act][ .. 6B .. ]
相同信息，换个顺序，内存直接从 24 字节压到 16 字节！`,
        desugarNote: 'C99 的指定初始化器 .mass = 1.0 也让结构体构造更加自文档化。',
        simOutput: ['sizeof(struct StarCompact) == 16 bytes  (33% smaller!)'],
        compilerNote: 'C99 带来了 uint8_t / uint64_t 与更清晰的行注释 //。',
      },
      c11: {
        versionId: 'c11',
        label: 'C11',
        year: '2011',
        statusBadge: '显式对齐与静态断言',
        summary: '引入 _Alignas 与 _Static_assert，在编译期直接锁死内存布局契约。',
        code: `_Static_assert(sizeof(struct StarCompact) == 16,
               "Struct layout must stay 16 bytes");
// 一旦有人误加字段破坏对齐，编译瞬间拒绝通过`,
        desugarTitle: '把硬件契约交给编译器把关',
        desugarCode: `// 零运行时开销：断言在编译阶段直接求值
// 让底层协议、二进制文件头、硬件寄存器映射永不悄悄漂移`,
        desugarNote: '从「靠经验猜大小」进化到「用编译期断言铁血护航」。',
        simOutput: ['cc -std=c11  ->  Static layout assertion passed (16B)'],
        compilerNote: 'C11 首次把内存对齐控制与静态断言纳入标准。',
      },
      c23: {
        versionId: 'c23',
        label: 'C23',
        year: '2024',
        statusBadge: '现代 C23 简洁语法',
        summary: 'static_assert、alignas、bool、nullptr 全部成为原生关键字，告别丑陋下划线。',
        code: `struct StarCompact {
    double  mass;
    uint8_t kind;
    bool    active;
};
static_assert(sizeof(struct StarCompact) == 16);`,
        desugarTitle: '历经半个世纪依然锋利',
        desugarCode: `// C23 在坚守「零隐式魔法」的初衷下，清理了大量历史宏噪音
// bool / true / false / nullptr / static_assert 原生可用`,
        desugarNote: '读懂 C 的内存排布，你就能看透几乎所有编程语言在硬件上的最终归宿。',
        simOutput: ['cc -std=c23  ->  16 bytes verified, clean modern C'],
        compilerNote: 'C23 是近二十年来最清爽的一次 C 语言现代化演进。',
      },
    },
    media: {
      demoId: 'c-alignment-demo',
      audioDuration: '0:41',
      audioScript:
        '为什么 C 语言诞生五十多年依然不可替代？因为它对物理世界绝对诚实。同样是一个小数和两个字节，松散排列要占 24 字节，按从大到小排列只要 16 字节。这背后的秘密就是 CPU 喜欢整齐的边界。理解了内存对齐，你看到的就不再是浮在屏幕上的字符，而是硅片上真实跳动的字节流。',
    },
    resonance: [
      {
        langId: 'cpp',
        capsuleId: 'cpp-raii',
        label: 'C++ · RAII 确定性释放',
        note: '看 C++ 如何在保留同样物理透明度的前提下消除手动释放风险',
      },
    ],
  },
  {
    id: 'c-vtable',
    langId: 'c',
    title: '函数指针：多态的物理真相',
    subtitle: '没有 class 关键字，Linux 内核是如何实现万物多态的？',
    introducedIn: 'C89 → C23',
    updatedAt: '2026-12',
    category: '抽象与契约',
    essence:
      '面向对象里的「虚函数表」「接口回调」听起来神秘莫测，用 C 语言揭开面纱后只有一行真相：一个装着函数指针的结构体。',
    philosophy: [
      'Linux 内核著名的「一切皆文件（VFS）」，正是靠一张装着 read / write 函数指针的表统一了磁盘、网卡与终端。',
      '看透底层机制之后，跨语言学习 Java 接口、C++ 虚表或 Go interface 时，你会瞬间融会贯通。',
    ],
    versionIds: ['c89', 'c99', 'c23'],
    defaultVersionId: 'c23',
    snapshots: {
      c89: {
        versionId: 'c89',
        label: 'C89',
        year: '1989',
        statusBadge: '组合多态原型',
        summary: '用结构体打包一组函数指针，不同硬件只需挂载各自实现函数。',
        code: `typedef struct {
    int (*read)(void *ctx, char *buf, int n);
} Reader;

/* 不同设备填入不同函数地址，调用方只认 Reader 契约 */`,
        desugarTitle: '面向对象虚表的本来面目',
        desugarCode: `// C++ 的 virtual、Java 的 interface 底层都是这张函数指针表
// 只不过高层语言替你隐藏了表指针（vptr）的装配过程`,
        desugarNote: '没有任何黑魔法——软件工程里一切抽象，终究归于「多加一层间接寻址」。',
        simOutput: ['VFS dispatch -> device_read(ctx, buf, 64)'],
        compilerNote: '极简机制撑起了整个操作系统的可扩展架构。',
      },
      c99: {
        versionId: 'c99',
        label: 'C99',
        year: '1999',
        statusBadge: '指定初始化器装配表',
        summary: '用 .read = disk_read 按名称装配接口表，清晰可读且不怕字段顺序变动。',
        code: `static const Reader disk_reader = {
    .read = disk_read_bytes,
};`,
        desugarTitle: 'Linux 内核标志性风格',
        desugarCode: `// .field = func 写法让驱动注册像声明式配置表一样直观
// 未指定的函数指针自动零初始化为 NULL，杜绝野指针`,
        desugarNote: 'C99 的指定初始化器让「纯组合架构」变得异常优雅。',
        simOutput: ['disk_reader.read() bound cleanly via C99 designated init'],
        compilerNote: '至今仍是操作系统与嵌入式内核最经典的接口设计范式。',
      },
      c23: {
        versionId: 'c23',
        label: 'C23',
        year: '2024',
        statusBadge: 'nullptr + typeof 安全进化',
        summary: '配合 C23 nullptr 判空与 const 契约，接口表兼具极致清晰与类型安全。',
        code: `int safe_read(const Reader *r, void *ctx, char *buf, size_t n) {
    if (r == nullptr || r->read == nullptr) return -1;
    return r->read(ctx, buf, n);
}`,
        desugarTitle: '显式契约 + 显式防御',
        desugarCode: `// nullptr 拥有独立类型 nullptr_t，不再是可能引发重载歧义的整数 0`,
        desugarNote: '越接近底层，越懂得敬畏每一次间接调用与空指针边界。',
        simOutput: ['C23 safe_read() -> 64 bytes dispatched'],
        compilerNote: 'C23 的 nullptr 终结了延续半世纪的 NULL 宏定义混乱。',
      },
    },
    media: {
      demoId: 'c-alignment-demo',
      audioDuration: '0:35',
      audioScript:
        '刚学面向对象时，接口、多态、虚函数听起来像高深玄学。但回到 C 语言看一眼，它其实就是一张装着函数地址的小清单。同一个读操作，填进磁盘函数就读硬盘，填进网络函数就读网卡。看透这层窗户纸，所有语言的抽象体系都会在你眼里瞬间透明。',
    },
  },
]
