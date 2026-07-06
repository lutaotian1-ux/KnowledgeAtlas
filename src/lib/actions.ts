"use server";

import { createSubject as dbCreateSubject, createTopic as dbCreateTopic, createNote as dbCreateNote, updateNote as dbUpdateNote, deleteNote as dbDeleteNote, toggleFavorite as dbToggleFavorite, createTag as dbCreateTag, addTagToNote as dbAddTagToNote, removeTagFromNote as dbRemoveTagFromNote, addNoteLink as dbAddNoteLink, removeNoteLink as dbRemoveNoteLink, deleteSubject as dbDeleteSubject, deleteTopic as dbDeleteTopic, updateSubject as dbUpdateSubject, updateTopic as dbUpdateTopic, exportAllData as dbExportAllData, importAllData as dbImportAllData } from "@/db/queries";
import { revalidatePath } from "next/cache";

export async function createSubjectAction(formData: FormData) {
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const icon = formData.get("icon") as string;
  const color = formData.get("color") as string;
  const subject = dbCreateSubject({ title, description, icon, color });
  revalidatePath("/");
  revalidatePath("/subjects");
  return subject;
}

export async function createSubjectJsonAction(data: { title: string; description?: string; icon?: string; color?: string }) {
  const subject = dbCreateSubject(data);
  revalidatePath("/");
  revalidatePath("/subjects");
  return subject;
}

export async function createTopicAction(formData: FormData) {
  const subjectId = formData.get("subjectId") as string;
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const topic = dbCreateTopic({ subjectId, title, description });
  revalidatePath(`/s/${subjectId}`);
  return topic;
}

export async function createTopicJsonAction(data: { subjectId: string; title: string; description?: string }) {
  const topic = dbCreateTopic(data);
  revalidatePath(`/s/${data.subjectId}`);
  return topic;
}

export async function createNoteJsonAction(data: { subjectId: string; topicId: string; title: string; content?: string }) {
  const note = dbCreateNote(data);
  revalidatePath(`/s/${data.subjectId}`);
  revalidatePath(`/s/${data.subjectId}/t/${data.topicId}`);
  return note;
}

export async function updateNoteJsonAction(id: string, data: { title?: string; content?: string; summary?: string; isFavorite?: number }) {
  const note = dbUpdateNote(id, data);
  revalidatePath(`/n/${id}`);
  return note;
}

export async function deleteNoteJsonAction(id: string) {
  dbDeleteNote(id);
  revalidatePath("/");
}

export async function toggleFavoriteJsonAction(id: string) {
  const note = dbToggleFavorite(id);
  revalidatePath(`/n/${id}`);
  return note;
}

export async function deleteSubjectJsonAction(id: string) {
  dbDeleteSubject(id);
  revalidatePath("/");
  revalidatePath("/subjects");
}

export async function deleteTopicJsonAction(id: string, subjectId: string) {
  dbDeleteTopic(id);
  revalidatePath(`/s/${subjectId}`);
}

export async function addTagAction(noteId: string, tagName: string) {
  const tag = dbCreateTag(tagName);
  if (tag) {
    dbAddTagToNote(noteId, tag.id);
  }
  revalidatePath(`/n/${noteId}`);
  revalidatePath(`/n/${noteId}/edit`);
}

export async function removeTagAction(noteId: string, tagId: string) {
  dbRemoveTagFromNote(noteId, tagId);
  revalidatePath(`/n/${noteId}`);
  revalidatePath(`/n/${noteId}/edit`);
}

export async function addNoteLinkAction(sourceNoteId: string, targetNoteId: string) {
  dbAddNoteLink(sourceNoteId, targetNoteId);
  revalidatePath(`/n/${sourceNoteId}`);
  revalidatePath(`/n/${sourceNoteId}/edit`);
}

export async function removeNoteLinkAction(linkId: string, noteId: string) {
  dbRemoveNoteLink(linkId);
  revalidatePath(`/n/${noteId}`);
  revalidatePath(`/n/${noteId}/edit`);
}

export async function exportAllDataAction() {
  return dbExportAllData();
}

export async function importAllDataAction(data: any) {
  dbImportAllData(data);
  revalidatePath("/");
}