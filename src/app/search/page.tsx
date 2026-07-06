"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search as SearchIcon, ArrowLeft, ChevronRight } from "lucide-react";
import { formatDate, truncate } from "@/lib/utils";

interface NoteResult {
  id: string;
  title: string;
  content: string;
  summary: string | null;
  subjectId: string;
  topicId: string;
  updatedAt: string;
  createdAt: string;
}

interface Subject {
  id: string;
  title: string;
  icon: string;
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<NoteResult[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [filterSubjectId, setFilterSubjectId] = useState("");
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    fetch("/api/subjects")
      .then(res => res.json())
      .then(setSubjects);
  }, []);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
    let r: NoteResult[] = await res.json();
    if (filterSubjectId) {
      r = r.filter(n => n.subjectId === filterSubjectId);
    }
    setResults(r);
    setSearched(true);
  }

  function getSubjectTitle(subjectId: string): string {
    const s = subjects.find(s => s.id === subjectId);
    return s ? `${s.icon} ${s.title}` : "未知";
  }

  return (
    <div className="min-h-screen bg-[var(--color-surface-secondary)]">
      <header className="bg-[var(--color-surface)] border-b border-[var(--color-border)]">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <Link href="/" className="text-sm text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] flex items-center gap-1 mb-3">
            <ArrowLeft className="w-4 h-4" /> 返回首页
          </Link>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)] mb-4">搜索知识库</h1>
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="flex-1 relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-tertiary)]" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="搜索标题、正文或摘要..."
                className="w-full pl-10 pr-4 py-3 border border-[var(--color-border)] rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
                autoFocus
              />
            </div>
            <select
              value={filterSubjectId}
              onChange={e => setFilterSubjectId(e.target.value)}
              className="px-3 py-2 border border-[var(--color-border)] rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">全部学科</option>
              {subjects.map(s => (
                <option key={s.id} value={s.id}>{s.icon} {s.title}</option>
              ))}
            </select>
            <button
              type="submit"
              className="px-6 py-3 bg-indigo-600 text-white text-sm rounded-xl hover:bg-indigo-700 transition-colors"
            >
              搜索
            </button>
          </form>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {searched && (
          <>
            <p className="text-sm text-[var(--color-text-tertiary)] mb-4">
              找到 {results.length} 个结果{query ? ` (关键词: "${query}")` : ""}
            </p>
            {results.length === 0 ? (
              <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-16 text-center">
                <SearchIcon className="w-12 h-12 text-[var(--color-text-muted)] mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-[var(--color-text-primary)] mb-2">未找到结果</h2>
                <p className="text-[var(--color-text-tertiary)]">尝试使用不同的关键词搜索</p>
              </div>
            ) : (
              <div className="space-y-3">
                {results.map((note) => (
                  <Link
                    key={note.id}
                    href={`/n/${note.id}`}
                    className="block bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-5 hover:shadow-md hover:border-indigo-200 transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 text-xs text-[var(--color-text-tertiary)] mb-1">
                          <span>{getSubjectTitle(note.subjectId)}</span>
                        </div>
                        <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">{note.title}</h2>
                        {note.summary && (
                          <p className="text-sm text-[var(--color-text-tertiary)] mt-2">{truncate(note.summary, 200)}</p>
                        )}
                        <div className="flex items-center gap-4 mt-3 text-xs text-[var(--color-text-tertiary)]">
                          <span>更新于 {formatDate(note.updatedAt)}</span>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-[var(--color-text-muted)] flex-shrink-0 ml-4" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}

        {!searched && (
          <div className="text-center py-16">
            <SearchIcon className="w-16 h-16 text-[var(--color-text-muted)] mx-auto mb-4" />
            <h2 className="text-xl text-[var(--color-text-tertiary)]">输入关键词开始搜索</h2>
            <p className="text-sm text-[var(--color-text-muted)] mt-2">搜索支持：知识点标题、正文内容和摘要</p>
          </div>
        )}
      </main>
    </div>
  );
}