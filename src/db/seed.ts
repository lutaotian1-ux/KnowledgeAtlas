import { db } from "./index";
import { subjects, topics, notes, tags, noteTags } from "./schema";
import { generateId, slugify, now } from "../lib/utils";

async function seed() {
  console.log("🌱 开始填充示例数据...");

  // 清除现有数据
  db.delete(noteTags).run();
  db.delete(tags).run();
  db.delete(notes).run();
  db.delete(topics).run();
  db.delete(subjects).run();

  // === 学科 ===
  const physicsId = generateId();
  const mcuId = generateId();
  const digitalId = generateId();
  const mathId = generateId();

  db.insert(subjects).values([
    {
      id: physicsId,
      title: "物理光学",
      slug: "physical-optics",
      description: "光的本质、传播规律及其与物质相互作用",
      icon: "🔬",
      color: "#4F46E5",
      orderIndex: 0,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      id: mcuId,
      title: "单片机",
      slug: "microcontroller",
      description: "8051 单片机原理、接口技术与编程",
      icon: "🔧",
      color: "#059669",
      orderIndex: 1,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      id: digitalId,
      title: "数字电路",
      slug: "digital-circuits",
      description: "数字逻辑基础、组合逻辑与时序逻辑",
      icon: "💡",
      color: "#DC2626",
      orderIndex: 2,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      id: mathId,
      title: "线性代数",
      slug: "linear-algebra",
      description: "向量空间、矩阵运算与线性变换",
      icon: "📐",
      color: "#2563EB",
      orderIndex: 3,
      createdAt: now(),
      updatedAt: now(),
    },
  ]);

  // === 主题 ===
  const interferenceId = generateId();
  const diffractionId = generateId();
  const timerId = generateId();
  const interruptId = generateId();
  const combLogicId = generateId();
  const seqLogicId = generateId();
  const matrixId = generateId();
  const vectorId = generateId();

  db.insert(topics).values([
    {
      id: interferenceId,
      subjectId: physicsId,
      title: "光的干涉",
      slug: "light-interference",
      description: "光的干涉现象、原理与应用",
      orderIndex: 0,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      id: diffractionId,
      subjectId: physicsId,
      title: "光的衍射",
      slug: "light-diffraction",
      description: "光的衍射现象与光栅理论",
      orderIndex: 1,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      id: timerId,
      subjectId: mcuId,
      title: "8051 定时器",
      slug: "8051-timer",
      description: "定时器/计数器的工作原理与编程",
      orderIndex: 0,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      id: interruptId,
      subjectId: mcuId,
      title: "中断系统",
      slug: "interrupt-system",
      description: "8051 中断系统结构与编程",
      orderIndex: 1,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      id: combLogicId,
      subjectId: digitalId,
      title: "组合逻辑电路",
      slug: "combinational-logic",
      description: "与或非门、译码器、多路选择器等",
      orderIndex: 0,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      id: seqLogicId,
      subjectId: digitalId,
      title: "时序逻辑电路",
      slug: "sequential-logic",
      description: "触发器、计数器、寄存器",
      orderIndex: 1,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      id: matrixId,
      subjectId: mathId,
      title: "矩阵运算",
      slug: "matrix-operations",
      description: "矩阵基本运算、逆矩阵与秩",
      orderIndex: 0,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      id: vectorId,
      subjectId: mathId,
      title: "向量空间",
      slug: "vector-spaces",
      description: "向量空间、基与维数",
      orderIndex: 1,
      createdAt: now(),
      updatedAt: now(),
    },
  ]);

  // === 知识点 ===
  const note1Id = generateId();
  const note2Id = generateId();
  const note3Id = generateId();
  const note4Id = generateId();

  db.insert(notes).values([
    {
      id: note1Id,
      subjectId: physicsId,
      topicId: interferenceId,
      title: "光的干涉基本概念",
      slug: "interference-basics",
      content: `# 光的干涉基本概念

## 什么是光的干涉？

光的干涉是指**两束或多束相干光波在空间相遇时，产生光强在空间周期性分布的现象**。

## 相干条件

两束光产生干涉必须满足三个条件：

1. **频率相同**
2. **振动方向相同**
3. **相位差恒定**

> 满足上述条件的光称为相干光。

## 光程差

光程差是干涉分析中的核心概念：

$$
\\Delta = n_2 r_2 - n_1 r_1
$$

其中 \\(n\\) 为介质折射率，\\(r\\) 为几何路程。

## 干涉条件

| 条件类型 | 公式 | 说明 |
|---------|------|------|
| 明纹（加强） | \\(\\Delta = k\\lambda\\) | \\(k = 0, \\pm 1, \\pm 2, \\ldots\\) |
| 暗纹（减弱） | \\(\\Delta = (2k+1)\\frac{\\lambda}{2}\\) | \\(k = 0, \\pm 1, \\pm 2, \\ldots\\) |

## 代码示例：双缝干涉光强分布

\`\`\`python
import numpy as np
import matplotlib.pyplot as plt

def double_slit_intensity(lambda_val=500e-9, d=0.001, D=1.0, x_range=0.01):
    """
    计算杨氏双缝干涉的光强分布
    
    参数:
        lambda_val: 波长 (m)
        d: 双缝间距 (m)
        D: 缝屏距离 (m)
        x_range: 屏幕坐标范围 (m)
    """
    x = np.linspace(-x_range, x_range, 1000)
    delta = d * x / D  # 光程差近似
    I = 4 * (np.cos(np.pi * delta / lambda_val)) ** 2
    return x, I

x, I = double_slit_intensity()
plt.plot(x, I)
plt.xlabel('位置 (m)')
plt.ylabel('光强')
plt.title('杨氏双缝干涉光强分布')
plt.grid()
plt.show()
\`\`\`

## 参考资料

- 《光学》赵凯华 著
- [Wikipedia: Interference (wave propagation)](https://en.wikipedia.org/wiki/Interference_(wave_propagation))`,
      summary: "光的干涉基本概念，包括相干条件、光程差和干涉条件的详细说明",
      orderIndex: 0,
      isFavorite: 0,
      isArchived: 0,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      id: note2Id,
      subjectId: physicsId,
      topicId: interferenceId,
      title: "杨氏双缝干涉",
      slug: "young-double-slit",
      content: `# 杨氏双缝干涉实验

## 实验装置

杨氏双缝干涉（Young's double-slit interference）是证明光的波动性的经典实验。

## 公式推导

光程差：

$$
\\delta = d \\sin\\theta \\approx d \\frac{x}{D}
$$

明纹位置：

$$
x = \\frac{k\\lambda D}{d}, \\quad k = 0, \\pm 1, \\pm 2, \\ldots
$$

暗纹位置：

$$
x = (k + \\frac{1}{2})\\frac{\\lambda D}{d}, \\quad k = 0, \\pm 1, \\pm 2, \\ldots
$$

条纹间距：

$$
\\Delta x = \\frac{\\lambda D}{d}
$$

## 实验现象

- 中央为零级明纹
- 两侧对称分布明暗相间条纹
- 条纹间距相等

## 关键结论

1. 条纹间距与波长 \\(\\lambda\\) 成正比
2. 条纹间距与缝屏距离 \\(D\\) 成正比
3. 条纹间距与双缝间距 \\(d\\) 成反比`,
      summary: "杨氏双缝干涉实验的原理、公式推导和关键结论",
      orderIndex: 1,
      isFavorite: 1,
      isArchived: 0,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      id: note3Id,
      subjectId: mcuId,
      topicId: timerId,
      title: "定时器基本框架",
      slug: "timer-basics",
      content: `# 8051 定时器/计数器

## 概述

8051 单片机内部有两个 16 位定时器/计数器：**T0** 和 **T1**。

## 工作模式

| 模式 | 位数 | 说明 |
|------|------|------|
| 模式 0 | 13 位 | 兼容老的 8048 |
| 模式 1 | 16 位 | 最常用 |
| 模式 2 | 8 位自动重装 | 用于产生精确周期 |
| 模式 3 | 两个 8 位 | 仅 T0 可用 |

## 寄存器配置

\`\`\`c
#include <reg51.h>

void timer0_init() {
    TMOD &= 0xF0;    // 清零 T0 控制位
    TMOD |= 0x01;    // 设置 T0 为模式 1 (16位定时器)
    TH0 = 0xFC;      // 高字节初值
    TL0 = 0x18;      // 低字节初值 (定时 1ms @12MHz)
    ET0 = 1;         // 开启 T0 中断
    EA = 1;          // 开启总中断
    TR0 = 1;         // 启动定时器
}

void timer0_isr() interrupt 1 {
    // 重新装初值
    TH0 = 0xFC;
    TL0 = 0x18;
    
    // 用户代码
    P1_0 = !P1_0;    // 翻转 P1.0
}
\`\`\`

## 定时初值计算

定时时间 \\(T\\) 的计算公式：

$$
T = (65536 - \\text{初值}) \\times \\frac{12}{f_{osc}}
$$

对于 \\(12\\text{MHz}\\) 晶振，机器周期为 \\(1\\mu s\\)，定时 \\(1ms\\) 的初值为：

$$
\\text{初值} = 65536 - \\frac{1ms}{1\\mu s} = 64536 = 0xFC18
$$`,
      summary: "8051 定时器/计数器的基本框架、工作模式和寄存器配置",
      orderIndex: 0,
      isFavorite: 0,
      isArchived: 0,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      id: note4Id,
      subjectId: mathId,
      topicId: matrixId,
      title: "矩阵乘法与性质",
      slug: "matrix-multiplication",
      content: `# 矩阵乘法

## 定义

设 \\(A = (a_{ij})\\) 为 \\(m \\times n\\) 矩阵，\\(B = (b_{ij})\\) 为 \\(n \\times p\\) 矩阵，则乘积 \\(C = AB\\) 为 \\(m \\times p\\) 矩阵：

$$
c_{ij} = \\sum_{k=1}^{n} a_{ik} b_{kj}
$$

> **注意**：矩阵乘法不满足交换律，即 \\(AB \\neq BA\\) 通常成立。

## 基本性质

### 结合律

$$
A(BC) = (AB)C
$$

### 分配律

$$
A(B + C) = AB + AC
$$

$$
(A + B)C = AC + BC
$$

### 数乘结合律

$$
k(AB) = (kA)B = A(kB)
$$

## 代码实现

\`\`\`python
import numpy as np

def matrix_multiply(A, B):
    """实现矩阵乘法"""
    m, n = A.shape
    n2, p = B.shape
    
    if n != n2:
        raise ValueError("矩阵维度不匹配")
    
    C = np.zeros((m, p))
    for i in range(m):
        for j in range(p):
            C[i, j] = np.sum(A[i, :] * B[:, j])
    return C

# 示例
A = np.array([[1, 2], [3, 4]])
B = np.array([[5, 6], [7, 8]])
C = matrix_multiply(A, B)
print(C)
\`\`\`

## 参考资料

- 《线性代数》同济大学 著
- [3Blue1Brown: Matrix multiplication](https://www.3blue1brown.com/topics/linear-algebra)`,
      summary: "矩阵乘法的定义、性质和 Python 代码实现",
      orderIndex: 0,
      isFavorite: 0,
      isArchived: 0,
      createdAt: now(),
      updatedAt: now(),
    },
  ]);

  // === 标签 ===
  const tagFormula = generateId();
  const tagCode = generateId();
  const tagExperiment = generateId();
  const tagConcept = generateId();

  db.insert(tags).values([
    { id: tagFormula, name: "公式", color: "#DC2626", createdAt: now() },
    { id: tagCode, name: "代码", color: "#059669", createdAt: now() },
    { id: tagExperiment, name: "实验", color: "#2563EB", createdAt: now() },
    { id: tagConcept, name: "概念", color: "#D97706", createdAt: now() },
  ]);

  db.insert(noteTags).values([
    { noteId: note1Id, tagId: tagConcept },
    { noteId: note1Id, tagId: tagFormula },
    { noteId: note2Id, tagId: tagExperiment },
    { noteId: note2Id, tagId: tagFormula },
    { noteId: note3Id, tagId: tagCode },
    { noteId: note4Id, tagId: tagFormula },
    { noteId: note4Id, tagId: tagCode },
  ]);

  console.log("✅ 示例数据填充完成！");
}

seed();