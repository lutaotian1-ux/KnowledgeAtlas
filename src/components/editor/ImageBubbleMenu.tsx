"use client";

import { useEffect, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  ImageIcon,
  Maximize2,
  Columns2,
  WrapText,
  SquareRoundCorner,
  SquareDashed,
  SquareSlash,
  Trash2,
} from "lucide-react";
import type { ImageFigureAttributes } from "./extensions/ImageFigureExtension";

interface ToolbarBtn {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  isActive?: (attrs: ImageFigureAttributes) => boolean;
  action: (attrs: ImageFigureAttributes) => void;
}

const groupStyles = "flex items-center gap-px px-1";
const separator = <div className="w-px h-5 bg-[var(--color-border)] mx-0.5" />;

function btnClass(active?: boolean) {
  return [
    "p-1.5 rounded-lg transition-colors",
    active
      ? "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-400"
      : "text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-tertiary)]",
  ].join(" ");
}

/**
 * Create a BubbleMenu extension configuration for the image figure.
 * Returns the BubbleMenu extension and a ref to the toolbar element.
 */
export function createImageBubbleMenu() {
  const el = document.createElement("div");
  el.className =
    "flex items-center gap-px bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl shadow-xl px-1.5 py-1 whitespace-nowrap";
  el.style.display = "none";

  const { BubbleMenu: BubbleMenuExt } = require("@tiptap/extension-bubble-menu");

  return {
    element: el,
    extension: BubbleMenuExt.configure({
      element: el,
      shouldShow: ({ editor }: { editor: Editor }) => editor.isActive("imageFigure"),
      options: {
        placement: "top" as const,
      },
    }),
  };
}

export default function ImageBubbleMenu({ editor }: { editor: Editor }) {
  const [attrs, setAttrs] = useState<ImageFigureAttributes | null>(null);
  const [visible, setVisible] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (!editor) return;

    const update = () => {
      rafRef.current = requestAnimationFrame(() => {
        const isActive = editor.isActive("imageFigure");
        setVisible(isActive);
        if (isActive) {
          setAttrs(editor.getAttributes("imageFigure") as ImageFigureAttributes);
        }
      });
    };

    editor.on("selectionUpdate", update);
    editor.on("transaction", update);

    return () => {
      cancelAnimationFrame(rafRef.current);
      editor.off("selectionUpdate", update);
      editor.off("transaction", update);
    };
  }, [editor]);

  const set = (patch: Partial<ImageFigureAttributes>) => {
    editor.chain().focus().updateImageFigure(patch).run();
  };

  const handleReplace = () => {
    const url = window.prompt("输入新的图片 URL:");
    if (url?.trim()) {
      set({ src: url.trim() });
    }
  };

  const handleDelete = () => {
    editor.chain().focus().deleteImageFigure().run();
  };

  const layoutItems: ToolbarBtn[] = [
    {
      icon: ImageIcon,
      label: "普通",
      isActive: (a) => a.layout === "normal",
      action: () => set({ layout: "normal" }),
    },
    {
      icon: Columns2,
      label: "宽图",
      isActive: (a) => a.layout === "wide",
      action: () => set({ layout: "wide" }),
    },
    {
      icon: Maximize2,
      label: "全宽",
      isActive: (a) => a.layout === "full",
      action: () => set({ layout: "full" }),
    },
    {
      icon: WrapText,
      label: "左浮动",
      isActive: (a) => a.layout === "float-left",
      action: () => set({ layout: "float-left" }),
    },
    {
      icon: WrapText,
      label: "右浮动",
      isActive: (a) => a.layout === "float-right",
      action: () => set({ layout: "float-right" }),
    },
  ];

  const toggleItems: ToolbarBtn[] = [
    {
      icon: SquareRoundCorner,
      label: "圆角",
      isActive: (a) => !!a.rounded,
      action: (a) => set({ rounded: !a.rounded }),
    },
    {
      icon: SquareDashed,
      label: "边框",
      isActive: (a) => !!a.border,
      action: (a) => set({ border: !a.border }),
    },
    {
      icon: SquareSlash,
      label: "阴影",
      isActive: (a) => !!a.shadow,
      action: (a) => set({ shadow: !a.shadow }),
    },
  ];

  if (!visible) return null;

  return (
    <div
      ref={menuRef}
      className="flex items-center gap-px bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl shadow-xl px-1.5 py-1 whitespace-nowrap"
    >
      {/* Align group */}
      <div className={groupStyles}>
        {(["left", "center", "right"] as const).map((a) => {
          const Icon = a === "left" ? AlignLeft : a === "center" ? AlignCenter : AlignRight;
          const label = a === "left" ? "左对齐" : a === "center" ? "居中" : "右对齐";
          return (
            <button
              key={a}
              onClick={() => set({ align: a })}
              className={btnClass(attrs?.align === a)}
              title={label}
            >
              <Icon className="w-4 h-4" />
            </button>
          );
        })}
      </div>

      {separator}

      {/* Layout group */}
      <div className={groupStyles}>
        {layoutItems.map((item) => {
          const active = attrs ? item.isActive?.(attrs) : false;
          return (
            <button
              key={item.label}
              onClick={() => item.action(attrs!)}
              className={btnClass(active)}
              title={item.label}
            >
              <item.icon className="w-4 h-4" />
            </button>
          );
        })}
      </div>

      {separator}

      {/* Toggle group */}
      <div className={groupStyles}>
        {toggleItems.map((item) => {
          const active = attrs ? item.isActive?.(attrs) : false;
          return (
            <button
              key={item.label}
              onClick={() => item.action(attrs!)}
              className={btnClass(active)}
              title={item.label}
            >
              <item.icon className="w-4 h-4" />
            </button>
          );
        })}
      </div>

      {separator}

      {/* Replace */}
      <div className={groupStyles}>
        <button
          onClick={handleReplace}
          className="p-1.5 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-tertiary)] rounded-lg transition-colors"
          title="替换图片"
        >
          <ImageIcon className="w-4 h-4" />
        </button>
      </div>

      {separator}

      {/* Delete */}
      <div className={groupStyles}>
        <button
          onClick={handleDelete}
          className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          title="删除图片"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}