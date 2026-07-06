import Link from "next/link";
import { BookOpen, FolderTree, Plus, Lightbulb } from "lucide-react";

interface SubjectWithCounts {
  id: string;
  title: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  slug: string;
  topicCount: number;
  noteCount: number;
}

export default function SubjectTree({ subjects }: { subjects: SubjectWithCounts[] }) {
  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-[var(--color-text-primary)] flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-600" />
          学科知识树
        </h2>
        <Link
          href="/subjects"
          className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
        >
          管理学科 →
        </Link>
      </div>

      {subjects.length === 0 ? (
        <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border-light)] p-10 text-center">
          <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8 text-indigo-400" />
          </div>
          <h3 className="text-base font-semibold text-[var(--color-text-primary)] mb-2">还没有创建任何学科</h3>
          <p className="text-sm text-[var(--color-text-tertiary)] mb-6 max-w-sm mx-auto">
            学科是你知识体系的第一层分类。创建一个学科，然后为其添加主题和知识点。
          </p>
          <Link
            href="/subjects/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 shadow-sm hover:shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            创建第一个学科
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {subjects.map((subject) => (
            <div
              key={subject.id}
              className="group bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border-light)] p-5 hover:shadow-md hover:border-[var(--color-border)] transition-all"
            >
              <div className="flex items-start gap-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                  style={{ backgroundColor: subject.color + "15" }}
                >
                  {subject.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/s/${subject.id}`}>
                    <h3 className="font-semibold text-[var(--color-text-primary)] group-hover:text-indigo-600 transition-colors">
                      {subject.title}
                    </h3>
                  </Link>
                  {subject.description && (
                    <p className="text-sm text-[var(--color-text-tertiary)] mt-1 line-clamp-2 leading-relaxed">{subject.description}</p>
                  )}
                  <div className="flex items-center gap-3 mt-3">
                    <span className="inline-flex items-center gap-1 text-xs text-[var(--color-text-tertiary)] bg-[var(--color-surface-tertiary)] px-2 py-0.5 rounded-full">
                      <FolderTree className="w-3 h-3" />
                      {subject.topicCount} 主题
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[var(--color-text-tertiary)] bg-[var(--color-surface-tertiary)] px-2 py-0.5 rounded-full">
                      <BookOpen className="w-3 h-3" />
                      {subject.noteCount} 知识点
                    </span>
                  </div>
                </div>
              </div>

              {/* Suggested topics when no topics exist */}
              {subject.topicCount === 0 && (
                <div className="mt-4 pt-4 border-t border-[var(--color-border-light)]">
                  <p className="text-xs text-[var(--color-text-tertiary)] mb-2 flex items-center gap-1">
                    <Lightbulb className="w-3 h-3" />
                    建议创建主题
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {["光的干涉", "光的衍射", "光的偏振"].map((suggestion) => (
                      <Link
                        key={suggestion}
                        href={`/subjects/create-topic?subjectId=${subject.id}&title=${encodeURIComponent(suggestion)}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 hover:text-indigo-700 transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                        {suggestion}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Create new subject card */}
          <Link
            href="/subjects/create"
            className="bg-[var(--color-surface)] rounded-2xl border border-dashed border-[var(--color-border)] p-5 flex items-center justify-center hover:border-indigo-300 hover:bg-indigo-50/40 transition-all group"
          >
            <div className="text-center">
              <div className="w-10 h-10 bg-[var(--color-surface-tertiary)] rounded-xl flex items-center justify-center mx-auto mb-2 group-hover:bg-indigo-100 transition-colors">
                <Plus className="w-5 h-5 text-[var(--color-text-muted)] group-hover:text-indigo-500 transition-colors" />
              </div>
              <span className="text-sm font-medium text-[var(--color-text-tertiary)] group-hover:text-indigo-600 transition-colors">
                创建新学科
              </span>
            </div>
          </Link>
        </div>
      )}
    </section>
  );
}
