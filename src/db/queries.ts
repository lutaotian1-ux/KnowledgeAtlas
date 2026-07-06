import { db } from "./index";
import { subjects, topics, notes, tags, noteTags, noteLinks, noteRevisions, assets, settings } from "./schema";
import { eq, like, and, desc, asc, inArray, sql } from "drizzle-orm";
import { generateId, slugify, now } from "../lib/utils";

// === Subjects ===
export function getAllSubjects() {
  return db.select().from(subjects).orderBy(asc(subjects.orderIndex)).all();
}

export function getSubjectById(id: string) {
  return db.select().from(subjects).where(eq(subjects.id, id)).get();
}

export function createSubject(data: { title: string; description?: string; icon?: string; color?: string }) {
  const id = generateId();
  const slug = slugify(data.title);
  const timestamp = now();
  db.insert(subjects).values({
    id,
    title: data.title,
    slug,
    description: data.description || "",
    icon: data.icon || "📚",
    color: data.color || "#4F46E5",
    orderIndex: 0,
    createdAt: timestamp,
    updatedAt: timestamp,
  }).run();
  return getSubjectById(id);
}

export function updateSubject(id: string, data: { title?: string; description?: string; icon?: string; color?: string }) {
  const updateData: any = { updatedAt: now() };
  if (data.title !== undefined) { updateData.title = data.title; updateData.slug = slugify(data.title); }
  if (data.description !== undefined) updateData.description = data.description;
  if (data.icon !== undefined) updateData.icon = data.icon;
  if (data.color !== undefined) updateData.color = data.color;
  db.update(subjects).set(updateData).where(eq(subjects.id, id)).run();
  return getSubjectById(id);
}

export function deleteSubject(id: string) {
  db.delete(subjects).where(eq(subjects.id, id)).run();
}

// === Topics ===
export function getTopicsBySubject(subjectId: string) {
  return db.select().from(topics).where(eq(topics.subjectId, subjectId)).orderBy(asc(topics.orderIndex)).all();
}

export function getTopicById(id: string) {
  return db.select().from(topics).where(eq(topics.id, id)).get();
}

export function createTopic(data: { subjectId: string; title: string; description?: string }) {
  const id = generateId();
  const slug = slugify(data.title);
  const timestamp = now();
  db.insert(topics).values({
    id,
    subjectId: data.subjectId,
    title: data.title,
    slug,
    description: data.description || "",
    orderIndex: 0,
    createdAt: timestamp,
    updatedAt: timestamp,
  }).run();
  db.update(subjects).set({ updatedAt: now() }).where(eq(subjects.id, data.subjectId)).run();
  return getTopicById(id);
}

export function updateTopic(id: string, data: { title?: string; description?: string }) {
  const updateData: any = { updatedAt: now() };
  if (data.title !== undefined) { updateData.title = data.title; updateData.slug = slugify(data.title); }
  if (data.description !== undefined) updateData.description = data.description;
  db.update(topics).set(updateData).where(eq(topics.id, id)).run();
  return getTopicById(id);
}

export function deleteTopic(id: string) {
  db.delete(topics).where(eq(topics.id, id)).run();
}

// === Notes ===
export function getNotesByTopic(topicId: string) {
  return db.select().from(notes).where(and(eq(notes.topicId, topicId), eq(notes.isArchived, 0))).orderBy(desc(notes.updatedAt)).all();
}

export function getNoteById(id: string) {
  return db.select().from(notes).where(eq(notes.id, id)).get();
}

export function getAllNotes() {
  return db.select().from(notes).where(eq(notes.isArchived, 0)).orderBy(desc(notes.updatedAt)).all();
}

export function getRecentNotes(limit: number = 10) {
  return db.select().from(notes).where(eq(notes.isArchived, 0)).orderBy(desc(notes.updatedAt)).limit(limit).all();
}

export function getFavoriteNotes() {
  return db.select().from(notes).where(and(eq(notes.isFavorite, 1), eq(notes.isArchived, 0))).orderBy(desc(notes.updatedAt)).all();
}

