
'use client';

import { db } from '@/lib/firebase';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  where,
  documentId,
  collectionGroup,
  orderBy,
} from 'firebase/firestore';
import { Question } from './questions';

// --- Quiz-Question Operations ---

/**
 * Adds a question to a specific quiz.
 * @param quizId The ID of the quiz.
 * @param questionId The ID of the question to add.
 */
export const addQuestionToQuiz = async (quizId: string, questionId: string): Promise<void> => {
  const quizQuestionRef = doc(db, 'quizQuestions', `${quizId}_${questionId}`);
  await setDoc(quizQuestionRef, {
    quizId,
    questionId,
  });
};

/**
 * Removes a question from a specific quiz.
 * @param quizId The ID of the quiz.
 * @param questionId The ID of the question to remove.
 */
export const removeQuestionFromQuiz = async (quizId: string, questionId: string): Promise<void> => {
  const quizQuestionRef = doc(db, 'quizQuestions', `${quizId}_${questionId}`);
  await deleteDoc(quizQuestionRef);
};

/**
 * Gets all questions associated with a specific quiz.
 * @param quizId The ID of the quiz.
 * @returns A promise that resolves to an array of Question objects.
 */
export const getQuizQuestions = async (quizId: string): Promise<Question[]> => {
  const q = query(collection(db, 'quizQuestions'), where('quizId', '==', quizId));
  const querySnapshot = await getDocs(q);

  const questionIds = querySnapshot.docs.map(doc => doc.data().questionId);

  if (questionIds.length === 0) {
    return [];
  }

  const questionsRef = collection(db, 'questions');
  const questionsQuery = query(questionsRef, where(documentId(), 'in', questionIds));
  const questionsSnapshot = await getDocs(questionsQuery);

  const allQuestions = questionsSnapshot.docs.map((doc, index) => ({ id: doc.id, serialId: 0, ...doc.data() } as Question));
  
  // We need to fetch all questions to get the correct serial ID. This is not ideal but works.
  // A better solution might be storing the serial ID in the question document itself.
  const allQuestionsInBankSnapshot = await getDocs(query(collection(db, 'questions'), orderBy('createdAt', 'asc')));
  const allQuestionIdsInBank = allQuestionsInBankSnapshot.docs.map(doc => doc.id);

  return allQuestions.map(q => {
      const serialId = allQuestionIdsInBank.indexOf(q.id) + 1;
      return {...q, serialId};
  });
};

/**
 * Gets all questions from the bank that are NOT already in a specific quiz.
 * @param quizId The ID of the quiz to check against.
 * @returns A promise that resolves to an array of available Question objects.
 */
export const getAvailableQuestions = async (quizId: string): Promise<Question[]> => {
  // 1. Get all question IDs currently in the quiz
  const quizQuestionsSnapshot = await getDocs(query(collection(db, 'quizQuestions'), where('quizId', '==', quizId)));
  const existingQuestionIds = quizQuestionsSnapshot.docs.map(doc => doc.data().questionId);
  const existingIdsSet = new Set(existingQuestionIds);
  
  // 2. Get all questions from the question bank
  const allQuestionsSnapshot = await getDocs(query(collection(db, 'questions'), orderBy('createdAt', 'asc')));

  // 3. Filter out the ones that are already in the quiz
  const availableQuestions: Question[] = [];
  
  // We need to fetch chapter and lesson titles for display
  const curriculumCache = new Map<string, { chapter: string, lesson: string }>();

  for (const [index, docSnap] of allQuestionsSnapshot.docs.entries()) {
    if (!existingIdsSet.has(docSnap.id)) {
      const questionData = docSnap.data() as Omit<Question, 'id' | 'serialId'>;
      let chapterTitle = '...';
      let lessonTitle = '...';

      const cacheKey = `${questionData.chapterId}-${questionData.lessonId}`;
      if (curriculumCache.has(cacheKey)) {
          chapterTitle = curriculumCache.get(cacheKey)!.chapter;
          lessonTitle = curriculumCache.get(cacheKey)!.lesson;
      } else {
          try {
              const chapterDoc = await getDoc(doc(db, 'curriculum', questionData.chapterId));
              const lessonDoc = await getDoc(doc(db, 'curriculum', questionData.chapterId, 'lessons', questionData.lessonId));
              if (chapterDoc.exists()) chapterTitle = chapterDoc.data().title;
              if (lessonDoc.exists()) lessonTitle = lessonDoc.data().title;
              curriculumCache.set(cacheKey, { chapter: chapterTitle, lesson: lessonTitle });
          } catch (e) {
             console.error("Error fetching curriculum titles for question:", e);
          }
      }

      availableQuestions.push({ 
        id: docSnap.id, 
        serialId: index + 1,
        ...questionData,
        chapterTitle,
        lessonTitle
      });
    }
  }

  return availableQuestions;
};
