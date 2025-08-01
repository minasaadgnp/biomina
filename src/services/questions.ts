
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
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";

// Data Structures
export interface Choice {
  type: 'text' | 'image';
  value: string;
}

export interface Question {
  id: string;
  serialId: number;
  chapterId: string;
  lessonId: string;
  text: string;
  imageUrl?: string;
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
    // 1. Fetch all reference data (chapters, lessons) first
    const chaptersSnapshot = await getDocs(query(collection(db, 'curriculum'), orderBy('createdAt', 'asc')));
    
    const chaptersMap = new Map<string, { title: string, lessons: Map<string, { title: string }> }>();

    for (const chapterDoc of chaptersSnapshot.docs) {
        const lessonsMap = new Map<string, { title: string }>();
        const lessonsRef = collection(db, 'curriculum', chapterDoc.id, 'lessons');
        const lessonsQuery = query(lessonsRef, orderBy('createdAt', 'asc'));
        const lessonsSnapshot = await getDocs(lessonsQuery);
        lessonsSnapshot.forEach(lessonDoc => {
            lessonsMap.set(lessonDoc.id, { title: lessonDoc.data().title });
        });
        chaptersMap.set(chapterDoc.id, { title: chapterDoc.data().title, lessons: lessonsMap });
    }

    // 2. Fetch all questions and assign serial IDs
    const questionsRef = collection(db, 'questions');
    const q = query(questionsRef, orderBy('createdAt', 'asc'));
    const questionSnapshot = await getDocs(q);

    const questions: Question[] = [];
    questionSnapshot.forEach((doc, index) => {
        questions.push({ id: doc.id, serialId: index + 1, ...doc.data() } as Question);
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

        const lessonInfo = chapterInfo.lessons.get(lessonId);
        if (!lessonInfo) continue; // Skip questions with no matching lesson in this chapter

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
        .filter(group => group && group.lessons.length > 0); 
        
    return result;
};
