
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
  updateDoc,
} from 'firebase/firestore';

// Data Structures
export interface Quiz {
  id?: string;
  title: string;
  createdAt?: Timestamp;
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

export const updateChapter = async (chapterId: string, title: string): Promise<void> => {
    const chapterRef = doc(db, 'curriculum', chapterId);
    await updateDoc(chapterRef, { title });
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
    });
};

export const updateLesson = async (chapterId: string, lessonId: string, title: string): Promise<void> => {
    const lessonRef = doc(db, 'curriculum', chapterId, 'lessons', lessonId);
    await updateDoc(lessonRef, { title });
};

export const deleteLesson = async (chapterId: string, lessonId: string): Promise<void> => {
    const lessonRef = doc(db, 'curriculum', chapterId, 'lessons', lessonId);
    // Also delete the quizzes subcollection within the lesson
    const quizzesRef = collection(db, 'curriculum', chapterId, 'lessons', lessonId, 'quizzes');
    const quizzesSnapshot = await getDocs(quizzesRef);
    const batch = writeBatch(db);
    quizzesSnapshot.forEach(doc => {
        batch.delete(doc.ref);
    });
    batch.delete(lessonRef);
    await batch.commit();
};

// --- Quiz Operations ---

export const addQuiz = async (chapterId: string, lessonId: string, title: string): Promise<void> => {
    const quizzesRef = collection(db, 'curriculum', chapterId, 'lessons', lessonId, 'quizzes');
    await addDoc(quizzesRef, {
        title,
        createdAt: serverTimestamp(),
    });
};

export const updateQuiz = async (chapterId: string, lessonId: string, quizId: string, title: string): Promise<void> => {
    const quizRef = doc(db, 'curriculum', chapterId, 'lessons', lessonId, 'quizzes', quizId);
    await updateDoc(quizRef, { title });
}

export const deleteQuiz = async (chapterId: string, lessonId: string, quizId: string): Promise<void> => {
    const quizRef = doc(db, 'curriculum', chapterId, 'lessons', lessonId, 'quizzes', quizId);
    await deleteDoc(quizRef);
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

          const quizzesRef = collection(db, 'curriculum', chapterDoc.id, 'lessons', lessonDoc.id, 'quizzes');
          const quizzesQuery = query(quizzesRef, orderBy('createdAt', 'asc'));
          const quizSnapshot = await getDocs(quizzesQuery);

          const quizzes: Quiz[] = [];
          quizSnapshot.forEach(quizDoc => {
            quizzes.push({
                id: quizDoc.id,
                ...quizDoc.data()
            } as Quiz);
          });

          lessons.push({
              id: lessonDoc.id,
              title: lessonData.title,
              quizzes: quizzes,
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

    