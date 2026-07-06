import Link from "next/link";
import { getSubjectById, getTopicsBySubject, getNotesByTopic } from "@/db/queries";
import { notFound } from "next/navigation";
import { Plus, ArrowLeft, ChevronRight } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default async function SubjectDetailPage({ params }: { params: Promise<{ subjectId: string }> }) {
  const { subjectId } = await params;
  const subject = getSubjectById(subjectId);
  if (!subject) notFound();

  const topicList = getTopicsBySubject(subjectId);
  const topicsWithNotes = topicList.map(t => ({
    ...t,
    notes: getNotesByTopic(t.id),
  }));

  return (
    <div className="min-h-screen bg-[var(--color-surface-secondary)]">
      <header className="bg-[var(--color-surface)] border-b border-[var(--color-border)]">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <Link href="/" className="text-sm text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] flex items-center gap-1 mb-2">
            <ArrowLeft className="w-4 h-4" /> 返回首页
          </Link>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl"
                style={{ backgroundColor: subject.color + "15" }}
              >
                {subject.icon}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">{subject.title}</h1>
                {subject.description && (
                  <p className="text-[var(--color-text-tertiary)] mt-1">{subject.description}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href={`/notes/create?subjectId=${subjectId}`}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                新建知识点
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Create topic button */}
        <div className="mb-6">
          <Link
            href={`/subjects/create-topic?subjectId=${subjectId}`}
            className="text-sm text-indigo-600 hover:text-indigo-700"
          >
            <Plus className="w-4 h-4 inline mr-1" />
            新建主题
          </Link>
        </div>

        {topicsWithNotes.length === 0 ? (
          <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-16 text-center">
            <span className="text-5xl mb-4 block">📂</span>
            <h2 className="text-xl font-semibold text-[var(--color-text-primary)] mb-2">还没有主题</h2>
            <p className="text-[var(--color-text-tertiary)] mb-6">在 {subject.title} 下创建第一个主题</p>
            <Link
              href={`/subjects/create-topic?subjectId=${subjectId}`}
              className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              创建主题
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {topicsWithNotes.map((topic) => (
              <div key={topic.id} className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] overflow-hidden">
                <div className="p-4 border-b border-[var(--color-border-light)]">
                  <div className="flex items-center justify-between">
                    <Link
                      href={`/s/${subjectId}/t/${topic.id}`}
                      className="flex items-center gap-2 group"
                    >
                      <h2 className="text-lg font-semibold text-[var(--color-text-primary)] group-hover:text-indigo-600 transition-colors">
                        {topic.title}
                      </h2>
                      <ChevronRight className="w-4 h-4 text-[var(--color-text-muted)] group-hover:text-indigo-400" />
                    </Link>
                    <span className="text-xs text-[var(--color-text-tertiary)]">{topic.notes.length} 个知识点</span>
                  </div>
                  {topic.description && (
                    <p className="text-sm text-[var(--color-text-tertiary)] mt-1">{topic.description}</p>
                  )}
                </div>
                {topic.notes.length > 0 && (
                  <div className="divide-y divide-[var(--color-border-light)]">
                    {topic.notes.map((note) => (
                      <Link
                        key={note.id}
                        href={`/n/${note.id}`}
                        className="flex items-center justify-between px-4 py-3 hover:bg-[var(--color-surface-tertiary)] transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 flex-shrink-0" />
                          <span className="text-sm text-[var(--color-text-secondary)] truncate">{note.title}</span>
                        </div>
                        <span className="text-xs text-[var(--color-text-tertiary)] flex-shrink-0 ml-4">{formatDate(note.updatedAt)}</span>
                      </Link>
                    ))}
                  </div>
                )}
                {topic.notes.length === 0 && (
                  <div className="px-4 py-6 text-center">
                    <Link
                      href={`/notes/create?subjectId=${subjectId}&topicId=${topic.id}`}
                      className="text-sm text-indigo-500 hover:text-indigo-700"
                    >
                      + 添加第一个知识点
                    </Link>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}