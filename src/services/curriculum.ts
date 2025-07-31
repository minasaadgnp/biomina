
'use client';

import { db } from '@/lib/firebase';
import {
  collection,
  doc,
  addDoc,
  getDocs,
  deleteDoc,
  writeBatch,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';

// Data Structures
export interface Quiz {
  id: string;
  title: string;
}

export interface Lesson {
  id?: string;
  title: string;
  quizzes: Quiz[];
  createdAt?: Timestamp;
}

export interface Chapter {
  id: string;
  title: string;
  createdAt: Timestamp;
  lessons: Lesson[];
}

// --- Chapter Operations ---

export const addChapter = async (title: string): Promise<void> => {
  const chaptersRef = collection(db, 'curriculum');
  await addDoc(chaptersRef, {
    title,
    createdAt: serverTimestamp(),
  });
};

export const deleteChapter = async (chapterId: string): Promise<void> => {
    const chapterRef = doc(db, 'curriculum', chapterId);
    // Note: This deletes the chapter document, but not subcollections like lessons.
    // For a full delete, a more complex function (often a cloud function) is needed
    // to recursively delete subcollections. For now, this will remove the chapter.
    // We should also delete the subcollection of lessons.
    const lessonsRef = collection(db, 'curriculum', chapterId, 'lessons');
    const lessonsSnapshot = await getDocs(lessonsRef);
    const batch = writeBatch(db);
    lessonsSnapshot.forEach(doc => {
        batch.delete(doc.ref);
    });
    batch.delete(chapterRef);
    await batch.commit();
};


// --- Lesson Operations ---

export const addLesson = async (chapterId: string, title: string): Promise<void> => {
    const lessonsRef = collection(db, 'curriculum', chapterId, 'lessons');
    await addDoc(lessonsRef, {
        title,
        createdAt: serverTimestamp(),
        quizzes: [],
    });
};

export const deleteLesson = async (chapterId: string, lessonId: string): Promise<void> => {
    const lessonRef = doc(db, 'curriculum', chapterId, 'lessons', lessonId);
    await deleteDoc(lessonRef);
};


// --- Data Fetching ---

export const getCurriculum = async (): Promise<Chapter[]> => {
  const chaptersRef = collection(db, 'curriculum');
  const q = query(chaptersRef, orderBy('createdAt', 'asc'));
  const chapterSnapshot = await getDocs(q);
  
  const chapters: Chapter[] = [];

  for (const chapterDoc of chapterSnapshot.docs) {
      const chapterData = chapterDoc.data();
      const lessonsRef = collection(db, 'curriculum', chapterDoc.id, 'lessons');
      const lessonsQuery = query(lessonsRef, orderBy('createdAt', 'asc'));
      const lessonSnapshot = await getDocs(lessonsQuery);
      
      const lessons: Lesson[] = [];
      for (const lessonDoc of lessonSnapshot.docs) {
          const lessonData = lessonDoc.data();
          lessons.push({
              id: lessonDoc.id,
              title: lessonData.title,
              quizzes: lessonData.quizzes || [],
              createdAt: lessonData.createdAt
          });
      }

      chapters.push({
      id: chapterDoc.id,
      title: chapterData.title,
      createdAt: chapterData.createdAt,
      lessons: lessons,
      });
  }

  return chapters;
};
