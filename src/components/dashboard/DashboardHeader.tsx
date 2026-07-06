"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { BookOpen, Search, Plus, Settings, ChevronDown, Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";

export default function DashboardHeader() {
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // useEffect to prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="bg-[var(--color-surface)] border-b border-[var(--color-border)] sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left: Logo & subtitle */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[var(--color-text-primary)] leading-tight">KnowledgeAtlas</h1>
              <p className="text-xs text-[var(--color-text-tertiary)] leading-tight">个人学科知识管理</p>
            </div>
          </Link>

          {/* Center: Search */}
          <div className="hidden md:flex flex-1 max-w-lg mx-8">
            <Link
              href="/search"
              className="flex items-center gap-2 w-full px-4 py-2 text-sm text-[var(--color-text-tertiary)] bg-[var(--color-surface-tertiary)] border border-[var(--color-border)] rounded-xl hover:border-indigo-300 hover:bg-[var(--color-surface)] hover:text-[var(--color-text-secondary)] transition-all group"
            >
              <Search className="w-4 h-4 text-[var(--color-text-tertiary)] group-hover:text-indigo-500 transition-colors" />
              <span>搜索知识点、公式、代码、标签...</span>
              <kbd className="ml-auto hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 text-xs text-[var(--color-text-tertiary)] bg-[var(--color-surface-secondary)] rounded">
                ⌘K
              </kbd>
            </Link>
          </div>

          {/* Right: Action buttons */}
          <div className="flex items-center gap-2">
            {/* Mobile search */}
            <Link
              href="/search"
              className="md:hidden p-2 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-tertiary)] rounded-lg transition-colors"
            >
              <Search className="w-5 h-5" />
            </Link>

            {/* Create dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowCreateMenu(!showCreateMenu)}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-blue-600 rounded-xl hover:from-indigo-700 hover:to-blue-700 shadow-sm hover:shadow-md transition-all"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">新建</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {showCreateMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowCreateMenu(false)} />
                  <div className="absolute right-0 top-full mt-1 w-48 bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] shadow-xl z-20 py-1 overflow-hidden">
                    <Link
                      href="/notes/create"
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[var(--color-text-secondary)] hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                      onClick={() => setShowCreateMenu(false)}
                    >
                      <span className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center text-xs">📝</span>
                      新建知识点
                    </Link>
                    <Link
                      href="/subjects/create"
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[var(--color-text-secondary)] hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                      onClick={() => setShowCreateMenu(false)}
                    >
                      <span className="w-6 h-6 rounded-lg bg-blue-100 flex items-center justify-center text-xs">📚</span>
                      新建学科
                    </Link>
                    <Link
                      href="/subjects/create-topic"
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[var(--color-text-secondary)] hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                      onClick={() => setShowCreateMenu(false)}
                    >
                      <span className="w-6 h-6 rounded-lg bg-emerald-100 flex items-center justify-center text-xs">📂</span>
                      新建主题
                    </Link>
                  </div>
                </>
              )}
            </div>

            {/* Theme toggle */}
            {mounted && (
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="p-2 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-tertiary)] rounded-lg transition-colors"
                aria-label="切换主题"
              >
                {theme === "dark" ? (
                  <Sun className="w-5 h-5" />
                ) : (
                  <Moon className="w-5 h-5" />
                )}
              </button>
            )}

            <Link
              href="/settings"
              className="p-2 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-tertiary)] rounded-lg transition-colors"
            >
              <Settings className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}