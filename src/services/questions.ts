
'use client';

import { db, storage } from '@/lib/firebase';
import {
  collection,
  addDoc,
  getDocs,
  query,
  doc,
  deleteDoc,
  updateDoc,
  orderBy,
  serverTimestamp,
  Timestamp,
  getDoc,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";

// Data Structures
export interface Choice {
  type: 'text' | 'image';
  value: string;
}

export interface SubQuestion {
    text: string;
}

export interface Question {
  id: string;
  serialId: number;
  chapterId: string;
  lessonId: string;
  questionType: 'simple' | 'composite';
  text: string;
  imageUrl?: string;
  subQuestions?: SubQuestion[];
  choices: Choice[];
  answer: string;
  explanation?: string;
  createdAt?: Timestamp;
  // These are added dynamically in getQuestions
  chapterTitle?: string;
  lessonTitle?: string;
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

// --- Image Upload ---
export const uploadImage = async (file: File): Promise<string> => {
    const storageRef = ref(storage, `questions/${Date.now()}_${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
};

// --- Question Operations ---

export const addQuestion = async (question: Omit<Question, 'id' | 'serialId'>): Promise<string> => {
  const questionsRef = collection(db, 'questions');
  const docRef = await addDoc(questionsRef, {
    ...question,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
};

export const updateQuestion = async (questionId: string, question: Partial<Omit<Question, 'id' | 'serialId'>>): Promise<void> => {
    const questionRef = doc(db, 'questions', questionId);
    await updateDoc(questionRef, {
        ...question,
        updatedAt: serverTimestamp()
    });
};

export const deleteQuestion = async (questionId: string): Promise<void> => {
    // Note: This doesn't delete associated images from storage.
    // A more robust solution would involve Cloud Functions to handle this.
    const questionRef = doc(db, 'questions', questionId);
    await deleteDoc(questionRef);
}


// --- Data Fetching ---

export const getQuestions = async (): Promise<QuestionGroup[]> => {
    // 1. Fetch all questions and assign serial IDs
    const questionsRef = collection(db, 'questions');
    const q = query(questionsRef, orderBy('createdAt', 'asc'));
    const questionSnapshot = await getDocs(q);

    const questions: Question[] = [];
    questionSnapshot.forEach((doc, index) => {
        questions.push({ id: doc.id, serialId: index + 1, ...doc.data() } as Question);
    });

    // 2. Create maps for chapter and lesson titles for efficient lookup
    const chaptersMap = new Map<string, string>();
    const lessonsMap = new Map<string, { title: string, chapterId: string }>();

    const curriculumSnapshot = await getDocs(query(collection(db, 'curriculum'), orderBy('createdAt', 'asc')));
    for (const chapterDoc of curriculumSnapshot.docs) {
        chaptersMap.set(chapterDoc.id, chapterDoc.data().title);
        const lessonsSnapshot = await getDocs(query(collection(db, 'curriculum', chapterDoc.id, 'lessons'), orderBy('createdAt', 'asc')));
        lessonsSnapshot.forEach(lessonDoc => {
            lessonsMap.set(lessonDoc.id, { title: lessonDoc.data().title, chapterId: chapterDoc.id });
        });
    }

    // 3. Group questions by chapter and lesson in-memory
    const groupedByChapter: Record<string, QuestionGroup> = {};

    for (const question of questions) {
        const lessonInfo = lessonsMap.get(question.lessonId);
        if (!lessonInfo) continue; // Skip if lesson doesn't exist

        const { chapterId } = lessonInfo;
        const chapterTitle = chaptersMap.get(chapterId);
        if (!chapterTitle) continue; // Skip if chapter doesn't exist

        // Initialize chapter group if it doesn't exist
        if (!groupedByChapter[chapterId]) {
            groupedByChapter[chapterId] = {
                chapterId: chapterId,
                chapterTitle: chapterTitle,
                lessons: [],
            };
        }

        // Find or create lesson group within the chapter
        let lessonGroup = groupedByChapter[chapterId].lessons.find(l => l.lessonId === question.lessonId);
        if (!lessonGroup) {
            lessonGroup = {
                lessonId: question.lessonId,
                lessonTitle: lessonInfo.title,
                questions: [],
            };
            groupedByChapter[chapterId].lessons.push(lessonGroup);
        }

        lessonGroup.questions.push(question);
    }
    
    // 4. Convert the record object to an array, maintaining the original chapter order
    const result: QuestionGroup[] = [];
    for (const chapterId of chaptersMap.keys()) {
        if (groupedByChapter[chapterId]) {
            result.push(groupedByChapter[chapterId]);
        }
    }

    return result;
};