export function createNote(data: { subjectId: string; topicId: string; title: string; content?: string; contentJson?: string; summary?: string }) {
  return db.transaction((tx) => {
    const id = generateId();
    const slug = slugify(data.title);
    const timestamp = now();

    // 插入笔记记录
    tx.insert(notes).values({
      id,
      subjectId: data.subjectId,
      topicId: data.topicId,
      title: data.title,
      slug,
      content: data.content || "",
      contentJson: data.contentJson || null,
      summary: data.summary || "",
      orderIndex: 0,
      isFavorite: 0,
      isArchived: 0,
      createdAt: timestamp,
      updatedAt: timestamp,
    }).run();

    // 保存初始版本历史
    tx.insert(noteRevisions).values({
      id: generateId(),
      noteId: id,
      title: data.title,
      content: data.content || "",
      createdAt: timestamp,
    }).run();

    // 更新父级时间戳
    tx.update(topics).set({ updatedAt: now() }).where(eq(topics.id, data.topicId)).run();
    tx.update(subjects).set({ updatedAt: now() }).where(eq(subjects.id, data.subjectId)).run();

    // 在事务内查询新创建的笔记
    return tx.select().from(notes).where(eq(notes.id, id)).get();
  });
}

export function updateNote(id: string, data: { title?: string; content?: string; contentJson?: string; summary?: string; isFavorite?: number }) {
  const oldNote = getNoteById(id);
  const updateData: any = { updatedAt: now() };
  if (data.title !== undefined) { updateData.title = data.title; updateData.slug = slugify(data.title); }
  if (data.content !== undefined) updateData.content = data.content;
  if (data.contentJson !== undefined) updateData.contentJson = data.contentJson;
  if (data.summary !== undefined) updateData.summary = data.summary;
  if (data.isFavorite !== undefined) updateData.isFavorite = data.isFavorite;
  db.update(notes).set(updateData).where(eq(notes.id, id)).run();
  // Save revision if content changed
  if (data.content !== undefined && data.content !== oldNote?.content) {
    db.insert(noteRevisions).values({ id: generateId(), noteId: id, title: data.title || oldNote?.title || "", content: data.content, createdAt: now() }).run();
  }
  return getNoteById(id);
}

export function deleteNote(id: string) {
  db.delete(notes).where(eq(notes.id, id)).run();
}

export function toggleFavorite(id: string) {
  const note = getNoteById(id);
  if (note) {
    db.update(notes).set({ isFavorite: note.isFavorite ? 0 : 1, updatedAt: now() }).where(eq(notes.id, id)).run();
  }
  return getNoteById(id);
}

// === Tags ===
export function getAllTags() {
  return db.select().from(tags).all();
}

export function getTagsByNote(noteId: string) {
  return db.select({
    id: tags.id,
    name: tags.name,
    color: tags.color,
  }).from(noteTags).innerJoin(tags, eq(noteTags.tagId, tags.id)).where(eq(noteTags.noteId, noteId)).all();
}

export function createTag(name: string, color?: string) {
  const existing = db.select().from(tags).where(eq(tags.name, name)).get();
  if (existing) return existing;
  const id = generateId();
  db.insert(tags).values({ id, name, color: color || "#6B7280", createdAt: now() }).run();
  return db.select().from(tags).where(eq(tags.id, id)).get();
}

export function addTagToNote(noteId: string, tagId: string) {
  db.insert(noteTags).values({ noteId, tagId }).run();
}

export function removeTagFromNote(noteId: string, tagId: string) {
  db.delete(noteTags).where(and(eq(noteTags.noteId, noteId), eq(noteTags.tagId, tagId))).run();
}

// === Note Links ===
export function getNoteLinks(noteId: string) {
  return db.select({
    id: noteLinks.id,
    sourceNoteId: noteLinks.sourceNoteId,
    targetNoteId: noteLinks.targetNoteId,
    relationType: noteLinks.relationType,
    createdAt: noteLinks.createdAt,
  }).from(noteLinks).where(
    sql`${noteLinks.sourceNoteId} = ${noteId} OR ${noteLinks.targetNoteId} = ${noteId}`
  ).all();
}

export function getLinkedNotes(noteId: string) {
  const links = getNoteLinks(noteId);
  const linkedIds = links.map(l => l.sourceNoteId === noteId ? l.targetNoteId : l.sourceNoteId);
  if (linkedIds.length === 0) return [];
  return db.select().from(notes).where(inArray(notes.id, linkedIds)).all();
}

export function addNoteLink(sourceNoteId: string, targetNoteId: string) {
  const existing = db.select().from(noteLinks).where(
    and(eq(noteLinks.sourceNoteId, sourceNoteId), eq(noteLinks.targetNoteId, targetNoteId))
  ).get();
  if (existing) return existing;
  const id = generateId();
  db.insert(noteLinks).values({ id, sourceNoteId, targetNoteId, relationType: "related", createdAt: now() }).run();
  return db.select().from(noteLinks).where(eq(noteLinks.id, id)).get();
}

export function removeNoteLink(linkId: string) {
  db.delete(noteLinks).where(eq(noteLinks.id, linkId)).run();
}

