import type { ThoughtCapsule } from '../types/atlas'

export const PYTHON_CAPSULES: ThoughtCapsule[] = [
  {
    id: 'py-match-case',
    langId: 'python',
    title: '结构模式匹配（match / case）',
    subtitle: '不只是多分支判断，而是对数据形状的直觉拆解',
    introducedIn: 'Python 3.10',
    updatedAt: '2026-12',
    category: '表达与结构',
    essence:
      'Python 等了三十年才引入 match/case，因为它不想要一个平庸的 C 风格 switch——它要的是能同时校验「数据长什么样」并直接提取内部字段的结构匹配引擎。',
    philosophy: [
      '把「检查结构」与「拆出变量」融为一体，省去层层嵌套的 isinstance 与下标判空。',
      '优雅吸收了函数式语言（Haskell / Rust / Erlang）半个世纪的匹配智慧，却依然读起来像流畅英文。',
    ],
    versionIds: ['py38', 'py310', 'py312'],
    defaultVersionId: 'py312',
    snapshots: {
      py38: {
        versionId: 'py38',
        label: 'Python 3.8',
        year: '2019',
        statusBadge: '手工拆包阶段',
        summary: '面对嵌套字典或元组事件，只能反复写 isinstance、len 与键存在性检查。',
        code: `def route(event):
    if isinstance(event, dict) and event.get("type") == "star":
        name = event.get("name")
        if name:
            return f"锁定星体: {name}"
    return "忽略未知信号"`,
        desugarTitle: '防御性嵌套的认知损耗',
        desugarCode: `# 核心意图只有一句话：「如果是带名字的 star 事件」
# 但代码里一半字符都在做防御性判空与字典取值`,
        desugarNote: '当形状校验与业务逻辑纠缠在一起，读代码的人很难一眼看穿数据长什么样。',
        simOutput: ['python 3.8  ->  锁定星体: Sirius'],
        compilerNote: 'Python 3.8 尚未引入 PEP 634 结构模式匹配。',
      },
      py310: {
        versionId: 'py310',
        label: 'Python 3.10',
        year: '2021',
        statusBadge: 'PEP 634 正式登场',
        summary: '用「写出数据的形状」来匹配与绑定变量，清晰直观。',
        code: `def route(event):
    match event:
        case {"type": "star", "name": str(name)}:
            return f"锁定星体: {name}"
        case ["orbit", radius] if radius > 0:
            return f"轨道半径: {radius} AU"
        case _:
            return "忽略未知信号"`,
        desugarTitle: 'CPython 字节码如何执行 match',
        desugarCode: `# 编译器自动生成 MATCH_MAPPING / MATCH_SEQUENCE 指令
# 1. 验证容器类型与键存在性
# 2. 按位置/键解包并绑定局部变量
# 3. 执行 if 守卫条件，失败则无副作用继续匹配`,
        desugarNote: '代码本身就是一份「数据契约示意图」，看 case 就能还原所有合法事件结构。',
        simOutput: ['python 3.10  ->  锁定星体: Sirius'],
        compilerNote: 'PEP 634 赋予了动态语言极强的结构化表达力。',
      },
      py312: {
        versionId: 'py312',
        label: 'Python 3.12',
        year: '2023',
        statusBadge: '现代工程组合',
        summary: '结合 PEP 695 现代类型语法与精准匹配，成为解析 AST 与 AI Agent 消息的利器。',
        code: `type Signal = dict[str, str] | tuple[str, float]

def route(event: Signal) -> str:
    match event:
        case {"type": "star", "name": name}:
            return f"锁定星体: {name}"
        case ("orbit", float(r)) if r > 0:
            return f"轨道半径: {r} AU"
        case _:
            return "忽略未知信号"`,
        desugarTitle: '渐进契约 + 结构匹配',
        desugarCode: `# 静态分析器（Pyright / Mypy）可在运行前校验分支覆盖度
# 人类与 AI 都能通过顶部 type Signal 一秒读懂全部合法形态`,
        desugarNote: '在 AI 时代，清晰的「类型 + 结构模式」就是最好的系统说明书。',
        simOutput: ['python 3.12  ->  轨道半径: 1.52 AU'],
        compilerNote: 'Python 3.12 带来了更轻盈的 type 别名语法与更高执行效率。',
      },
    },
    media: {
      demoId: 'java-switch-demo',
      audioDuration: '0:36',
      audioScript:
        'Python 直到 3.10 才加入 match 和 case，因为它追求的不是简单的数值比较，而是「按数据的形状去思考」。把字典、列表、类对象的轮廓直接写在 case 里，校验与拆包一步完成。这让解析复杂嵌套数据变得像画蓝图一样直观。',
    },
    resonance: [
      {
        langId: 'java',
        capsuleId: 'java-switch-pattern',
        label: 'Java · Switch 模式匹配',
        note: '看看静态语言 Java 21 如何走向同一个思想交汇点',
      },
    ],
  },
  {
    id: 'py-type-contracts',
    langId: 'python',
    title: '渐进式类型契约（Type Hints）',
    subtitle: '先自由探索，再用极简类型锁住系统边界',
    introducedIn: 'Python 3.10 → 3.12',
    updatedAt: '2026-12',
    category: '抽象与契约',
    essence:
      '动态类型赋予灵感极速落地的自由，但项目变大后，没有契约的自由会变成重构噩梦。Python 用「可选但极度优雅的渐进类型」实现了两全其美。',
    philosophy: [
      '从冗长的 typing.Optional[Union[int, str]] 进化到 int | str | None，语法减法直接提升了工程采纳率。',
      '类型注解在运行期几乎零负担，却给人类读者、静态检查器以及 AI 提供了精确的语义坐标。',
    ],
    versionIds: ['py38', 'py310', 'py312'],
    defaultVersionId: 'py312',
    snapshots: {
      py38: {
        versionId: 'py38',
        label: 'Python 3.8',
        year: '2019',
        statusBadge: '繁琐导入期',
        summary: '必须从 typing 导入一堆大写容器与 Union / Optional，视觉负担偏重。',
        code: `from typing import List, Optional, Union

def normalize(items: Optional[List[Union[int, str]]]) -> List[str]:
    if not items:
        return []
    return [str(x) for x in items]`,
        desugarTitle: '早期类型系统的摩擦感',
        desugarCode: `# 为了标注「可能是列表，里面是数字或字符串」
# 竟然要嵌套 Optional[List[Union[...]]] 三层方括号`,
        desugarNote: '繁琐的语法会让人本能抗拒写类型，从而削弱契约的价值。',
        simOutput: ['python 3.8  ->  ["42", "vega"]'],
        compilerNote: 'Python 3.8 尚未支持内置 list[str] 与 | 联合类型语法。',
      },
      py310: {
        versionId: 'py310',
        label: 'Python 3.10',
        year: '2021',
        statusBadge: 'PEP 604 联合语法',
        summary: '内置容器直接泛型化，用优雅的 | 符号取代 Union 与 Optional。',
        code: `def normalize(items: list[int | str] | None = None) -> list[str]:
    return [str(x) for x in (items or [])]`,
        desugarTitle: '语法减法带来的质变',
        desugarCode: `# 无需任何 from typing import ...
# list[int | str] | None 读起来像清晰的数学集合表达式
# 同时规避了 items=[] 可变默认参数的经典陷阱`,
        desugarNote: '好的语法演进不是增加概念，而是拿掉多余的括号与样板。',
        simOutput: ['python 3.10  ->  ["42", "vega"]'],
        compilerNote: 'PEP 585 + PEP 604 让 Python 类型标注变得如散文般轻盈。',
      },
      py312: {
        versionId: 'py312',
        label: 'Python 3.12',
        year: '2023',
        statusBadge: 'PEP 695 原生泛型',
        summary: '告别晦涩的 TypeVar 声明，直接用方括号 [T] 写出清澈泛型函数。',
        code: `type Payload[T] = list[T] | None

def first_or[T](items: Payload[T], fallback: T) -> T:
    return items[0] if items else fallback`,
        desugarTitle: 'PEP 695 幕后机制',
        desugarCode: `# 编译器自动为 [T] 合成词法作用域内的 TypeVar
# 且 type 别名默认延迟求值，天然支持递归数据结构定义`,
        desugarNote: '既保留脚本语言的灵动，又拥有堪比 TypeScript 的现代类型表现力。',
        simOutput: ['python 3.12  ->  first_or(["Vega"], "None") == "Vega"'],
        compilerNote: 'Python 3.12 的泛型语法大幅降低了阅读与教学门槛。',
      },
    },
    media: {
      demoId: 'java-record-demo',
      audioDuration: '0:34',
      audioScript:
        'Python 曾经以不写类型闻名，但大型工程实践让我们明白：类型不是束缚，而是留给未来自己的路标。从 3.8 满屏的 Optional 和 Union，到 3.10 简洁的竖线符号，再到 3.12 原生的方括号泛型，Python 把「渐进式契约」打磨得极其克制优美。',
    },
  },
  {
    id: 'py-asyncio',
    langId: 'python',
    title: 'Asyncio 协作式事件循环',
    subtitle: '单线程如何靠「主动让权」从容编排成千上万次等待',
    introducedIn: 'Python 3.8 → 3.12',
    updatedAt: '2026-12',
    category: '时间与并发',
    essence:
      '不同于操作系统强行打断的抢占式线程，Asyncio 选择在单条线程上运行事件循环：每个协程遇到 await I/O 时礼貌交出控制权，既避免锁地狱，又把吞吐拉满。',
    philosophy: [
      '「礼貌让权」让并发逻辑的切换点全部显式可见（每一个 await 都是交接点），极大减少隐蔽竞态。',
      'Python 3.11+ 的 TaskGroup 引入「结构化并发」思想：子任务不再像孤魂野鬼般游离失控。',
    ],
    versionIds: ['py38', 'py310', 'py312'],
    defaultVersionId: 'py312',
    snapshots: {
      py38: {
        versionId: 'py38',
        label: 'Python 3.8',
        year: '2019',
        statusBadge: '手动 gather 阶段',
        summary: '使用 asyncio.gather 并发调度，但异常取消与任务生命周期较难收口。',
        code: `async def fetch_all(urls):
    tasks = [asyncio.create_task(fetch(u)) for u in urls]
    return await asyncio.gather(*tasks)
# 若其中一个任务异常，其余后台任务可能仍未及时清理`,
        desugarTitle: '早期非结构化并发隐患',
        desugarCode: `# create_task 发射出去的任务像脱离父作用域的孤儿
# 异常发生时容易造成资源泄漏或悬空后台协程`,
        desugarNote: '并发代码最怕「发出去了，却不知道何时彻底收干净」。',
        simOutput: ['python 3.8  ->  EventLoop: 3 tasks gathered in 120ms'],
        compilerNote: 'Python 3.8 尚未引入结构化并发原语 TaskGroup。',
      },
      py310: {
        versionId: 'py310',
        label: 'Python 3.10',
        year: '2021',
        statusBadge: '协程生态成熟',
        summary: '彻底清理过时 loop 传参，强调绝不在协程中混入同步阻塞调用。',
        code: `async def fetch_pair():
    # await 明确标出「此处等待网络，请切换其他协程」
    a, b = await asyncio.gather(fetch("star-a"), fetch("star-b"))
    return a, b`,
        desugarTitle: '协程暂停与恢复原理',
        desugarCode: `# 底层基于生成器状态机：遇到 await 挂起当前栈帧
# 警告：若误用同步 requests.get()，整个单线程循环将原地冰封`,
        desugarNote: '看懂事件循环，就能一眼规避 Python 异步开发里 90% 的性能灾难。',
        simOutput: ['python 3.10  ->  EventLoop: 0 blocking stalls'],
        compilerNote: '保持整条调用链全异步，是协作式并发的黄金底线。',
      },
      py312: {
        versionId: 'py312',
        label: 'Python 3.12',
        year: '2023',
        statusBadge: '结构化并发 TaskGroup',
        summary: '用 async with TaskGroup() 把所有子任务牢牢锁在词法块生命周期内。',
        code: `async def fetch_all(urls: list[str]):
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(fetch(u)) for u in urls]
    # 走出 with 块时，必然全部完成或全部安全取消
    return [t.result() for t in tasks]`,
        desugarTitle: '结构化并发的秩序之美',
        desugarCode: `# 1. 任何一个子任务失败 -> 自动取消同组其余任务
# 2. 通过 ExceptionGroup 完整聚合多个并发异常
# 3. 与 RAII / try-with-resources 一脉相承：用作用域框住并发`,
        desugarNote: '并发终于和函数调用一样有了清晰的入口与出口，不再失控蔓延。',
        simOutput: ['python 3.12  ->  TaskGroup settled (3/3 ok, 0 leaked tasks)'],
        compilerNote: 'Python 3.11/3.12 的 TaskGroup 与 ExceptionGroup 标志着异步范式成熟。',
      },
    },
    media: {
      demoId: 'py-eventloop-demo',
      audioDuration: '0:40',
      audioScript:
        '多线程像多条车道同时抢道，容易撞车；Python 的 Asyncio 像一位反应神速的国际象棋大师，同时和十位对手下棋。落下一子后，趁对方思考的空隙立刻走到下一桌。而在 Python 3.12 里，TaskGroup 更是给并发套上了结构化的围栏：只要走出 async with 代码块，所有子任务一定乾干净净收尾。',
    },
    resonance: [
      {
        langId: 'java',
        capsuleId: 'java-virtual-threads',
        label: 'Java 21 · 虚拟线程',
        note: '对比 Java 用虚拟机隐藏异步 vs Python 用显式 await 表达协作',
      },
    ],
  },
]
