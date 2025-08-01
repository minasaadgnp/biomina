
'use client';

import { db } from '@/lib/firebase';
import {
  collection,
  doc,
  setDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  Timestamp,
  getDoc,
  orderBy,
  limit,
} from 'firebase/firestore';
import { checkAndAwardBadges } from './student-badges';

export interface QuizAttempt {
  id?: string;
  studentId: string;
  quizId: string;
  score: number; // as a percentage
  answers: Record<string, string>; // questionId: selectedValue
  status: 'completed';
  completedAt: Timestamp;
}

/**
 * Adds a record of a student's quiz attempt to Firestore.
 * @param studentId The ID of the student.
 * @param quizId The ID of the quiz.
 * @param score The calculated score (e.g., 85 for 85%).
 * @param answers The student's answers.
 */
export const addQuizAttempt = async (
  studentId: string,
  quizId: string,
  score: number,
  answers: Record<string, string>
): Promise<void> => {
  const attemptRef = doc(db, 'quizAttempts', `${studentId}_${quizId}`);
  await setDoc(attemptRef, {
    studentId,
    quizId,
    score,
    answers,
    status: 'completed',
    completedAt: serverTimestamp(),
  });

  // After saving the attempt, check if any badges should be awarded.
  await checkAndAwardBadges(studentId, quizId, score);
};

/**
 * Gets a specific quiz attempt for a student.
 * @param studentId The ID of the student.
 * @param quizId The ID of the quiz.
 * @returns A promise that resolves to the QuizAttempt object or null if not found.
 */
export const getStudentAttempt = async (studentId: string, quizId: string): Promise<QuizAttempt | null> => {
    const attemptRef = doc(db, 'quizAttempts', `${studentId}_${quizId}`);
    const docSnap = await getDoc(attemptRef);
    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as QuizAttempt;
    }
    return null;
}

/**
 * Gets the IDs of all quizzes a student has completed.
 * @param studentId The ID of the student.
 * @returns A promise that resolves to a Set of completed quiz IDs.
 */
export const getCompletedQuizIds = async (studentId: string): Promise<Set<string>> => {
    const q = query(collection(db, 'quizAttempts'), where('studentId', '==', studentId));
    const querySnapshot = await getDocs(q);
    const completedIds = new Set<string>();
    querySnapshot.forEach(doc => {
        completedIds.add(doc.data().quizId);
    });
    return completedIds;
};

/**
 * Gets all quiz attempts for a specific student.
 * @param studentId The ID of the student.
 * @returns A promise that resolves to an array of QuizAttempt objects.
 */
export const getStudentAttempts = async (studentId: string): Promise<QuizAttempt[]> => {
    const q = query(
        collection(db, 'quizAttempts'), 
        where('studentId', '==', studentId),
        orderBy('completedAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as QuizAttempt));
}

/**
 * Gets all quiz attempts from all students.
 * @returns A promise that resolves to an array of all QuizAttempt objects.
 */
export const getAllAttempts = async (): Promise<QuizAttempt[]> => {
    const attemptsRef = collection(db, 'quizAttempts');
    const q = query(attemptsRef, orderBy('completedAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as QuizAttempt));
}
