"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";
import { ImageIcon } from "lucide-react";
import ImageLightbox from "./ImageLightbox";

interface NoteMarkdownProps {
  content: string;
}

function MarkdownImage({ src, alt }: { src?: string; alt?: string }) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [loadError, setLoadError] = useState(false);

  if (!src) return null;

  if (loadError) {
    return (
      <span className="img-error">
        <ImageIcon className="w-4 h-4" />
        图片加载失败: {alt || src}
      </span>
    );
  }

  return (
    <>
      <img
        src={src}
        alt={alt || ""}
        className="max-w-full rounded-lg my-4"
        loading="lazy"
        onClick={() => setLightboxOpen(true)}
        onError={() => setLoadError(true)}
      />
      {lightboxOpen && (
        <ImageLightbox src={src} alt={alt} onClose={() => setLightboxOpen(false)} />
      )}
    </>
  );
}

export default function NoteMarkdown({ content }: NoteMarkdownProps) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkMath]}
      rehypePlugins={[rehypeKatex, rehypeHighlight]}
      components={{
        a: ({ href, children, ...props }) => {
          return (
            <a href={href} target={href?.startsWith("http") ? "_blank" : undefined} rel={href?.startsWith("http") ? "noopener noreferrer" : undefined} {...props}>
              {children}
            </a>
          );
        },
        img: ({ src, alt, ...props }) => {
          return <MarkdownImage src={src} alt={alt} />;
        },
      }}
    >
      {content}
    </ReactMarkdown>
  );
}