"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import Typography from "@tiptap/extension-typography";
import LinkExtension from "@tiptap/extension-link";
import { ImageFigureExtension } from "./extensions/ImageFigureExtension";
import EditorToolbar from "./EditorToolbar";
import { useCallback, useState, useRef, useEffect, useMemo } from "react";
import { Upload, Check, AlertCircle, FileText } from "lucide-react";

interface KnowledgeEditorProps {
  initialContentJson?: string | null;
  initialMarkdown?: string | null;
  onChange?: (json: object, plainText: string) => void;
  onSave?: (json: object, plainText: string) => Promise<void>;
  editable?: boolean;
  noteId?: string;
  minHeight?: string;
  placeholder?: string;
}

/** Default template when there is no content at all */
const DEFAULT_TEMPLATE = {
  type: "doc",
  content: [
    {
      type: "heading",
      attrs: { level: 1 },
      content: [{ type: "text", text: "新知识点" }],
    },
    {
      type: "paragraph",
      content: [{ type: "text", text: "开始编写你的内容..." }],
    },
  ],
};

/** Convert plain markdown text into a basic Tiptap doc */
function markdownToDoc(md: string) {
  // Split by double-newline into paragraphs
  const lines = md.split(/\n{2,}/).filter(Boolean);
  const content = lines.map((line) => {
    const trimmed = line.trim();
    // Heading detection: starts with #
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.*)/);
    if (headingMatch) {
      return {
        type: "heading",
        attrs: { level: headingMatch[1].length },
        content: [{ type: "text", text: headingMatch[2] }],
      };
    }
    return {
      type: "paragraph",
      content: [{ type: "text", text: trimmed }],
    };
  });

  if (content.length === 0) {
    content.push({
      type: "paragraph",
      content: [{ type: "text", text: md }],
    });
  }

  return { type: "doc", content };
}

