import {
  getAllSubjects,
  getRecentNotes,
  getFavoriteNotes,
  getStats,
  getTopicsBySubject,
  getNotesByTopic,
  getIncompleteNotes,
} from "@/db/queries";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import HeroSection from "@/components/dashboard/HeroSection";
import StatsGrid from "@/components/dashboard/StatsGrid";
import SubjectTree from "@/components/dashboard/SubjectTree";
import RecentNotesPanel from "@/components/dashboard/RecentNotesPanel";
import FavoriteNotesPanel from "@/components/dashboard/FavoriteNotesPanel";
import IncompleteNotesPanel from "@/components/dashboard/IncompleteNotesPanel";
import TemplatesSection from "@/components/dashboard/TemplatesSection";

export default function HomePage() {
  const subjects = getAllSubjects();
  const recentNotes = getRecentNotes(10);
  const favoriteNotes = getFavoriteNotes();
  const incompleteNotes = getIncompleteNotes();
  const stats = getStats();

  // Build subject-card data with topic/note counts
  const subjectsWithCounts = subjects.map((s) => {
    const sTopics = getTopicsBySubject(s.id);
    let totalNotes = 0;
    sTopics.forEach((t) => {
      const tNotes = getNotesByTopic(t.id);
      totalNotes += tNotes.length;
    });
    return { ...s, topicCount: sTopics.length, noteCount: totalNotes };
  });

  const hasData = stats.subjectCount > 0 || stats.noteCount > 0;

  return (
    <div className="min-h-screen bg-[var(--color-surface-secondary)]">
      <DashboardHeader />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {/* Hero Section - only show when empty */}
        <HeroSection hasData={hasData} />

        {/* Main content */}
        <div className={hasData ? "space-y-8" : "mt-8 space-y-8"}>
          {/* Stats Overview */}
          <StatsGrid stats={stats} />

          {/* Two-column layout: Left main + Right sidebar */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            {/* Left column */}
            <div className="lg:col-span-2 space-y-8">
              {/* Subject Tree */}
              <SubjectTree subjects={subjectsWithCounts} />

              {/* Templates */}
              <TemplatesSection />
            </div>

            {/* Right sidebar */}
            <div className="space-y-4">
              <RecentNotesPanel notes={recentNotes} />
              <FavoriteNotesPanel notes={favoriteNotes} />
              <IncompleteNotesPanel notes={incompleteNotes} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}