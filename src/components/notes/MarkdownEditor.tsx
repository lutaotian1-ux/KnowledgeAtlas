"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  Bold, Italic, Heading1, Heading2, Quote, Code,
  Table, Link as LinkIcon, Image, Sigma, List, ListOrdered,
  Minus, Maximize2, Minimize2, Upload, FileText,
} from "lucide-react";
import NoteMarkdown from "./NoteMarkdown";

interface MarkdownEditorProps {
  content: string;
  onChange: (content: string) => void;
  noteId?: string;
  minHeight?: string;
  placeholder?: string;
  layout?: "edit" | "preview" | "split";
}

// Toolbar button groups
interface ToolbarItem {
  icon: React.ElementType;
  label: string;
  title: string;
  action: () => void;
  shortcut?: string;
}

export default function MarkdownEditor({
  content,
  onChange,
  noteId,
  minHeight = "400px",
  placeholder = "使用 Markdown 编写内容...\n\n支持：标题、**加粗**、*斜体*、`代码`、$$公式$$、表格、图片、链接等",
  layout = "edit",
}: MarkdownEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showTemplateMenu, setShowTemplateMenu] = useState(false);

  // ---- Line numbers ----
  const lineCount = content.split("\n").length;
  const lineNumbers = Array.from({ length: lineCount }, (_, i) => i + 1);

  // ---- Cursor position ----
  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 });
  const updateCursorPos = useCallback(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    const text = ta.value.substring(0, ta.selectionStart);
    const lines = text.split("\n");
    setCursorPos({ line: lines.length, col: lines[lines.length - 1].length + 1 });
  }, []);

  // ---- Insert Markdown ----
  const insertMarkdown = useCallback(
    (before: string, after: string = "") => {
      const textarea = textareaRef.current;
      if (!textarea) return;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const selected = content.substring(start, end);
      const newContent = content.substring(0, start) + before + selected + after + content.substring(end);
      onChange(newContent);
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + before.length, start + before.length + selected.length);
        updateCursorPos();
      }, 0);
    },
    [content, onChange, updateCursorPos]
  );

  // ---- Templates ----
  const templates: { name: string; content: string }[] = [
    {
      name: "公式推导",
      content: "## 公式推导\n\n### 已知条件\n\n### 推导过程\n\n$$\n\n$$\n\n### 结论\n\n### 应用场景\n",
    },
    {
      name: "实验记录",
      content: "## 实验记录\n\n### 实验目的\n\n### 实验器材\n\n### 实验步骤\n\n1. \n2. \n3. \n\n### 数据记录\n\n| 组别 | 数据 |\n| --- | --- |\n| 1 | |\n| 2 | |\n\n### 结果分析\n",
    },
    {
      name: "代码笔记",
      content: "## 代码笔记\n\n### 算法思路\n\n### 代码实现\n\n```\n\n```\n\n### 复杂度分析\n\n- 时间复杂度：\n- 空间复杂度：\n\n### 示例\n",
    },
    {
      name: "论文阅读",
      content: "## 论文阅读\n\n**标题**：\n\n**作者**：\n\n**年份**：\n\n### 摘要\n\n### 方法\n\n### 创新点\n\n### 实验结果\n\n### 个人思考\n",
    },
  ];

  const applyTemplate = (templateContent: string) => {
    onChange(templateContent);
    setShowTemplateMenu(false);
  };

  // ---- Image Upload ----
  const uploadImage = useCallback(
    async (file: File) => {
      if (!noteId) return;
      setUploading(true);
      try {
        const formData = new FormData();
        formData.append("noteId", noteId);
        formData.append("file", file);
        const res = await fetch("/api/assets", { method: "POST", body: formData });
        const data = await res.json();
        if (data.url) {
          insertMarkdown(`![${file.name}](${data.url})`, "");
        }
      } catch (err) {
        console.error("Upload failed:", err);
      } finally {
        setUploading(false);
      }
    },
    [noteId, insertMarkdown]
  );

  const handleImageButton = useCallback(() => {
    if (noteId) {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/png,image/jpeg,image/gif,image/webp,image/svg+xml,image/bmp";
      input.multiple = true;
      input.onchange = async (e) => {
        const files = (e.target as HTMLInputElement).files;
        if (files) {
          for (let i = 0; i < files.length; i++) {
            await uploadImage(files[i]);
          }
        }
      };
      input.click();
    } else {
      // No noteId yet (creating new note), just insert syntax
      insertMarkdown("![](", ")");
    }
  }, [noteId, insertMarkdown, uploadImage]);

  // ---- Drag & Drop ----
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      const files = Array.from(e.dataTransfer.files).filter((f) =>
        ["image/png", "image/jpeg", "image/gif", "image/webp", "image/svg+xml", "image/bmp"].includes(f.type)
      );
      for (const file of files) {
        await uploadImage(file);
      }
    },
    [uploadImage]
  );

  // ---- Paste image ----
  const handlePaste = useCallback(
    async (e: React.ClipboardEvent) => {
      const items = Array.from(e.clipboardData.items);
      const imageItem = items.find((item) => item.type.startsWith("image/"));
      if (imageItem && noteId) {
        e.preventDefault();
        const file = imageItem.getAsFile();
        if (file) await uploadImage(file);
      }
    },
    [noteId, uploadImage]
  );

  // ---- Keyboard shortcuts ----
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const isMod = e.ctrlKey || e.metaKey;
      if (!isMod && e.key !== "Tab" && e.key !== "Escape") return;

      if (e.key === "Tab") {
        e.preventDefault();
        const textarea = textareaRef.current;
        if (!textarea) return;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const newContent = content.substring(0, start) + "  " + content.substring(end);
        onChange(newContent);
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = start + 2;
        }, 0);
        return;
      }

      if (e.key === "Escape" && isFullscreen) {
        setIsFullscreen(false);
        return;
      }

      if (!isMod) return;

      e.preventDefault();
      switch (e.key.toLowerCase()) {
        case "b":
          insertMarkdown("**", "**");
          break;
        case "i":
          insertMarkdown("*", "*");
          break;
        case "k":
          insertMarkdown("```\n", "\n```");
          break;
        case "m":
          insertMarkdown("$$\n", "\n$$");
          break;
        case "u":
          insertMarkdown("- ", "");
          break;
        case "o":
          insertMarkdown("1. ", "");
          break;
      }
    },
    [content, onChange, insertMarkdown, isFullscreen]
  );

  // ---- Toolbar definition ----
  const groups: ToolbarItem[][] = [
    // Group 1: Headings
    [
      { icon: Heading1, label: "H1", title: "标题 1", action: () => insertMarkdown("# ", "") },
      { icon: Heading2, label: "H2", title: "标题 2", action: () => insertMarkdown("## ", "") },
    ],
    // Group 2: Format
    [
      { icon: Bold, label: "B", title: "加粗 (Ctrl+B)", action: () => insertMarkdown("**", "**"), shortcut: "Ctrl+B" },
      { icon: Italic, label: "I", title: "斜体 (Ctrl+I)", action: () => insertMarkdown("*", "*"), shortcut: "Ctrl+I" },
    ],
    // Group 3: Lists
    [
      { icon: List, label: "UL", title: "无序列表 (Ctrl+Shift+U)", action: () => insertMarkdown("- ", "") },
      { icon: ListOrdered, label: "OL", title: "有序列表 (Ctrl+Shift+O)", action: () => insertMarkdown("1. ", "") },
    ],
    // Group 4: Block
    [
      { icon: Quote, label: "Q", title: "引用", action: () => insertMarkdown("> ", "") },
      { icon: Code, label: "代码", title: "代码块 (Ctrl+Shift+K)", action: () => insertMarkdown("```\n", "\n```") },
      { icon: Sigma, label: "Σ", title: "公式 (Ctrl+Shift+M)", action: () => insertMarkdown("$$\n", "\n$$") },
    ],
    // Group 5: Insert
    [
      { icon: Table, label: "T", title: "表格", action: () => insertMarkdown("| 列1 | 列2 |\n| --- | --- |\n| 内容 | 内容 |") },
      { icon: LinkIcon, label: "链接", title: "链接", action: () => insertMarkdown("[", "](url)") },
      { icon: Image, label: "图片", title: noteId ? "上传图片 (支持拖拽/粘贴)" : "插入图片", action: handleImageButton },
    ],
    // Group 6: Utility
    [
      { icon: Minus, label: "—", title: "分割线", action: () => insertMarkdown("\n---\n", "") },
    ],
  ];

  // ---- Sync textarea scroll with line numbers ----
  const handleScroll = useCallback(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    const lineNumbersEl = ta.parentElement?.querySelector(".editor-linenumbers") as HTMLElement;
    if (lineNumbersEl) {
      lineNumbersEl.scrollTop = ta.scrollTop;
    }
  }, []);

  return (
    <div className="flex flex-col">
      {/* Editor body */}
      {layout === "preview" ? (
        <div
          className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-6 overflow-y-auto markdown-content"
          style={{ minHeight }}
        >
          <NoteMarkdown content={content || "*暂无内容*"} />
        </div>
      ) : (
        <div
          className={`${layout === "split" ? `grid grid-cols-1 lg:grid-cols-2 gap-0 border border-[var(--color-border)] rounded-xl overflow-hidden ${isFullscreen ? "editor-fullscreen" : ""}` : `flex flex-col ${isFullscreen ? "editor-fullscreen" : ""}`}`}
          style={layout === "edit" ? { minHeight } : undefined}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {/* Edit panel */}
          <div className="flex flex-col min-h-0">
            {/* Toolbar (only in edit mode, shared when split) */}
            <div className="editor-toolbar flex items-center gap-0.5 p-1.5 bg-[var(--color-surface)] border-b border-[var(--color-border)] flex-wrap">
              {groups.map((group, gi) => (
                <div key={gi} className="flex items-center gap-0.5">
                  {gi > 0 && <div className="w-px h-5 mx-1 bg-[var(--color-border)]" />}
                  {group.map((item) => (
                    <button
                      key={item.label + gi}
                      onClick={item.action}
                      className="p-1.5 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-tertiary)] rounded-lg transition-colors"
                      title={item.title}
                    >
                      <item.icon className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              ))}

              <div className="ml-auto flex items-center gap-0.5">
                {/* Templates dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setShowTemplateMenu(!showTemplateMenu)}
                    className="p-1.5 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-tertiary)] rounded-lg transition-colors flex items-center gap-1 text-xs"
                    title="排版模板"
                  >
                    <FileText className="w-4 h-4" />
                    <span className="hidden sm:inline">模板</span>
                  </button>
                  {showTemplateMenu && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setShowTemplateMenu(false)} />
                      <div className="absolute right-0 top-full mt-1 w-44 bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] shadow-xl z-20 py-1 overflow-hidden">
                        {templates.map((t) => (
                          <button
                            key={t.name}
                            onClick={() => applyTemplate(t.content)}
                            className="w-full text-left px-4 py-2.5 text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-tertiary)] transition-colors"
                          >
                            {t.name}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                <div className="w-px h-5 mx-1 bg-[var(--color-border)]" />

                {/* Fullscreen toggle (only in edit mode) */}
                {layout === "edit" && (
                  <button
                    onClick={() => setIsFullscreen(!isFullscreen)}
                    className="p-1.5 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-tertiary)] rounded-lg transition-colors"
                    title={isFullscreen ? "退出全屏 (Esc)" : "全屏编辑"}
                  >
                    {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  </button>
                )}
              </div>
            </div>

            {/* Editor area */}
            <div className="editor-body-wrapper relative flex flex-1 min-h-0">
              <div className="relative flex flex-1 overflow-hidden bg-[var(--color-surface)]">
                {/* Line numbers */}
                <div className="editor-linenumbers" aria-hidden="true">
                  <div className="editor-linenumbers-inner">
                    {lineNumbers.map((n) => (
                      <div key={n} className="leading-[1.65] text-sm">
                        {n}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Textarea */}
                <textarea
                  ref={textareaRef}
                  value={content}
                  onChange={(e) => onChange(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onPaste={handlePaste}
                  onSelect={updateCursorPos}
                  onClick={updateCursorPos}
                  onScroll={handleScroll}
                  placeholder={placeholder}
                  className="editor-textarea flex-1 bg-transparent outline-none resize-none font-mono leading-[1.65] text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)]"
                  spellCheck={false}
                />
              </div>
            </div>

            {/* Status bar (edit mode only) */}
            {layout === "edit" && (
              <div className="flex items-center justify-between px-3 py-1 bg-[var(--color-surface)] border-t border-[var(--color-border)]">
                <div className="text-xs text-[var(--color-text-tertiary)]">
                  Ln {cursorPos.line}, Col {cursorPos.col}
                </div>
                <div className="flex items-center gap-3 text-xs text-[var(--color-text-tertiary)]">
                  <span>{content.length} 字符</span>
                  <span>{content.trim() ? content.split(/\s+/).filter(Boolean).length : 0} 词</span>
                </div>
              </div>
            )}
          </div>

          {/* Preview panel (split mode) */}
          {layout === "split" && (
            <div className="flex flex-col border-l border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
              <div className="flex items-center justify-between px-3 py-1.5 text-xs text-[var(--color-text-tertiary)] border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)]">
                <span className="font-medium">预览</span>
                <button
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="p-1 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-tertiary)] rounded transition-colors"
                  title={isFullscreen ? "退出全屏 (Esc)" : "全屏"}
                >
                  {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5 markdown-content">
                <NoteMarkdown content={content || "*暂无内容，在左侧编辑*"} />
              </div>
            </div>
          )}

          {/* Drag overlay */}
          {isDragging && (
            <div className="editor-drag-overlay">
              <div className="text-center">
                <Upload className="w-10 h-10 text-indigo-500 mx-auto mb-3" />
                <p className="text-sm font-medium text-[var(--color-text-primary)]">释放以上传图片</p>
                <p className="text-xs text-[var(--color-text-tertiary)] mt-1">支持 PNG、JPG、GIF、WebP</p>
              </div>
            </div>
          )}

          {/* Uploading indicator */}
          {uploading && (
            <div className="absolute top-2 right-2 flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white text-xs rounded-full shadow-lg">
              <Upload className="w-3 h-3 animate-pulse" />
              上传中...
            </div>
          )}
        </div>
      )}
    </div>
  );
}