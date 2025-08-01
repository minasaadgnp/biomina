'use client';

import { db } from '@/lib/firebase';
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  doc,
  getDoc,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';

// Data Structures
export interface Question {
  id: string;
  chapterId: string;
  lessonId: string;
  text: string;
  choices: string[];
  answer: string;
  explanation?: string;
  createdAt?: Timestamp;
}

export interface LessonWithQuestions {
    lessonId: string;
    lessonTitle: string;
    questions: Question[];
}

export interface QuestionGroup {
    chapterId: string;
    chapterTitle: string;
    lessons: LessonWithQuestions[];
}


// --- Question Operations ---

export const addQuestion = async (question: Omit<Question, 'id'>): Promise<void> => {
  const questionsRef = collection(db, 'questions');
  await addDoc(questionsRef, {
    ...question,
    createdAt: serverTimestamp(),
  });
};

// --- Data Fetching ---

export const getQuestions = async (): Promise<QuestionGroup[]> => {
    const questionsRef = collection(db, 'questions');
    const q = query(questionsRef, orderBy('createdAt', 'asc'));
    const questionSnapshot = await getDocs(q);

    const questions: Question[] = [];
    questionSnapshot.forEach((doc) => {
        questions.push({ id: doc.id, ...doc.data() } as Question);
    });

    const grouped: Record<string, QuestionGroup> = {};

    for (const question of questions) {
        const { chapterId, lessonId } = question;

        // Ensure chapter group exists
        if (!grouped[chapterId]) {
            const chapterDoc = await getDoc(doc(db, 'curriculum', chapterId));
            const chapterTitle = chapterDoc.exists() ? chapterDoc.data().title : "فصل غير معروف";
            grouped[chapterId] = {
                chapterId: chapterId,
                chapterTitle: chapterTitle,
                lessons: [],
            };
        }

        // Ensure lesson group exists within the chapter
        let lessonGroup = grouped[chapterId].lessons.find(l => l.lessonId === lessonId);
        if (!lessonGroup) {
            const lessonDoc = await getDoc(doc(db, 'curriculum', chapterId, 'lessons', lessonId));
            const lessonTitle = lessonDoc.exists() ? lessonDoc.data().title : "درس غير معروف";
            lessonGroup = {
                lessonId: lessonId,
                lessonTitle: lessonTitle,
                questions: [],
            };
            grouped[chapterId].lessons.push(lessonGroup);
        }

        // Add question to the lesson group
        lessonGroup.questions.push(question);
    }
    
    // Convert the record object to an array
    return Object.values(grouped);
};
