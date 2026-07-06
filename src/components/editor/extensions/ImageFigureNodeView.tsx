"use client";

import type { ReactNodeViewRenderer } from "@tiptap/react";
import { NodeViewWrapper } from "@tiptap/react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  Columns2,
  Maximize2,
  Trash2,
  ImageIcon,
} from "lucide-react";
import type { ImageFigureAttributes } from "./ImageFigureExtension";

interface Props {
  node: {
    attrs: Record<string, unknown>;
  };
  updateAttributes: (attrs: Record<string, unknown>) => void;
  deleteNode: () => void;
  selected: boolean;
}

const layoutClasses: Record<string, string> = {
  normal: "",
  wide: "md:w-[110%] md:-ml-[5%]",
  full: "w-full",
};

const floatLayoutClasses: Record<string, string> = {
  "float-left": "float-left w-[50%] mr-4 mb-4 clear-left",
  "float-right": "float-right w-[50%] ml-4 mb-4 clear-right",
};

function getAlignClass(align: string, layout: string) {
  if (layout === "float-left" || layout === "float-right") return "";
  if (layout === "full") return "";
  if (align === "left") return "mr-auto";
  if (align === "right") return "ml-auto";
  return "mx-auto";
}

export default function ImageFigureNodeView({
  node,
  updateAttributes,
  deleteNode,
  selected,
}: Props) {
  const {
    src = "",
    alt = null,
    title = null,
    caption = "",
    width = null,
    align = "center",
    layout = "normal",
    rounded = true,
    border = true,
    shadow = false,
  } = node.attrs as Partial<ImageFigureAttributes>;

  const setAttr = (patch: Partial<ImageFigureAttributes>) => {
    updateAttributes(patch as Record<string, unknown>);
  };

  const [tempWidth, setTempWidth] = useState<number | null>(null);
  const [isResizing, setIsResizing] = useState(false);
  const [captionValue, setCaptionValue] = useState(caption || "");
  const [captionEditing, setCaptionEditing] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const startXRef = useRef(0);
  const startWidthRef = useRef(0);
  const imgRef = useRef<HTMLImageElement>(null);
  const captionInputRef = useRef<HTMLTextAreaElement>(null);

  const displayWidth = tempWidth ?? width;
  const isFloat = layout === "float-left" || layout === "float-right";

  // ── resize logic ──
  const handleResizeStart = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const img = imgRef.current;
      if (!img) return;

      startXRef.current = e.clientX;
      startWidthRef.current = img.getBoundingClientRect().width;
      setIsResizing(true);
    },
    []
  );

  useEffect(() => {
    if (!isResizing) return;

    const container = containerRef.current;
    const maxWidth = container
      ? container.getBoundingClientRect().width
      : window.innerWidth;

    const handleMouseMove = (e: MouseEvent) => {
      const delta = e.clientX - startXRef.current;
      const newWidth = Math.max(120, Math.min(maxWidth, startWidthRef.current + delta));
      setTempWidth(Math.round(newWidth));
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      if (tempWidth !== null) {
        updateAttributes({ width: tempWidth } as Record<string, unknown>);
        setTempWidth(null);
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing, tempWidth, updateAttributes]);

  // ── caption logic ──
  const handleCaptionChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setCaptionValue(e.target.value);
    },
    []
  );

  const handleCaptionBlur = useCallback(() => {
    setCaptionEditing(false);
    updateAttributes({ caption: captionValue } as Record<string, unknown>);
  }, [captionValue, updateAttributes]);

  const handleCaptionKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        setCaptionValue(caption || "");
        setCaptionEditing(false);
      }
      // Enter in caption should not create new paragraph — just blur
      if (e.key === "Enter") {
        e.preventDefault();
        (e.target as HTMLTextAreaElement).blur();
      }
    },
    [caption]
  );

  // sync external caption changes
  useEffect(() => {
    setCaptionValue(caption || "");
  }, [caption]);

  const imgClasses = [
    "block max-w-full h-auto",
    rounded && "rounded-lg",
    border && "border border-[var(--color-border)]",
    shadow && "shadow-lg",
    isResizing && "select-none pointer-events-none",
  ]
    .filter(Boolean)
    .join(" ");

  const figureClasses = [
    "m-0 relative",
    selected && "ring-2 ring-indigo-500 ring-offset-2 ring-offset-[var(--color-surface)] rounded-lg",
    isFloat ? "" : getAlignClass(align, layout),
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <NodeViewWrapper
      className={[
        `relative group`,
        layoutClasses[layout] || "",
        floatLayoutClasses[layout] || "",
        !isFloat && getAlignClass(align, layout),
      ]
        .filter(Boolean)
        .join(" ")}
      data-type="image-figure-wrapper"
      data-drag-handle
    >
      <div ref={containerRef} className={figureClasses}>
        {/* ── image + resize ── */}
        <div className="relative inline-block">
          <img
            ref={imgRef}
            src={src}
            alt={alt || ""}
            title={title || ""}
            className={imgClasses}
            style={
              displayWidth && !isFloat
                ? { width: displayWidth }
                : isFloat
                ? { width: "100%" }
                : undefined
            }
            draggable={false}
          />

          {/* selected overlay */}
          {selected && (
            <div className="absolute inset-0 bg-indigo-500/[0.06] rounded-lg pointer-events-none" />
          )}

          {/* resize handle (right edge) — only if not float */}
          {selected && !isFloat && (
            <>
              {/* bottom-right corner handle */}
              <div
                className="absolute bottom-1 right-1 w-4 h-4 bg-indigo-600 border-2 border-white rounded-sm cursor-se-resize z-10 shadow-md hover:scale-110 transition-transform"
                onMouseDown={handleResizeStart}
                title="拖拽调整宽度"
              />
              {/* right edge strip */}
              <div
                className="absolute top-0 right-0 bottom-0 w-1.5 cursor-col-resize z-10 opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity"
                onMouseDown={handleResizeStart}
              >
                <div className="h-full w-full bg-indigo-400/40 rounded-full" />
              </div>
            </>
          )}
        </div>

        {/* ── caption ── */}
        {captionEditing ? (
          <textarea
            ref={captionInputRef}
            value={captionValue}
            onChange={handleCaptionChange}
            onBlur={handleCaptionBlur}
            onKeyDown={handleCaptionKeyDown}
            placeholder="添加图注..."
            className="w-full text-center text-sm text-[var(--color-text-tertiary)] italic mt-2 bg-transparent border-none outline-none resize-none overflow-hidden"
            rows={1}
            autoFocus
          />
        ) : (
          <figcaption
            onClick={() => setCaptionEditing(true)}
            className={[
              "text-center text-sm mt-2 italic cursor-text",
              caption
                ? "text-[var(--color-text-tertiary)]"
                : "text-[var(--color-text-muted)]",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {caption || "添加图注..."}
          </figcaption>
        )}

        {/* ── floating toolbar ── */}
        {selected && (
          <div
            className="absolute -top-11 left-1/2 -translate-x-1/2 flex items-center gap-px bg-[#1e293b] rounded-lg shadow-xl px-1 py-1 z-50 whitespace-nowrap"
            onMouseDown={(e) => e.preventDefault()}
          >
            <button
              onClick={() => updateAttributes({ align: "left" })}
              className={`p-1.5 rounded transition-colors ${
                align === "left"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-700"
              }`}
              title="左对齐"
            >
              <AlignLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => updateAttributes({ align: "center" })}
              className={`p-1.5 rounded transition-colors ${
                align === "center"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-700"
              }`}
              title="居中"
            >
              <AlignCenter className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => updateAttributes({ align: "right" })}
              className={`p-1.5 rounded transition-colors ${
                align === "right"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-700"
              }`}
              title="右对齐"
            >
              <AlignRight className="w-3.5 h-3.5" />
            </button>
            <div className="w-px h-5 bg-slate-600 mx-0.5" />
            <button
              onClick={() =>
                updateAttributes({ layout: layout === "wide" ? "normal" : "wide" })
              }
              className={`p-1.5 rounded transition-colors ${
                layout === "wide"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-700"
              }`}
              title="宽图"
            >
              <Columns2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() =>
                updateAttributes({ layout: layout === "full" ? "normal" : "full" })
              }
              className={`p-1.5 rounded transition-colors ${
                layout === "full"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-700"
              }`}
              title="全宽"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <div className="w-px h-5 bg-slate-600 mx-0.5" />
            <button
              onClick={() => {
                const url = window.prompt("输入新的图片 URL:");
                if (url?.trim()) updateAttributes({ src: url.trim() });
              }}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition-colors"
              title="替换图片"
            >
              <ImageIcon className="w-3.5 h-3.5" />
            </button>
            <div className="w-px h-5 bg-slate-600 mx-0.5" />
            <button
              onClick={deleteNode}
              className="p-1.5 text-red-400 hover:text-white hover:bg-red-600 rounded transition-colors"
              title="删除图片"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* resize indicator */}
        {isResizing && displayWidth && (
          <div className="absolute top-2 right-2 bg-indigo-600 text-white text-[11px] px-2 py-0.5 rounded-full shadow-md pointer-events-none z-10">
            {displayWidth}px
          </div>
        )}
      </div>
    </NodeViewWrapper>
  );
}