"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

function CreateTopicForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const subjectId = searchParams.get("subjectId") || "";

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subjectTitle, setSubjectTitle] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (subjectId) {
      fetch(`/api/subjects?id=${subjectId}`)
        .then(res => res.json())
        .then(subject => {
          if (subject) setSubjectTitle(subject.title);
        });
    }
  }, [subjectId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !subjectId) return;
    setSaving(true);
    const res = await fetch("/api/topics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subjectId, title: title.trim(), description }),
    });
    const topic = await res.json();
    router.push(`/s/${subjectId}/t/${topic.id}`);
  }

  return (
    <div className="min-h-screen bg-[var(--color-surface-secondary)]">
      <header className="bg-[var(--color-surface)] border-b border-[var(--color-border)]">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <Link href={`/s/${subjectId}`} className="text-sm text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] flex items-center gap-1 mb-2">
            <ArrowLeft className="w-4 h-4" /> 返回 {subjectTitle || "学科"}
          </Link>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">创建新主题</h1>
          {subjectTitle && <p className="text-[var(--color-text-tertiary)] mt-1">所属学科：{subjectTitle}</p>}
        </div>
      </header>
      <main className="max-w-2xl mx-auto px-4 py-8">
        <form onSubmit={handleSubmit} className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">主题名称 *</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="例如：光的干涉"
              className="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">描述</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="简要描述这个主题..."
              className="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm resize-none h-20"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!title.trim() || saving}
              className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              <Save className="w-4 h-4" />
              {saving ? "创建中..." : "创建主题"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default function CreateTopicPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--color-surface-secondary)] flex items-center justify-center"><div className="text-[var(--color-text-tertiary)]">加载中...</div></div>}>
      <CreateTopicForm />
    </Suspense>
  );
}