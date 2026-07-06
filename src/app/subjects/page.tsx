import Link from "next/link";
import { getAllSubjects, getTopicsBySubject, getNotesByTopic } from "@/db/queries";
import { Plus, ArrowLeft } from "lucide-react";

export default function SubjectsPage() {
  const subjects = getAllSubjects();

  const subjectsWithCounts = subjects.map(s => {
    const sTopics = getTopicsBySubject(s.id);
    let totalNotes = 0;
    sTopics.forEach(t => {
      totalNotes += getNotesByTopic(t.id).length;
    });
    return { ...s, topicCount: sTopics.length, noteCount: totalNotes };
  });

  return (
    <div className="min-h-screen bg-[var(--color-surface-secondary)]">
      <header className="bg-[var(--color-surface)] border-b border-[var(--color-border)]">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <Link href="/" className="text-sm text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] flex items-center gap-1 mb-2">
                <ArrowLeft className="w-4 h-4" /> 返回首页
              </Link>
              <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">学科管理</h1>
              <p className="text-[var(--color-text-tertiary)] mt-1">管理你的学科分类</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {subjectsWithCounts.length === 0 ? (
          <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-16 text-center">
            <span className="text-5xl mb-4 block">📚</span>
            <h2 className="text-xl font-semibold text-[var(--color-text-primary)] mb-2">还没有学科</h2>
            <p className="text-[var(--color-text-tertiary)] mb-6">创建第一个学科，开始系统化整理你的知识</p>
            <Link
              href="/subjects/create"
              className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              创建学科
            </Link>
          </div>
        ) : (
          <>
            <div className="flex justify-end mb-6">
              <Link
                href="/subjects/create"
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                新建学科
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subjectsWithCounts.map((subject) => (
                <Link
                  key={subject.id}
                  href={`/s/${subject.id}`}
                  className="group bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-6 hover:shadow-md hover:border-indigo-200 transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl flex-shrink-0"
                      style={{ backgroundColor: subject.color + "15" }}
                    >
                      {subject.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-[var(--color-text-primary)] group-hover:text-indigo-600 transition-colors">
                        {subject.title}
                      </h3>
                      {subject.description && (
                        <p className="text-sm text-[var(--color-text-tertiary)] mt-1">{subject.description}</p>
                      )}
                      <div className="flex items-center gap-4 mt-3 text-xs text-[var(--color-text-tertiary)]">
                        <span>{subject.topicCount} 主题</span>
                        <span>{subject.noteCount} 知识点</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}