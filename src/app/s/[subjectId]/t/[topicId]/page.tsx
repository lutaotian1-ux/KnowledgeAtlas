import Link from "next/link";
import { getTopicById, getSubjectById, getNotesByTopic } from "@/db/queries";
import { notFound } from "next/navigation";
import { Plus, ArrowLeft, Star, ChevronRight } from "lucide-react";
import { formatDate, truncate } from "@/lib/utils";

export default async function TopicDetailPage({ params }: { params: Promise<{ subjectId: string; topicId: string }> }) {
  const { subjectId, topicId } = await params;
  const topic = getTopicById(topicId);
  const subject = getSubjectById(subjectId);
  if (!topic || !subject) notFound();

  const noteList = getNotesByTopic(topicId);

  return (
    <div className="min-h-screen bg-[var(--color-surface-secondary)]">
      <header className="bg-[var(--color-surface)] border-b border-[var(--color-border)]">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <Link href={`/s/${subjectId}`} className="text-sm text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] flex items-center gap-1 mb-2">
            <ArrowLeft className="w-4 h-4" /> 返回 {subject.title}
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-[var(--color-text-tertiary)] mb-1">{subject.icon} {subject.title}</div>
              <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">{topic.title}</h1>
              {topic.description && (
                <p className="text-[var(--color-text-tertiary)] mt-1">{topic.description}</p>
              )}
            </div>
            <Link
              href={`/notes/create?subjectId=${subjectId}&topicId=${topicId}`}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              新建知识点
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {noteList.length === 0 ? (
          <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-16 text-center">
            <span className="text-5xl mb-4 block">📝</span>
            <h2 className="text-xl font-semibold text-[var(--color-text-primary)] mb-2">还没有知识点</h2>
            <p className="text-[var(--color-text-tertiary)] mb-6">在 {topic.title} 下创建第一个知识点</p>
            <Link
              href={`/notes/create?subjectId=${subjectId}&topicId=${topicId}`}
              className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              创建知识点
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {noteList.map((note) => (
              <Link
                key={note.id}
                href={`/n/${note.id}`}
                className="block bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-5 hover:shadow-md hover:border-indigo-200 transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">{note.title}</h2>
                      {note.isFavorite === 1 && (
                        <Star className="w-4 h-4 text-amber-500 fill-amber-500 flex-shrink-0" />
                      )}
                    </div>
                    {note.summary && (
                      <p className="text-sm text-[var(--color-text-tertiary)] mt-2">{truncate(note.summary, 150)}</p>
                    )}
                    <div className="flex items-center gap-4 mt-3 text-xs text-[var(--color-text-tertiary)]">
                      <span>更新于 {formatDate(note.updatedAt)}</span>
                      <span>创建于 {formatDate(note.createdAt)}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[var(--color-text-muted)] flex-shrink-0 ml-4" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}