// === Search ===
export function searchNotes(query: string) {
  if (!query.trim()) return [];
  const searchTerm = `%${query}%`;
  return db.select().from(notes)
    .where(and(
      sql`(${notes.title} LIKE ${searchTerm} OR ${notes.content} LIKE ${searchTerm} OR ${notes.summary} LIKE ${searchTerm})`,
      eq(notes.isArchived, 0)
    ))
    .orderBy(desc(notes.updatedAt))
    .limit(50)
    .all();
}

// === Stats ===
export function getStats() {
  const subjectCount = db.select({ count: sql<number>`count(*)` }).from(subjects).get()?.count || 0;
  const topicCount = db.select({ count: sql<number>`count(*)` }).from(topics).get()?.count || 0;
  const noteCount = db.select({ count: sql<number>`count(*)` }).from(notes).get()?.count || 0;
  const tagCount = db.select({ count: sql<number>`count(*)` }).from(tags).get()?.count || 0;
  // Get latest update timestamp across all tables
  const latestSubject = db.select({ updatedAt: subjects.updatedAt }).from(subjects).orderBy(desc(subjects.updatedAt)).limit(1).get();
  const latestTopic = db.select({ updatedAt: topics.updatedAt }).from(topics).orderBy(desc(topics.updatedAt)).limit(1).get();
  const latestNote = db.select({ updatedAt: notes.updatedAt }).from(notes).orderBy(desc(notes.updatedAt)).limit(1).get();
  const timestamps = [latestSubject?.updatedAt, latestTopic?.updatedAt, latestNote?.updatedAt].filter(Boolean) as string[];
  const latestUpdate = timestamps.length > 0 ? timestamps.sort().reverse()[0] : null;
  return { subjectCount, topicCount, noteCount, tagCount, latestUpdate };
}

export function getIncompleteNotes() {
  return db.select().from(notes).where(
    and(eq(notes.isArchived, 0), sql`${notes.content} = ''`)
  ).orderBy(desc(notes.updatedAt)).all();
}

// === Assets ===
export function createAsset(data: { noteId: string; filename: string; originalName: string; mimeType: string; size: number; path: string }) {
  const id = generateId();
  db.insert(assets).values({
    id,
    noteId: data.noteId,
    filename: data.filename,
    originalName: data.originalName,
    mimeType: data.mimeType,
    size: data.size,
    path: data.path,
    createdAt: now(),
  }).run();
  return db.select().from(assets).where(eq(assets.id, id)).get();
}

export function getAssetsByNote(noteId: string) {
  return db.select().from(assets).where(eq(assets.noteId, noteId)).all();
}

export function deleteAsset(id: string) {
  const asset = db.select().from(assets).where(eq(assets.id, id)).get();
  db.delete(assets).where(eq(assets.id, id)).run();
  return asset;
}

// === Backup/Export ===
export function exportAllData() {
  const allSubjects = getAllSubjects();
  const allTopics = db.select().from(topics).all();
  const allNotes = db.select().from(notes).all();
  const allTags = db.select().from(tags).all();
  const allNoteTags = db.select().from(noteTags).all();
  const allNoteLinks = db.select().from(noteLinks).all();
  return {
    version: "1.0.0",
    exportedAt: now(),
    subjects: allSubjects,
    topics: allTopics,
    notes: allNotes,
    tags: allTags,
    noteTags: allNoteTags,
    noteLinks: allNoteLinks,
  };
}

export function importAllData(data: any) {
  // Clear existing data
  db.delete(noteTags).run();
  db.delete(noteLinks).run();
  db.delete(noteRevisions).run();
  db.delete(assets).run();
  db.delete(notes).run();
  db.delete(topics).run();
  db.delete(subjects).run();
  db.delete(tags).run();
  
  if (data.subjects) db.insert(subjects).values(data.subjects).run();
  if (data.topics) db.insert(topics).values(data.topics).run();
  if (data.notes) db.insert(notes).values(data.notes).run();
  if (data.tags) db.insert(tags).values(data.tags).run();
  if (data.noteTags) db.insert(noteTags).values(data.noteTags).run();
  if (data.noteLinks) db.insert(noteLinks).values(data.noteLinks).run();
}

// === Settings ===
export function getSetting(key: string) {
  const s = db.select().from(settings).where(eq(settings.key, key)).get();
  return s?.value || null;
}

export function setSetting(key: string, value: string) {
  const existing = db.select().from(settings).where(eq(settings.key, key)).get();
  if (existing) {
    db.update(settings).set({ value, updatedAt: now() }).where(eq(settings.key, key)).run();
  } else {
    db.insert(settings).values({ key, value, updatedAt: now() }).run();
  }
}