export default function KnowledgeEditor({
  initialContentJson,
  initialMarkdown,
  onChange,
  onSave,
  editable = true,
  noteId,
  minHeight = "400px",
  placeholder = "开始编写内容...",
}: KnowledgeEditorProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [wordCount, setWordCount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedRef = useRef<string>("");

  // ── Resolve initial content ──
  const initialContent = useMemo(() => {
    if (initialContentJson) {
      try {
        return JSON.parse(initialContentJson);
      } catch {
        // fall through
      }
    }
    if (initialMarkdown) {
      return markdownToDoc(initialMarkdown);
    }
    return DEFAULT_TEMPLATE;
  }, [initialContentJson, initialMarkdown]);

  // ── Tiptap editor ──
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        codeBlock: false,
      }),
      Image.configure({ inline: false, allowBase64: false }),
      ImageFigureExtension,
      Placeholder.configure({ placeholder }),
      Typography,
      LinkExtension.configure({ openOnClick: false, autolink: true }),
    ],
    content: initialContent,
    editable,
    autofocus: false,
    editorProps: {
      attributes: {
        class:
          "prose prose-sm max-w-none focus:outline-none px-5 py-4 min-h-[300px] text-[var(--color-text-primary)]",
      },
      handleDrop: (_view, event) => {
        const files = event.dataTransfer?.files;
        if (files && files.length > 0) {
          handleFileUpload(files);
          return true;
        }
        return false;
      },
      handlePaste: (_view, event) => {
        const items = event.clipboardData?.items;
        if (items) {
          for (const item of Array.from(items)) {
            if (item.type.startsWith("image/")) {
              const file = item.getAsFile();
              if (file) {
                handleFileUpload([file]);
                return true;
              }
            }
          }
        }
        return false;
      },
    },
    onUpdate: ({ editor: ed }) => {
      const json = ed.getJSON();
      const plainText = ed.getText();
      const jsonStr = JSON.stringify(json);

      setWordCount(plainText.length);
      setDirty(true);

      onChange?.(json, plainText);

      // Debounced auto-save
      if (onSave && jsonStr !== lastSavedRef.current) {
        if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
        setSaveStatus("idle");
        debounceTimerRef.current = setTimeout(() => {
          performSave(json, plainText);
        }, 1000);
      }
    },
    onCreate: ({ editor: ed }) => {
      const plainText = ed.getText();
      setWordCount(plainText.length);
      if (!initialContentJson && !initialMarkdown) {
        onChange?.(ed.getJSON(), plainText);
      }
    },
  });

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  // ── Auto-save ──
  const performSave = useCallback(
    async (json: object, plainText: string) => {
      if (!onSave) return;
      setSaveStatus("saving");
      try {
        await onSave(json, plainText);
        lastSavedRef.current = JSON.stringify(json);
        setSaveStatus("saved");
        setDirty(false);
      } catch {
        setSaveStatus("error");
      }
    },
    [onSave]
  );

  // ── Image upload ──
  const handleFileUpload = useCallback(
    async (files: FileList | File[]) => {
      if (!editor) return;
      const fileArray = Array.from(files).filter((f) => f.type.startsWith("image/"));
      if (fileArray.length === 0) return;

      setUploading(true);
      try {
        for (const file of fileArray) {
          const formData = new FormData();
          formData.append("file", file);
          if (noteId) formData.append("noteId", noteId);

          const res = await fetch("/api/assets", { method: "POST", body: formData });
          const data = await res.json();
          if (data.url) {
            editor
              .chain()
              .focus()
              .setImageFigure({ src: data.url, alt: file.name, align: "center", layout: "normal" })
              .run();
          }
        }
      } catch {
        // silently fail
      } finally {
        setUploading(false);
        setIsDragging(false);
      }
    },
    [editor, noteId]
  );

  // ── Image via URL prompt ──
  const handleImageFromUrl = useCallback(() => {
    if (!editor) return;
    const url = window.prompt("输入图片 URL:");
    if (url?.trim()) {
      editor.chain().focus().setImageFigure({ src: url.trim(), align: "center", layout: "normal" }).run();
    }
  }, [editor]);

  // ── Drag handlers ──
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleImageClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) handleFileUpload(files);
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    [handleFileUpload]
  );

  // ── Save status label ──
  const statusLabel = useMemo(() => {
    switch (saveStatus) {
      case "saving":
        return { icon: null, text: "正在保存...", className: "text-[var(--color-text-tertiary)]" };
      case "saved":
        return { icon: <Check className="w-3 h-3" />, text: "已保存", className: "text-emerald-600 dark:text-emerald-400" };
      case "error":
        return { icon: <AlertCircle className="w-3 h-3" />, text: "保存失败", className: "text-red-500" };
      default:
        return dirty
          ? { icon: null, text: "未保存", className: "text-[var(--color-text-tertiary)]" }
          : { icon: null, text: "", className: "" };
    }
  }, [saveStatus, dirty]);

  if (!editor) {
    return <div className="h-[300px] bg-[var(--color-surface-tertiary)] rounded-xl animate-pulse" />;
  }

  return (
    <div className="flex flex-col relative" onDragOver={handleDragOver} onDragLeave={handleDragLeave} style={{ minHeight }}>
      {/* Hidden file input */}
      <input ref={fileInputRef} type="file" className="hidden" accept="image/*" multiple onChange={handleFileChange} />

      {/* Toolbar */}
      <EditorToolbar editor={editor} onImageUpload={handleImageClick} onImageFromUrl={handleImageFromUrl} />

      {/* Editor content */}
      <div className="relative">
        <div
          className="bg-[var(--color-surface)] border border-[var(--color-border)] border-t-0 rounded-b-xl overflow-hidden"
          style={{ minHeight: `calc(${minHeight} - 41px)` }}
        >
          <EditorContent editor={editor} />
        </div>

        {/* Status bar */}
        <div className="flex items-center justify-between px-5 py-1.5 text-xs text-[var(--color-text-tertiary)] border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)]">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <FileText className="w-3 h-3" />
              {wordCount} 字
            </span>
          </div>
          {statusLabel.text && (
            <span className={`flex items-center gap-1 ${statusLabel.className}`}>
              {statusLabel.icon}
              {statusLabel.text}
            </span>
          )}
        </div>

        {/* Drag overlay */}
        {isDragging && (
          <div className="absolute inset-0 bg-indigo-50/80 dark:bg-indigo-900/20 border-2 border-dashed border-indigo-500 rounded-b-xl flex items-center justify-center z-10">
            <div className="text-center">
              <Upload className="w-10 h-10 text-indigo-500 mx-auto mb-3" />
              <p className="text-sm font-medium text-[var(--color-text-primary)]">释放以上传图片</p>
              <p className="text-xs text-[var(--color-text-tertiary)] mt-1">支持 PNG、JPG、GIF、WebP、SVG</p>
            </div>
          </div>
        )}

        {/* Uploading indicator */}
        {uploading && (
          <div className="absolute top-2 right-2 flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white text-xs rounded-full shadow-lg z-20">
            <Upload className="w-3 h-3 animate-pulse" />
            上传中...
          </div>
        )}
      </div>
    </div>
  );
}