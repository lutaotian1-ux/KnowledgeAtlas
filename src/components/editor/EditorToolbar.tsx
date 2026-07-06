"use client";

import {
  Bold,
  Italic,
  Strikethrough,
  Code,
  List,
  ListOrdered,
  Quote,
  Heading1,
  Heading2,
  Heading3,
  Minus,
  Link,
  Image as ImageIcon,
  Upload,
} from "lucide-react";
import { Editor } from "@tiptap/react";
import { useCallback } from "react";

interface EditorToolbarProps {
  editor: Editor | null;
  onImageUpload: () => void;
  onImageFromUrl?: () => void;
}

const groups = [
  [
    { icon: Heading1, action: "toggleHeading", level: 1, title: "一级标题" },
    { icon: Heading2, action: "toggleHeading", level: 2, title: "二级标题" },
    { icon: Heading3, action: "toggleHeading", level: 3, title: "三级标题" },
  ],
  [
    { icon: Bold, action: "toggleBold", title: "加粗 (Ctrl+B)" },
    { icon: Italic, action: "toggleItalic", title: "斜体 (Ctrl+I)" },
    { icon: Strikethrough, action: "toggleStrike", title: "删除线" },
    { icon: Code, action: "toggleCode", title: "行内代码" },
  ],
  [
    { icon: List, action: "toggleBulletList", title: "无序列表" },
    { icon: ListOrdered, action: "toggleOrderedList", title: "有序列表" },
  ],
  [
    { icon: Quote, action: "toggleBlockquote", title: "引用块" },
    { icon: Minus, action: "setHorizontalRule", title: "分割线" },
  ],
];

export default function EditorToolbar({ editor, onImageUpload, onImageFromUrl }: EditorToolbarProps) {
  const handleAction = useCallback(
    (action: string, level?: number) => {
      if (!editor) return;
      switch (action) {
        case "toggleHeading":
          editor.chain().focus().toggleHeading({ level: level as 1 | 2 | 3 }).run();
          break;
        case "toggleBold":
          editor.chain().focus().toggleBold().run();
          break;
        case "toggleItalic":
          editor.chain().focus().toggleItalic().run();
          break;
        case "toggleStrike":
          editor.chain().focus().toggleStrike().run();
          break;
        case "toggleCode":
          editor.chain().focus().toggleCode().run();
          break;
        case "toggleBulletList":
          editor.chain().focus().toggleBulletList().run();
          break;
        case "toggleOrderedList":
          editor.chain().focus().toggleOrderedList().run();
          break;
        case "toggleBlockquote":
          editor.chain().focus().toggleBlockquote().run();
          break;
        case "setHorizontalRule":
          editor.chain().focus().setHorizontalRule().run();
          break;
      }
    },
    [editor]
  );

  const isActive = (action: string, level?: number) => {
    if (!editor) return false;
    switch (action) {
      case "toggleHeading":
        return editor.isActive("heading", { level });
      case "toggleBold":
        return editor.isActive("bold");
      case "toggleItalic":
        return editor.isActive("italic");
      case "toggleStrike":
        return editor.isActive("strike");
      case "toggleCode":
        return editor.isActive("code");
      case "toggleBulletList":
        return editor.isActive("bulletList");
      case "toggleOrderedList":
        return editor.isActive("orderedList");
      case "toggleBlockquote":
        return editor.isActive("blockquote");
      default:
        return false;
    }
  };

  if (!editor) return null;

  return (
    <div className="flex items-center gap-0.5 p-1.5 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-t-xl border-b-0 flex-wrap">
      {groups.map((group, gi) => (
        <div key={gi} className="flex items-center gap-0.5">
          {gi > 0 && <div className="w-px h-5 mx-1 bg-[var(--color-border)]" />}
          {group.map((item) => (
            <button
              key={item.title}
              onClick={() => handleAction(item.action, (item as Record<string, unknown>).level as number | undefined)}
              className={`p-1.5 rounded-lg transition-colors ${
                isActive(item.action, (item as Record<string, unknown>).level as number | undefined)
                  ? "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-400"
                  : "text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-tertiary)]"
              }`}
              title={item.title}
            >
              <item.icon className="w-4 h-4" />
            </button>
          ))}
        </div>
      ))}

      <div className="ml-auto flex items-center gap-0.5">
        <div className="w-px h-5 mx-1 bg-[var(--color-border)]" />
        {/* Image upload */}
        <button
          onClick={onImageUpload}
          className="p-1.5 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-tertiary)] rounded-lg transition-colors"
          title="上传图片"
        >
          <ImageIcon className="w-4 h-4" />
        </button>
        {/* Image from URL */}
        {onImageFromUrl && (
          <button
            onClick={onImageFromUrl}
            className="p-1.5 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-tertiary)] rounded-lg transition-colors"
            title="从 URL 插入图片"
          >
            <Link className="w-4 h-4" />
          </button>
        )}
        {/* Drag hint */}
        <button
          className="p-1.5 text-[var(--color-text-tertiary)] rounded-lg transition-colors cursor-default"
          title="支持拖拽上传图片"
        >
          <Upload className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}