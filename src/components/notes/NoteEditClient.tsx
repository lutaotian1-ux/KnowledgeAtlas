"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Trash2, Eye, Edit3, Columns2, X } from "lucide-react";
import NoteMarkdown from "./NoteMarkdown";
import KnowledgeEditor from "@/components/editor/KnowledgeEditor";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

interface Note {
  id: string;
  subjectId: string;
  topicId: string;
  title: string;
  slug: string;
  content: string;
  contentJson: string | null;
  summary: string | null;
  orderIndex: number | null;
  isFavorite: number | null;
  isArchived: number | null;
  createdAt: string;
  updatedAt: string;
}

interface Subject { id: string; title: string; icon: string | null; }
interface Topic { id: string; title: string; }
interface Tag { id: string; name: string; color: string | null; }

// Convert plain text to basic Tiptap JSON
function textToTipJson(text: string): string {
  const lines = text.split("\n");
  const content: Record<string, unknown>[] = [];
  for (const line of lines) {
    if (!line.trim()) {
      content.push({ type: "paragraph" });
      continue;
    }
    // Simple heading detection
    const headingMatch = line.match(/^(#{1,3})\s+(.+)/);
    if (headingMatch) {
      content.push({
        type: "heading",
        attrs: { level: headingMatch[1].length },
        content: [{ type: "text", text: headingMatch[2] }],
      });
      continue;
    }
    // Simple markdown inline parsing for bold/italic
    const textNode: Record<string, unknown>[] = [];
    let remaining = line;
    while (remaining) {
      const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
      const italicMatch = remaining.match(/\*(.+?)\*/);
      const codeMatch = remaining.match(/`(.+?)`/);
      const nextMatch = [boldMatch, italicMatch, codeMatch]
        .filter(Boolean)
        .sort((a, b) => (a?.index ?? Infinity) - (b?.index ?? Infinity))[0];

      if (nextMatch && nextMatch.index !== undefined) {
        if (nextMatch.index > 0) {
          textNode.push({ type: "text", text: remaining.slice(0, nextMatch.index) });
        }
        const marks = [];
        if (nextMatch[0].startsWith("**")) marks.push({ type: "bold" });
        else if (nextMatch[0].startsWith("*")) marks.push({ type: "italic" });
        else if (nextMatch[0].startsWith("`")) marks.push({ type: "code" });
        textNode.push({ type: "text", text: nextMatch[1], marks: marks.length ? marks : undefined });
        remaining = remaining.slice(nextMatch.index + nextMatch[0].length);
      } else {
        textNode.push({ type: "text", text: remaining });
        remaining = "";
      }
    }
    content.push({ type: "paragraph", content: textNode.length ? textNode : undefined });
  }
  return JSON.stringify({ type: "doc", content });
}

export default function NoteEditClient({
  note, subjects, currentSubject, currentTopic, allTags, noteTags, linkedNotes, availableTopics
}: {
  note: Note;
  subjects: Subject[];
  currentSubject: Subject | null;
  currentTopic: Topic | null;
  allTags: Tag[];
  noteTags: Tag[];
  linkedNotes: any[];
  availableTopics: Topic[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState(note.title);
  const [contentJson, setContentJson] = useState<string | null>(note.contentJson);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [initialContentSet, setInitialContentSet] = useState(!!note.contentJson);
  const hasInitialized = useRef(false);

  // On first mount, if note has no contentJson but has content, convert it
  useEffect(() => {
    if (hasInitialized.current) return;
    hasInitialized.current = true;

    if (!note.contentJson && note.content) {
      const json = textToTipJson(note.content);
      setContentJson(json);
    } else if (!note.contentJson && !note.content) {
      // Empty note — set empty doc
      setContentJson(JSON.stringify({ type: "doc", content: [{ type: "paragraph" }] }));
    }
    setInitialContentSet(true);
  }, [note.contentJson, note.content]);

  const handleEditorChange = useCallback((json: object, _plainText: string) => {
    setContentJson(JSON.stringify(json));
  }, []);

  const handleEditorSave = useCallback(async (json: object, _plainText: string) => {
    if (!title.trim()) return;
    const jsonStr = JSON.stringify(json);
    const text = _plainText;
    await fetch("/api/notes", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: note.id,
        title: title.trim(),
        content: text,
        contentJson: jsonStr,
        summary: text.replace(/[#*`\n]/g, " ").slice(0, 200),
      }),
    });
    setContentJson(jsonStr);
    router.refresh();
  }, [note.id, title, router]);

  // Navigate back then save

  async function handleDelete() {
    await fetch(`/api/notes?id=${note.id}`, { method: "DELETE" });
    router.push("/");
    router.refresh();
  }

  async function handleAddTag(tagName: string) {
    if (!tagName.trim()) return;
    const res = await fetch("/api/tags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: tagName.trim() }),
    });
    const tag = await res.json();
    if (tag?.id) {
      await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "addToNote", noteId: note.id, tagId: tag.id }),
      });
      router.refresh();
    }
    setTagInput("");
  }

  async function handleRemoveTag(tagId: string) {
    await fetch("/api/tags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "removeFromNote", noteId: note.id, tagId }),
    });
    router.refresh();
  }

  // For preview, we need to render tipjson → HTML if contentJson exists, or fallback to content
  const previewContent = contentJson
    ? (() => {
        try {
          const doc = JSON.parse(contentJson) as { content?: Array<Record<string, unknown>> };
          return doc.content?.map((node: Record<string, unknown>) => {
            if (node.type === "paragraph") {
              const children = node.content as Array<Record<string, unknown>> | undefined;
              const text = children?.map((n) => String(n.text || "")).join("") || "";
              return text + "\n\n";
            }
            if (node.type === "heading") {
              return "#".repeat((node.attrs as Record<string, number>)?.level || 1) + " " +
                ((node.content as Array<Record<string, unknown>> | undefined)?.map((n) => String(n.text || "")).join("") || "") + "\n\n";
            }
            return "";
          }).join("") || "";
        } catch {
          return note.content || "";
        }
      })()
    : note.content;

  return (
    <div className="min-h-screen bg-[var(--color-surface-secondary)] flex flex-col">
      {/* Header */}
      <header className="bg-[var(--color-surface)] border-b border-[var(--color-border)] px-4 py-3 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => router.back()} className="p-2 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] rounded-lg hover:bg-[var(--color-surface-tertiary)] transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="text-xs text-[var(--color-text-tertiary)]">
                {currentSubject?.icon} {currentSubject?.title} / {currentTopic?.title}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPreview(!preview)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg transition-colors ${
                preview ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-400" : "text-[var(--color-text-tertiary)] hover:bg-[var(--color-surface-tertiary)]"
              }`}
            >
              {preview ? <Edit3 className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {preview ? "编辑" : "预览"}
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              删除
            </button>
            <button
              onClick={async () => {
                if (!title.trim()) return;
                // Force save before navigating back
                await fetch("/api/notes", {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    id: note.id,
                    title: title.trim(),
                  }),
                });
                router.push(`/n/${note.id}`);
                router.refresh();
              }}
              disabled={!title.trim() || saving}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm"
            >
              <Save className="w-4 h-4" />
              {saving ? "保存中..." : "保存"}
            </button>
          </div>
        </div>
      </header>

      {/* Title */}
      <div className="max-w-6xl mx-auto w-full px-4 pt-4">
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="知识点标题"
          className="w-full text-3xl font-bold text-[var(--color-text-primary)] bg-transparent border-none outline-none placeholder-[var(--color-text-muted)]"
        />
      </div>

      {/* Tags */}
      <div className="max-w-6xl mx-auto w-full px-4 py-3 flex items-center gap-2 flex-wrap">
        {noteTags.map((tag) => (
          <span
            key={tag.id}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium"
            style={{ backgroundColor: (tag.color || "#6B7280") + "15", color: tag.color || "#6B7280" }}
          >
            {tag.name}
            <button onClick={() => handleRemoveTag(tag.id)} className="hover:opacity-70">
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
        <div className="relative">
          <input
            type="text"
            value={tagInput}
            onChange={e => setTagInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleAddTag(tagInput)}
            placeholder="添加标签..."
            className="text-xs px-2 py-1 border border-[var(--color-border)] rounded-full outline-none focus:border-indigo-300 w-24 bg-[var(--color-surface)]"
          />
        </div>
      </div>

      {/* Editor / Preview */}
      <div className="max-w-6xl mx-auto w-full px-4 pb-8 flex-1">
        {preview ? (
          <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-8 min-h-[500px] markdown-content">
            <NoteMarkdown content={previewContent || "*暂无内容*"} />
          </div>
        ) : (
          initialContentSet && (
            <KnowledgeEditor
              initialContentJson={contentJson}
              initialMarkdown={!note.contentJson ? note.content : undefined}
              onChange={handleEditorChange}
              onSave={handleEditorSave}
              noteId={note.id}
              minHeight="calc(100vh - 340px)"
              placeholder="开始编写内容... 支持 Markdown 快捷键，拖拽上传图片"
            />
          )
        )}
      </div>

      <ConfirmDialog
        open={showDeleteConfirm}
        title="删除知识点"
        message={`确定要删除「${note.title}」吗？此操作不可撤销。`}
        confirmLabel="删除"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </div>
  );
}