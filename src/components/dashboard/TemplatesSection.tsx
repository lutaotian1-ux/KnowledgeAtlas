import Link from "next/link";
import { FunctionSquare, FlaskConical, Code2, BookOpen, ArrowRight } from "lucide-react";

const templates = [
  {
    id: "formula",
    icon: <FunctionSquare className="w-5 h-5" />,
    title: "公式推导模板",
    description: "包含公式、推导步骤、结论和应用场景的标准化笔记结构。",
    gradient: "from-violet-500 to-purple-600",
    bgLight: "bg-violet-50",
    textColor: "text-violet-600",
    href: "/notes/create",
  },
  {
    id: "experiment",
    icon: <FlaskConical className="w-5 h-5" />,
    title: "实验记录模板",
    description: "实验目的、器材、步骤、数据记录和结果分析的结构化模板。",
    gradient: "from-emerald-500 to-teal-600",
    bgLight: "bg-emerald-50",
    textColor: "text-emerald-600",
    href: "/notes/create",
  },
  {
    id: "code",
    icon: <Code2 className="w-5 h-5" />,
    title: "代码笔记模板",
    description: "算法思路、代码实现、复杂度分析和示例输入输出的完整记录。",
    gradient: "from-blue-500 to-cyan-600",
    bgLight: "bg-blue-50",
    textColor: "text-blue-600",
    href: "/notes/create",
  },
  {
    id: "paper",
    icon: <BookOpen className="w-5 h-5" />,
    title: "论文阅读模板",
    description: "论文摘要、方法、创新点、实验结果和个人思考的阅读笔记。",
    gradient: "from-amber-500 to-orange-600",
    bgLight: "bg-amber-50",
    textColor: "text-amber-600",
    href: "/notes/create",
  },
];

export default function TemplatesSection() {
  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-[var(--color-text-primary)] flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-600" />
          常用页面模板
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {templates.map((template) => (
          <div
            key={template.id}
            className="group bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border-light)] p-5 hover:shadow-md hover:border-[var(--color-border)] transition-all flex flex-col"
          >
            <div className={`w-10 h-10 ${template.bgLight} rounded-xl flex items-center justify-center mb-3`}>
              <div className={template.textColor}>{template.icon}</div>
            </div>
            <h3 className="font-semibold text-[var(--color-text-primary)] text-sm mb-1.5">{template.title}</h3>
            <p className="text-xs text-[var(--color-text-tertiary)] leading-relaxed mb-4 flex-1">{template.description}</p>
            <Link
              href={template.href}
              className={`inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-xl text-xs font-medium bg-[var(--color-surface-tertiary)] ${template.textColor} hover:bg-[var(--color-surface-secondary)] transition-colors`}
            >
              使用模板
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
