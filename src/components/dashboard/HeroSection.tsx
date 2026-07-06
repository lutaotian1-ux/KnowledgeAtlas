import Link from "next/link";
import { Plus, BookOpen, FolderTree, FileText, Upload } from "lucide-react";

export default function HeroSection({ hasData }: { hasData: boolean }) {
  if (hasData) return null;

  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-blue-800 p-8 sm:p-12">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
      <div className="absolute top-1/2 right-1/4 w-2 h-2 bg-white/20 rounded-full" />
      <div className="absolute top-1/3 right-1/3 w-1.5 h-1.5 bg-white/15 rounded-full" />
      <div className="absolute bottom-1/3 left-1/4 w-1 h-1 bg-white/20 rounded-full" />

      <div className="relative">
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight">
          构建你的个人学科知识网络
        </h2>
        <p className="mt-3 text-indigo-100 text-sm sm:text-base max-w-2xl leading-relaxed">
          用 Wiki 的方式管理课程、项目、论文、公式和代码知识。
          <br className="hidden sm:block" />
          结构化学科 — 主题 — 知识点，构建属于你的知识体系。
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/subjects/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-indigo-700 text-sm font-semibold rounded-xl hover:bg-indigo-50 shadow-lg hover:shadow-xl transition-all"
          >
            <BookOpen className="w-4 h-4" />
            新建学科
          </Link>
          <Link
            href="/subjects/create-topic"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/15 text-white text-sm font-medium rounded-xl hover:bg-white/25 backdrop-blur-sm transition-all"
          >
            <FolderTree className="w-4 h-4" />
            新建主题
          </Link>
          <Link
            href="/notes/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/15 text-white text-sm font-medium rounded-xl hover:bg-white/25 backdrop-blur-sm transition-all"
          >
            <FileText className="w-4 h-4" />
            新建知识点
          </Link>
        </div>
      </div>
    </section>
  );
}