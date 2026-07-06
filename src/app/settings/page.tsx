"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Download, Upload, Database } from "lucide-react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

export default function SettingsPage() {
  const [stats, setStats] = useState({ subjectCount: 0, topicCount: 0, noteCount: 0, tagCount: 0 });
  const [showImportConfirm, setShowImportConfirm] = useState(false);
  const [importData, setImportData] = useState<any>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/subjects").then(r => r.json()).then(subjects => {
      fetch("/api/backup").then(r => r.json()).then(data => {
        setStats({
          subjectCount: data.subjects?.length || 0,
          topicCount: data.topics?.length || 0,
          noteCount: data.notes?.length || 0,
          tagCount: data.tags?.length || 0,
        });
      });
    });
  }, []);

  async function handleExport() {
    const res = await fetch("/api/backup");
    const data = await res.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `knowledge-atlas-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage("✅ 数据导出成功！");
    setTimeout(() => setMessage(""), 3000);
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        setImportData(data);
        setShowImportConfirm(true);
      } catch {
        setMessage("❌ 文件格式错误，请选择有效的备份文件");
        setTimeout(() => setMessage(""), 3000);
      }
    };
    reader.readAsText(file);
  }

  async function handleImport() {
    if (importData) {
      await fetch("/api/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(importData),
      });
      setMessage("✅ 数据导入成功！页面将刷新...");
      setShowImportConfirm(false);
      setTimeout(() => { window.location.reload(); }, 1500);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--color-surface-secondary)]">
      <header className="bg-[var(--color-surface)] border-b border-[var(--color-border)]">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <Link href="/" className="text-sm text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] flex items-center gap-1 mb-2">
            <ArrowLeft className="w-4 h-4" /> 返回首页
          </Link>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">设置</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {message && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">{message}</div>
        )}

        <section className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-6">
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)] mb-4 flex items-center gap-2">
            <Database className="w-5 h-5 text-indigo-600" />
            数据统计
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "学科", value: stats.subjectCount },
              { label: "主题", value: stats.topicCount },
              { label: "知识点", value: stats.noteCount },
              { label: "标签", value: stats.tagCount },
            ].map((item) => (
              <div key={item.label} className="text-center p-3 bg-[var(--color-surface-secondary)] rounded-lg">
                <div className="text-2xl font-bold text-[var(--color-text-primary)]">{item.value}</div>
                <div className="text-xs text-[var(--color-text-tertiary)]">{item.label}</div>
              </div>
            ))}
          </div>
          <p className="text-xs text-[var(--color-text-tertiary)] mt-4">数据库位置：data/knowledge-atlas.db</p>
        </section>

        <section className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-6">
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)] mb-4 flex items-center gap-2">
            <Download className="w-5 h-5 text-indigo-600" />
            数据备份
          </h2>
          <p className="text-sm text-[var(--color-text-tertiary)] mb-4">导出全部数据为 JSON 文件，或导入之前备份的数据。</p>
          <div className="flex flex-wrap gap-3">
            <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors">
              <Download className="w-4 h-4" />导出数据
            </button>
            <label className="flex items-center gap-2 px-4 py-2 bg-[var(--color-surface-tertiary)] text-[var(--color-text-secondary)] text-sm rounded-lg hover:bg-[var(--color-border)] cursor-pointer transition-colors">
              <Upload className="w-4 h-4" />导入数据
              <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
            </label>
          </div>
        </section>

        <section className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-6">
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)] mb-4">关于</h2>
          <div className="text-sm text-[var(--color-text-tertiary)] space-y-1">
            <p>KnowledgeAtlas v1.0.0</p>
            <p>个人学科知识管理系统</p>
            <p>数据完全存储在本地，无需网络连接</p>
          </div>
        </section>
      </main>

      <ConfirmDialog
        open={showImportConfirm}
        title="导入数据"
        message="确定要导入备份数据吗？当前所有数据将被替换。建议先导出当前数据作为备份。"
        confirmLabel="导入"
        variant="danger"
        onConfirm={handleImport}
        onCancel={() => { setShowImportConfirm(false); setImportData(null); }}
      />
    </div>
  );
}