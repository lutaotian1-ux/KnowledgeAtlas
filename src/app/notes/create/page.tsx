"use client";

import { Suspense } from "react";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Save, Eye, Edit3 } from "lucide-react";
import Link from "next/link";
import NoteMarkdown from "@/components/notes/NoteMarkdown";
import KnowledgeEditor from "@/components/editor/KnowledgeEditor";

interface Subject { id: string; title: string; icon: string; }
interface Topic { id: string; title: string; }

function CreateNoteForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preSubjectId = searchParams.get("subjectId") || "";
  const preTopicId = searchParams.get("topicId") || "";

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [subjectId, setSubjectId] = useState(preSubjectId);
  const [topicId, setTopicId] = useState(preTopicId);
  const [title, setTitle] = useState("");
  const [contentJson, setContentJson] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    fetch("/api/subjects")
      .then(res => res.json())
      .then(setSubjects);
  }, []);

  useEffect(() => {
    if (subjectId) {
      fetch(`/api/topics?subjectId=${subjectId}`)
        .then(res => res.json())
        .then(setTopics);
    } else {
      setTopics([]);
    }
    setTopicId("");
  }, [subjectId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !subjectId || !topicId) return;
    setSaving(true);

    // Derive plain text from JSON
    let plainText = "";
    try {
      if (contentJson) {
        const doc = JSON.parse(contentJson);
        const texts: string[] = [];
        function walk(node: Record<string, unknown>) {
          if (node.text) texts.push(node.text as string);
          if (node.content && Array.isArray(node.content)) {
            for (const child of node.content) walk(child as Record<string, unknown>);
          }
          if (node.type === "paragraph" || node.type === "heading") texts.push("\n");
        }
        walk(doc);
        plainText = texts.join("").trim();
      }
    } catch { /* ignore */ }

    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subjectId,
        topicId,
        title: title.trim(),
        content: plainText,
        contentJson: contentJson || undefined,
      }),
    });
    const note = await res.json();
    if (note) {
      router.push(`/n/${note.id}`);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--color-surface-secondary)]">
      <header className="bg-[var(--color-surface)] border-b border-[var(--color-border)]">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <Link href="/" className="text-sm text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] flex items-center gap-1 mb-2">
            <ArrowLeft className="w-4 h-4" /> 返回首页
          </Link>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">创建知识点</h1>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-8">
        <form onSubmit={handleSubmit}>
          {/* Meta info section */}
          <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-6 mb-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">所属学科 *</label>
                <select
                  value={subjectId}
                  onChange={e => setSubjectId(e.target.value)}
                  className="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-[var(--color-surface)]"
                  required
                >
                  <option value="">选择学科</option>
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.icon} {s.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">所属主题 *</label>
                <select
                  value={topicId}
                  onChange={e => setTopicId(e.target.value)}
                  className="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-[var(--color-surface)]"
                  required
                  disabled={!subjectId}
                >
                  <option value="">{subjectId ? "选择主题" : "请先选择学科"}</option>
                  {topics.map(t => (
                    <option key={t.id} value={t.id}>{t.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">标题 *</label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="知识点标题"
                  className="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-[var(--color-surface)]"
                  required
                />
              </div>
            </div>
          </div>

          {/* Preview toggle */}
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium text-[var(--color-text-secondary)]">内容</label>
            <button
              type="button"
              onClick={() => setPreview(!preview)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg transition-colors ${
                preview ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-400" : "text-[var(--color-text-tertiary)] hover:bg-[var(--color-surface-tertiary)]"
              }`}
            >
              {preview ? <Edit3 className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {preview ? "编辑" : "预览"}
            </button>
          </div>

          {/* Editor / Preview */}
          {preview ? (
            <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-8 min-h-[400px] markdown-content mb-6">
              <NoteMarkdown content={
                contentJson ? (() => {
                  try {
                    const doc = JSON.parse(contentJson) as { content?: Array<{ type: string; content?: Array<{ text?: string }>; attrs?: Record<string, unknown> }> };
                    return doc.content?.map((node) => {
                      if (node.type === "paragraph") {
                        return (node.content?.map((n) => n.text || "").join("") || "") + "\n\n";
                      }
                      if (node.type === "heading") {
                        return "#".repeat((node.attrs?.level as number) || 1) + " " +
                          (node.content?.map((n) => n.text || "").join("") || "") + "\n\n";
                      }
                      return "";
                    }).join("") || "*暂无内容*";
                  } catch {
                    return "*暂无内容*";
                  }
                })() : "*暂无内容*"
              } />
            </div>
          ) : (
            <div className="mb-6">
              <KnowledgeEditor
                initialContentJson={contentJson}
                onChange={(json) => setContentJson(JSON.stringify(json))}
                minHeight="400px"
                placeholder="开始编写内容... 支持 Markdown 快捷键，拖拽上传图片"
              />
            </div>
          )}

          {/* Submit */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!title.trim() || !subjectId || !topicId || saving}
              className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              <Save className="w-4 h-4" />
              {saving ? "创建中..." : "创建知识点"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default function CreateNotePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--color-surface-secondary)] flex items-center justify-center">
      <div className="text-[var(--color-text-tertiary)]">加载中...</div>
    </div>}>
      <CreateNoteForm />
    </Suspense>
  );
}