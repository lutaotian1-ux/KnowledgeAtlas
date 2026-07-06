"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { BookOpen, ChevronDown, ChevronRight, Plus, Search, Menu, X } from "lucide-react";

interface Subject {
  id: string;
  title: string;
  slug: string;
  icon: string;
  color: string;
}

interface Topic {
  id: string;
  subjectId: string;
  title: string;
}

interface SidebarProps {
  subjects: Subject[];
  topicsBySubject: Record<string, Topic[]>;
  recentNotes: { id: string; title: string }[];
}

export default function Sidebar({ subjects, topicsBySubject, recentNotes }: SidebarProps) {
  const pathname = usePathname();
  const [expandedSubjects, setExpandedSubjects] = useState<Record<string, boolean>>({});
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    // Auto-expand current subject
    const currentSubjectId = subjects.find(s => pathname.includes(s.id))?.id;
    if (currentSubjectId && !expandedSubjects[currentSubjectId]) {
      setExpandedSubjects(prev => ({ ...prev, [currentSubjectId]: true }));
    }
  }, [pathname, subjects]);

  const toggleSubject = (id: string) => {
    setExpandedSubjects(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const sidebarContent = (
    <div className="h-full flex flex-col">
      {/* Logo */}
      <div className="p-4 border-b border-[var(--color-border-light)]">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-lg text-[var(--color-text-primary)]">KnowledgeAtlas</span>
        </Link>
      </div>

      {/* Quick actions */}
      <div className="p-3 border-b border-[var(--color-border-light)]">
        <Link
          href="/search"
          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-tertiary)] rounded-lg transition-colors"
        >
          <Search className="w-4 h-4" />
          <span>搜索知识库...</span>
        </Link>
        <Link
          href="/notes/create"
          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors mt-1"
        >
          <Plus className="w-4 h-4" />
          <span>新建知识点</span>
        </Link>
      </div>

      {/* Navigation tree */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider mb-2 px-2">
          学科导航
        </div>
        {subjects.length === 0 ? (
          <div className="text-sm text-[var(--color-text-tertiary)] px-2 py-4 text-center">
            <Link href="/subjects" className="text-indigo-500 hover:underline">创建第一个学科</Link>
          </div>
        ) : (
          <div className="space-y-1">
            {subjects.map((subject) => {
              const isActive = pathname.includes(subject.id);
              const isExpanded = expandedSubjects[subject.id] || isActive;
              const subjectTopics = topicsBySubject[subject.id] || [];
              return (
                <div key={subject.id}>
                  <button
                    onClick={() => toggleSubject(subject.id)}
                    className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm transition-colors ${
                      isActive ? "bg-indigo-50 text-indigo-700" : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-tertiary)]"
                    }`}
                  >
                    <span className="text-base">{subject.icon}</span>
                    <span className="flex-1 text-left truncate">{subject.title}</span>
                    {subjectTopics.length > 0 && (
                      <span className="text-xs text-[var(--color-text-tertiary)]">{isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}</span>
                    )}
                  </button>
                  {isExpanded && subjectTopics.length > 0 && (
                    <div className="ml-6 mt-0.5 space-y-0.5">
                      <Link
                        href={`/s/${subject.id}`}
                        className="block px-2 py-1 text-xs text-indigo-500 hover:text-indigo-700 rounded"
                      >
                        查看全部 →
                      </Link>
                      {subjectTopics.map((topic) => (
                        <Link
                          key={topic.id}
                          href={`/s/${subject.id}/t/${topic.id}`}
                          className={`block px-2 py-1 text-xs rounded transition-colors ${
                            pathname.includes(topic.id) ? "bg-indigo-50 text-indigo-600" : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-tertiary)]"
                          }`}
                        >
                          {topic.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Recent updates */}
        {recentNotes.length > 0 && (
          <div className="mt-6">
            <div className="text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider mb-2 px-2">
              最近更新
            </div>
            <div className="space-y-0.5">
              {recentNotes.map((note) => (
                <Link
                  key={note.id}
                  href={`/n/${note.id}`}
                  className="block px-2 py-1 text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-tertiary)] rounded truncate"
                >
                  {note.title}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="fixed top-3 left-3 z-50 lg:hidden bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg p-2 shadow-sm"
      >
        {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 bg-[var(--color-overlay)] z-40 lg:hidden" onClick={() => setIsMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 z-40 h-full w-[var(--sidebar-width)] bg-[var(--color-surface)] border-r border-[var(--color-border)] transform transition-transform duration-200 ease-in-out ${
        isMobileOpen ? "translate-x-0" : "-translate-x-full"
      } lg:translate-x-0`}>
        {sidebarContent}
      </aside>
    </>
  );
}
