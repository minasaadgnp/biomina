'use client';

import { db } from '@/lib/firebase';
import {
  collection,
  addDoc,
  getDocs,
  query,
  doc,
  getDoc,
  orderBy,
  serverTimestamp,
  Timestamp,
  collectionGroup,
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
    // 1. Fetch all reference data (chapters, lessons) first
    const chaptersSnapshot = await getDocs(query(collection(db, 'curriculum'), orderBy('createdAt', 'asc')));
    const chaptersMap = new Map<string, { title: string }>();
    chaptersSnapshot.forEach(doc => chaptersMap.set(doc.id, { title: doc.data().title }));

    const lessonsSnapshot = await getDocs(query(collectionGroup(db, 'lessons'), orderBy('createdAt', 'asc')));
    const lessonsMap = new Map<string, { title: string, chapterId: string }>();
    lessonsSnapshot.forEach(doc => lessonsMap.set(doc.id, { title: doc.data().title, chapterId: doc.ref.parent.parent!.id }));

    // 2. Fetch all questions
    const questionsRef = collection(db, 'questions');
    const q = query(questionsRef, orderBy('createdAt', 'asc'));
    const questionSnapshot = await getDocs(q);

    const questions: Question[] = [];
    questionSnapshot.forEach((doc) => {
        questions.push({ id: doc.id, ...doc.data() } as Question);
    });

    // 3. Group questions efficiently in-memory
    const grouped: Record<string, QuestionGroup> = {};

    for (const question of questions) {
        const { chapterId, lessonId } = question;

        const chapterInfo = chaptersMap.get(chapterId);
        if (!chapterInfo) continue; // Skip questions with no matching chapter

        // Ensure chapter group exists
        if (!grouped[chapterId]) {
            grouped[chapterId] = {
                chapterId: chapterId,
                chapterTitle: chapterInfo.title,
                lessons: [],
            };
        }

        const lessonInfo = lessonsMap.get(lessonId);
        if (!lessonInfo || lessonInfo.chapterId !== chapterId) continue; // Skip questions with no matching lesson in this chapter

        // Ensure lesson group exists within the chapter
        let lessonGroup = grouped[chapterId].lessons.find(l => l.lessonId === lessonId);
        if (!lessonGroup) {
            lessonGroup = {
                lessonId: lessonId,
                lessonTitle: lessonInfo.title,
                questions: [],
            };
            grouped[chapterId].lessons.push(lessonGroup);
        }

        // Add question to the lesson group
        lessonGroup.questions.push(question);
    }
    
    // Convert the record object to an array and sort chapters based on the original order
    const result = Array.from(chaptersMap.keys())
        .map(chapterId => grouped[chapterId])
        .filter(group => group && group.lessons.length > 0); // Only return chapters that have questions
        
    return result;
};