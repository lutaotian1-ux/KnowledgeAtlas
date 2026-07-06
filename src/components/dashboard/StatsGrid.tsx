import { BookOpen, FolderTree, FileText, Tags, Clock } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Stats {
  subjectCount: number;
  topicCount: number;
  noteCount: number;
  tagCount: number;
  latestUpdate: string | null;
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
  bgColor: string;
}

function StatCard({ icon, label, value, color, bgColor }: StatCardProps) {
  return (
    <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border-light)] p-5 hover:shadow-md hover:border-[var(--color-border)] transition-all group">
      <div className="flex items-center gap-4">
        <div className={`w-11 h-11 rounded-xl ${bgColor} flex items-center justify-center group-hover:scale-110 transition-transform`}>
          <div className={color}>{icon}</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-[var(--color-text-primary)]">{value}</div>
          <div className="text-xs text-[var(--color-text-tertiary)] mt-0.5">{label}</div>
        </div>
      </div>
    </div>
  );
}

export default function StatsGrid({ stats }: { stats: Stats }) {
  const cards: StatCardProps[] = [
    {
      icon: <BookOpen className="w-5 h-5" />,
      label: "学科",
      value: stats.subjectCount,
      color: "text-indigo-600",
      bgColor: "bg-indigo-50",
    },
    {
      icon: <FolderTree className="w-5 h-5" />,
      label: "主题",
      value: stats.topicCount,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
    },
    {
      icon: <FileText className="w-5 h-5" />,
      label: "知识点",
      value: stats.noteCount,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      icon: <Tags className="w-5 h-5" />,
      label: "标签",
      value: stats.tagCount,
      color: "text-amber-600",
      bgColor: "bg-amber-50",
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider">数据概览</h2>
        {stats.latestUpdate && (
          <div className="flex items-center gap-1.5 text-xs text-[var(--color-text-tertiary)]">
            <Clock className="w-3.5 h-3.5" />
            <span>最近更新 {formatDate(stats.latestUpdate)}</span>
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>
    </div>
  );
}