import { getNoteById, getSubjectById, getTopicById, getAllTags, getTagsByNote, getAllSubjects, getTopicsBySubject, getLinkedNotes } from "@/db/queries";
import { notFound } from "next/navigation";
import NoteEditClient from "@/components/notes/NoteEditClient";

export default async function NoteEditPage({ params }: { params: Promise<{ noteId: string }> }) {
  const { noteId } = await params;
  const note = getNoteById(noteId);
  if (!note) notFound();

  const subjects = getAllSubjects();
  const subject = getSubjectById(note.subjectId) || null;
  const topic = getTopicById(note.topicId) || null;
  const allTags = getAllTags();
  const noteTags = getTagsByNote(noteId);
  const linkedNotes = getLinkedNotes(noteId);
  const topics = getTopicsBySubject(note.subjectId);

  return (
    <NoteEditClient
      note={note}
      subjects={subjects}
      currentSubject={subject}
      currentTopic={topic}
      allTags={allTags}
      noteTags={noteTags}
      linkedNotes={linkedNotes}
      availableTopics={topics}
    />
  );
}
