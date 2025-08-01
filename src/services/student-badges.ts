
'use client';

import { db } from '@/lib/firebase';
import {
  collection,
  query,
  where,
  getDocs,
  Timestamp,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  writeBatch,
  orderBy,
  limit,
} from 'firebase/firestore';

export interface StudentBadge {
  id: string; // badgeId
  studentId: string;
  name: string;
  description: string;
  imageUrl: string;
  earnedAt: Timestamp;
}

/**
 * Gets all badges a student has earned.
 * @param studentId The ID of the student.
 * @returns A promise that resolves to an array of StudentBadge objects.
 */
export const getStudentBadges = async (studentId: string): Promise<StudentBadge[]> => {
  const studentBadgesRef = collection(db, 'studentBadges');
  const q = query(studentBadgesRef, where('studentId', '==', studentId), orderBy('earnedAt', 'desc'));
  const querySnapshot = await getDocs(q);

  const earnedBadges: StudentBadge[] = [];

  for (const docSnap of querySnapshot.docs) {
    const data = docSnap.data();
    const badgeRef = doc(db, 'badges', data.badgeId);
    const badgeSnap = await getDoc(badgeRef);

    if (badgeSnap.exists()) {
      const badgeData = badgeSnap.data();
      earnedBadges.push({
        id: badgeSnap.id,
        studentId: data.studentId,
        name: badgeData.name,
        description: badgeData.description,
        imageUrl: badgeData.imageUrl,
        earnedAt: data.earnedAt,
      });
    }
  }
  
  return earnedBadges;
};

/**
 * Awards a badge to a student.
 * Checks if the student already has the badge before awarding.
 * @param studentId The ID of the student.
 * @param badgeId The ID of the badge to award.
 * @returns A promise that resolves when the operation is complete.
 */
export const awardBadgeToStudent = async (studentId: string, badgeId: string): Promise<void> => {
    const studentBadgeRef = doc(db, 'studentBadges', `${studentId}_${badgeId}`);
    const docSnap = await getDoc(studentBadgeRef);

    // Award badge only if the student doesn't already have it
    if (!docSnap.exists()) {
        await setDoc(studentBadgeRef, {
            studentId,
            badgeId,
            earnedAt: serverTimestamp(),
        });
    }
};

/**
 * Checks for and awards any applicable badges to a student after a quiz attempt.
 * @param studentId The ID of the student.
 * @param quizId The ID of the quiz just completed.
 * @param score The score the student achieved.
 */
export const checkAndAwardBadges = async (studentId: string, quizId: string, score: number): Promise<void> => {
    const batch = writeBatch(db);

    // 1. Check for badges linked to completing this specific quiz
    const badgesRef = collection(db, 'badges');
    const q = query(badgesRef, where('linkedQuizId', '==', quizId));
    const quizBadgesSnapshot = await getDocs(q);
    
    quizBadgesSnapshot.forEach(badgeDoc => {
        // Here you could add a condition for score, e.g. `if (score >= 90)`
        const studentBadgeRef = doc(db, 'studentBadges', `${studentId}_${badgeDoc.id}`);
        batch.set(studentBadgeRef, {
            studentId,
            badgeId: badgeDoc.id,
            earnedAt: serverTimestamp(),
        }, { merge: true }); // Use merge to not overwrite if they somehow already have it
    });

    // 2. Check for "Perfect Score Streak" badge (if score is 100)
    if (score === 100) {
        const streakBadgeQuery = query(badgesRef, where('linkedQuizId', '==', 'perfect_streak_3'), limit(1));
        const streakBadgeSnapshot = await getDocs(streakBadgeQuery);

        if (!streakBadgeSnapshot.empty) {
            const streakBadgeId = streakBadgeSnapshot.docs[0].id;

            const attemptsQuery = query(
                collection(db, 'quizAttempts'),
                where('studentId', '==', studentId),
                orderBy('completedAt', 'desc'),
                limit(3)
            );
            const recentAttemptsSnapshot = await getDocs(attemptsQuery);
            
            // Only check for a streak if the student has at least 3 attempts.
            if (recentAttemptsSnapshot.size >= 3) {
                const allPerfectScores = recentAttemptsSnapshot.docs.every(attemptDoc => attemptDoc.data().score === 100);
                if (allPerfectScores) {
                    const studentBadgeRef = doc(db, 'studentBadges', `${studentId}_${streakBadgeId}`);
                     batch.set(studentBadgeRef, {
                        studentId,
                        badgeId: streakBadgeId,
                        earnedAt: serverTimestamp(),
                    }, { merge: true });
                }
            }
        }
    }
    
    // Commit all badge awards in one go
    await batch.commit();
}
