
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
  collectionGroup,
  where,
} from 'firebase/firestore';

// Data Structures
export interface Quiz {
  id?: string;
  title: string;
  dueDate?: Timestamp | Date;
  timing?: {
    type: 'total' | 'perQuestion';
    totalTime: number | null; // in minutes
    timePerQuestion: number | null; // in seconds
  };
  allowReview?: boolean;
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

export interface QuizWithContext extends Quiz {
    id: string;
    chapterId: string;
    chapterTitle: string;
    lessonId: string;
    lessonTitle: string;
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

export const addQuiz = async (chapterId: string, lessonId: string, quizData: Partial<Quiz>): Promise<void> => {
    const quizzesRef = collection(db, 'curriculum', chapterId, 'lessons', lessonId, 'quizzes');
    await addDoc(quizzesRef, {
        ...quizData,
        createdAt: serverTimestamp(),
    });
};

export const updateQuiz = async (chapterId: string, lessonId: string, quizId: string, quizData: Partial<Quiz>): Promise<void> => {
    const quizRef = doc(db, 'curriculum', chapterId, 'lessons', lessonId, 'quizzes', quizId);
    await updateDoc(quizRef, quizData);
}

export const deleteQuiz = async (chapterId: string, lessonId: string, quizId: string): Promise<void> => {
    const quizRef = doc(db, 'curriculum', chapterId, 'lessons', lessonId, 'quizzes', quizId);
    await deleteDoc(quizRef);
};

// This function also deletes related quizQuestions entries.
export const deleteQuizAndRefs = async (chapterId: string, lessonId: string, quizId: string): Promise<void> => {
  const batch = writeBatch(db);
  
  // 1. Delete the quiz document
  const quizRef = doc(db, 'curriculum', chapterId, 'lessons', lessonId, 'quizzes', quizId);
  batch.delete(quizRef);
  
  // 2. Find and delete related documents in quizQuestions
  const quizQuestionsRef = collection(db, 'quizQuestions');
  const q = query(quizQuestionsRef, where('quizId', '==', quizId));
  const snapshot = await getDocs(q);
  snapshot.forEach(doc => {
    batch.delete(doc.ref);
  });

  // 3. Commit the batch
  await batch.commit();
}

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

export const getAllQuizzes = async (): Promise<QuizWithContext[]> => {
    const chaptersSnapshot = await getDocs(query(collection(db, 'curriculum'), orderBy('createdAt')));
    
    const allQuizzes: QuizWithContext[] = [];

    for (const chapterDoc of chaptersSnapshot.docs) {
        const chapterData = chapterDoc.data();
        const lessonsSnapshot = await getDocs(query(collection(db, 'curriculum', chapterDoc.id, 'lessons'), orderBy('createdAt')));

        for (const lessonDoc of lessonsSnapshot.docs) {
            const lessonData = lessonDoc.data();
            const quizzesSnapshot = await getDocs(query(collection(db, 'curriculum', chapterDoc.id, 'lessons', lessonDoc.id, 'quizzes'), orderBy('createdAt')));

            for (const quizDoc of quizzesSnapshot.docs) {
                const quizData = quizDoc.data();
                allQuizzes.push({
                    id: quizDoc.id,
                    ...quizData,
                    chapterId: chapterDoc.id,
                    chapterTitle: chapterData.title,
                    lessonId: lessonDoc.id,
                    lessonTitle: lessonData.title
                } as QuizWithContext);
            }
        }
    }
    return allQuizzes;
}
