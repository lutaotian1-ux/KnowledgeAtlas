import Link from "next/link";
import { AlertCircle, FileText, ArrowRight, Edit } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Note {
  id: string;
  title: string;
  updatedAt: string;
}

export default function IncompleteNotesPanel({ notes }: { notes: Note[] }) {
  return (
    <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border-light)] overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border-light)]">
        <h3 className="text-sm font-semibold text-[var(--color-text-primary)] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-orange-500" />
          待完善页面
        </h3>
        <span className="text-xs text-[var(--color-text-tertiary)]">{notes.length} 条</span>
      </div>
      {notes.length === 0 ? (
        <div className="p-8 text-center">
          <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center mx-auto mb-3">
            <AlertCircle className="w-5 h-5 text-green-400" />
          </div>
          <p className="text-sm font-medium text-[var(--color-text-secondary)] mb-1">太棒了，没有待完善的页面！</p>
          <p className="text-xs text-[var(--color-text-tertiary)] mb-4">所有知识点都已完成内容编写</p>
          <Link
            href="/notes/create"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            创建更多知识点
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-[var(--color-border-light)]">
          {notes.map((note) => (
            <div
              key={note.id}
              className="flex items-center justify-between px-5 py-3 hover:bg-[var(--color-surface-tertiary)]/50 transition-colors group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <FileText className="w-4 h-4 text-orange-400 flex-shrink-0" />
                <div className="min-w-0">
                  <span className="text-sm text-[var(--color-text-secondary)] truncate block group-hover:text-[var(--color-text-primary)]">
                    {note.title}
                  </span>
                  <span className="text-xs text-[var(--color-text-tertiary)]">
                    {formatDate(note.updatedAt).split(" ").slice(0, 2).join(" ")}
                  </span>
                </div>
              </div>
              <Link
                href={`/n/${note.id}/edit`}
                className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1.5 rounded-lg transition-colors flex-shrink-0 ml-3"
              >
                <Edit className="w-3 h-3" />
                补充
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
