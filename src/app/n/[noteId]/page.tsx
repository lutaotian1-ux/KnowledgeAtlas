import Link from "next/link";
import { getNoteById, getSubjectById, getTopicById, getTagsByNote, getLinkedNotes } from "@/db/queries";
import { notFound } from "next/navigation";
import { ArrowLeft, Edit, Star, Calendar, Tag, Link as LinkIcon, BookOpen } from "lucide-react";
import { formatDate } from "@/lib/utils";
import NoteMarkdown from "@/components/notes/NoteMarkdown";

export default async function NoteDetailPage({ params }: { params: Promise<{ noteId: string }> }) {
  const { noteId } = await params;
  const note = getNoteById(noteId);
  if (!note) notFound();

  const subject = getSubjectById(note.subjectId);
  const topic = getTopicById(note.topicId);
  const tags = getTagsByNote(noteId);
  const linkedNotes = getLinkedNotes(noteId);

  return (
    <div className="min-h-screen bg-[var(--color-surface-secondary)]">
      <header className="bg-[var(--color-surface)] border-b border-[var(--color-border)]">
        <div className="max-w-4xl mx-auto px-4 py-4">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-[var(--color-text-tertiary)] mb-3">
            <Link href="/" className="hover:text-[var(--color-text-secondary)]">首页</Link>
            <span>/</span>
            {subject && (
              <>
                <Link href={`/s/${subject.id}`} className="hover:text-[var(--color-text-secondary)] flex items-center gap-1">
                  {subject.icon} {subject.title}
                </Link>
                <span>/</span>
              </>
            )}
            {topic && (
              <>
                <Link href={`/s/${note.subjectId}/t/${topic.id}`} className="hover:text-[var(--color-text-secondary)]">{topic.title}</Link>
                <span>/</span>
              </>
            )}
            <span className="text-[var(--color-text-primary)] font-medium truncate">{note.title}</span>
          </div>

          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">{note.title}</h1>
                <button
                  className={`flex-shrink-0 p-1.5 rounded-lg transition-colors ${
                    note.isFavorite ? "text-amber-500" : "text-[var(--color-text-muted)] hover:text-amber-500"
                  }`}
                >
                  <Star className={`w-5 h-5 ${note.isFavorite ? "fill-amber-500" : ""}`} />
                </button>
              </div>
              <div className="flex items-center gap-4 mt-2 text-sm text-[var(--color-text-tertiary)]">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  更新于 {formatDate(note.updatedAt)}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  创建于 {formatDate(note.createdAt)}
                </span>
              </div>
            </div>
            <Link
              href={`/n/${noteId}/edit`}
              className="flex items-center gap-2 px-4 py-2 text-sm text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors flex-shrink-0 ml-4"
            >
              <Edit className="w-4 h-4" />
              编辑
            </Link>
          </div>

          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex items-center gap-2 mt-4 flex-wrap">
              <Tag className="w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
              {tags.map((tag) => (
                <span
                  key={tag.id}
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                  style={{ backgroundColor: (tag.color || "#6B7280") + "15", color: tag.color || "#6B7280" }}
                >
                  {tag.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex gap-8">
          {/* Main content */}
          <article className="flex-1 min-w-0 bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-8">
            <div className="markdown-content">
              <NoteMarkdown content={note.content} />
            </div>
          </article>

          {/* Sidebar */}
          <aside className="w-64 flex-shrink-0 hidden lg:block">
            {/* Subject & Topic info */}
            <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-4 mb-4">
              <h3 className="text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider mb-3">所属路径</h3>
              <div className="space-y-2">
                {subject && (
                  <Link href={`/s/${subject.id}`} className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] hover:text-indigo-600">
                    <span>{subject.icon}</span>
                    <span>{subject.title}</span>
                  </Link>
                )}
                {topic && (
                  <Link href={`/s/${note.subjectId}/t/${topic.id}`} className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] hover:text-indigo-600 ml-5">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{topic.title}</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Related notes */}
            {linkedNotes.length > 0 && (
              <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-4">
                <h3 className="text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider mb-3 flex items-center gap-1">
                  <LinkIcon className="w-3 h-3" />
                  相关知识点
                </h3>
                <div className="space-y-2">
                  {linkedNotes.map((linked) => (
                    <Link
                      key={linked.id}
                      href={`/n/${linked.id}`}
                      className="block text-sm text-[var(--color-text-secondary)] hover:text-indigo-600 py-1"
                    >
                      {linked.title}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}
