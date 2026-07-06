import Link from "next/link";
import { Clock, FileText, ArrowRight } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Note {
  id: string;
  title: string;
  updatedAt: string;
}

export default function RecentNotesPanel({ notes }: { notes: Note[] }) {
  return (
    <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border-light)] overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border-light)]">
        <h3 className="text-sm font-semibold text-[var(--color-text-primary)] flex items-center gap-2">
          <Clock className="w-4 h-4 text-blue-500" />
          最近更新
        </h3>
        <span className="text-xs text-[var(--color-text-tertiary)]">{notes.length} 条</span>
      </div>
      {notes.length === 0 ? (
        <div className="p-8 text-center">
          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center mx-auto mb-3">
            <Clock className="w-5 h-5 text-blue-400" />
          </div>
          <p className="text-sm font-medium text-[var(--color-text-secondary)] mb-1">暂无最近更新</p>
          <p className="text-xs text-[var(--color-text-tertiary)] mb-4">创建你的第一个知识点，它将出现在这里</p>
          <Link
            href="/notes/create"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            新建知识点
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
                <FileText className="w-4 h-4 text-[var(--color-text-muted)] group-hover:text-blue-500 transition-colors flex-shrink-0" />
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
