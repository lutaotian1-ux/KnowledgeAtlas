"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

const ICON_OPTIONS = ["📚", "🔬", "🔧", "💡", "📐", "📊", "🎨", "🌍", "🧮", "⚛️", "🔌", "🤖", "🧬", "📝", "📖"];
const COLOR_OPTIONS = ["#4F46E5", "#059669", "#DC2626", "#2563EB", "#D97706", "#7C3AED", "#DB2777", "#0891B2"];

export default function CreateSubjectPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("📚");
  const [color, setColor] = useState("#4F46E5");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    const res = await fetch("/api/subjects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title.trim(), description, icon, color }),
    });
    const subject = await res.json();
    router.push(`/s/${subject.id}`);
  }

  return (
    <div className="min-h-screen bg-[var(--color-surface-secondary)]">
      <header className="bg-[var(--color-surface)] border-b border-[var(--color-border)]">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <Link href="/subjects" className="text-sm text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] flex items-center gap-1 mb-2">
            <ArrowLeft className="w-4 h-4" /> 返回学科列表
          </Link>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">创建新学科</h1>
        </div>
      </header>
      <main className="max-w-2xl mx-auto px-4 py-8">
        <form onSubmit={handleSubmit} className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">学科名称 *</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="例如：物理光学"
              className="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">描述</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="简要描述这个学科的内容..."
              className="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm resize-none h-20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">图标</label>
            <div className="flex flex-wrap gap-2">
              {ICON_OPTIONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIcon(ic)}
                  className={`w-10 h-10 flex items-center justify-center rounded-lg text-lg border transition-all ${
                    icon === ic ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200" : "border-[var(--color-border)] hover:border-[var(--color-text-tertiary)]"
                  }`}
                >
                  {ic}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">主题色</label>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-lg border-2 transition-all ${
                    color === c ? "border-gray-900 scale-110" : "border-transparent"
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={!title.trim() || saving}
              className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Save className="w-4 h-4" />
              {saving ? "创建中..." : "创建学科"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
