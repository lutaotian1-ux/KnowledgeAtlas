import Link from "next/link";
import { Star, FileText, ArrowRight } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Note {
  id: string;
  title: string;
  updatedAt: string;
}

export default function FavoriteNotesPanel({ notes }: { notes: Note[] }) {
  return (
    <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border-light)] overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border-light)]">
        <h3 className="text-sm font-semibold text-[var(--color-text-primary)] flex items-center gap-2">
          <Star className="w-4 h-4 text-amber-500" />
          收藏页面
        </h3>
        <span className="text-xs text-[var(--color-text-tertiary)]">{notes.length} 条</span>
      </div>
      {notes.length === 0 ? (
        <div className="p-8 text-center">
          <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center mx-auto mb-3">
            <Star className="w-5 h-5 text-amber-400" />
          </div>
          <p className="text-sm font-medium text-[var(--color-text-secondary)] mb-1">暂无收藏</p>
          <p className="text-xs text-[var(--color-text-tertiary)] mb-4">
            浏览知识点时点击星标图标即可收藏，方便快速访问
          </p>
          <Link
            href="/search"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            浏览知识库
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-[var(--color-border-light)]">
          {notes.map((note) => (
            <Link
              key={note.id}
              href={`/n/${note.id}`}
              className="flex items-center justify-between px-5 py-3 hover:bg-[var(--color-surface-tertiary)]/50 transition-colors group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500 flex-shrink-0" />
                <span className="text-sm text-[var(--color-text-secondary)] truncate group-hover:text-[var(--color-text-primary)] transition-colors">
                  {note.title}
                </span>
              </div>
              <span className="text-xs text-[var(--color-text-tertiary)] flex-shrink-0 ml-3">
                {formatDate(note.updatedAt).split(" ").slice(0, 2).join(" ")}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
